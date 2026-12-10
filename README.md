# Kodi's Weather App — Free GitHub Pages Version

**GitHub v1.0.0** · static site, no server, free to host.

## What this is

A static (HTML/CSS/JS only) version of Kodi's Weather App that runs entirely
in the browser and can be hosted **free on GitHub Pages**, like Raalhu's site.
Live weather is fetched directly in the browser from Open-Meteo (CORS `*`).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app — search, current conditions, rain 48h, hourly, forecast map, cyclone watch, sea, 10-day outlook |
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
   drag in `index.html`, `logo.webp` and `MV_Faseyha.otf` (and this README if
   you want it). Click **Commit changes**.
4. **Turn on Pages** — repo **Settings → Pages** (left sidebar). Under
   **Build and deployment → Source** choose **Deploy from a branch**, branch
   **main**, folder **/ (root)**. Click **Save**.
5. Wait about 1 minute. Your free link is:

   **`https://<your-username>.github.io/<repo-name>/`**

   e.g. `https://kodi.github.io/kodis-weather/` — open it on any phone or PC,
   no install, no account.

6. **Updating:** edit `index.html` (or re-upload a new copy) and commit —
   GitHub Pages redeploys automatically in about a minute. Bump the version
   string `GitHub v1.0.0` in the header/footer of `index.html` when you do.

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
- English + Dhivehi mode, MV Faseyha font bundled. Labels in Dhivehi;
  numbers, units and times in English, units after the number
  ("0.40 mm", "5 PM").
- Forecast map: small region (Maldives / southern India / Sri Lanka /
  nearby Indian Ocean), zoom-out capped to that region, zoom in to streets.
  Rain dots are one small live grid request, cached 30 minutes.
- Background follows the current weather: rain always, darker as the storm
  gets worse, lightning flashes only when there is a real thunderstorm.
- Version label visible in header and footer: **GitHub v1.0.0**.

## What does NOT work here (honest limits)

- **No X posts, no government notices feed, no background refresh while
  closed** — those need a server. The page says so in the footer; nothing
  is faked.
- **Cyclone data:** GDACS blocks direct browser requests, so this page
  shows a plain note and links to GDACS / IMD / MMS instead of inventing a
  storm, position or name. Live cyclone tracking is in the full app.
- **No MMS alert level in-app** — link to the official Met Office instead;
  alert levels are never invented.
- Open-Meteo free limit is 10,000 calls/day per IP. The map grid is cached
  30 minutes and the app never retries a 429.
- This page is not the full app — it is the free, shareable version anyone
  can open from a link.
