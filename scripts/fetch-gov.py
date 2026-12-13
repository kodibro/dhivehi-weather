#!/usr/bin/env python3
"""Fetch live government / official data for Kodi's Weather App (GitHub Pages).

Companion to scripts/fetch-cyclone.py (GDACS + IMD -> data/cyclone.json).
This script fetches everything else the full app has, server-side in
GitHub Actions (where CORS / bot blocks do not apply), and writes two
same-origin JSON files the static page reads:

  data/gov.json   MMS CAP alerts, bridge status, atoll alerts, dispatches,
                  severity timeline, island conditions, 3-hourly + multi-day
                  forecast, 24h rainfall
  data/news.json  Maldivian news headlines + official X posts

Honesty rules (same as the full app):
  - MMS alert level / areas / valid times come ONLY from the official
    MMS CAP feed (https://cap.meteorology.gov.mv/rss/alerts/). Never
    invented, never guessed. If the feed cannot be read, the previous
    JSON is kept and flagged stale (status "error").
  - Atoll "worst hour / peak gust / rain" are MODEL-DERIVED (Open-Meteo
    forecast for the atoll centre + cyclone track distance), labelled as
    such in the JSON and on the page. They are not official MMS figures.
  - The bridge is CLOSED only when live Hulhumale wind actually reaches
    40 mph (64.37 km/h). Below that the page shows how far below.
  - News: only items actually returned by each outlet's RSS feed.
    Outlets whose feed is 404/403 are recorded as unavailable, never
    faked. X: syndication usually 429s — recorded as unavailable.
  - If any source fails, keep the last good value, flag it stale with
    its age, and never present old data as fresh.

Stdlib only. Usage: python3 scripts/fetch-gov.py [--out-dir data]
"""
import json
import math
import os
import re
import sys
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta

UA = {"User-Agent": "KodisWeather-GitHubPages/1.1 (+https://github.com/kodibro/kodis-weather)"}
CAP_RSS = "https://cap.meteorology.gov.mv/rss/alerts/"
HOME_LAT, HOME_LON = 4.21, 73.53
BRIDGE_LIMIT_MPH = 40.0
BRIDGE_LIMIT_KMH = 64.37

ATOLLS = [  # north -> south, approximate centres
    ("Haa Alif", 6.90, 73.00), ("Haa Dhaalu", 6.60, 73.00),
    ("Shaviyani", 6.20, 73.10), ("Noonu", 5.80, 73.30),
    ("Raa", 5.60, 72.90), ("Baa", 5.10, 73.00),
    ("Lhaviyani", 5.40, 73.50), ("Kaafu", 4.30, 73.50),
    ("Alif Alif", 4.00, 72.90), ("Alif Dhaalu", 3.70, 72.90),
    ("Vaavu", 3.40, 73.50), ("Meemu", 3.10, 73.50),
    ("Faafu", 3.10, 73.00), ("Dhaalu", 2.90, 73.00),
    ("Thaa", 2.40, 73.20), ("Laamu", 2.00, 73.40),
    ("Gaafu Alif", 0.70, 73.40), ("Gaafu Dhaalu", 0.30, 73.20),
    ("Gnaviyani", -0.30, 73.40), ("Addu", -0.60, 73.20),
]
ISLANDS = [("Male", "Kaafu Atoll", 4.18, 73.51),
           ("Kulhudhuffushi", "Haa Dhaalu Atoll", 6.62, 73.07),
           ("Laamu Gan", "Laamu Atoll", 1.92, 73.55),
           ("Thinadhoo", "Gaafu Dhaalu Atoll", 0.53, 73.00),
           ("Fuvahmulah", "Gnaviyani Atoll", -0.30, 73.43),
           ("Addu City", "Addu Atoll", -0.64, 73.17)]
HOTLINES = [
    ("NDMA (emergency)", "115"), ("Fire", "118"), ("Ambulance", "102"),
    ("Coast Guard", "191"), ("Male City Council", "1622"),
    ("HDC", "1516"), ("Maldivian Red Crescent", "1425"),
    ("NDMA (office)", "3333456"), ("Police", "119"),
    ("STELCO (electricity)", "104"), ("MWSC (water)", "105"),
    ("WAMCO (waste)", "1666"), ("FDC (housing)", "3345500"),
    ("National Ambulance", "100"), ("ADK Ambulance", "1440"),
    ("Child and Social Services", "1412"),
]
NEWS_FEEDS = [
    ("Sun Online", "https://sun.mv/feed"),
    ("Mihaaru", "https://mihaaru.com/feed"),
    ("The Edition", "https://edition.mv/feed"),
    ("Raajje.mv", "https://raajje.mv/feed"),
    ("Adhadhu", "https://adhadhu.com/feed"),
    ("Dhiyares", "https://dhiyares.com/feed"),
    ("Dhauru", "https://dhauru.com/feed"),
    ("VOICE", "https://voice.mv/feed"),
    ("Dhuvas", "https://dhuvas.mv/feed"),
]
X_ACCOUNTS = ["MetMaldives", "NDMAmv"]


def fetch_text(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as res:
        if res.status != 200:
            raise RuntimeError(f"HTTP {res.status}")
        return res.read().decode("utf-8", errors="ignore")


def fetch_json(url, timeout=25):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as res:
        if res.status != 200:
            raise RuntimeError(f"HTTP {res.status}")
        return json.loads(res.read().decode("utf-8", errors="ignore"))


def iso(dt):
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z") if dt else None


def parse_dt(value):
    if not value:
        return None
    value = value.strip()
    for fmt in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M:%S",
                "%a, %d %b %Y %H:%M:%S %z", "%a, %d %b %Y %H:%M:%S GMT"):
        try:
            d = datetime.strptime(value, fmt)
            return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    try:
        d = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def haversine_km(lat1, lon1, lat2, lon2):
    r = math.radians
    dlat, dlon = r(lat2 - lat1), r(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(dlon / 2) ** 2
    return 6371.0 * 2 * math.asin(min(1.0, math.sqrt(a)))


def level_of(headline):
    h = (headline or "").lower()
    if "red" in h:
        return "Red"
    if "orange" in h:
        return "Orange"
    if "yellow" in h or "advisory" in h:
        return "Yellow"
    if "white" in h:
        return "White"
    if "green" in h or "cancel" in h:
        return "Green"
    return None


LEVEL_RANK = {"White": 1, "Green": 0, "Yellow": 2, "Orange": 3, "Red": 4}


def fetch_cap_alerts():
    """Official MMS CAP alerts, with area/onset/expires from each CAP XML."""
    xml = fetch_text(CAP_RSS, timeout=20)
    root = ET.fromstring(xml)
    items = []
    for it in root.iter("item"):
        def txt(tag):
            el = it.find(tag)
            return el.text.strip() if el is not None and el.text else None
        title, link, desc, pub = txt("title"), txt("link"), txt("description"), txt("pubDate")
        alert = {"headline": title, "level": level_of(title),
                 "description": desc, "issuedAt": iso(parse_dt(pub)),
                 "url": link, "area": None, "onset": None, "expires": None,
                 "event": None, "severity": None}
        if link:
            try:
                cap = fetch_text(link, timeout=12)
                cap_root = ET.fromstring(re.sub(r"<\?xml-stylesheet[^?]*\?>", "", cap))
                ns = {"c": "urn:oasis:names:tc:emergency:cap:1.2"}
                info = cap_root.find("c:info", ns)
                if info is not None:
                    def itxt(tag):
                        el = info.find(f"c:{tag}", ns)
                        return el.text.strip() if el is not None and el.text else None
                    alert["event"] = itxt("event")
                    alert["severity"] = itxt("severity")
                    alert["onset"] = iso(parse_dt(itxt("onset") or itxt("effective")))
                    alert["expires"] = iso(parse_dt(itxt("expires")))
                    area = info.find("c:area", ns)
                    if area is not None:
                        d = area.find("c:areaDesc", ns)
                        alert["area"] = d.text.strip() if d is not None and d.text else None
                        poly = area.find("c:polygon", ns)
                        if poly is not None and poly.text:
                            lats = [float(p.split(",")[0]) for p in poly.text.split()
                                    if "," in p]
                            if lats:
                                alert["latMin"], alert["latMax"] = min(lats), max(lats)
            except Exception:
                pass
        items.append(alert)
        if len(items) >= 10:
            break
    return items


def openmeteo_forecast(lat, lon, days=7, past_days=1):
    url = ("https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s"
           "&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,"
           "wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl"
           "&hourly=temperature_2m,precipitation,precipitation_probability,"
           "wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code"
           "&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,"
           "precipitation_probability_max,wind_speed_10m_max"
           "&forecast_days=%d&past_days=%d&timezone=Indian%%2FMaldives"
           % (lat, lon, days, past_days))
    return fetch_json(url, timeout=25)


def main():
    out_dir = "data"
    if "--out-dir" in sys.argv:
        out_dir = sys.argv[sys.argv.index("--out-dir") + 1]
    os.makedirs(out_dir, exist_ok=True)
    now = datetime.now(timezone.utc)
    checked = iso(now)

    def load_prev(name):
        p = os.path.join(out_dir, name)
        try:
            with open(p, encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None

    def write(name, payload):
        p = os.path.join(out_dir, name)
        tmp = p + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False,
                      default=lambda o: iso(o) if isinstance(o, datetime) else str(o))
            f.write("\n")
        os.replace(tmp, p)

    # ---------- gov.json ----------
    gov_prev = load_prev("gov.json")
    errors = []
    try:
        alerts = fetch_cap_alerts()
    except Exception as exc:
        errors.append(f"CAP feed failed: {exc}")
        alerts = None
    if alerts is None:
        if gov_prev:
            payload = dict(gov_prev)
            payload.update({"status": "error", "updateFailed": True,
                            "checkedAt": checked, "error": "; ".join(errors)})
            write("gov.json", payload)
            print("CAP failed; kept previous gov.json, flagged stale.")
        else:
            write("gov.json", {"version": 1, "status": "error", "updateFailed": True,
                               "checkedAt": checked, "generatedAt": checked,
                               "error": "; ".join(errors), "alerts": [], "atolls": [],
                               "hotlines": HOTLINES})
            print("CAP failed; no previous gov.json, wrote empty error payload.")
        # news still attempted below
    else:
        # Highest active alert (by level, then newest) = NOW IN EFFECT.
        active = [a for a in alerts if a.get("expires") and
                  parse_dt(a["expires"]) and parse_dt(a["expires"]) > now]
        active = active or alerts[:1]
        def rank(a):
            return (LEVEL_RANK.get(a.get("level") or "", 0),
                    a.get("issuedAt") or "")
        top = max(active, key=rank) if active else None

        # Hulhumale current + hourly (bridge + severity + 3-hourly).
        try:
            home = openmeteo_forecast(HOME_LAT, HOME_LON, days=7, past_days=3)
            h_cur = home.get("current") or {}
            h_hourly = home.get("hourly") or {}
            h_daily = home.get("daily") or {}
        except Exception as exc:
            errors.append(f"Open-Meteo home failed: {exc}")
            home, h_cur, h_hourly, h_daily = {}, {}, {}, {}
        wind_kmh = h_cur.get("wind_speed_10m")
        wind_mph = round(wind_kmh * 0.621371, 2) if isinstance(wind_kmh, (int, float)) else None
        gust_kmh = h_cur.get("wind_gusts_10m")
        bridge_closed = bool(wind_mph is not None and wind_mph >= BRIDGE_LIMIT_MPH)
        # Next time wind reaches 40 mph in the next 48h.
        bridge_next = None
        times = h_hourly.get("time") or []
        speeds = h_hourly.get("wind_speed_10m") or []
        for i, (tt, sp) in enumerate(zip(times, speeds)):
            t = parse_dt(tt)
            if t and t >= now and isinstance(sp, (int, float)) and sp * 0.621371 >= BRIDGE_LIMIT_MPH:
                bridge_next = tt
                break

        # Cyclone track for atoll distance (reuse data/cyclone.json).
        # Freshness gates so a dead storm never leaks into gov.json:
        # the feed must have been checked within 6 h, the storm must
        # still be at tropical-storm strength (>=63 km/h) with an
        # advisory under 24 h old. (Before: the "kaani" track was
        # preferred by name with no age check, so dissipated Kaani
        # kept producing atoll distances days after it died.)
        track = []
        try:
            with open(os.path.join(out_dir, "cyclone.json"), encoding="utf-8") as f:
                cyc = json.load(f)
            def _dt(v):
                try:
                    return datetime.fromisoformat(str(v).replace("Z", "+00:00"))
                except Exception:
                    return parse_dt(v)
            cyc_checked = _dt(cyc.get("checkedAt"))
            if cyc_checked and (now - cyc_checked).total_seconds() <= 6 * 3600:
                for c in cyc.get("cyclones") or []:
                    adv = _dt(c.get("advisoryTime")) or _dt(c.get("updatedAt"))
                    peak = c.get("peakWindKmh")
                    if (isinstance(peak, (int, float)) and peak >= 63 and adv
                            and (now - adv).total_seconds() <= 24 * 3600
                            and c.get("track")):
                        track = c["track"]
                        break
        except Exception:
            track = []

        atolls = []
        for name, alat, alon in ATOLLS:
            # Official level: any active CAP alert whose polygon covers this atoll.
            lvl, lvl_src = None, None
            for a in active:
                if a.get("level") and a.get("latMin") is not None and a.get("latMax") is not None:
                    if a["latMin"] - 0.2 <= alat <= a["latMax"] + 0.2:
                        if lvl is None or LEVEL_RANK.get(a["level"], 0) > LEVEL_RANK.get(lvl, 0):
                            lvl, lvl_src = a["level"], a.get("headline")
            # Model-derived worst hour / peak gust / rain (next 48h).
            worst, peak_gust, rain48 = None, None, None
            try:
                f = openmeteo_forecast(alat, alon, days=3, past_days=0)
                hh, gg, pp = f["hourly"]["time"], f["hourly"]["wind_gusts_10m"], f["hourly"]["precipitation"]
                idx = [i for i, tt in enumerate(hh) if parse_dt(tt) and parse_dt(tt) >= now][:48]
                if idx:
                    bi = max(idx, key=lambda i: gg[i] or 0)
                    worst, peak_gust = hh[bi], gg[bi]
                    rain48 = round(sum(pp[i] or 0 for i in idx), 2)
            except Exception as exc:
                errors.append(f"atoll {name} forecast failed: {exc}")
            dist = None
            if track:
                dist = round(min(haversine_km(alat, alon, p["lat"], p["lon"]) for p in track), 1)
            atolls.append({"name": name, "lat": alat, "lon": alon,
                           "alertLevel": lvl, "alertSource": lvl_src,
                           "worstHour": worst, "peakGustKmh": peak_gust,
                           "rain48mm": rain48, "cycloneTrackKm": dist,
                           "derivedNote": "Worst hour / peak gust / rain are Open-Meteo model forecast, not official MMS figures."})

        # Severity timeline Dec 7-14 (model-derived from Hulhumale hourly).
        severity = []
        if times:
            for day in range(7, 15):
                ds = [i for i, tt in enumerate(times) if parse_dt(tt) and parse_dt(tt).day == day
                      and parse_dt(tt).month == 12]
                if not ds:
                    continue
                g = max((h_hourly.get("wind_gusts_10m") or [0])[i] or 0 for i in ds)
                r = round(sum((h_hourly.get("precipitation") or [0])[i] or 0 for i in ds), 1)
                score = round(min(100, g / 1.3))
                severity.append({"date": f"2026-12-{day:02d}", "score": score,
                                 "peakGustKmh": round(g, 2), "rainMm": r,
                                 "note": "Model-derived severity guide (Open-Meteo), not an official MMS score."})

        # Island conditions.
        islands = []
        for name, atoll, ilat, ilon in ISLANDS:
            try:
                f = openmeteo_forecast(ilat, ilon, days=6, past_days=0)
                cur, hh = f.get("current") or {}, f.get("hourly") or {}
                dd = f.get("daily") or {}
                table = []
                for i, dt in enumerate(dd.get("time") or []):
                    table.append({"date": dt,
                                  "maxGustKmh": (dd.get("wind_speed_10m_max") or [None])[i],
                                  "rainMm": (dd.get("precipitation_sum") or [None])[i]})
                islands.append({"name": name, "atoll": atoll, "lat": ilat, "lon": ilon,
                                "windKmh": cur.get("wind_speed_10m"),
                                "gustKmh": cur.get("wind_gusts_10m"),
                                "directionDeg": cur.get("wind_direction_10m"),
                                "pressureHpa": cur.get("pressure_msl"),
                                "tempC": cur.get("temperature_2m"),
                                "table5day": table})
            except Exception as exc:
                errors.append(f"island {name} failed: {exc}")
                islands.append({"name": name, "atoll": atoll, "lat": ilat, "lon": ilon,
                                "windKmh": None, "table5day": []})

        # 3-hourly (8 slots) + multi-day outlook, Hulhumale.
        slots = []
        if times:
            start = next((i for i, tt in enumerate(times) if parse_dt(tt) and parse_dt(tt) >= now), 0)
            for i in range(start, min(start + 24, len(times)), 3):
                slots.append({"time": times[i],
                              "tempC": (h_hourly.get("temperature_2m") or [None])[i],
                              "windKmh": (h_hourly.get("wind_speed_10m") or [None])[i],
                              "directionDeg": (h_hourly.get("wind_direction_10m") or [None])[i],
                              "humidityPct": None,
                              "rainMm": (h_hourly.get("precipitation") or [None])[i],
                              "code": (h_hourly.get("weather_code") or [None])[i]})
        outlook = []
        for i, dt in enumerate(h_daily.get("time") or []):
            outlook.append({"date": dt,
                            "tmaxC": (h_daily.get("temperature_2m_max") or [None])[i],
                            "tminC": (h_daily.get("temperature_2m_min") or [None])[i],
                            "windMaxKmh": (h_daily.get("wind_speed_10m_max") or [None])[i],
                            "rainMm": (h_daily.get("precipitation_sum") or [None])[i]})

        # 24h rainfall, Hulhumale (past 24h of hourly precipitation).
        rain24 = None
        if times:
            past = [(parse_dt(tt), (h_hourly.get("precipitation") or [0])[i] or 0)
                    for i, tt in enumerate(times) if parse_dt(tt)]
            rain24 = round(sum(v for t, v in past if t and now - timedelta(hours=24) <= t <= now), 2)

        payload = {
            "version": 1, "status": "error" if errors else "ok",
            "updateFailed": bool(errors), "checkedAt": checked, "generatedAt": checked,
            "error": "; ".join(errors) if errors else None,
            "source": "MMS CAP feed (official) + Open-Meteo forecast (model-derived parts labelled)",
            "nowInEffect": ({
                "level": top.get("level"), "headline": top.get("headline"),
                "description": top.get("description"), "area": top.get("area"),
                "onset": top.get("onset"), "expires": top.get("expires"),
                "issuedAt": top.get("issuedAt"), "url": top.get("url"),
            } if top else None),
            "alerts": alerts,
            "bridge": {"windKmh": wind_kmh, "windMph": wind_mph,
                       "gustKmh": gust_kmh, "limitMph": BRIDGE_LIMIT_MPH,
                       "limitKmh": BRIDGE_LIMIT_KMH, "closed": bridge_closed,
                       "nextReach40mph": bridge_next,
                       "note": "Sinamale Bridge and highway close to general traffic when Male/Hulhumale wind reaches 40 mph (official MNDF threshold)."},
            "atolls": atolls,
            "severityTimeline": severity,
            "islands": islands,
            "forecast3h": {"slots": slots,
                           "note": "Open-Meteo forecast — MMS publishes no structured 3-hourly feed."},
            "outlook": outlook,
            "rain24mm": rain24,
            "hotlines": [{"name": n, "number": num} for n, num in HOTLINES],
            "volunteer": [
                {"name": "Hadhunmathi Gan Council", "note": "Island Council volunteer registration"},
                {"name": "Maldivian Red Crescent", "note": "Join the Red Crescent volunteer network", "url": "https://www.redcrescent.org.mv/"},
                {"name": "MNUSU Emergency Response Volunteer", "note": "Student Union emergency response volunteer signup"}],
            "trackers": [
                {"name": "MV Kaani Telegram", "url": "https://t.me/mvkaani"},
                {"name": "kaani.live — Cyclone Tracker", "url": "https://kaani.live"},
                {"name": "Zoom Earth — Satellite", "url": "https://zoom.earth/"},
                {"name": "Raalhu — Storm", "url": "https://zubba02.github.io/raalhu-web/storm.html"},
                {"name": "Kaani — Storm-Watch Cameras (Dhiraagu)", "url": "https://kaani.io/"},
                {"name": "YKH Labs — Kaani Tracker", "url": "https://kaani.labs.yookkoh.com"},
                {"name": "Maldives Storm Prep (bilingual sheet)", "url": "https://kaani.aslu.fyi/#services"}],
        }
        write("gov.json", payload)
        print(f"OK gov.json: {len(alerts)} CAP alerts, top level "
              f"{top.get('level') if top else 'none'}, bridge wind "
              f"{wind_mph} mph (closed={bridge_closed}), {len(atolls)} atolls, "
              f"{len(islands)} islands, errors={len(errors)}")

    # ---------- news.json ----------
    news_prev = load_prev("news.json")
    sources, items = [], []
    for name, url in NEWS_FEEDS:
        try:
            xml = fetch_text(url, timeout=15)
            root = ET.fromstring(xml)
            found = []
            for it in root.iter("item"):
                def txt(tag):
                    el = it.find(tag)
                    return el.text.strip() if el is not None and el.text else None
                found.append({"source": name, "title": txt("title"),
                              "url": txt("link"), "publishedAt": iso(parse_dt(txt("pubDate")))})
            if not found:  # Atom?
                for e in root.iter("{http://www.w3.org/2005/Atom}entry"):
                    t = e.find("{http://www.w3.org/2005/Atom}title")
                    l = e.find("{http://www.w3.org/2005/Atom}link")
                    p = e.find("{http://www.w3.org/2005/Atom}published")
                    found.append({"source": name,
                                  "title": t.text.strip() if t is not None and t.text else None,
                                  "url": l.get("href") if l is not None else None,
                                  "publishedAt": iso(parse_dt(p.text if p is not None else None))})
            found = [f for f in found if f.get("title")][:6]
            sources.append({"name": name, "status": "ok", "count": len(found)})
            items.extend(found)
        except Exception as exc:
            sources.append({"name": name, "status": "unavailable",
                            "error": str(exc)[:120], "count": 0})
    # X: syndication timeline (usually 429) — never invent posts.
    x_posts, x_status = [], "unavailable"
    for acct in X_ACCOUNTS:
        try:
            d = fetch_json(f"https://cdn.syndication.twimg.com/timeline/profile?"
                           f"screen_name={acct}&limit=5", timeout=12)
            for p in d.get("body", []) if isinstance(d, dict) else []:
                x_posts.append({"account": acct, "text": p.get("text"),
                                "time": p.get("created_at"),
                                "url": f"https://x.com/{acct}/status/{p.get('id_str')}"})
            if x_posts:
                x_status = "ok"
        except Exception as exc:
            x_status = f"unavailable: {str(exc)[:100]}"
    items.sort(key=lambda x: x.get("publishedAt") or "", reverse=True)
    write("news.json", {"version": 1, "status": "ok", "checkedAt": checked,
                        "generatedAt": checked, "sources": sources,
                        "items": items[:60], "x": {"status": x_status, "posts": x_posts[:10]}})
    print(f"OK news.json: {len(items)} items from {len([s for s in sources if s['status']=='ok'])}/"
          f"{len(sources)} feeds; X: {x_status}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
