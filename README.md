# Kodi's Weather App — Free GitHub Pages Version

**GitHub v1.2.2** · static site, no server, free to host.

## What this is

A static (HTML/CSS/JS only) version of Kodi's Weather App that runs entirely
in the browser and can be hosted **free on GitHub Pages**, like Raalhu's site.
Live weather is fetched directly in the browser from Open-Meteo (CORS `*`).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app — search, current conditions, rain 48h, hourly, forecast map, cyclone watch, sea, 10-day outlook, live cameras |
| `data/` | Live data files refreshed every 15 min by GitHub Actions: `cyclone.json`, `gov.json`, `news.json` (committed by the workflow — see `.github/workflows/`) |
| `.github/workflows/` | GitHub Actions jobs that fetch cyclone / government / news data server-side and commit it into `data/` so the static page can read it |
| `.github/workflows/cyclone.yml` | GitHub Actions workflow — refreshes the cyclone feed every 15 minutes (see below) |
| `scripts/fetch-cyclone.py` | The workflow's fetch script (Python stdlib only) — GDACS RSS + geometry API + IMD/RSMC names → `data/cyclone.json` |
| `data/cyclone.json` | Live cyclone feed, written by the workflow (and shipped with a fresh copy so the page works from the first upload) |
| `leaflet/` | Leaflet 1.9.4 map library, vendored locally (JS + CSS + marker images) so the map works even if a CDN is blocked |
| `logo.webp` | Teal & gold Maldivian logo (option 1, Kodi's pick) |
| `MV_Faseyha.otf` | Dhivehi font, bundled so Dhivehi renders on a PC with no Dhivehi font installed |
| `screenshots/` | Test screenshots (desktop loaded, phone Dhivehi, no-location state) |
| `README.md` | This file |

## Deploy steps (free)

1. **Create a GitHub account** at https://github.com/signup (free) if you don't have one.
2. **Create a new public repository** — click `+` → New repository. Name it e.g.
   `kodis-weather` (any name works). Tick **Public**. Tick **Add a README file**
   if you like. Click **Create repository**.
3. **Upload these files** — on the repo page click **Add file → Upload files**,
   drag in `index.html`, `logo.webp`, `MV_Faseyha.otf`, the `scripts/`
   folder, the `.github/` folder and the `data/` folder (with the generated
   `cyclone.json`, `gov.json` and `news.json` inside — the page reads those
   on first load, before the workflows have run). Click **Commit changes**.
4. **Turn on Pages** — repo **Settings → Pages** (left sidebar). Under
   **Build and deployment → Source** choose **Deploy from a branch**, branch
   **main**, folder **/ (root)**. Click **Save**.
5. Wait about 1 minute. Your free link is:

   **`https://<your-username>.github.io/<repo-name>/`**

   e.g. `https://kodi.github.io/kodis-weather/` — open it on any phone or PC,
   no install, no account.

6. **Updating:** edit `index.html` (or re-upload a new copy) and commit —
   GitHub Pages redeploys automatically in about a minute. Bump the version
   string `GitHub v1.2.2` in the header/footer of `index.html` when you do.
   To keep the cyclone/government/news feeds refreshing, the
   `.github/workflows/` folder must also be in the repo (upload it with git,
   or recreate the workflow files in the repo — the GitHub web uploader
   hides dot-folders).

## Cyclone feed — how it works (new in v1.1.0)

The page cannot fetch GDACS directly — GDACS blocks browser (CORS)
requests. So a GitHub Actions workflow does it server-side, where CORS
does not apply:

1. **`.github/workflows/cyclone.yml`** runs every 15 minutes (cron
   `*/15 * * * *`, plus a manual "Run workflow" button in the Actions tab).
2. It runs **`scripts/fetch-cyclone.py`** (Python stdlib only, no installs):
   GDACS RSS feed → current tropical cyclones in the Indian Ocean region,
   GDACS geometry API → centre, forecast track and uncertainty cone per
   storm, IMD/RSMC New Delhi homepage → the official storm name (a newly
   named storm gets its real name on this very refresh; once named, a
   storm is never dropped back to a number).
3. It writes **`data/cyclone.json`** — name, category, position, peak
   wind, travel speed, distance to Hulhumalé, closest approach + time,
   track points, cone, advisory/updated/checked times — and commits it
   only if it changed.
4. `index.html` fetches that same-origin `data/cyclone.json` and renders
   the Cyclone watch panel, and draws the track + cone on the map.
   The panel shows a live red card per storm, closest first.

**Honesty rules:** if GDACS cannot be reached, the previous
`cyclone.json` is kept and flagged stale (`status: "error"`,
`updateFailed: true`) — the page says plainly the data is old, with its
age. If GDACS answers and no cyclone is active, the file is written
with an empty list and the page says plainly "No active cyclone".
Nothing is ever invented.

**Cost:** free. GitHub Actions is free for public repositories
(unlimited minutes). Each run takes well under a minute.

**Adding the workflow to the repo:** the `.github` folder is hidden,
so GitHub's web "Upload files" button may not take it. Easiest way is
git on a PC:

```bash
git clone https://github.com/<your-username>/kodis-weather.git
cd kodis-weather
# copy these into the repo, keeping the folders:
#   .github/workflows/cyclone.yml
#   scripts/fetch-cyclone.py
#   data/cyclone.json
#   index.html   (the v1.2.0 one)
git add .github scripts data index.html
git commit -m "Add live cyclone feed (GitHub Actions, every 15 min)"
git push
```

No git? Alternative in the browser: repo page → **Add file → Create new
file**, type `.github/workflows/cyclone.yml` as the filename, paste the
contents of that file, commit; repeat for `scripts/fetch-cyclone.py`
(paste its contents). Then upload `data/cyclone.json` and the new
`index.html` with **Add file → Upload files**. Then check the
**Actions** tab — the first run should appear within 15 minutes, or
click the workflow → **Run workflow** to run it now.

## What works here

- GPS first, then approximate IP location, then search — **never silently
  defaults to Hulhumalé**. Hulhumalé is only Kodi's saved home, not the default.
- Every location named worldwide — search, GPS and map tap show the proper
  place name with coordinates underneath.
- Live 9-model consensus from Open-Meteo, counted honestly: Best Match, ECMWF
  IFS, GFS, ICON, JMA, CMA GRAPES, GEM, UKMO, MET Norway. The header lists
  exactly the models that actually returned data — if one is missing it says
  so, never claims 9 when fewer are live. (The full app's 14-model list
  includes server-side models that don't return data to a browser.)
- Rain-call rule: "Raining now" needs at least 2 models agreeing, or one
  model at 1.0 mm+. A single weak signal is "Possible showers — chance, not
  confirmed rain".
- °C/°F and km/h ⇄ mph toggles, remembered on the device.
- English + Dhivehi mode, MV Faseyha font bundled. **Dhivehi is the default on
  first open** — the page is for Kodi's father, who cannot read English.
  Labels in Dhivehi; numbers, units and times in English, units after the
  number ("0.40 mm", "5 PM"). The English button in the top bar switches
  to English and the choice is remembered on the device. Dhivehi text is
  set larger (17px base) so it is easy to read.
- Forecast map: small region (Maldives / southern India / Sri Lanka /
  nearby Indian Ocean), zoom-out capped to that region, zoom in to streets.
  Rain dots are one small live grid request, cached 30 minutes.
- Cyclone watch is live: name, category, position, peak wind, travel
  speed, distance to Hulhumalé, closest approach + time, forecast track
  and cone on the map — refreshed every 15 minutes by GitHub Actions
  into `data/cyclone.json` (see "Cyclone feed" above). If no cyclone is
  active the page says so plainly; if the feed is stale it says so with
  its age.
- **Live cameras, actually in the page (new in v1.2.0): 13 embedded feeds** —
  Hulhumalé first, then Malé, B. Eydhafushi, L. Gan, Adh. Dhangethi (Dhiraagu
  kaani.io HLS, SD, CORS-open), Fuvahmulah Genmiskih Magu / Genmiskih Fanno
  / Fish Market and Hulhumalé Manhattan Grand Hotel (YouTube embeds), plus
  F. Dharanboodhoo Jetty and GDh. Hoandedhdhoo Jetty Cam 03/04/05 (SAR Link
  HLS). Each feed shows its place + island/atoll + coordinates and a live
  weather overlay — temperature, wind speed + direction, gust, rain, updated
  time — fetched live from Open-Meteo for that camera's exact coordinates,
  following the °C/°F and km/h ⇄ mph toggles. A Low data switch shows a
  fresh photo every 5 seconds instead of video. Feeds start only when
  scrolled into view and pause when scrolled away. If a feed goes dark it
  says "Feed unavailable" (with a Retry button) — old footage is never
  looped. kaani.io camera ids are from `https://kaani.io/api/cameras` on
  10 Dec 2026; if a feed dies for good, re-check that endpoint for new ids.
  SkylineWebcams resort cams cannot be embedded (X-Frame-Options
  SAMEORIGIN) and are shown as clearly-labelled external links only.
- Background follows the current weather: rain always, darker as the storm
  gets worse, lightning flashes only when there is a real thunderstorm.
- No version/GitHub label is shown in the header, title or footer any more —
  just the logo + "Kodi's Weather App" (Kodi, 10 Dec 2026: nothing
  GitHub/version where father can see it).

## Current alerts only (v1.2.3)
The MMS CAP feed returns a history of updates, so `data/gov.json` carries
expired and superseded advisories too. The page now shows **only the
alert(s) actually in force right now** — an alert counts only while now is
inside its [onset, expires) window, deduplicated by level+headline+area
(keeping the newest). The same filtered list feeds the alerts card, the
dispatches carousel and the notices list, so no older/expired alert appears
anywhere — not even collapsed. The NOW IN EFFECT banner is also hidden once
its own alert expires. If the feed is stale and every last-known alert has
expired, the panel says so plainly instead of showing old alerts as current.

## Layout (v1.2.4)
- **Island Conditions moved to the bottom** of the page, after News/X, just
  above the footer — all 6 islands and their 5-day gust & rain tables kept.
- **Live wind bar sits directly above the forecast map**, and the **live
  video (cameras) section sits next to the forecast map** — side by side on
  desktop, stacked on phone. The old floating bottom bar is gone; the wind
  readout is the same live mph-first value, the cameras are unchanged, and
  the separate live-video page link stays in the cameras heading.

## Dhivehi clipping fixes (v1.2.4)
- **No text cut off at any edge in Dhivehi mode:** the NOW IN EFFECT banner
  and all alert/notice/dispatch cards wrap (`overflow-wrap`), and the
  English-original block (`.en-only`) is laid out LTR, left-aligned, so
  English sentences wrap cleanly instead of clipping.
- **Dates and times never split:** every date-time ("Thu 10 Dec, 1:00 PM")
  and every number+unit ("20.70 km/h", "4.22, 73.55") sits in a
  `white-space:nowrap` LTR span (`.nw`) — "PM" can never end up alone on a
  line, coordinates never split across lines.
- **Place names never repeat:** `dedupeName()` drops duplicate parts
  ignoring case and accents, so "Malé, Malé, Maldives" becomes
  "Malé, Maldives" (search results, GPS/IP reverse-geocode, map taps).
- **Search pill:** the search input is LTR with a darker placeholder, so the
  English placeholder is never faint or clipped in Dhivehi mode.
- **Big temperature:** `.bigtemp` line-height raised 1 → 1.35 (the 60px Dhivehi
  size needs an 81px line box; at 1.15 the glyphs still overflowed the box by
  6px) so "27.26 °C" can never clip at the bottom.

## What does NOT work here (honest limits)

- **Government alerts, notices, dispatches, atoll map, severity timeline,
  island conditions, hotlines, news** — refreshed every 5 minutes by
  GitHub Actions into `data/gov.json` / `data/news.json`; the page shows
  only alerts actually in force (see "Current alerts only" below).
- Open-Meteo free limit is 10,000 calls/day per IP. The map grid is cached
  30 minutes and the app never retries a 429.
- This page is not the full app — it is the free, shareable version anyone
  can open from a link.

## Dhivehi RTL (v1.2.1)
Dhivehi is right-to-left: the page sets `dir="rtl"` on `<html>` in Dhivehi mode (and `dir="ltr"` in English), switched by `applyLang()`. Labels, headings and sentences flow RTL; every number, unit and time is pinned LTR with `direction:ltr; unicode-bidi:isolate` (`.num` class and `dir="ltr"` spans), so "20.70 km/h", "27.29 °C", "5 PM" and "130.47 mm" always read left-to-right with the unit after the number. The Leaflet map stays LTR. Stat cards are wider (150px min) with a smaller Dhivehi value size (19px) so values don't clip.

## Dhivehi labels (v1.2.2)
In Dhivehi mode every stat-card label is now big and bright (16px, full ink colour, bold) so no number ever stands alone — Feels, Wind Speed, Rain, Humidity, Pressure, Sunrise, Sunset, Wave each have a clear readable Dhivehi label above the value. Stat values wrap instead of being cut off with "...". The "9 of 9 models live" note is pinned LTR, left-aligned, and split over two short lines so it can never clip at either end.
