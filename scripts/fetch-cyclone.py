#!/usr/bin/env python3
"""Fetch live tropical-cyclone data for Kodi's Weather App (GitHub Pages).

Why this script exists: a static GitHub Pages page runs in the visitor's
browser, and GDACS blocks browser (CORS) requests, so the page cannot read
cyclone data directly. This script runs server-side in GitHub Actions
(where CORS does not apply) every 15 minutes, fetches the live data, and
writes it to data/cyclone.json in the repo. The page then fetches that
same-origin JSON file — no CORS problem, no invented storm.

Sources (all free, no key), in priority order for a storm's CURRENT
position — the freshest official observed centre wins, never a stale one:
  1. IMD / RSMC New Delhi national bulletin (PDF linked from the RSMC
     homepage warning marquee). The RSMC is the naming authority for the
     North Indian Ocean; its bulletin gives the observed centre (lat/lon,
     time), the movement speed/direction, and a forecast table of future
     positions. Parsed with pdftotext when available (the workflow
     installs poppler-utils); without it, this source is skipped.
  2. JTWC tropical-cyclone warning (plain text, NWS TGFTP mirror):
     https://tgftp.nws.noaa.gov/data/raw/wt/wtio31.pgtw..txt
     Warning position + movement past 6 hours + remarks position, and a
     forecast track. Official US agency, updated every 6 hours.
  3. GDACS RSS + geometry API (track / cone). GDACS is the track/cone
     source of record here, but its RSS centroid can freeze: on 10 Dec
     2026 GDACS kept episode 5 with todate Wed 9 Dec 06:00 UTC while the
     storm had moved ~300 km, so the centroid MUST NOT be used as "now".
     The current GDACS position is interpolated along the timed forecast
     track at the present time instead.
  4. GDACS RSS centroid / seed position — last resort only.

Position candidates from every available source are recorded in the JSON
(imdLat/imdLon, jtwcLat/jtwcLon, gdacsLat/gdacsLon) with positionSource
naming the winner, so anyone can audit why the shown position is what
it is. All candidates are real observations/forecasts; none is invented.

Honesty rules (same as the full app):
  - If every source fails, the previous data/cyclone.json is kept and
    re-written with status "error" / updateFailed=true and a fresh
    checkedAt — the page then says plainly the data is stale, with its
    age. It never invents a storm and never pretends old data is fresh.
  - If the sources answer and there is no active cyclone in the region,
    the file is written with cyclones: [] and status "ok" — the page says
    plainly "No active cyclone".
  - Only storms in the Indian Ocean region around the Maldives are kept
    (lon 35..115, lat -40..35), freshest advisory within 72 hours.
  - Geometry (track/cone) is re-fetched when a storm's episode changes
    OR when the RSS advisory was modified after the stored updatedAt —
    GDACS updates advisories inside one episode, and episode-only
    re-fetching froze the track on 10 Dec 2026.

Usage:
    python3 scripts/fetch-cyclone.py [--out data/cyclone.json]

Stdlib only, except for the optional pdftotext binary for IMD PDFs.
"""

import json
import math
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone

UA = {"User-Agent": "KodisWeather-GitHubPages/1.2 (+https://github.com/kodibro/kodis-weather)"}
GDACS_RSS_URL = "https://www.gdacs.org/xml/rss.xml"
GDACS_GEOMETRY_URL = "https://www.gdacs.org/gdacsapi/api/polygons/getgeometry"
IMD_RSMC_URL = "https://rsmcnewdelhi.imd.gov.in/"
JTWC_WARNING_URL = "https://tgftp.nws.noaa.gov/data/raw/wt/wtio31.pgtw..txt"

# Hulhumale / Male — the reference point for distance / closest approach.
HOME_LAT, HOME_LON = 4.21, 73.53
REGION = dict(lon_min=35, lon_max=115, lat_min=-40, lat_max=35)
# A live storm gets a fresh advisory roughly every 6 h. GDACS keeps
# iscurrent=true and a recent datemodified for days after a storm
# dissipates (Kaani: dissipated 11 Dec 2026, still republished as a
# 46 km/h "Tropical Depression" on 12 Dec) — 72 h kept dead storms on
# the map, so the freshness cap is 24 h.
MAX_AGE_HOURS = 24
KT_TO_KMH = 1.852
NUMBER_WORDS = {
    "ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN",
    "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN",
    "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN", "TWENTY",
}
COMPASS_DEG = {
    "northwards": 0.0, "north-northeastwards": 22.5,
    "northeastwards": 45.0, "east-northeastwards": 67.5,
    "eastwards": 90.0, "east-southeastwards": 112.5,
    "southeastwards": 135.0, "south-southeastwards": 157.5,
    "southwards": 180.0, "south-southwestwards": 202.5,
    "southwestwards": 225.0, "west-southwestwards": 247.5,
    "westwards": 270.0, "west-northwestwards": 292.5,
    "northwestwards": 315.0, "north-northwestwards": 337.5,
}


def fetch_bytes(url, timeout=20):
    """Fetch a URL. curl FIRST: GDACS's firewall intermittently rejects
    or stalls urllib requests (a urllib-first fetch cost ~40 s per
    attempt and pushed a whole run past the 5-minute workflow timeout),
    while curl gets through in seconds. urllib is the fallback."""
    try:
        proc = subprocess.run(
            ["curl", "-s", "-L", "-m", str(timeout), "-A", UA["User-Agent"], url],
            capture_output=True, timeout=timeout + 5)
        if proc.returncode == 0 and proc.stdout:
            return proc.stdout
    except Exception:
        pass
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as res:
        if res.status != 200:
            raise RuntimeError(f"{url} returned HTTP {res.status}")
        return res.read()


def fetch_text(url, timeout=20):
    raw = fetch_bytes(url, timeout=timeout)
    return raw.decode("utf-8", errors="ignore")


def fetch_json(url, timeout=25):
    """Fetch JSON — curl first (see fetch_bytes), urllib fallback."""
    try:
        raw = fetch_bytes(url, timeout=timeout)
        return json.loads(raw.decode("utf-8", errors="ignore"))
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


def move_position(lat, lon, direction_deg, speed_kmh, hours):
    """Dead-reckoning: move from (lat, lon) along a heading for a time."""
    if hours <= 0 or speed_kmh is None:
        return round(lat, 3), round(lon, 3)
    dist = speed_kmh * hours
    dlat = dist * math.cos(math.radians(direction_deg)) / 111.0
    dlon = dist * math.sin(math.radians(direction_deg)) / (111.0 * math.cos(math.radians(lat)))
    return round(lat + dlat, 3), round(lon + dlon, 3)


def interpolate_track(track, now):
    """Position on a timed forecast track at `now` (linear interpolation
    between the two bracketing points). None when the track is empty."""
    if not track:
        return None
    pts = []
    for p in track:
        try:
            t = datetime.fromisoformat(p["time"].replace("Z", "+00:00"))
        except (KeyError, ValueError):
            continue
        pts.append((t, float(p["lat"]), float(p["lon"])))
    if not pts:
        return None
    pts.sort(key=lambda x: x[0])
    if now <= pts[0][0]:
        return round(pts[0][1], 3), round(pts[0][2], 3)
    if now >= pts[-1][0]:
        return round(pts[-1][1], 3), round(pts[-1][2], 3)
    for i in range(len(pts) - 1):
        (t0, la0, lo0), (t1, la1, lo1) = pts[i], pts[i + 1]
        if t0 <= now <= t1:
            frac = (now - t0).total_seconds() / (t1 - t0).total_seconds()
            return round(la0 + (la1 - la0) * frac, 3), round(lo0 + (lo1 - lo0) * frac, 3)
    return None


def fetch_imd_storms():
    """Named storms from IMD/RSMC New Delhi homepage warning marquee.

    Returns [{name, category, bulletinUrl}] or None when the page cannot
    be read. The marquee text is e.g. "Severe Cyclonic Storm Kaani over
    West Equatorial Indian Ocean ..." with a link to the bulletin PDF.
    (The old regex required "(Pronounced as" and never matched, so the
    IMD category was silently lost — fixed here.)
    """
    try:
        html = fetch_text(IMD_RSMC_URL, timeout=15)
    except Exception:
        return None
    out, seen = [], set()
    for m in re.finditer(
            r'<a[^>]+href="([^"]+)"[^>]*>\s*'
            r"(Super Cyclonic Storm|Extremely Severe Cyclonic Storm|"
            r"Very Severe Cyclonic Storm|Severe Cyclonic Storm|Cyclonic Storm)"
            r"\s+([A-Z][A-Za-z'’\-]+(?:\s+[A-Z][A-Za-z'’\-]+)?)\s+over\b",
            html):
        name = m.group(3).strip()
        if name.lower() in seen:
            continue
        seen.add(name.lower())
        url = m.group(1)
        if url.startswith("/"):
            url = "https://rsmcnewdelhi.imd.gov.in" + url
        elif not url.startswith("http"):
            url = "https://rsmcnewdelhi.imd.gov.in/" + url
        out.append({"name": name, "category": m.group(2), "bulletinUrl": url})
    return out


def _parse_imd_bulletin_text(text, url):
    """Parse an IMD national bulletin (pdftotext output).

    Returns a dict with bulletin number, issue/centre times (UTC),
    observed centre, movement, and the forecast table as a track.
    Times in the bulletin are IST (UTC+5:30)."""
    if not text or "BULLETIN NO" not in text:
        return None
    out = {"bulletinUrl": url}
    m = re.search(r"NATIONAL BULLETIN NO\.\s*(\d+)\s*\(([^)]+)\)", text)
    if m:
        out["bulletinNo"] = f"{m.group(1)} ({m.group(2)})"
    m = re.search(r"DATED:\s*(\d{1,2})\.(\d{1,2})\.(\d{4})", text)
    day = (int(m.group(1)), int(m.group(2)), int(m.group(3))) if m else None
    m = re.search(r"TIME OF ISSUE:\s*(\d{3,4}) HOURS IST", text)
    if m and day:
        hhmm = m.group(1).zfill(4)
        ist = datetime(day[2], day[1], day[0], int(hhmm[:2]), int(hhmm[2:]),
                       tzinfo=timezone(timedelta(hours=5, minutes=30)))
        out["issuedAt"] = ist.astimezone(timezone.utc)
    m = re.search(
        r"lay centered at (\d{4}) hours IST of today, the \d+th \w+,\s*\n?\s*"
        r"(\d{4}), over the same region, near Latitude ([\d.]+)°N and "
        r"Longitude ([\d.]+)°E", text, re.S)
    if not m:
        m = re.search(
            r"near Latitude ([\d.]+)°N and Longitude ([\d.]+)°E", text)
    if m:
        if len(m.groups()) >= 4:
            hhmm = m.group(1).zfill(4)
            year = int(m.group(2))
            ist = datetime(year, day[1] if day else 12, day[0] if day else 10,
                           int(hhmm[:2]), int(hhmm[2:]),
                           tzinfo=timezone(timedelta(hours=5, minutes=30)))
            out["centreTime"] = ist.astimezone(timezone.utc)
            out["centreLat"], out["centreLon"] = float(m.group(3)), float(m.group(4))
        else:
            out["centreLat"], out["centreLon"] = float(m.group(1)), float(m.group(2))
    m = re.search(r"moved ([\w\-]+wards) with a speed of (\d+)\s*\n?\s*kmph", text)
    if m:
        out["movementDir"] = COMPASS_DEG.get(m.group(1).lower())
        out["movementKmh"] = float(m.group(2))
        out["movementWord"] = m.group(1)
    # Forecast table: "10.12.26/1130  1.6/75.6  105-115 gusting to 125  Severe Cyclonic Storm"
    track = []
    for row in re.finditer(
            r"(\d{2})\.(\d{2})\.(\d{2})/(\d{4})\s+([\d.]+)/([\d.]+)\s+"
            r"(\d+)-(\d+) gusting to (\d+)\s+(.+?)\s*$", text, re.M):
        dd, mo, yy = int(row.group(1)), int(row.group(2)), int(row.group(3))
        hhmm = row.group(4).zfill(4)
        ist = datetime(2000 + yy, mo, dd, int(hhmm[:2]), int(hhmm[2:]),
                       tzinfo=timezone(timedelta(hours=5, minutes=30)))
        track.append({
            "time": iso(ist.astimezone(timezone.utc)),
            "lat": float(row.group(5)), "lon": float(row.group(6)),
            "windMinKmh": int(row.group(7)), "windMaxKmh": int(row.group(8)),
            "gustKmh": int(row.group(9)),
            "category": row.group(10).strip(),
        })
    track.sort(key=lambda p: p["time"])
    if track:
        out["forecastTrack"] = track
    return out if ("centreLat" in out or track) else None


def fetch_imd_bulletin(bulletin_url):
    """Download an IMD bulletin PDF and parse it (needs pdftotext)."""
    if not bulletin_url or not bulletin_url.lower().endswith(".pdf"):
        return None
    if not shutil.which("pdftotext"):
        return None
    try:
        raw = fetch_bytes(bulletin_url, timeout=30)
    except Exception:
        return None
    tmp_pdf = "/tmp/imd-bulletin-now.pdf"
    try:
        with open(tmp_pdf, "wb") as f:
            f.write(raw)
        proc = subprocess.run(["pdftotext", "-layout", tmp_pdf, "-"],
                              capture_output=True, timeout=60)
        if proc.returncode != 0:
            return None
        return _parse_imd_bulletin_text(proc.stdout.decode("utf-8", errors="ignore"),
                                        bulletin_url)
    except Exception:
        return None
    finally:
        try:
            os.remove(tmp_pdf)
        except OSError:
            pass


def _parse_jtwc_latlon(token):
    m = re.match(r"([\d.]+)([NS])\s+([\d.]+)([EW])", token.strip())
    if not m:
        return None
    lat = float(m.group(1)) * (1 if m.group(2) == "N" else -1)
    lon = float(m.group(3)) * (1 if m.group(4) == "E" else -1)
    return round(lat, 3), round(lon, 3)


def _jtwc_time(code, now):
    """JTWC '100600Z' -> datetime (day of current month, UTC)."""
    try:
        day, hh, mm = int(code[:2]), int(code[2:4]), int(code[4:6])
    except ValueError:
        return None
    dt = datetime(now.year, now.month, day, hh, mm, tzinfo=timezone.utc)
    if dt > now + timedelta(days=1):
        # rolled into last month (e.g. warning issued on the 1st, code is the 31st)
        prev = (datetime(now.year, now.month, 1) - timedelta(days=1))
        dt = datetime(prev.year, prev.month, day, hh, mm, tzinfo=timezone.utc)
    return dt


def fetch_jtwc_warnings(now):
    """JTWC tropical-cyclone warnings (plain text, NWS TGFTP mirror).

    Returns {NAME: {...}} with the warning position, the fresher remarks
    position when present, movement, winds and the forecast track."""
    try:
        text = fetch_text(JTWC_WARNING_URL, timeout=20)
    except Exception:
        return {}
    out = {}
    m = re.search(
        r"SUBJ/TROPICAL CYCLONE (\w+) \(([A-Z][A-Z ]+?)\) WARNING NR (\d+)",
        text)
    if not m:
        return {}
    name = m.group(2).strip().title()
    warn = {"warningNo": m.group(3), "source": "JTWC WTIO31 PGTW"}
    m = re.search(r"WARNING POSITION:\s*\n\s*(\d{6})Z --- NEAR ([0-9.]+[NS] [0-9.]+[EW])", text)
    if m:
        warn["anchorTime"] = _jtwc_time(m.group(1), now)
        warn["anchorLatLon"] = _parse_jtwc_latlon(m.group(2))
    m = re.search(r"MOVEMENT PAST SIX HOURS - (\d+) DEGREES AT (\d+) KTS", text)
    if m:
        warn["movementDeg"] = float(m.group(1))
        warn["movementKt"] = float(m.group(2))
        warn["movementKmh"] = round(float(m.group(2)) * KT_TO_KMH, 2)
    m = re.search(r"MAX SUSTAINED WINDS - (\d+) KT, GUSTS (\d+) KT", text)
    if m:
        warn["maxWindKt"] = int(m.group(1))
        warn["gustKt"] = int(m.group(2))
        warn["maxWindKmh"] = round(int(m.group(1)) * KT_TO_KMH, 1)
        warn["gustKmh"] = round(int(m.group(2)) * KT_TO_KMH, 1)
    m = re.search(r"REMARKS:\s*\n(\d{6})Z POSITION NEAR ([0-9.]+[NS] [0-9.]+[EW])", text)
    if m:
        warn["remarksTime"] = _jtwc_time(m.group(1), now)
        warn["remarksLatLon"] = _parse_jtwc_latlon(m.group(2))
    track = []
    for fm in re.finditer(
            r"(\d+)\s+HRS, VALID AT:\s*\n\s*(\d{6})Z --- ([0-9.]+[NS] [0-9.]+[EW])",
            text):
        when = _jtwc_time(fm.group(2), now)
        ll = _parse_jtwc_latlon(fm.group(3))
        if when and ll:
            track.append({"time": iso(when), "lat": ll[0], "lon": ll[1],
                          "hoursAhead": int(fm.group(1))})
    if track:
        warn["forecastTrack"] = track
    out[name] = warn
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

    GDACS geometry is intermittently slow / flaky; curl is tried first
    (see fetch_bytes) and one retry is allowed before giving up. A failed
    fetch must never erase a track an earlier run already got — the caller
    reuses the previous track/cone for the same episode.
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

    # --- IMD names + bulletins first (independent of GDACS) ---
    imd_storms = fetch_imd_storms()
    imd_bulletins = {}
    for s in (imd_storms or []):
        b = fetch_imd_bulletin(s.get("bulletinUrl"))
        if b:
            imd_bulletins[s["name"].lower()] = b

    # --- JTWC warnings (plain text, official, every ~6 h) ---
    jtwc = fetch_jtwc_warnings(now)

    # --- GDACS RSS ---
    try:
        xml = fetch_text(GDACS_RSS_URL, timeout=20)
        if "<rss" not in xml:
            raise RuntimeError("GDACS response was not RSS (firewall rejection page?)")
    except Exception as exc:
        # Keep last known data, flagged stale — never invent, never claim
        # fresh, and never keep a storm whose last advisory is over
        # MAX_AGE_HOURS old: a dead storm must disappear, not freeze.
        kept = []
        for c in (previous or {}).get("cyclones") or []:
            adv = parse_dt(c.get("advisoryTime")) or parse_dt(c.get("updatedAt"))
            if adv and (now - adv).total_seconds() <= MAX_AGE_HOURS * 3600:
                kept.append(c)
        if kept:
            payload = dict(previous)
            payload["cyclones"] = kept
            payload.update({
                "status": "error", "updateFailed": True,
                "checkedAt": checked_at,
                "error": f"GDACS fetch failed: {exc}",
            })
            write(payload)
            print(f"GDACS failed ({exc}); kept {len(kept)} fresh previous cyclone(s), flagged stale.")
            return 0
        payload = {
            "version": 1, "status": "error", "updateFailed": True,
            "checkedAt": checked_at, "generatedAt": checked_at,
            "error": f"GDACS fetch failed: {exc}",
            "source": "GDACS RSS + GDACS geometry API + IMD RSMC New Delhi + JTWC",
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
        # Re-fetch geometry when the episode changed OR the advisory was
        # modified after the stored update (GDACS updates inside one
        # episode — episode-only re-fetching froze the track on 10 Dec).
        prev_updated = parse_dt(prev.get("updatedAt"))
        advisory_newer = bool(
            seed["modified"] and (not prev_updated or seed["modified"] > prev_updated))
        if prev.get("episodeId") == seed["episodeId"] and not advisory_newer \
                and (prev.get("track") or prev.get("cone")):
            geo = {}  # same advisory, track/cone already stored — reuse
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

        track = geo.get("track") or prev.get("track") or []
        cone = geo.get("cone") or prev.get("cone") or []
        gdacs_latlon = interpolate_track(track, now)
        centroid = (geo.get("lat"), geo.get("lon")) \
            if geo.get("lat") is not None else (seed["lat"], seed["lon"])

        # --- Position candidates: freshest official observed centre wins.
        # IMD bulletin forecast table (observed centre is its first row);
        # JTWC warning/remarks position extrapolated along stated movement;
        # GDACS track interpolation; GDACS centroid last.
        candidates = {}  # source -> (lat, lon, anchor_time, speed_kmh)
        bulletin = imd_bulletins.get(name.lower())
        if bulletin and bulletin.get("forecastTrack"):
            pos = interpolate_track(bulletin["forecastTrack"], now)
            if pos:
                candidates["imd-bulletin"] = (
                    pos[0], pos[1],
                    bulletin.get("centreTime") or bulletin.get("issuedAt"),
                    bulletin.get("movementKmh"))
        jw = jtwc.get(name)
        if jw:
            anchor = None
            if jw.get("remarksLatLon") and jw.get("remarksTime"):
                anchor = (jw["remarksTime"], jw["remarksLatLon"])
            elif jw.get("anchorLatLon") and jw.get("anchorTime"):
                anchor = (jw["anchorTime"], jw["anchorLatLon"])
            if anchor and jw.get("movementDeg") is not None and jw.get("movementKmh"):
                hours = (now - anchor[0]).total_seconds() / 3600.0
                if 0 <= hours <= 12:
                    la, lo = move_position(anchor[1][0], anchor[1][1],
                                           jw["movementDeg"], jw["movementKmh"], hours)
                    candidates["jtwc-warning"] = (la, lo, anchor[0], jw["movementKmh"])
        if gdacs_latlon:
            candidates["gdacs-track"] = (
                gdacs_latlon[0], gdacs_latlon[1],
                geo.get("advisoryTime") and parse_dt(geo["advisoryTime"]),
                travel_speed_kmh(track, now))
        if centroid[0] is not None:
            candidates["gdacs-centroid"] = (
                round(centroid[0], 3), round(centroid[1], 3),
                geo.get("advisoryTime") and parse_dt(geo["advisoryTime"]),
                None)

        # Priority: IMD bulletin, then JTWC, then GDACS track, then centroid.
        # (The IMD table already embeds its observed centre, and it agreed
        # with independent live trackers on 10 Dec 2026; JTWC is the next
        # freshest official observation.)
        position_source, lat, lon, anchor_time, speed = None, None, None, None, None
        for src in ("imd-bulletin", "jtwc-warning", "gdacs-track", "gdacs-centroid"):
            if src in candidates:
                position_source = src
                lat, lon, anchor_time, speed = candidates[src]
                break
        if lat is None:
            lat, lon = seed["lat"], seed["lon"]
            position_source = "gdacs-rss"

        # Category / winds from the winning source's own table where possible.
        entry = {
            "id": seed["eventId"],
            "name": name, "named": named,
            "category": category,
            "peakWindKmh": peak,
            "alertLevel": seed["alertLevel"],
            "lat": lat, "lon": lon,
            "positionSource": position_source,
            "advisoryTime": geo.get("advisoryTime") or iso(seed["toDate"]),
            "updatedAt": geo.get("updatedAt") or iso(seed["modified"]),
            "episodeId": seed["episodeId"],
            "reportUrl": seed["reportUrl"],
            "track": track, "cone": cone,
        }
        if "gdacs-track" in candidates:
            entry["gdacsLat"] = candidates["gdacs-track"][0]
            entry["gdacsLon"] = candidates["gdacs-track"][1]
        if "jtwc-warning" in candidates:
            entry["jtwcLat"] = candidates["jtwc-warning"][0]
            entry["jtwcLon"] = candidates["jtwc-warning"][1]
            entry["jtwcWarningNo"] = jw.get("warningNo")
            if jw.get("forecastTrack"):
                entry["jtwcTrack"] = jw["forecastTrack"]
        if bulletin:
            entry["imdBulletinNo"] = bulletin.get("bulletinNo")
            entry["imdBulletinUrl"] = bulletin.get("bulletinUrl")
            if bulletin.get("issuedAt"):
                entry["imdBulletinIssuedAt"] = iso(bulletin["issuedAt"])
            if bulletin.get("centreTime"):
                entry["imdCentreTime"] = iso(bulletin["centreTime"])
                entry["imdCentreLat"] = bulletin.get("centreLat")
                entry["imdCentreLon"] = bulletin.get("centreLon")
            if bulletin.get("forecastTrack"):
                entry["imdTrack"] = bulletin["forecastTrack"]
                # The displayed track follows the winning position source,
                # so the marker sits on the line the map draws.
                if position_source == "imd-bulletin":
                    entry["track"] = bulletin["forecastTrack"]
                    entry["gdacsTrack"] = track
                # Category / winds from the IMD table row bracketing now.
                row = None
                rows = bulletin["forecastTrack"]
                for i, r in enumerate(rows):
                    rt = datetime.fromisoformat(r["time"].replace("Z", "+00:00"))
                    if rt <= now and (i == len(rows) - 1 or
                            datetime.fromisoformat(rows[i + 1]["time"].replace("Z", "+00:00")) > now):
                        row = r
                        break
                if row is None and rows:
                    row = rows[0] if now < datetime.fromisoformat(rows[0]["time"].replace("Z", "+00:00")) else rows[-1]
                if row:
                    entry["category"] = row["category"]
                    entry["peakWindKmh"] = round((row["windMinKmh"] + row["windMaxKmh"]) / 2, 1)
                    entry["windRangeKmh"] = [row["windMinKmh"], row["windMaxKmh"]]
                    entry["gustWindKmh"] = row["gustKmh"]
                    entry["advisoryTime"] = row["time"]
            if bulletin.get("movementKmh"):
                entry["travelSpeedKmh"] = round(bulletin["movementKmh"], 2)
                entry["travelSpeedSource"] = "imd-bulletin"
        if jw and position_source == "jtwc-warning":
            entry["peakWindKmh"] = jw.get("maxWindKmh") or peak
            entry["gustWindKmh"] = jw.get("gustKmh")
            entry["advisoryTime"] = iso(jw.get("anchorTime")) if jw.get("anchorTime") else entry["advisoryTime"]
        if "travelSpeedKmh" not in entry:
            entry["travelSpeedKmh"] = speed if speed is not None else travel_speed_kmh(entry["track"], now)
            entry["travelSpeedSource"] = position_source
        entry["distanceKmToHulhumale"] = round(haversine_km(lat, lon, HOME_LAT, HOME_LON), 1)
        ca_km, ca_time = closest_approach(entry["track"], now)
        entry["closestApproachKm"] = ca_km
        entry["closestApproachTime"] = ca_time
        cyclones.append(entry)

    # Dissipated-remnant gate: below tropical-storm strength (63 km/h)
    # AND no advisory for 12 h = the storm is gone, whatever GDACS
    # iscurrent says. (Kaani, 12 Dec 2026: 46 km/h, advisory 34 h old,
    # still listed — Kodi: "whats cyclone kaani doing in map".)
    alive = []
    for c in cyclones:
        adv = parse_dt(c.get("advisoryTime")) or parse_dt(c.get("updatedAt"))
        peak = c.get("peakWindKmh")
        if (isinstance(peak, (int, float)) and peak < 63 and adv
                and (now - adv).total_seconds() > 12 * 3600):
            print(f"Dropped dissipated {c['name']}: peak {peak} km/h, "
                  f"last advisory {c.get('advisoryTime')}.")
            continue
        alive.append(c)
    cyclones = alive

    payload = {
        "version": 1,
        "status": "ok", "updateFailed": False,
        "checkedAt": checked_at, "generatedAt": checked_at,
        "error": None,
        "source": "IMD RSMC New Delhi bulletin + JTWC warning + GDACS RSS + GDACS geometry API",
        "cyclones": cyclones,
    }
    write(payload)
    print(f"OK: {len(cyclones)} cyclone(s): " +
          ", ".join(f"{c['name']} ({c['lat']}, {c['lon']}, {c.get('positionSource')}, "
                    f"peak {c['peakWindKmh']} km/h, "
                    f"{c['distanceKmToHulhumale']} km from Hulhumale)" for c in cyclones)
          or "none active in region")
    return 0


if __name__ == "__main__":
    sys.exit(main())
