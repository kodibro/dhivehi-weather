#!/usr/bin/env python3
"""Fetch live tropical-cyclone data for Kodi's Weather App (GitHub Pages).

Why this script exists: a static GitHub Pages page runs in the visitor's
browser, and GDACS blocks browser (CORS) requests, so the page cannot read
cyclone data directly. This script runs server-side in GitHub Actions
(where CORS does not apply) every 15 minutes, fetches the live data, and
writes it to data/cyclone.json in the repo. The page then fetches that
same-origin JSON file — no CORS problem, no invented storm.

Sources (all free, no key):
  - GDACS RSS feed  https://www.gdacs.org/xml/rss.xml
      lists current tropical cyclones (event id, episode id, name, position,
      alert level, severity / peak wind, dates).
  - GDACS geometry API
      https://www.gdacs.org/gdacsapi/api/polygons/getgeometry
      ?eventtype=TC&eventid=...&episodeid=...
      returns the current centre, forecast track points (timed) and the
      uncertainty cone for one storm.
  - IMD / RSMC New Delhi  https://rsmcnewdelhi.imd.gov.in/
      the official naming authority for the North Indian Ocean. Its homepage
      warning marquee names a storm hours before GDACS swaps the numbered
      designation (e.g. SIX-26) for the name, so a newly named storm gets
      its real name on this very refresh. Once a storm has a name it is
      never dropped back to a number.

Honesty rules (same as the full app):
  - If GDACS cannot be read, the previous data/cyclone.json is kept and
    re-written with status "error" / updateFailed=true and a fresh
    checkedAt — the page then says plainly the data is stale, with its age.
    It never invents a storm and never pretends old data is fresh.
  - If GDACS answers and there is no active cyclone in the region, the
    file is written with cyclones: [] and status "ok" — the page says
    plainly "No active cyclone".
  - Only storms in the Indian Ocean region around the Maldives are kept
    (lon 35..115, lat -40..35), freshest advisory within 72 hours.
  - Geometry (track/cone) is only re-fetched when a storm's episode
    (advisory) changes; otherwise the previous track/cone is reused, so
    a slow GDACS geometry reply never erases a track already fetched.

Usage:
    python3 scripts/fetch-cyclone.py [--out data/cyclone.json]

Stdlib only — no pip installs, so it runs on GitHub's ubuntu-latest
runner as-is.
"""

import json
import math
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

UA = {"User-Agent": "KodisWeather-GitHubPages/1.1 (+https://github.com/kodibro/kodis-weather)"}
GDACS_RSS_URL = "https://www.gdacs.org/xml/rss.xml"
GDACS_GEOMETRY_URL = "https://www.gdacs.org/gdacsapi/api/polygons/getgeometry"
IMD_RSMC_URL = "https://rsmcnewdelhi.imd.gov.in/"

# Hulhumale / Male — the reference point for distance / closest approach.
HOME_LAT, HOME_LON = 4.21, 73.53
REGION = dict(lon_min=35, lon_max=115, lat_min=-40, lat_max=35)
MAX_AGE_HOURS = 72
NUMBER_WORDS = {
    "ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN",
    "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN",
    "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN", "TWENTY",
}


def fetch_text(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as res:
        if res.status != 200:
            raise RuntimeError(f"{url} returned HTTP {res.status}")
        return res.read().decode("utf-8", errors="ignore")


def fetch_json(url, timeout=25):
    """Fetch JSON. urllib first; GDACS's firewall intermittently rejects
    or stalls urllib requests while curl gets through, so fall back to
    the curl binary (present on GitHub's ubuntu runners) on any failure.
    """
    try:
        req = urllib.request.Request(url, headers={**UA, "Accept": "application/json", "Accept-Encoding": "gzip"})
        with urllib.request.urlopen(req, timeout=timeout) as res:
            if res.status != 200:
                raise RuntimeError(f"{url} returned HTTP {res.status}")
            raw = res.read()
            if res.headers.get("Content-Encoding") == "gzip":
                import gzip as _gzip
                raw = _gzip.decompress(raw)
            return json.loads(raw.decode("utf-8", errors="ignore"))
    except Exception:
        pass
    import subprocess
    try:
        proc = subprocess.run(
            ["curl", "-s", "-m", str(timeout), "-A", UA["User-Agent"],
             "-H", "Accept: application/json", url],
            capture_output=True, timeout=timeout + 5)
        if proc.returncode != 0:
            raise RuntimeError(f"curl failed ({proc.returncode}) for {url}")
        return json.loads(proc.stdout.decode("utf-8", errors="ignore"))
    except Exception as exc:
        raise RuntimeError(f"{url}: {exc}")


def tag(item, name):
    m = re.search(rf"<{name}(?:\s[^>]*)?>(.*?)</{name}>", item, re.S)
    if not m:
        return None
    return (
        m.group(1).strip()
        .replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
        .replace("&quot;", '"').replace("&apos;", "'")
    )


def parse_dt(value):
    """GDACS naive datetimes are UTC, e.g. '2026-12-08T18:00:00' or RFC dates."""
    if not value:
        return None
    value = value.strip()
    for fmt in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%dT%H:%M:%SZ",
                "%a, %d %b %Y %H:%M:%S %Z", "%a, %d %b %Y %H:%M:%S GMT"):
        try:
            return datetime.strptime(value, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def iso(dt):
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z") if dt else None


def display_name(event_name):
    """'KAANI-26' -> ('Kaani', True); 'SIX-26' -> ('Six-26', False)."""
    suffix = re.search(r"-\d{2}$", event_name or "")
    suffix = suffix.group(0) if suffix else ""
    base = event_name[:-len(suffix)] if suffix else (event_name or "")
    named = base.upper() not in NUMBER_WORDS and not base.isdigit() and bool(base)
    title = base.lower().title()
    return (title if named else f"{title}{suffix}"), named


def parse_severity(text):
    if not text:
        return None, None
    m = re.match(r"^(.+?)\s*\(maximum wind speed of ([\d.]+) km/h\)", text, re.I)
    if not m:
        return text.strip() or None, None
    try:
        peak = float(m.group(2))
    except ValueError:
        peak = None
    return (m.group(1).strip() or None), peak


def haversine_km(lat1, lon1, lat2, lon2):
    r = math.radians
    dlat, dlon = r(lat2 - lat1), r(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(dlon / 2) ** 2
    return 6371.0 * 2 * math.asin(min(1.0, math.sqrt(a)))


def fetch_imd_storms():
    """Named storms from IMD/RSMC New Delhi homepage marquee.

    Returns [{name, category}] or None when the page cannot be read.
    """
    try:
        html = fetch_text(IMD_RSMC_URL, timeout=10)
    except Exception:
        return None
    out, seen = [], set()
    pattern = re.compile(
        r"(Super Cyclonic Storm|Extremely Severe Cyclonic Storm|"
        r"Very Severe Cyclonic Storm|Severe Cyclonic Storm|Cyclonic Storm)"
        r"\s+([A-Z][A-Za-z'’\-]+(?:\s+[A-Z][A-Za-z'’\-]+)?)\s*\(Pronounced as"
    )
    for m in pattern.finditer(html):
        name = m.group(2).strip()
        if name.lower() in seen:
            continue
        seen.add(name.lower())
        out.append({"name": name, "category": m.group(1)})
    return out


def ring_points(coords):
    if not isinstance(coords, list):
        return []
    ring = coords[0] if coords and isinstance(coords[0], list) and coords[0] and isinstance(coords[0][0], list) else coords
    out = []
    for pt in ring if isinstance(ring, list) else []:
        if isinstance(pt, list) and len(pt) >= 2 and isinstance(pt[0], (int, float)) and isinstance(pt[1], (int, float)):
            out.append({"lon": round(pt[0], 3), "lat": round(pt[1], 3)})
    return out


def fetch_geometry(seed):
    """Track + cone + centre for one storm. Returns {} on any failure.

    GDACS geometry is intermittently slow / flaky (its firewall sometimes
    rejects a first request), so one retry is allowed before giving up.
    A failed fetch must never erase a track an earlier run already got —
    the caller reuses the previous track/cone for the same episode.
    """
    url = (f"{GDACS_GEOMETRY_URL}?eventtype=TC&eventid={seed['eventId']}"
           f"&episodeid={seed['episodeId']}")
    data = None
    for attempt in range(2):
        try:
            data = fetch_json(url, timeout=40)
            break
        except Exception:
            data = None
    if data is None:
        return {}
    out, track = {}, []
    base_year = seed["fromDate"].year if seed["fromDate"] else datetime.now(timezone.utc).year
    base_month = seed["fromDate"].month if seed["fromDate"] else 1
    for feat in data.get("features") or []:
        props = feat.get("properties") or {}
        cls = props.get("Class") or ""
        if cls == "Point_Centroid":
            coords = (feat.get("geometry") or {}).get("coordinates")
            if isinstance(coords, list) and len(coords) >= 2:
                out["lon"], out["lat"] = coords[0], coords[1]
            sev = props.get("severitydata") or {}
            cat, peak = parse_severity(sev.get("severitytext"))
            out["category"] = cat
            out["peakWindKmh"] = sev.get("severity") if isinstance(sev.get("severity"), (int, float)) else peak
            out["advisoryTime"] = iso(parse_dt(props.get("todate")))
            out["updatedAt"] = iso(parse_dt(props.get("datemodified")))
        elif cls == "Poly_Cones":
            pts = ring_points((feat.get("geometry") or {}).get("coordinates"))
            stride = max(1, math.ceil(len(pts) / 90))
            out["cone"] = pts[::stride]
        elif cls.startswith("Point_Polygon_Point_"):
            label = props.get("polygonlabel") or ""
            m = re.match(r"(\d{2})/(\d{2})\s+(\d{2}):(\d{2})\s*UTC", label)
            pts = ring_points((feat.get("geometry") or {}).get("coordinates"))
            if not m or not pts:
                continue
            day, month = int(m.group(1)), int(m.group(2))
            year = base_year + 1 if month < base_month else base_year
            when = datetime(year, month, day, int(m.group(3)), int(m.group(4)), tzinfo=timezone.utc)
            lons = [p["lon"] for p in pts]
            lats = [p["lat"] for p in pts]
            track.append({
                "time": iso(when),
                "lon": round((min(lons) + max(lons)) / 2, 3),
                "lat": round((min(lats) + max(lats)) / 2, 3),
            })
    track.sort(key=lambda p: p["time"])
    out["track"] = [t for i, t in enumerate(track) if i == 0 or t["time"] != track[i - 1]["time"]]
    return out


def travel_speed_kmh(track, now):
    """Speed of the centre from the track segment bracketing now."""
    if len(track) < 2:
        return None
    pts = [(datetime.fromisoformat(p["time"].replace("Z", "+00:00")), p) for p in track]
    seg = None
    for i in range(len(pts) - 1):
        if pts[i][0] <= now <= pts[i + 1][0]:
            seg = (pts[i], pts[i + 1])
            break
    if seg is None:
        seg = (pts[-2], pts[-1]) if now > pts[-1][0] else (pts[0], pts[1])
    (t0, p0), (t1, p1) = seg
    hours = (t1 - t0).total_seconds() / 3600.0
    if hours <= 0:
        return None
    return round(haversine_km(p0["lat"], p0["lon"], p1["lat"], p1["lon"]) / hours, 2)


def closest_approach(track, now):
    """Nearest forecast centre to Hulhumale, and when. None if no track."""
    if not track:
        return None, None
    best = min(track, key=lambda p: haversine_km(p["lat"], p["lon"], HOME_LAT, HOME_LON))
    return round(haversine_km(best["lat"], best["lon"], HOME_LAT, HOME_LON), 1), best["time"]


def main():
    out_path = "data/cyclone.json"
    if "--out" in sys.argv:
        out_path = sys.argv[sys.argv.index("--out") + 1]
    now = datetime.now(timezone.utc)
    checked_at = iso(now)

    previous = None
    if os.path.exists(out_path):
        try:
            with open(out_path, encoding="utf-8") as f:
                previous = json.load(f)
        except Exception:
            previous = None
    prev_by_id = {c.get("id"): c for c in (previous or {}).get("cyclones") or []}

    def write(payload):
        os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
        tmp = out_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
            f.write("\n")
        os.replace(tmp, out_path)

    # --- IMD names first (independent of GDACS) ---
    imd_storms = fetch_imd_storms()

    # --- GDACS RSS ---
    try:
        xml = fetch_text(GDACS_RSS_URL, timeout=20)
        if "<rss" not in xml:
            raise RuntimeError("GDACS response was not RSS (firewall rejection page?)")
    except Exception as exc:
        # Keep last known data, flagged stale — never invent, never claim fresh.
        if previous and previous.get("cyclones"):
            payload = dict(previous)
            payload.update({
                "status": "error", "updateFailed": True,
                "checkedAt": checked_at,
                "error": f"GDACS fetch failed: {exc}",
            })
            write(payload)
            print(f"GDACS failed ({exc}); kept {len(previous['cyclones'])} previous cyclone(s), flagged stale.")
            return 0
        payload = {
            "version": 1, "status": "error", "updateFailed": True,
            "checkedAt": checked_at, "generatedAt": checked_at,
            "error": f"GDACS fetch failed: {exc}",
            "source": "GDACS RSS + GDACS geometry API + IMD RSMC New Delhi",
            "cyclones": [],
        }
        write(payload)
        print(f"GDACS failed ({exc}); no previous data, wrote empty error payload.")
        return 0

    seeds = []
    for item in re.findall(r"<item>.*?</item>", xml, re.S):
        if tag(item, "gdacs:eventtype") != "TC":
            continue
        if tag(item, "gdacs:iscurrent") == "false":
            continue
        try:
            lat, lon = float(tag(item, "geo:lat")), float(tag(item, "geo:long"))
        except (TypeError, ValueError):
            continue
        if not (REGION["lon_min"] <= lon <= REGION["lon_max"] and REGION["lat_min"] <= lat <= REGION["lat_max"]):
            continue
        modified = parse_dt(tag(item, "gdacs:datemodified"))
        to_date = parse_dt(tag(item, "gdacs:todate"))
        freshest = max([d for d in (modified, to_date) if d], default=None)
        if freshest and (now - freshest).total_seconds() > MAX_AGE_HOURS * 3600:
            continue
        event_id, episode_id, event_name = tag(item, "gdacs:eventid"), tag(item, "gdacs:episodeid"), tag(item, "gdacs:eventname")
        if not (event_id and episode_id and event_name):
            continue
        seeds.append({
            "eventId": event_id, "episodeId": episode_id, "eventName": event_name,
            "lat": lat, "lon": lon,
            "alertLevel": tag(item, "gdacs:alertlevel"),
            "severityText": tag(item, "gdacs:severity"),
            "fromDate": parse_dt(tag(item, "gdacs:fromdate")),
            "toDate": to_date, "modified": modified,
            "reportUrl": tag(item, "link"),
        })
    seeds.sort(key=lambda s: haversine_km(s["lat"], s["lon"], HOME_LAT, HOME_LON))
    chosen = seeds[:4]

    # IMD name matching: an IMD name GDACS does not list yet belongs to the
    # unnamed North Indian Ocean storm (IMD's basin) — only when unambiguous.
    gdacs_named = {display_name(s["eventName"])[0].lower()
                   for s in chosen if display_name(s["eventName"])[1]}
    imd_new = [s for s in (imd_storms or []) if s["name"].lower() not in gdacs_named]
    unnamed_nio = [s for s in chosen
                   if not display_name(s["eventName"])[1]
                   and not (prev_by_id.get(s["eventId"]) or {}).get("named")
                   and s["lat"] > -2 and 40 <= s["lon"] <= 100]
    imd_for_unnamed = imd_new[0] if len(imd_new) == 1 and len(unnamed_nio) == 1 else None

    cyclones = []
    for seed in chosen:
        prev = prev_by_id.get(seed["eventId"]) or {}
        if prev.get("episodeId") == seed["episodeId"]:
            geo = {}  # same advisory episode — reuse previous track/cone
        else:
            geo = fetch_geometry(seed)
        name, named = display_name(seed["eventName"])
        category, peak = parse_severity(seed["severityText"])
        category = geo.get("category") or category
        peak = geo.get("peakWindKmh") if geo.get("peakWindKmh") is not None else peak
        if isinstance(peak, (int, float)):
            peak = round(peak, 2)
        imd_match = next((s for s in (imd_storms or []) if s["name"].lower() == name.lower()), None)
        if named and imd_match:
            category = imd_match["category"]
        elif not named and prev.get("named"):
            name, named = prev["name"], True
            if (prev.get("category") or "").find("Cyclonic Storm") >= 0:
                category = prev["category"]
            if imd_match:
                category = imd_match["category"]
        elif not named and imd_for_unnamed and unnamed_nio[0]["eventId"] == seed["eventId"]:
            name, named, category = imd_for_unnamed["name"], True, imd_for_unnamed["category"]
        lat = geo.get("lat", seed["lat"])
        lon = geo.get("lon", seed["lon"])
        track = geo.get("track") or prev.get("track") or []
        cone = geo.get("cone") or prev.get("cone") or []
        ca_km, ca_time = closest_approach(track, now)
        cyclones.append({
            "id": seed["eventId"],
            "name": name, "named": named,
            "category": category,
            "peakWindKmh": peak,
            "alertLevel": seed["alertLevel"],
            "lat": round(lat, 3), "lon": round(lon, 3),
            "advisoryTime": geo.get("advisoryTime") or iso(seed["toDate"]),
            "updatedAt": geo.get("updatedAt") or iso(seed["modified"]),
            "episodeId": seed["episodeId"],
            "reportUrl": seed["reportUrl"],
            "track": track, "cone": cone,
            "distanceKmToHulhumale": round(haversine_km(lat, lon, HOME_LAT, HOME_LON), 1),
            "travelSpeedKmh": travel_speed_kmh(track, now),
            "closestApproachKm": ca_km,
            "closestApproachTime": ca_time,
        })

    payload = {
        "version": 1,
        "status": "ok", "updateFailed": False,
        "checkedAt": checked_at, "generatedAt": checked_at,
        "error": None,
        "source": "GDACS RSS + GDACS geometry API + IMD RSMC New Delhi",
        "cyclones": cyclones,
    }
    write(payload)
    print(f"OK: {len(cyclones)} cyclone(s): " +
          ", ".join(f"{c['name']} ({c['lat']}, {c['lon']}, peak {c['peakWindKmh']} km/h, "
                    f"{c['distanceKmToHulhumale']} km from Hulhumale)" for c in cyclones)
          or "none active in region")
    return 0


if __name__ == "__main__":
    sys.exit(main())
