/* Dhivehi Weather web v1.4.61 — shared by index.html (weather) and fishing.html (fishing). One codebase, no drift. */
"use strict";
/* Dhivehi Weather — GitHub Pages static version v1.4.12 — live background: sky/sea follow live cloud, wind, rain and hourly wave height, like rain / cloud / sea: light OpenStreetMap map base (no dark base), animated sky-and-sea background on the sky canvas, no severity darkening of the page. Full sweep: Dhivehi condition/rain-call/sea/headings, torrential-rain summary, islands 5-day chips: Dhivehi-first block lines, values LTR-isolated; forecast map ported from the live app: hourly rain/wind grid + playback, centre + bottom readouts, satellite/cloud/AQI toggles. v1.3.11: map playback moves the cyclone marker along its track (past + forecast) as the played hour changes, with position/distance/wind at that hour. v1.3.12: distance-to-Hulhumalé readout under the forecast map, auto-updating with playback (closest ~242 km at Fri 11 Dec 06:00 UTC, then growing) and with every cyclone feed refresh, in km + miles with the time it refers to. v1.3.13: no duplicated alert or bridge text — the banner alert (matched by CAP url) is excluded from the alerts card, dispatches and notices, which show a one-line pointer instead; the notices bridge note only appears when the banner is not already showing the bridge box (its 40 mph forecast time moved into the banner box). v1.3.14: removed the Raa Atoll resort-beach feed (a YouTube ambience loop, not a live weather camera) — 14 cameras, 9 weather points. v1.3.15: added Sh. Milandhoo live camera (HLS SD 854x480, CORS *, free to share/rebroadcast) — 15 cameras, 10 weather points. v1.3.16: mobile hourly cards compact (58px, tighter padding) so 5-6 hours fit across a phone — desktop unchanged. v1.3.18: cyclone eye — a rotating spiral with a clear eye at the live position, spin speed follows the wind at that hour (faster when stronger), counter-clockwise north / clockwise south, moves with playback and feed refreshes without restarting the spin; label "Kaani eye". v1.3.17: desktop map/cameras gap 14px→10px, page container 1440px→1800px, map/cameras columns 1.55fr/1fr→1.25fr/1fr so the cameras column fits 2 videos per row — phone layout unchanged. v1.3.19: camera fullscreen is a real toggle — the ⛶ button minimises again, a big ✕ Minimise button shows while fullscreen, tapping the black bars around the video exits, and iPhone falls back to native video fullscreen (Done exits); Escape still works too. v1.3.20: JTWC-style cyclone track - track segments coloured by intensity (TD grey / TS cyan / Cat 1-5 yellow to pink), estimated 34/50/64kt wind-field shading around forecast points, +12h/+24h/+48h forecast markers, and live model-wind station labels (Male / Kadhdhoo / Gan, kt) that follow the played hour; wind-field radii are estimates from forecast wind speed, not official JTWC radii. v1.3.21: camera audit 10 Dec 2026 23:06 MVT — all 14 other cameras verified live (HLS sequences advancing, YouTube isLive true); Manhattan Grand Hotel YouTube stream ended 18:02 MVT, marked dead:true so its tile shows OFFLINE + Retry and never the ended stream's last frame. v1.3.22: blank-map fix — the map card was short while the cameras column is ~8 rows tall, so align-items:start left a huge empty teal void under the map card that read as a blank map; the map card now stretches to the full row height and the map grows to fill it (desktop only, phone unchanged), with a ResizeObserver calling invalidateSize on size changes, a pale #map fallback background, and a plain "tiles not loading" note after 8 failed tiles. v1.3.23: Video badge fix — ● LIVE only on Player API PLAYING event, onError keeps the tile OFFLINE; Retry on a dead stream no longer flips the badge to LIVE. v1.3.24: Kodi — "streach the map and keep videos aranged below" — forecast map is now full width on its own row (560px tall desktop) and Live cameras sit BELOW it in a grid (4 per row wide desktop, 3 desktop, 2 tablet/larger phone, 1 small phone); the side-by-side map/cameras row and the v1.3.22 stretch fix are gone, so the void under the map cannot come back. v1.3.25: bridge wind is LIVE — the page fetches Open-Meteo current wind for Hulhumalé/Malé every 10 minutes (Kodi: "hourly is too long", "10mins") and overrides the gov.json bridge wind, which can sit hours stale; same 40 mph closure rule and motorcycle warnings; gust + live time shown in the wind line. v1.3.26: mobile camera playback fix — HLS now retries with backoff instead of marking OFFLINE on the first dropped segment (phones/tablets showed 6 tiles OFFLINE while PC worked), tap-to-play when autoplay is blocked, and OFFLINE HLS tiles auto-retry while on screen. v1.3.27: place search — the Open-Meteo geocoder does not know atolls, so "laamu" returned "No place found"; a built-in list of all 20 atolls + 27 major islands (approx. centre coords) now resolves locally first, case-insensitive and partial, merged with geocoder results, and still works if the geocoder is down. v1.3.28: alert banner + bridge box moved into the gap under the Rain card (right column, top of page) — Kodi: "can u put that in this gap"; the bridge box now renders at the top even with no live alert, and the notices bridge line is removed so it never appears twice. v1.3.29: map label fix — cyclone "Kaani eye" label uses direction auto so Leaflet flips it inside the map instead of cutting it off as "Kaa…" at the right edge on phones; eye shrinks to 84px on narrow maps; Gan station pill moved left so it no longer sits on the Addu City label (Addu label shifted down 24px for the same reason); Malé pill raised so it clears the "Malé" place label; Kadhdhoo pill moved left/up clear of the "Kaani eye" label; +12/+24/+48h pills also direction auto, and only labelled when on screen (Bertrand's sat off the map edge). v1.3.30: LIVE cyclone — the page now fetches the storm itself (NASA EONET JTWC points, CORS *, primary; JTWC warning text via allorigins proxy, best effort) and merges the live position into the track, so Kaani moves without any manual upload; a live position only wins when its anchor is newer than the file's, EONET extrapolation is capped at 3 h then held and labelled estimated; data/cyclone.json (refreshed 11 Dec 2026 09:02 UTC: Kaani 2.40N 72.40E, 46 km/h) is fallback only. v1.4.0: storm gone — Kodi: "Since the storm is gone .. lets make a normal weather app": cyclone watch panel, cyclone eye/track/wind-field/forecast markers/station labels and the cyclone-distance readout are gone (including the v1.3.30 live EONET/JTWC fetch); the Red alert banner at the top is gone — gov alerts are a normal section showing only alerts inside their [onset, expires) window; no storm factor in the sky background; severity timeline and live-trackers sections removed; gov.json + news.json refreshed 11 Dec 2026 09:06 UTC (current alert: White, strong winds 22–27 mph, Raa–Meemu, valid to 15:00 UTC). v1.4.1: new forecast map colours — Kodi: "make a new forcast map with nice coulours": CartoDB Voyager base (soft green land, rich blue sea), vivid wave wash (teal→sky→blue→violet→magenta→rose), NEW rain wash (pale blue→deep purple for heavy rain) with its own toggle, warm amber wind arrows with white halo, ocean-blue map fallback, teal place pills, legend now shows wave + rain scales. v1.4.2: Voyager base BROKEN live — it serves an "API KEY REQUIRED" watermark tile on every request, so the map was white with no land/sea; base is now OSM Humanitarian tiles (verified HTTP 200, real geography, no key) with plain OSM standard as an automatic fallback after 8 failed tiles; rain wash recoloured to warm radar colours (green→yellow→orange→red) so rain and the cool wave wash are easy to tell apart where they overlap, legend updated to match. v1.4.3: renamed Kodi's Weather App → Dhivehi Weather (title, header, footer, meta; header is Dhivehi މޫސުން in Dhivehi mode, Dhivehi Weather in English mode). v1.4.4: Zoom Earth LOOK (visuals only, our own Open-Meteo data underneath): satellite imagery is the default base (Esri World Imagery, key-free; OSM Humanitarian is the toggle/fallback), rain radar recoloured to Zoom Earth blue->yellow->orange->red->purple, time slider is a dark pill overlaid on the map showing '11 Dec 20:53', gradient Light/Moderate/Heavy/Extreme legend bar + model pill overlaid on the map, place labels are clean white text with a dot (no pills), Chennai + Indian Ocean labels added, home view extended north to 14N so Chennai shows; storm track (red line + intensity-coloured dots) draws only when cyclone.json has a live storm >=63 km/h -- Kaani is dissipated (46 km/h) so no track shows now. v1.4.5: smooth radar — continuous colour ramps (no flat bands), blur + smoothstep edge dissolve (no hard rectangle), sea grid expanded 7x7=49 to 12x10=120 points covering the whole visible region (lat -4..14, lon 64..86) so data fills the map, including wide desktop; grid cache 30->60 min to stay inside the Open-Meteo daily limit. v1.4.6: Kodi — "remove ur map replace this": our Leaflet forecast map is gone (sea grid, rain/wave washes, wind arrows, risk dots, playback, legend, toggles, Leaflet lib) — the Forecast map section is now Kodi's own forecast-map.html embedded as a full-width iframe (Esri ocean/satellite, RainViewer live radar, island fly-to, tap-for-forecast). v1.4.7: Kodi — "delete useless things... make normal weather app": removed atoll alert map, official dispatches, 3-hourly/outlook, gov notices, hotlines/volunteer, sea & tide, 10-day outlook, news, X feed, island conditions, model chips/note, live wind bar, camera intro/sources notes. Kept: current conditions, rain 48h, hourly, Kodi's forecast-map iframe, bridge, live cameras, gov alerts. CRASH FIX (iOS Safari + Brave Android 'something went wrong while displaying this webpage' = out of memory): loadGov() called renderRisk(), deleted with the old map — it threw on every load and every 5-min refresh; off-screen cameras now fully unload (hls.js destroyed, YouTube paused) instead of holding 15 live players; sky animation paints every 3rd frame; floatWind + loadNews timers gone. v1.4.7 repair: the simplify pass had dropped loadGov's closing brace (whole script failed to parse) and the alerts card was missing from the HTML — both restored. Sinamalé Bridge box + highway removed for now (Kodi) — bridgeBox(), loadBridgeWind(), bridge CSS gone. v1.4.8: embedded map width — Kodi's photo showed the map filling only the left half of its box: forecast-map.html #map used width:100vw, which breaks inside an iframe; #map is now position:absolute inset:0 width/height 100%, plus map.invalidateSize() on load/resize so Leaflet re-fills if the iframe is sized after init. Language default — code already defaulted to Dhivehi, but a stored "en" under kw-lang from earlier visits kept reopening the site in English; preference key bumped to kw-lang2 (index + live-video) so everyone opens in Dhivehi once, toggle still remembered after that. Search in Dhivehi mode — Kodi: English city/country search must work in Dhivehi mode: local search now accent-folds (male/mala/Malé all match), a built-in worldwide list (Colombo, London, New York, Dubai…) answers even when the geocoder is down, and the search box is dir=ltr so English typing feels right in RTL mode; the rest of the page stays Dhivehi. v1.4.9: minimal top alert strip — one thin line at the very top, auto-shows from data/gov.json whenever a current MMS alert exists (load + 5-min refresh + tab-visible + Refresh button + language toggle via loadGov), hides when none; Dhivehi-first, level + one short sentence, no duplication with the gov alerts section below. v1.4.10: Kodi picked Windy — the Forecast map iframe is now the Windy embed (Maldives view, radar overlay, free, no key), lazy-loaded so phones don't crash again; Windy logo stays visible inside the embed (required credit) plus a 'Map by Windy' credit line under the map; Kodi's forecast-map.html stays in the repo and 'Open full-screen map' still links to it as fallback. v1.4.11: Kodi — Windy map was flat grey, no satellite: embed switched from radar overlay to satellite overlay (overlay=satellite & product=satellite, verified against real Windy satellite embed URLs), so the default view is satellite imagery with clouds/rain like Zoom Earth; radar is still one tap away in Windy's own in-embed layer switcher; lazy loading and 'Map by Windy' credit unchanged. v1.4.12: Kodi — 'Make those available to user' + 'All modes on windy': a row of mode buttons above the Windy map — Satellite (default), Radar, Wind, Rain, Clouds, Temperature, Waves — tapping one swaps the embed's overlay+product in its URL and reloads the iframe; labels in Dhivehi + English via the page dictionary (new keys radar/waves, Dhivehi wording draft for Kodi to correct). v1.4.13: Kodi — alert strip "too small and dont notice it" + "highlight alerts according to status": strip is bigger/taller (18px bold) and the whole strip is the solid level colour (White white bg dark text / Yellow yellow / Orange orange / Red red white text); gov alert cards are the same level colours. v1.4.14: Green alert support — MMS declared Alert Green (normal weather) 12 Dec 2026 and it did not show: the strip and gov cards had no Green colour rules (Green fell back to the white strip / dark card) and the live data/gov.json was stale. Whole strip + gov card now solid green (#16a34a, white text) like the other levels; Dhivehi level name/meaning, headline and summary patterns and the levels legend now include Green (wording draft for Kodi to correct). v1.4.15: Kodi Dhivehi correction — rainWindow/rainNoWindow wording fixed per his screenshot. v1.4.16: Kodi "update live also" — same fixes as exe: minimise button Dhivehi word corrected to ކުޑަކުރޭ (Kodi confirmed); Manhattan Grand Hotel camera removed (offline more than a day) — 14 cameras; Dhivehi scrambling fixes: gov-age line no longer forced LTR, updated/model line and stale-data date/age values LTR-isolated, alert valid range in one LTR span so onset/expires cannot flip. v1.4.19: model fetch retry — one retry on transient Open-Meteo failure (never 429) so models do not vanish on a single dropped request, same as exe. v1.4.18: location naming fix — pressing location in Hulhumalé/Malé showed Thulusdhoo (reverse-geocode/IP ISP city); Maldives coords now name by nearest known island within 20 km first, geocoder only elsewhere. v1.4.17: Kodi "make it downloadable through live web" — Windows app download section above the footer: big Download for Windows button (Dhivehi + English) linking to github.com/kodibro/dhivehi-weather/releases/latest (DhivehiWeather.exe + DhivehiWeather-Setup.exe). v1.4.20: language sweep — every visible string follows the selected language: camera tiles (badge, source, offline, retry, tap-to-play, fullscreen/minimise titles) and the status line repaint on language toggle instead of staying in the old language; Windy map credit, NDMA/Refresh/Windy-frame titles and logo alt follow the language; Dhivehi compass directions and weekday/month names; location-failure and low-data lines no longer English-only in Dhivehi mode. v1.4.22: rain-card bidi fix (kodi screenshot 13 Dec) — Dhivehi weekday/month no longer inside dir=ltr spans; date+time lines RTL with day-number and "10:00 AM" as LTR isolates, window start/end separate lines, hourly dates same treatment. v1.4.21: approved space-app visuals (Web v54) ported to web — layered cloud sprites by live cloud cover, sun/moon, birds/island when sunny, three-depth rain, WebGL shader sea strip (calm lagoon soft reflections / rough whitecaps by wind+wave, rain ripples) with 2D sea fallback, gentle lightning ONLY in a real thunderstorm (thin cloud-to-cloud + downward bolts, 7-14s apart, slow fade, no flash/strobe, epilepsy-safe), translucent tiles with 12px backdrop blur, 30fps cap + adaptive quality governor + hidden-tab pause + reduced-motion still frame. Dead-storm fix: cyclone feed no longer keeps dissipated storms (see scripts/fetch-cyclone.py + fetch-gov.py freshness gates). v1.4.23: Dhiraagu kaani.io cameras stopped 13 Dec — 6 removed (Hulhumale/Male/Eydhafushi/Gan/Dhangethi/Kulhudhufushi); added Sinamale Bridge + Male West Park , N. Velidhoo Harbour (iframe, new frame kind), Dh. Kudahuvadhoo (YouTube) — 12 cameras, 8 weather points. Dhivehi camera names draft for Kodi. v1.4.29: removed all offline/unverified cameras web-only (kodi 13 Dec) — 6 verified-live cameras remain. v1.4.28: web-only camera fixes (kodi 13 Dec) — Kudahuvadhoo IR pink/purple colours corrected (channel-swap filter, tuned on screenshot); Velidhoo switched to clean embed player scaled to fill tile borderless, clear tap-to-play overlay (its player cannot autoplay). v1.4.26: Cloudflare Web Analytics added (GoatCounter kept). v1.4.25: Kodi — hide ALL camera sources (credits, names, links) and obfuscate stream URLs in client code (encoded, assembled at runtime). */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const MODELS=[["best_match","Best Match"],["ecmwf_ifs","ECMWF IFS"],["gfs_seamless","GFS"],["icon_seamless","ICON"],["jma_seamless","JMA"],["cma_grapes_global","CMA GRAPES"],["gem_seamless","GEM"],["ukmo_seamless","UKMO"],["metno_seamless","MET Norway"]];
const MODEL_PARAM=MODELS.map(m=>m[0]).join(",");
/* v1.4.51 accuracy audit (kodi: accuracy important, why do models disagree):
   Models disagree because tropical island rain is convective — small showers
   a few km wide, each model places them differently, at different grid sizes
   (9-25 km) and update times. We cannot make them agree, and hiding the
   spread would be lying. What we CAN do is blend honestly:
   - best_match is Open-Meteo's own composite of the other models, so it was
     DOUBLE-COUNTING them. It is now fetched only as a fallback (weather
     code/direction), weight 0 in every consensus number.
   - Equal weights let the weakest tropical-rain models (CMA, GEM) drag the
     blend as much as ECMWF/UKMO. Weights below follow published tropical /
     Indian-Ocean rainfall skill (ECMWF most consistent, UKMO/ICON/GFS next,
     JMA useful but false-alarm prone, CMA/GEM lowest). MET Norway is a
     Nordic regional model — normally no Maldives data, kept at low weight
     in case it ever returns values.
   - Plain mean let one outlier model (e.g. 8 mm while seven say 0.2 mm)
     inflate rain mm and totals. Blend is now a WEIGHTED TRIMMED MEAN:
     with 6+ models the single highest and lowest values are dropped first.
   - Rain chance was the mean of precipitation_probability over only the
     models that supply it (often 1-2), so one model set the %. Chance is
     now half supplied-probability (weighted) + half weighted fraction of
     models actually forecasting >=0.1 mm that hour, capped when support is
     thin (one weak model = possible showers, never high confidence).
   - The chart band was min-to-max, so one outlier made it look like total
     disagreement. Band is now the middle spread (15th-85th percentile). */
const MODEL_W={best_match:0,ecmwf_ifs:3,ukmo_seamless:2.5,icon_seamless:2,gfs_seamless:2,jma_seamless:1.5,gem_seamless:1,cma_grapes_global:0.5,metno_seamless:0.5};
/* Weighted trimmed mean of [{v,w}]: drop min+max when 6+ values. */
function blendVals(pairs){const p=pairs.filter(x=>x.v!=null&&isFinite(x.v)&&x.w>0).sort((a,b)=>a.v-b.v);if(!p.length)return null;
  const q=p.length>=6?p.slice(1,-1):p;let sw=0,sv=0;for(const x of q){sw+=x.w;sv+=x.v*x.w}return sw?sv/sw:null}
function pctile(sortedVals,f){if(!sortedVals.length)return null;const i=Math.min(sortedVals.length-1,Math.max(0,Math.round(f*(sortedVals.length-1))));return sortedVals[i]}
const I18N={
en:{app1:"Dhivehi",app:"Weather",wxGroup:"Weather",free:"free static version",search:"Search",myloc:"📍 Use my location",now:"Current conditions",pick:"Pick a place above, or use your location. Your real location is used first — never Hulhumalé by default.",rain48:"Rain · next 48 hours",summary24:"Next 24 hours",hourly:"Hourly",temp:"Temperature",rain:"Rain",wind:"Wind",radar:"Radar",waves:"Waves",map:"Forecast map",mapsub:"Maldives · southern India · Sri Lanka",mapnote:"Wave colours, wind arrows and atoll risk dots show the live sea at the hour below. Tap the map for a place name. Full rain and wind details are in the sections below. Zoom out stops at this region.",mapHome:"⌂ Region",mapDrag:"✋ Drag map",mapDragOn:"✓ Dragging map",satellite:"Satellite",cloudL:"Cloud",playL:"Play",pauseL:"Pause",sea:"Sea & tide",days:"10-day outlook",cams:"Live cameras",watch:"Watch live cameras",foot:"Weather fetched live in your browser from Open-Meteo. MMS alerts, notices and news every 5 minutes. No server, no background refresh while closed, no account. X posts cannot be read by the feed — shown plainly, never invented.",foot2:"Never trust a forecast over an official warning. Follow MMS and NDMA for safety.",dlWinHead:"Windows app",dlWinNote:"Get Dhivehi Weather on your computer — live cameras, forecast map and government alerts.",dlWinBtn:"Download for Windows",dlApkBtn:"Download Android APK",updHead:"Updates",updNote:"Built in free time while learning — it may have flaws. It started as a personal app, and keeps improving from your feedback.",upd1:"Fishing chart rebuilt from the 4 Nov 2026 Ministry FAD lists: 62 tuna + 40 sport FADs, lost buoys removed. Android APK download added; \u201craining now\u201d only when rain is real (tiny amounts say possible drizzle).",upd2:"Fishing added: fish conditions now, Masveringe Chart with all harbours and hours by dhoni/speedboat, next-24-hours summary, and a more accurate model blend.",upd3:"Government alerts auto-update (Green to Red), live cameras checked — only verified live cameras stay.",upd4:"Became Dhivehi Weather: a normal everyday weather app, Dhivehi first, with satellite/radar/wind/rain map modes.",upd5:"Windows app, live cameras and automatic MMS alerts added; sky and sea now follow the live weather.",
windSpeed:"Wind Speed",humidity:"Humidity",rainL:"Rain",pressure:"Pressure",sunrise:"Sunrise",sunset:"Sunset",feels:"Feels",gust:"Gust",visibility:"Visibility",
govAlerts:"Government alerts",dispatches:"Official dispatches",notices:"Government notices & advisories",atollMap:"Atoll alert map",islands:"Island conditions",hotlines:"Emergency hotlines",volunteer:"Volunteer & relief",
areaL:"Area",validL:"Valid",issuedL:"Issued",windNow:"Wind now",bridgeCloses:"bridge closes at",belowLimit:"below the limit",closedNow:"CLOSED NOW",bridgeOpen:"OPEN",sourceL:"Source",officialAlert:"Official alert",officialBulletin:"Official bulletin",noAlerts:"No active MMS alerts right now.",worstHour:"Worst hour",peakGust:"Peak gust",rain48h:"Rain 48h",inEnglish:"In English",detailsEn:"Details in English below",bridgeNote:"Sinamalé Bridge & highway",liveVideo:"Live video",liveWind:"Live wind",videoPage:"Live video page",
rainTotal:"Total rain",rainHeaviest:"Heaviest hour",rainWindow:"Rain window",rainNext48:"in the next 48 hours",rainNoWindow:"No rain window in the next 48h.",rainChances:"Chances, not certainty — a single weak model signal is only “possible showers”.",rainingNow:"Raining now",possibleShowers:"Possible showers — chance, not confirmed rain",possibleDrizzle:"Possible drizzle — tiny amount, not confirmed rain",noRain:"No rain",nowLbl:"Now",chanceLbl:"chance",waveLbl:"Wave",seaWave:"Wave height",seaDir:"direction",seaPeriod:"period",seaTemp:"Sea surface",island5day:"5-day max gust & rain",fc3h:"3-hourly forecast",outlook:"Multi-day outlook",tapAtoll:"tap an atoll",tapNumber:"tap a number to call",xHead:"Official X",camIntro:"Live video in the page — Hulhumalé first. Each feed shows its place, island/atoll, coordinates, and live temperature + wind on the video itself. Low data shows a fresh photo every 5 seconds instead of video (about 95% less data).",newsPh:"Search headlines (English or Dhivehi)…",
refresh:"↻ Refresh",mapBy:"Map by",mapSmaller:"Smaller",mapBigger:"Bigger",mapFull:"Open full-screen map",ndmaTitle:"NDMA emergency",refreshTitle:"Refresh live data",windyTitle:"Forecast map — Windy",legWave:"Wave (m)",legRain:"Rain (mm/h)",legFlood:"Flooding chance",legLow:"Low",legMod:"Moderate",legHigh:"High",legVHigh:"Very high",wavesTgl:"🌊 Waves",rainTgl:"🌧 Rain",windTgl:"💨 Wind",riskTgl:"⚠️ Atoll risk",islandsPick:"Islands & atolls…",lowDataOff:"📶 Low data: off",lowDataOn:"📶 Low data: ON",newsHead:"News — Maldives",allTab:"All",officialLbl:"Official",atollTapNote:"Tap an atoll above for its alert level, worst hour, peak gust, rain and sea.",atollDisclaimer:"Alert levels are official MMS (CAP feed). Worst hour / peak gust / rain are Open-Meteo model forecast, not official MMS figures.",fc3hNote:"MMS publishes no structured 3-hourly feed — these are Open-Meteo model forecasts.",sourcesNote:"If a feed goes dark it says so plainly — old footage is never looped."},
dv:{app1:"ދިވެހި",app:"މޫސުން",wxGroup:"މޫސުން",free:"ހިލޭ ވަރޝަން",search:"ހޯދާ",myloc:"📍 އަހަރެންގެ ތަން ބޭނުންކުރޭ",now:"މިހާރުގެ މޫސުން",pick:"މަތީން ތަނެއް ހޮވާ، ނުވަތަ އަހަރެންގެ ތަން ބޭނުންކުރޭ. ފުރަތަމަ ބޭނުންކުރެވޭނީ ތިބާގެ ހަގީގީ ތަން — ހުޅުމާލެ އަމިއްލައަށް ނުނެގޭނެ.",rain48:"ވާރޭ · ކުރިޔަށް އޮތް 48 ގަޑިއިރު",summary24:"ކުރިޔަށް އޮތް 24 ގަޑިއިރު",hourly:"ކޮންމެ ގަޑިއެއް",temp:"ފިނިހޫނުމިން",rain:"ވާރޭ",wind:"ވައި",radar:"ރޭޑަރު",waves:"ރާޅު",map:"ފޯރްކާސްޓް މެޕް",mapsub:"ދިވެހިރާއްޖެ · ދެކުނު އިންޑިޔާ · ސްރީލަންކާ",mapnote:"މެޕްގައި ރާޅުގެ ކުލަ، ވައިގެ ތީރު އަދި އަތޮޅުތަކުގެ ނުރައްކާ ފެންނާނެ — ތިރީގައި ހޮވާފައިވާ ގަޑީގެ ހާލަތު. ތަނެއްގެ ނަން ބެލުމަށް މެޕަށް ޖަހާ. ވާރޭ އަދި ވައިގެ ތަފްސީލު ތިރީގައި. މެޕް މި ސަރަހައްދުން ބޭރަށް ޒޫމް ނުވާނެ.",mapHome:"⌂ ސަރަހައްދު",mapDrag:"✋ މެޕް ދަމާލާ",mapDragOn:"✓ މެޕް ދަމަމުން",satellite:"ސެޓެލައިޓް",cloudL:"ވިލާ",playL:"ކުޅުވާ",pauseL:"ހުއްޓާ",sea:"ކަނޑު އަދި ދިޔަ",days:"ކުރިޔަށް އޮތް 10 ދުވަސް",cams:"ލައިވް ކެމެރާތައް",watch:"ލައިވް ކެމެރާތައް ބަލާ",foot:"މޫސުން Open-Meteo އިން ލައިވްކޮށް ގެނެވޭ. MMS އެލާޓް، ނޯޓިސް އަދި ނިއުސް ކޮންމެ 5 މިނެޓަކުން އަޕްޑޭޓްވޭ. ސާވަރެއް ނެތް، ބަންދުކޮށްފައިވާ ވަގުތު ބެކްގްރައުންޑް ރިފްރެޝެއް ނެތް، އެކައުންޓެއް ނެތް. X ޕޯސްޓް ފީޑުން ނުކިޔޭ — އެކަން ސާފުކޮށް ދައްކާނެ، އެއްޗެއް ހަދާފައެއް ނުވާނެ.",foot2:"ފޯރްކާސްޓަށްވުރެ އޮފިޝަލް ވޯނިންގަށް އިތުބާރު ކުރައްވާ. MMS އަދި NDMA ގެ އިރުޝާދަށް ތަބާވެ ވަޑައިގަންނަވާ.",dlWinHead:"Windows އެޕް",dlWinNote:"ކޮމްޕިއުޓަރުގައި ދިވެހި މޫސުން ބޭނުންކުރޭ — ލައިވް ކެމެރާތައް، ފޯރްކާސްޓް މެޕް އަދި ސަރުކާރުގެ އެލާޓްތައް.",dlWinBtn:"Windows އަށް ޑައުންލޯޑްކުރޭ",dlApkBtn:"Android APK ޑައުންލޯޑްކުރޭ",updHead:"އަޕްޑޭޓްތައް",updNote:"މި އެޕް ހަދާފައިވަނީ ހުސް ވަގުތުގައި އުނގެނުމަށްޓަކައި. ކުށްތައް ހުރެދާނެ.",upd1:"މަސްވެރިންގެ ޗާޓް އަލުން ހަދާފައިވަނީ 4 ނޮވެމްބަރު 2026 ގައި މިނިސްޓްރީން ނެރުނު FAD ލިސްޓުން: ކަނޑު މަސް FAD 62 + ސްޕޯޓްސް FAD 40. ގެއްލިފައިވާ ބޯއި ނަގާފައި. Android APK ޑައުންލޯޑް އިތުރުކޮށްފި. މިހާރު ވާރޭ ވެހޭ ކަމަށް ދައްކާނީ ހަގީގީ ވާރޭ ވެހޭނަމަ މެނުވީ ނޫން. ކުދި މިންވަރެއް ނަމަ ވިއްސާރަ ވެދާނެ ކަމަށް ދައްކާނެ.",upd2:"މަސްވެރިކަން އިތުރުކޮށްފި: މިހާރު މަސްތަކުގެ ހާލަތު، ހުރިހާ ބަނދަރުތަކާއެކު މަސްވެރިންގެ ޗާޓް، ދޯނި/ސްޕީޑްބޯޓުން ދަތުރަށް ނަގާ ގަޑިތައް، ކުރިޔަށް އޮތް 24 ގަޑިއިރުގެ ހުލާސާ، އަދި މޮޑެލްތައް އެކުލަވާލައިގެން އިތުރަށް ރަނގަޅު ފޯރްކާސްޓެއް.",upd3:"ސަރުކާރުގެ އެލާޓްތައް އަމިއްލައަށް އަޕްޑޭޓްވޭ (ފެހި އިން ރަތަށް). ލައިވް ކެމެރާތައް ޗެކްކޮށްފި — ލައިވް ކަމަށް ޔަގީން ކެމެރާތައް މެނުވީ ނުބަހައްޓާނެ.",upd4:"ނަން ދިވެހި މޫސުން އަށް ބަދަލުވި: ކޮންމެ ދުވަހުގެ މޫސުން އެޕެއް، ދިވެހި ފުރަތަމަ، ސެޓެލައިޓް/ރޭޑަރު/ވައި/ވާރޭ މެޕް މޯޑްތަކާއެކު.",upd5:"Windows އެޕް، ލައިވް ކެމެރާތައް އަދި އަމިއްލައަށް އަޕްޑޭޓްވާ MMS އެލާޓްތައް އިތުރުކޮށްފި. އުޑާއި ކަނޑު މިހާރު ލައިވް މޫސުމާ އެއްގޮތަށް ބަދަލުވޭ.",
windSpeed:"ވައިގެ ބާރުމިން",humidity:"ތެތްކަން",rainL:"ވާރޭ",pressure:"ޕްރެޝަރު",sunrise:"އިރު އަރަނީ",sunset:"އިރު އޮއްސެނީ",feels:"އިހުސާސްވަނީ",gust:"ވިލާގަނޑު",visibility:"ފެންނަ ދުރުމިން",
govAlerts:"ސަރުކާރުގެ އެލާޓްތައް",dispatches:"ރަސްމީ ބަޔާންތައް",notices:"ސަރުކާރުގެ ނޯޓިސް އަދި އިރުޝާދު",atollMap:"އަތޮޅުތަކުގެ އެލާޓް މެޕް",islands:"ރަށްތަކުގެ ހާލަތު",hotlines:"އެމަޖެންސީ ހޮޓްލައިންތައް",volunteer:"ވޮލަންޓިއަރުން އަދި އެހީ",
areaL:"ސަރަހައްދު",validL:"މުއްދަތު",issuedL:"ނެރުނީ",windNow:"މިހާރުގެ ވައި",bridgeCloses:"ބްރިޖް ބަންދުވަނީ",belowLimit:"ލިމިޓަށް ވުރެ ދަށް",closedNow:"މިހާރު ބަންދު",bridgeOpen:"ހުޅުވާފައި",sourceL:"ލިބުނު ތަން",officialAlert:"ރަސްމީ އެލާޓް",officialBulletin:"ރަސްމީ ބަޔާން",noAlerts:"މިހާރު MMS އެލާޓެއް ނެތް.",worstHour:"އެންމެ ގަދަ ގަޑި",peakGust:"އެންމެ ގަދަ ވިލާގަނޑު",rain48h:"ކުރިޔަށް އޮތް 48 ގަޑިއިރުގެ ވާރޭ",inEnglish:"އިނގިރޭސި ބަހުން",detailsEn:"ތަފްސީލު އިނގިރޭސި ބަހުން ތިރީގައި",bridgeNote:"ސިނަމާލެ ބްރިޖް އަދި ހައިވޭ",liveVideo:"ލައިވް ވީޑިއޯ",liveWind:"ލައިވް ވައި",videoPage:"ލައިވް ވީޑިއޯ ޕޭޖް",
rainTotal:"ޖުމްލަ ވާރޭ",rainHeaviest:"ވާރޭ އެންމެ ބާރު ގަޑި",rainWindow:"ވާރޭ ވެހޭ ވަގުތު",rainNext48:"ކުރިޔަށް އޮތް 48 ގަޑިއިރުގައި",rainNoWindow:"ކުރިޔަށް އޮތް 48 ގަޑިއިރުގައި ވާރޭ ވެހޭ ވަގުތެއް ނެތް.",rainChances:"މިއީ ފުރުސަތު، ޔަގީން ކަމެއް ނޫން. މޮޑެލެއް މެނުވީ ނުދައްކާ ނަމަ ވިއްސާރަ ވެދާނެ މެނުވީ ނޫން.",rainingNow:"މިހާރު ވާރޭ ވެހޭ",possibleShowers:"ވިއްސާރަ ވެދާނެ — ފުރުސަތެއް، ޔަގީން ވާރޭއެއް ނޫން",possibleDrizzle:"ވިއްސާރަ ވެދާނެ — ކުދި މިންވަރެއް، ޔަގީން ވާރޭއެއް ނޫން",noRain:"ވާރޭ ނެތް",nowLbl:"މިހާރު",chanceLbl:"ފުރުސަތު",waveLbl:"ރާޅު",seaWave:"ރާޅުގެ އުސްމިން",seaDir:"ދިމާ",seaPeriod:"ރާޅު ދުރުމިން",seaTemp:"ކަނޑުގެ މަތި",island5day:"5 ދުވަހުގެ އެންމެ ގަދަ ވިލާގަނޑު އަދި ވާރޭ",fc3h:"ކޮންމެ 3 ގަޑިއަކަށް ފޯރްކާސްޓް",outlook:"ކުރިޔަށް އޮތް ދުވަސްތަކުގެ ފޯރްކާސްޓް",tapAtoll:"އަތޮޅަކަށް ޖަހާ",tapNumber:"ގުޅުމަށް ނަންބަރަށް ޖަހާ",xHead:"އޮފިޝަލް X",camIntro:"ލައިވް ވީޑިއޯ މި ޕޭޖުގައި — ހުޅުމާލެ ފުރަތަމަ. ކޮންމެ ކެމެރާއެއްގައި ތަން، ރަށް/އަތޮޅު، ކޯޑިނޭޓްސް، އަދި ލައިވް ފިނިހޫނުމިން + ވައި ފެންނާނެ. ލޯ ޑޭޓާގައި ވީޑިއޯގެ ބަދަލުގައި ކޮންމެ 5 ސިކުންތަކުން އައު ފޮޓޯއެއް ފެންނާނެ (ގާތްގަނޑަކަށް 95% މަދު ޑޭޓާ).",newsPh:"ހެޑްލައިން ހޯދާ (އިނގިރޭސި ނުވަތަ ދިވެހި)…",
refresh:"↻ އަލުން ގެނޭ",mapBy:"މެޕް:",mapSmaller:"ކުޑަކުރޭ",mapBigger:"ބޮޑުކުރޭ",mapFull:"މުޅި ސްކްރީންގައި މެޕް ހުޅުވާ",ndmaTitle:"NDMA އެމަޖެންސީ",refreshTitle:"ލައިވް މައުލޫމާތު އަލުން ގެނޭ",windyTitle:"ފޯރްކާސްޓް މެޕް — Windy",legWave:"ރާޅު (m)",legRain:"ވާރޭ (mm/h)",legFlood:"ފެން ބޮޑުވުމުގެ ފުރުސަތު",legLow:"ކުދި",legMod:"އާދައިގެ",legHigh:"ބޮޑު",legVHigh:"ވަރަށް ބޮޑު",wavesTgl:"🌊 ރާޅު",rainTgl:"🌧 ވާރޭ",windTgl:"💨 ވައި",riskTgl:"⚠️ އަތޮޅުގެ ނުރައްކާ",islandsPick:"ރަށްތަކާއި އަތޮޅުތައް…",lowDataOff:"📶 ޑޭޓާ މަދުކުރުން: ބަންދު",lowDataOn:"📶 ޑޭޓާ މަދުކުރުން: ހުޅުވާފައި",newsHead:"ނިއުސް — ދިވެހިރާއްޖެ",allTab:"ހުރިހާ",officialLbl:"ރަސްމީ",atollTapNote:"އަތޮޅުގެ އެލާޓް ލެވެލް، އެންމެ ގަދަ ގަޑި، އެންމެ ގަދަ ވިލާގަނޑު، ވާރޭ އަދި ކަނޑު ބެލުމަށް މަތީގައި އަތޮޅަކަށް ޖަހާ.",atollDisclaimer:"އެލާޓް ލެވެލްތައް ރަސްމީ MMS ގެތައް (CAP ފީޑް). އެންމެ ގަދަ ގަޑި / އެންމެ ގަދަ ވިލާގަނޑު / ވާރޭ އަކީ Open-Meteo މޮޑެލް ފޯރްކާސްޓް — ރަސްމީ MMS ނަންބަރުތަކެއް ނޫން.",fc3hNote:"MMS އިން ކޮންމެ 3 ގަޑިއަކަށް ފީޑެއް ނުނެރޭ — މިއީ Open-Meteo މޮޑެލް ފޯރްކާސްޓް.",sourcesNote:"ކެމެރާއެއް ބަންދުވެއްޖެނަމަ އެކަން ސާފުކޮށް ދައްކާނެ — ދާދި ވީޑިއޯ އަލުން ނުދައްކާނެ."}};
let lang=localStorage.getItem("kw-lang2")||"dv", unitT=localStorage.getItem("kw-temp")||"C", unitW=localStorage.getItem("kw-wind")||"kmh";
let place=null, wx=null, tab="temp", statusKind="loading", statusArg="", hourRange=48, selHour=-1;
const t=k=>I18N[lang][k]||I18N.en[k]||k;
const f2=n=>(Math.round(n*100)/100).toFixed(2);
const temp=v=>unitT==="F"?f2(v*9/5+32)+" °F":f2(v)+" °C";
const wind=v=>unitW==="mph"?f2(v*0.621371)+" mph":f2(v)+" km/h";
const dir=d=>{const p=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(d/22.5)%16];if(lang!=="dv")return p;return{N:"އުތުރު",NNE:"އުތުރު",NE:"އިރުއުތުރު",ENE:"އިރުމަތި",E:"އިރުމަތި",ESE:"އިރުމަތި",SE:"އިރުދެކުނު",SSE:"ދެކުނު",S:"ދެކުނު",SSW:"ދެކުނު",SW:"ހުޅަނގުދެކުނު",WSW:"ހުޅަނގު",W:"ހުޅަނގު",WNW:"ހުޅަނގު",NW:"ހުޅަނގުއުތުރު",NNW:"އުތުރު"}[p]||p};
function fmtTime(iso){const d=new Date(iso);let h=d.getHours(),m=d.getMinutes(),ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m).padStart(2,"0")+" "+ap}
function fmtClock(d){let h=d.getHours(),m=d.getMinutes(),ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m).padStart(2,"0")+" "+ap}
function fmtDay(iso){const d=new Date(iso);if(lang==="dv")return["އާދީއްތަ","ހޯމަ","އަންގާރަ","ބުދަ","ބުރާސްފަތި","ހުކުރު","ހޮނިހިރު"][d.getDay()]+" "+d.getDate()+" "+["ޖެނުއަރީ","ފެބުރުއަރީ","މާރިޗު","އެޕްރިލް","މޭ","ޖޫން","ޖުލައި","އޮގަސްޓު","ސެޕްޓެމްބަރު","އޮކްޓޫބަރު","ނޮވެމްބަރު","ޑިސެމްބަރު"][d.getMonth()];return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}
/* Bidi-safe date+time as HTML (v1.4.22, kodi screenshot 13 Dec): never put
   Dhivehi weekday/month inside a dir=ltr span — the bidi algorithm flips
   day number, month and AM/PM around ("10:00 … 13 … AM"). In Dhivehi the
   line stays RTL: weekday, day-number isolate, month, then the whole
   "10:00 AM" as one LTR isolate. English is one LTR isolate. */
function fmtDayTime(iso){const d=new Date(iso);if(lang!=="dv")return `<span class="num nw" dir="ltr">${fmtDay(iso)} · ${fmtTime(iso)}</span>`;
 const wd=["އާދީއްތަ","ހޯމަ","އަންގާރަ","ބުދަ","ބުރާސްފަތި","ހުކުރު","ހޮނިހިރު"][d.getDay()],mo=["ޖެނުއަރީ","ފެބުރުއަރީ","މާރިޗު","އެޕްރިލް","މޭ","ޖޫން","ޖުލައި","އޮގަސްޓު","ސެޕްޓެމްބަރު","އޮކްޓޫބަރު","ނޮވެމްބަރު","ޑިސެމްބަރު"][d.getMonth()];
 return `<span class="nw"><bdi>${wd}</bdi> <span class="num" dir="ltr">${d.getDate()}</span> <bdi>${mo}</bdi> · <span class="num nw" dir="ltr">${fmtTime(iso)}</span></span>`}
function fmtDayHtml(iso){const d=new Date(iso);if(lang!=="dv")return `<span class="num nw" dir="ltr">${fmtDay(iso)}</span>`;
 const wd=["އާދީއްތަ","ހޯމަ","އަންގާރަ","ބުދަ","ބުރާސްފަތި","ހުކުރު","ހޮނިހިރު"][d.getDay()],mo=["ޖެނުއަރީ","ފެބުރުއަރީ","މާރިޗު","އެޕްރިލް","މޭ","ޖޫން","ޖުލައި","އޮގަސްޓު","ސެޕްޓެމްބަރު","އޮކްޓޫބަރު","ނޮވެމްބަރު","ޑިސެމްބަރު"][d.getMonth()];
 return `<span class="nw"><bdi>${wd}</bdi> <span class="num" dir="ltr">${d.getDate()}</span> <bdi>${mo}</bdi></span>`}
const CODE_DV={0:"މޫސުން ރީތި",1:"ވިލާ ކޮޅެއް",2:"ވިލާ ކޮޅެއް",3:"ވިލާބޯ",45:"ބާނި",48:"ބާނި",51:"ވިއްސާރަ",53:"ވިއްސާރަ",55:"ވިއްސާރަ",56:"ވިއްސާރަ",57:"ވިއްސާރަ",61:"ކުޑަ ވާރޭ",63:"ވާރޭ ވެހޭ",65:"ބާރު ވާރޭ",66:"ވާރޭ ވެހޭ",67:"ވާރޭ ވެހޭ",71:"ހިމަ",73:"ހިމަ",75:"ހިމަ",77:"ހިމަ",80:"ކުޑަ ވިއްސާރަ",81:"ވިއްސާރަ",82:"ބާރު ވިއްސާރަ",85:"ހިމަ ވިއްސާރަ",86:"ހިމަ ވިއްސާރަ",95:"ގުގުރުމާއެކު ވިއްސާރަ",96:"ގުގުރުމާއެކު ހިމަ ވާރޭ",99:"ގުގުރުމާއެކު ހިމަ ވާރޭ"};
function codeText(c){if(lang==="dv")return CODE_DV[c]||"ވިލާބޯ";if(c===0)return"Clear sky";if(c===1||c===2)return"Partly cloudy";if(c===3)return"Overcast";if(c===45||c===48)return"Fog";if(c===51||c===53||c===55)return"Drizzle";if(c===56||c===57)return"Freezing drizzle";if(c===61)return"Light rain";if(c===63)return"Rain";if(c===65)return"Heavy rain";if(c===66||c===67)return"Freezing rain";if(c===71||c===73||c===75||c===77)return"Snow";if(c===80)return"Light showers";if(c===81)return"Showers";if(c===82)return"Heavy showers";if(c===85||c===86)return"Snow showers";if(c===95)return"Thunderstorm";if(c===96||c===99)return"Thunderstorm with hail";return"Cloudy"}
/* Dhivehi names for Maldivian places and atolls —
   DRAFT Dhivehi, kodi to correct. Unknown names stay in English: they are
   proper nouns, not UI text. Used everywhere a place/atoll name
   is shown, so Dhivehi mode has no English labels. */
const PLACE_DV={"Malé":"މާލެ","Hulhumalé":"ހުޅުމާލެ","Kulhudhuffushi":"ކުޅުދުއްފުށި","Laamu Gan":"ލ. ގަން","Thinadhoo":"ތިނަދޫ","Fuvahmulah":"ފުވައްމުލައް","Addu City":"އައްޑޫ ސިޓީ","B. Eydhafushi":"ބ. އޭދަފުށި","Adh. Dhangethi":"އދ. ދަނގެތި","Thulusdhoo":"ތުލުސްދޫ","Maafushi":"މާފުށި","Kochi":"ކޮޗި","Colombo":"ކޮލޮމްބޯ","Maldives":"ދިވެހިރާއްޖެ","Kulhudhufushi":"ކުޅުދުއްފުށި"};
const ATOLL_DV={"Haa Alif":"ހއ. އަތޮޅު","Haa Dhaalu":"ހދ. އަތޮޅު","Shaviyani":"ށ. އަތޮޅު","Noonu":"ނ. އަތޮޅު","Raa":"ރ. އަތޮޅު","Baa":"ބ. އަތޮޅު","Lhaviyani":"ޅ. އަތޮޅު","Kaafu":"ކ. އަތޮޅު","Alif Alif":"އއ. އަތޮޅު","Alif Dhaalu":"އދ. އަތޮޅު","Alifu Dhaalu":"އދ. އަތޮޅު","Vaavu":"ވ. އަތޮޅު","Meemu":"މ. އަތޮޅު","Faafu":"ފ. އަތޮޅު","Dhaalu":"ދ. އަތޮޅު","Thaa":"ތ. އަތޮޅު","Laamu":"ލ. އަތޮޅު","Gaafu Alif":"ގއ. އަތޮޅު","Gaafu Dhaalu":"ގދ. އަތޮޅު","Gnaviyani":"ޏ. އަތޮޅު","Addu":"އައްޑޫ","Haa Alifu":"ހއ. އަތޮޅު","Alifu Alifu":"އއ. އަތޮޅު","Seenu":"އައްޑޫ އަތޮޅު"};
function placeDv(n){if(lang!=="dv"||!n)return n;return String(n).split(", ").map(p=>PLACE_DV[p]||atollDv(p)).join("، ")}
function atollDv(n){if(lang!=="dv"||!n)return n;const base=String(n).replace(/ Atoll$/,"");return ATOLL_DV[base]||n}
/* When a Dhivehi summary cannot be made from the English alert text,
   only the Dhivehi level + headline + area + times are shown, with this
   line pointing at the official bulletin — the English original is NOT
   printed in Dhivehi mode. */
const DV_NOSUM="މި އެލާޓްގެ ފުރިހަމަ ތަފްސީލު ރަސްމީ ބުލެޓިންގައި ބަލާ.";
function applyLang(){document.documentElement.lang=lang==="dv"?"dv":"en";document.documentElement.dir=lang==="dv"?"rtl":"ltr";document.body.classList.toggle("dv",lang==="dv");$$("[data-i]").forEach(e=>{e.textContent=t(e.dataset.i)});$("#q").placeholder=lang==="dv"?"ރަށް ނުވަތަ ސިޓީ ހޯއްދަވާ — މިސާލު: ހުޅުމާލެ، ކޮޗި، ލަންޑަން…":"Search a place — e.g. Hulhumalé, Kochi, London…";const nq=$("#newsQ");if(nq)nq.placeholder=t("newsPh");$("#btnEN").classList.toggle("active",lang==="en");$("#btnDV").classList.toggle("active",lang==="dv");
  /* Rich-text notes the data-i pass cannot reach (innerHTML, not text). */
  /* Low-data toggle label (its paint() lives in initCams' closure). */
  const ld=$("#btnLowData");if(ld)ld.textContent=t(lowData?"lowDataOn":"lowDataOff");
  /* Rebuild the island picker (Dhivehi names) and repaint map place labels. */
  const nd=$("#btnNdma");if(nd)nd.title=t("ndmaTitle");
  const rf=$("#btnRefresh");if(rf)rf.title=t("refreshTitle");
  const wf=$("#windyFrame");if(wf)wf.title=t("windyTitle");
  const lg=document.querySelector("header img.logo");if(lg)lg.alt=lang==="dv"?"ދިވެހި މޫސުން ލޯގޯ":"Dhivehi Weather logo";
  document.title=lang==="dv"?"ދިވެހި މޫސުން":"Dhivehi Weather";
  const gb=$("#govBody");if(gb&&gb.dataset.kwLoaded!=="1")gb.innerHTML="<p>"+(lang==="dv"?"MMS ގެ ރަސްމީ އެލާޓްތައް ލޯޑުވަމުން…":"Loading official MMS alerts…")+"</p>";
  $$("[data-en][data-dv]").forEach(e=>{e.textContent=lang==="dv"?e.dataset.dv:e.dataset.en});
  const wxg=$("#wxGroup");if(wxg)wxg.setAttribute("aria-label",t("wxGroup"));
  const fg=$("#fishGroup");if(fg)fg.setAttribute("aria-label",lang==="dv"?"މަސްވެރިކަން":"Fishing");
  const hr=document.querySelector(".hrange");if(hr)hr.setAttribute("aria-label",lang==="dv"?"ދައްކާ ގަޑިތައް":"Hours shown");
  const hh=$("#hourlyHead");if(hh)hh.textContent=lang==="dv"?`ކުރިޔަށް އޮތް \u2066${hourRange}\u2069 ގަޑިއިރު`:`Next ${hourRange} hours`;
  const md=$("#mapDrag");if(md)md.title=lang==="dv"?"މެޕް ދަމާލައިގެން ބޮޑު/ކުޑަ ކުރޭ":"Drag to resize map";
  $$(".drag-handle").forEach(hd=>{hd.title=lang==="dv"?"ދަމާލައިގެން ހިންގާ":"Drag to move"});
  const fa=$("#footApp");if(fa)fa.textContent=lang==="dv"?"ދިވެހި މޫސުން":"Dhivehi Weather";
  if(typeof renderFish==="function"){try{renderFish()}catch(e){}}
  paintStatus();
  if(typeof paintCollapse==="function")paintCollapse();
  if(typeof paintRainbow==="function")paintRainbow();
  const rn=$("#rainNote");if(rn)rn.textContent=lang==="dv"?"ފުރުސަތު ދައްކަނީ، ވައުދެއް ނޫން":"chance shown, never a promise";
  if(typeof repaintCamLang==="function")repaintCamLang();
  /* Cameras/gov repaint before renderAll, and renderAll is guarded:
     if the weather fetch failed (wx null) it can throw, and that must
     never leave cameras/alerts stuck in the old language. */
  renderCamWx();
  if(place){try{renderAll()}catch(e){}}
  /* Re-render the gov card in the new language. Refetches are cheap (5-min cache-busted URLs) and keep the
     language switch honest: without this, the cards stay in the old
     language until the next 5-minute refresh. */
  if(typeof loadGov==="function")loadGov();
}
function setUnits(){$("#btnC").classList.toggle("active",unitT==="C");$("#btnF").classList.toggle("active",unitT==="F");$("#btnKmh").classList.toggle("active",unitW==="kmh");$("#btnMph").classList.toggle("active",unitW==="mph");localStorage.setItem("kw-temp",unitT);localStorage.setItem("kw-wind",unitW);renderCamWx();if(place){try{renderAll()}catch(e){}}}
$("#btnC").onclick=()=>{unitT="C";setUnits()};$("#btnF").onclick=()=>{unitT="F";setUnits()};
$("#btnKmh").onclick=()=>{unitW="kmh";setUnits()};$("#btnMph").onclick=()=>{unitW="mph";setUnits()};
$("#btnEN").onclick=()=>{lang="en";localStorage.setItem("kw-lang2",lang);applyLang()};
$("#btnDV").onclick=()=>{lang="dv";localStorage.setItem("kw-lang2",lang);applyLang()};
$$(".htab").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;$$(".htab").forEach(x=>x.classList.toggle("active",x===b));renderHours();});
$$(".hrange button").forEach(b=>b.onclick=()=>{hourRange=+b.dataset.range;$$(".hrange button").forEach(x=>x.classList.toggle("active",x===b));renderHours();});
/* Collapsible added sections (fishing / rain / hourly), like the exe tiles:
   − minimises to the heading, + expands; choice remembered per section. */
/* v1.4.33: every section is a collapsible tile */
$$(".card:not(.fish-mini)").forEach((card,i)=>{if(card.querySelector(".collapse-btn"))return;const h=card.querySelector("h2");if(!h)return;if(!card.id)card.id="sec-"+i;const b=document.createElement("button");b.type="button";b.className="collapse-btn";b.dataset.collapse=card.id;b.setAttribute("aria-expanded","true");b.textContent="−";h.appendChild(document.createTextNode(" "));h.appendChild(b)});
function paintCollapse(){$$(".collapse-btn").forEach(b=>{const card=document.getElementById(b.dataset.collapse);if(!card)return;const c=card.classList.contains("collapsed");b.textContent=c?"+":"−";b.setAttribute("aria-expanded",String(!c));b.title=c?(lang==="dv"?"ހުޅުވާ":"Expand"):(lang==="dv"?"ކުޑަކުރޭ":"Minimise")})}
$$(".collapse-btn").forEach(b=>{const card=document.getElementById(b.dataset.collapse);if(card&&localStorage.getItem("kw-collapse-"+b.dataset.collapse)==="1")card.classList.add("collapsed");b.onclick=()=>{if(!card)return;card.classList.toggle("collapsed");localStorage.setItem("kw-collapse-"+b.dataset.collapse,card.classList.contains("collapsed")?"1":"0");paintCollapse()}});
paintCollapse();
/* v1.4.33 movable tile order, remembered */
(function(){const status=document.getElementById("status");if(!status)return;
const tiles=document.createElement("div");tiles.id="tiles";
const wxGroup=document.getElementById("wxGroup");const fishBtn=document.querySelector(".fish-page-btn");if(fishBtn)fishBtn.after(tiles);else if(wxGroup)wxGroup.after(tiles);else status.after(tiles);
/* Weather (incl. map + gov alerts) stays in #wxGroup and downloads/updates
   stay after the cameras, so only fishing and cameras are movable tiles.
   Saved-order key bumped to v2: an old saved order must not restore the
   old section order. */
const cards=["fishGroup","cams"].map(id=>document.getElementById(id)).filter(Boolean);cards.forEach(c=>tiles.appendChild(c));
try{JSON.parse(localStorage.getItem("kw-tile-order-v2")||"[]").forEach(id=>{const c=document.getElementById(id);if(c&&c.parentNode===tiles)tiles.appendChild(c)})}catch(e){}
let drag=null;
cards.forEach(card=>{if(card.id==="mapFull")return;const h=card.querySelector("h2");if(!h)return;const hd=document.createElement("button");hd.type="button";hd.className="drag-handle";hd.textContent="⠿";hd.title=lang==="dv"?"ދަމާލައިގެން ހިންގާ":"Drag to move";h.appendChild(document.createTextNode(" "));h.appendChild(hd);
hd.addEventListener("pointerdown",()=>{card.draggable=true});
card.addEventListener("dragstart",e=>{drag=card;card.classList.add("dragging");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",card.id)}catch(_){}});
card.addEventListener("dragend",()=>{card.classList.remove("dragging");card.draggable=false;localStorage.setItem("kw-tile-order-v2",JSON.stringify([...tiles.children].map(c=>c.id)))});
card.addEventListener("dragover",e=>{if(!drag||drag===card)return;e.preventDefault();const r=card.getBoundingClientRect(),after=(e.clientY-r.top)>r.height/2;tiles.insertBefore(drag,after?card.nextSibling:card)});
card.addEventListener("drop",e=>e.preventDefault());});})();

/* v1.4.35 map alone, bigger/smaller: buttons + drag bar, height remembered */
(function(){const f=$("#windyFrame");if(!f)return;const setH=h=>{h=Math.max(320,Math.min(1100,Math.round(h)));f.style.height=h+"px";f.style.minHeight=h+"px";localStorage.setItem("kw-map-h",h)};
const saved=+localStorage.getItem("kw-map-h");if(saved)setH(saved);
const big=$("#mapBigger"),small=$("#mapSmaller"),drag=$("#mapDrag");
if(big)big.onclick=()=>setH(f.offsetHeight+140);if(small)small.onclick=()=>setH(f.offsetHeight-140);
if(drag){let y0=0,h0=0;drag.addEventListener("pointerdown",e=>{y0=e.clientY;h0=f.offsetHeight;drag.setPointerCapture(e.pointerId);
const mv=ev=>setH(h0+ev.clientY-y0);const up=()=>{drag.removeEventListener("pointermove",mv);drag.removeEventListener("pointerup",up)};
drag.addEventListener("pointermove",mv);drag.addEventListener("pointerup",up);});}})();
/* Windy map modes (v1.4.12): Satellite / Radar / Wind / Rain / Clouds / Temperature / Waves — tapping a button swaps the embed's overlay+product in its URL and reloads the iframe; Satellite is the default. */
(function(){const f=$("#windyFrame");if(f&&!f.src&&f.dataset.src)f.src=f.dataset.src;})();
$$(".maptab").forEach(b=>b.onclick=()=>{const f=$("#windyFrame");if(!f)return;try{const u=new URL(f.src);u.searchParams.set("overlay",b.dataset.overlay);u.searchParams.set("product",b.dataset.product);f.src=u.toString();}catch(e){} $$(".maptab").forEach(x=>x.classList.toggle("active",x===b));});
function locFailMsg(){return lang==="dv"?"ތިބާގެ ތަން ނުފެނުނު. މަތީން ތިބާގެ ތަން ހޯދާ — ހުޅުމާލެ އަމިއްލައަށް ނުނެގޭނެ.":"We couldn't find your location. Search for your place above — never Hulhumalé by default."}
/* Status line repaint (v1.4.20): the kind is remembered so a language
   toggle repaints the same message in the new language instead of
   leaving the old language on screen. */
function paintStatus(){const el=$("#status");if(!el)return;const dv=lang==="dv";const errArg=(String(statusArg).match(/HTTP \d+/)||[""])[0];
  if(statusKind==="live"&&place)el.textContent=dv?("ލައިވް · އަޕްޑޭޓް \u2066"+fmtClock(new Date())+"\u2069"+" · "+placeDv(place.name)):("Live · updated "+fmtClock(new Date())+" · "+place.name);
  else if(statusKind==="loadingPlace"&&place)el.textContent=dv?placeDv(place.name)+" ގެ ލައިވް މޫސުން ލޯޑުވަމުން…":"Loading live weather for "+place.name+"…";
  else if(statusKind==="wxError")el.textContent=dv?("މޫސުން މިހާރު ލޯޑް ނުވި"+(errArg?" ("+errArg+")":"")+". އަލުން ބަލާ — Open-Meteo ގެ މިއަދުގެ ލިމިޓް ފުރިފައި ވެދާނެ."):("Could not load weather right now ("+statusArg+"). Try again — Open-Meteo may be at its daily limit.");
  else if(statusKind==="searching")el.textContent=dv?"ހޯދަމުން…":"Searching…";
  else if(statusKind==="noPlace")el.textContent=dv?("“"+statusArg+"” އަށް ތަނެއް ނުފެނުނު. އެހެން ގޮތަކަށް ލިޔެގެން ބަލާ."):("No place found for “"+statusArg+"”. Try another spelling.");
  else if(statusKind==="gpsNone")el.textContent=dv?"މި ބްރައުޒަރުގައި GPS ނެތް. މަތީން ތިބާގެ ތަން ހޯދާ.":"GPS is not available in this browser. Search for your place above.";
  else if(statusKind==="gpsGetting")el.textContent=dv?"GPS އިން ތިބާގެ ތަން ހޯދަމުން…":"Getting your GPS location…";
  else if(statusKind==="ipLoc")el.textContent=dv?("GPS ނެތް — IP އިން ލިބުނު ގާތްގަނޑު ތަން ބޭނުންކުރަނީ: "+placeDv(statusArg)+". ހަގީގީ ތަން ހޯދުމަށް މަތީން ހޯދާ."):("GPS unavailable — using approximate IP location: "+statusArg+". Search above for a precise place.");
  else if(statusKind==="refreshed")el.textContent=dv?("އަޕްޑޭޓް · \u2066"+fmtClock(new Date())+"\u2069"):("Refreshed · "+fmtClock(new Date()));
  else if(statusKind==="locFail")el.textContent=locFailMsg();
  else el.textContent=dv?"ލޯޑުވަމުން…":"Loading…";}
async function jget(url,ms=15000){const c=new AbortController();const to=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error("HTTP "+r.status);return await r.json()}finally{clearTimeout(to)}}
/* Maldives naming (v1.4.18): reverse geocoders and IP location name the
   ISP/registered city — Kodi in Hulhumalé/Malé got "Thulusdhoo". Inside
   the Maldives, name by the nearest known island in MV_PLACES (atoll
   centres excluded) within 20 km before trusting any geocoder. */
function nearestMvName(lat,lon){if(typeof MV_PLACES==="undefined")return"";let best="",bd=1e9;for(const q of MV_PLACES){if(/ Atoll$/.test(q.n))continue;const r=Math.PI/180,dLa=(q.lat-lat)*r,dLo=(q.lon-lon)*r,h=Math.sin(dLa/2)**2+Math.cos(lat*r)*Math.cos(q.lat*r)*Math.sin(dLo/2)**2,d=12742*Math.asin(Math.min(1,Math.sqrt(h)));if(d<bd){bd=d;best=q.n}}return bd<=20?best:""}
async function reverseName(lat,lon){const mv=nearestMvName(lat,lon);if(mv)return mv;try{const d=await jget(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,8000);const city=d.city||d.locality||"";const area=d.principalSubdivision||"";const country=d.countryName||"";const name=dedupeName([city,area,country]);if(name)return name}catch(e){}try{const d=await jget(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`,8000);return d.display_name||""}catch(e){}return""}
async function loadWeather(lat,lon){
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl&hourly=temperature_2m,apparent_temperature,precipitation,precipitation_probability,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,cloud_cover,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&models=${MODEL_PARAM}&forecast_days=10&timezone=auto`;
  /* One retry on a transient failure (5xx/network/timeout) so a single
     dropped request does not take all 9 models out; HTTP 429 (daily
     limit) is never retried. Same fix as exe 12 Dec 2026. */
  let d;try{d=await jget(u,20000)}catch(e){if(/HTTP 429/.test(e.message))throw e;await new Promise(r=>setTimeout(r,800));d=await jget(u,20000)}
  /* Consensus models exclude best_match (composite = double count); it is
     only a fallback if every real model failed. */
  let live=[];for(const [key,label] of MODELS){if(key==="best_match")continue;const arr=d.hourly["temperature_2m_"+key];if(arr&&arr.some(v=>v!=null))live.push({key,label,w:MODEL_W[key]??1});}
  if(!live.length)live=[{key:"best_match",label:"Best Match",w:1}];
  // With models= set, Open-Meteo suffixes EVERY hourly/daily variable per model.
  // Normalise to one clean consensus series so the renderers never touch suffixed keys.
  const H=d.hourly,D=d.daily;
  const meanS=(base,src)=>H.time.map((_,i)=>blendVals(live.map(m=>({v:src[base+"_"+m.key]?.[i],w:m.w}))));
  const meanD=(base,src)=>D.time.map((_,i)=>blendVals(live.map(m=>({v:src[base+"_"+m.key]?.[i],w:m.w}))));
  const bm=(base,src)=>{for(const k of["ecmwf_ifs","icon_seamless","ukmo_seamless","gfs_seamless","best_match"])if(src[base+"_"+k])return src[base+"_"+k];return src[base+"_"+(live[0]?.key||"best_match")]||[]};
  /* Rain chance, honestly: half the weighted supplied probability (only
     some models publish it) + half the weighted share of models actually
     forecasting >=0.1 mm. Thin support is capped — one weak model can
     never read as high confidence, and no wet model means low chance
     even if a supplied probability says otherwise. */
  const probS=H.time.map((_,i)=>{
    const rains=live.map(m=>({v:H["precipitation_"+m.key]?.[i],w:m.w})).filter(x=>x.v!=null&&isFinite(x.v));
    if(!rains.length)return null;
    const tw=rains.reduce((a,x)=>a+x.w,0),wetW=rains.filter(x=>x.v>=0.1).reduce((a,x)=>a+x.w,0);
    const wetFrac=tw?wetW/tw:0,wetN=rains.filter(x=>x.v>=0.1).length;
    const supplied=blendVals(live.map(m=>({v:H["precipitation_probability_"+m.key]?.[i],w:m.w})));
    let p=supplied!=null?0.5*supplied+50*wetFrac:100*wetFrac;
    const mm=blendVals(rains)||0;
    if(wetN===0)p=Math.min(p,mm>=0.05?20:10);
    else if(wetN===1&&mm<1)p=Math.min(p,45);
    return Math.max(0,Math.min(95,Math.round(p)))});
  const hn={time:H.time,temp:meanS("temperature_2m",H),feels:meanS("apparent_temperature",H),rain:meanS("precipitation",H),prob:probS,wind:meanS("wind_speed_10m",H),gust:meanS("wind_gusts_10m",H),wdir:bm("wind_direction_10m",H),code:bm("weather_code",H),cloud:meanS("cloud_cover",H),hum:meanS("relative_humidity_2m",H)};
  const dn={time:D.time,tmax:meanD("temperature_2m_max",D),tmin:meanD("temperature_2m_min",D),psum:meanD("precipitation_sum",D),pmax:meanD("precipitation_probability_max",D),wmax:meanD("wind_speed_10m_max",D)};
  let sun={rise:null,set:null};
  try{const s=await jget(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&forecast_days=1&timezone=auto`,12000);sun={rise:s.daily.sunrise?.[0]||null,set:s.daily.sunset?.[0]||null}}catch(e){}
  wx={d,live,lat,lon,fetchedAt:new Date(),h:hn,daily:dn,sun};
  try{const m=await jget(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature&timezone=auto`,12000);wx.marine=m.current||null}catch(e){wx.marine=null}
  /* Hourly sea, so the background sea can get rougher/calmer hour by hour
     with the forecast — not just the current wave height. One extra marine
     call, cached in wx; if it fails, the sea falls back to the current
     wave height and never invents a wave. */
  try{const mh=await jget(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&hourly=wave_height,wave_direction,wave_period&forecast_days=3&timezone=auto`,12000);wx.marineHourly={time:mh.hourly.time||[],wave:mh.hourly.wave_height||[],wdir:mh.hourly.wave_direction||[],period:mh.hourly.wave_period||[]}}catch(e){wx.marineHourly=null}
  return wx;
}
function consensusHour(i){const h=wx.d.hourly;const pairs=wx.live.map(m=>({v:h["precipitation_"+m.key]?.[i],w:m.w??1})).filter(x=>x.v!=null);const agree=pairs.filter(x=>x.v>=0.1).length;const tw=pairs.reduce((a,x)=>a+x.w,0);const wetFrac=tw?pairs.filter(x=>x.v>=0.1).reduce((a,x)=>a+x.w,0)/tw:0;return{temp:wx.h.temp[i],rain:wx.h.rain[i],agree,models:pairs.length,wetFrac}}
/* v1.4.53 raining-now tightened: a tiny consensus (<1.0 mm this hour) is
   only "possible drizzle", never "raining now" — even if many models show
   0.1-0.9 mm. Raining now needs consensus >=1.0 mm AND model support
   (weighted wet share >=30% or >=2 wet models). One model >=1.0 mm with
   consensus <1.0 mm stays "possible showers". Dhivehi drizzle wording is
   DRAFT for kodi to confirm. Same rule to sync to exe/apk/space. */
function rainCall(i){const h=wx.d.hourly;const pairs=wx.live.map(m=>({v:h["precipitation_"+m.key]?.[i],w:m.w??1})).filter(x=>x.v!=null);const n=pairs.filter(x=>x.v>=0.1).length;const mx=Math.max(...pairs.map(x=>x.v),0);const tw=pairs.reduce((a,x)=>a+x.w,0);const wetFrac=tw?pairs.filter(x=>x.v>=0.1).reduce((a,x)=>a+x.w,0)/tw:0;const mm=wx.h.rain[i]||0;if(mm>=1.0&&(wetFrac>=0.3||n>=2))return{txt:t("rainingNow"),cls:"bad"};if(n>=1&&mx>=1.0)return{txt:t("possibleShowers"),cls:"warn"};if(n>=1&&mx>0)return{txt:t("possibleDrizzle"),cls:"warn"};return{txt:t("noRain"),cls:"ok"}}
function renderAll(){
  const d=wx.d,c=d.current,h=wx.h,raw=wx.d.hourly;
  $("#placeName").innerHTML=escHtml(placeDv(place.name))+' · <span class="num nw" dir="ltr">'+f2(place.lat)+", "+f2(place.lon)+"</span>";
  const nowIdx=h.time.findIndex(x=>new Date(x)>=new Date(Date.now()-3600e3));
  const ci=nowIdx<0?0:nowIdx;
  const con=consensusHour(ci);
  const rc=rainCall(ci);
  const code=c.weather_code;
  /* Live background: the sky/sea behind the page mirrors this hour's real
     conditions — cloud cover, wind, rain and wave height. */
  if(typeof setSkyLive==="function")setSkyLive({cloud:h.cloud?h.cloud[ci]:null,wind:c.wind_speed_10m,wdir:c.wind_direction_10m,rain:c.precipitation,wave:wx.marine?wx.marine.wave_height:null,waveDir:wx.marine?wx.marine.wave_direction:null,code,rise:wx.sun?wx.sun.rise:null,set:wx.sun?wx.sun.set:null});
  $("#curBody").innerHTML=`
   <div class="bigtemp num">${temp(con.temp??c.temperature_2m)}</div>
   <div class="cond">${codeText(code)} · <span class="badge ${rc.cls}">${rc.txt}</span></div>
   <div style="font-size:13px;color:var(--muted)">${lang==="dv"?("އަޕްޑޭޓް "+'<span class="num nw" dir="ltr">'+fmtClock(wx.fetchedAt)+"</span>"+" · "+'<span class="num nw" dir="ltr">'+wx.live.length+"</span>"+" މޮޑެލް ލައިވްކޮށް އެއްބަސްވާ ވަރު"):("Updated "+fmtClock(wx.fetchedAt)+" · "+wx.live.length+"-model live consensus")}</div>
   <div class="grid2">
    <div class="stat"><div class="lab">${t("feels")}</div><div class="val num">${h.feels[ci]!=null?temp(h.feels[ci]):"—"}</div></div>
    <div class="stat"><div class="lab">${t("windSpeed")}</div><div class="val num">${wind(c.wind_speed_10m)}</div><div class="sub">${t("gust")}: <span class="num">${wind(c.wind_gusts_10m)}</span> · ${dir(c.wind_direction_10m)}</div></div>
    <div class="stat"><div class="lab">${t("rainL")}</div><div class="val num">${f2(c.precipitation)} mm</div></div>
    <div class="stat"><div class="lab">${t("humidity")}</div><div class="val num">${f2(c.relative_humidity_2m)} %</div></div>
    <div class="stat"><div class="lab">${t("pressure")}</div><div class="val num">${f2(c.pressure_msl)} hPa</div></div>
    <div class="stat"><div class="lab">${t("sunrise")}</div><div class="val num">${wx.sun.rise?fmtTime(wx.sun.rise):"—"}</div></div>
    <div class="stat"><div class="lab">${t("sunset")}</div><div class="val num">${wx.sun.set?fmtTime(wx.sun.set):"—"}</div></div>
    <div class="stat"><div class="lab">🌊 ${t("waveLbl")}</div><div class="val num">${wx.marine?f2(wx.marine.wave_height)+" m":"—"}</div><div class="sub">${wx.marine?((lang==="dv"?"ކަނޑު ":"Sea ")+'<span class="num nw" dir="ltr">'+f2(wx.marine.sea_surface_temperature)+" °C</span>"):""}</div></div>
   </div>`;

  // v1.4.48 summary sentence tile (kodi): one public-speaking sentence
  // for the next 24h — rainy/scattered/thunder/calm/windy/rough — not details.
  (function(){
    const idx24=[];for(let k=0;k<Math.min(24,h.time.length-ci);k++)idx24.push(ci+k);
    const rainTot=idx24.reduce((a,i)=>a+(h.rain[i]||0),0);
    const probMax=idx24.length?Math.max(...idx24.map(i=>h.prob?.[i]??0)):0;
    const wetH=idx24.filter(i=>(h.rain[i]||0)>=0.1).length;
    const thunder=idx24.some(i=>(h.code?.[i]??0)>=95);
    const windMax=idx24.length?Math.max(...idx24.map(i=>h.wind[i]||0)):0;
    const gustMax=idx24.length?Math.max(...idx24.map(i=>h.gust[i]||0)):0;
    let waveMax=wx.marine?wx.marine.wave_height:null;
    if(wx.marineHourly&&wx.marineHourly.time.length){const mi=wx.marineHourly.time.indexOf(h.time[ci]);if(mi>=0){const wv=wx.marineHourly.wave.slice(mi,mi+24).filter(v=>v!=null);if(wv.length)waveMax=Math.max(...wv)}}
    const windy=windMax>=35||gustMax>=50, rough=waveMax!=null&&waveMax>=1.5;
    const rainy=rainTot>=5||wetH>=8, scattered=!rainy&&(rainTot>=0.5||probMax>=40||wetH>=2);
    let en,dv;
    const enSea=windy&&rough?", with strong winds and rough seas":windy?", with strong winds":rough?", with rough seas":"";
    const dvSea=windy&&rough?"، ވައި ގަދަވެ ކަނޑު ގަދަވާނެ":windy?"، ވައި ގަދަވާނެ":rough?"، ކަނޑު ގަދަވާނެ":"";
    const enCare=(windy||rough||thunder)?", so please travel carefully":"";
    const dvCare=(windy||rough||thunder)?"؛ ދަތުރުކުރާއިރު ސަމާލުވޭ":"";
    if(thunder){en=`Over the next 24 hours, expect thunderstorms and rain${enSea}${enCare}.`;dv=`ކުރިޔަށް އޮތް 24 ގަޑިއިރުގައި ގުގުރުމާއެކު ވާރޭ ވެހޭނެ${dvSea}${dvCare}.`}
    else if(rainy){en=`Over the next 24 hours, expect rainy weather${enSea}${enCare}.`;dv=`ކުރިޔަށް އޮތް 24 ގަޑިއިރުގައި ވާރޭ ވެހޭނެ${dvSea}${dvCare}.`}
    else if(scattered){en=`Over the next 24 hours, expect scattered showers${enSea}${enCare}.`;dv=`ކުރިޔަށް އޮތް 24 ގަޑިއިރުގައި އެކި ތަންތަނަށް ވިއްސާރަ ވެދާނެ${dvSea}${dvCare}.`}
    else if(windy||rough){en=`Over the next 24 hours, expect little rain${enSea}${enCare}.`;dv=`ކުރިޔަށް އޮތް 24 ގަޑިއިރުގައި ވާރޭ ކުޑަވާނެ${dvSea}${dvCare}.`}
    else{en=`Over the next 24 hours, expect calm and mostly dry weather.`;dv=`ކުރިޔަށް އޮތް 24 ގަޑިއިރުގައި މޫސުން މަޑުވެ، ވާރޭ ކުޑަވާނެ.`}
    const el=$("#summaryBody");if(el)el.innerHTML=`<p class="summary-sentence">${lang==="dv"?dv:en}</p>`;
  })();
  // Rain 48h — rich panel ported from the space app (v1.4.32): headline,
  // 6/12/24/48h tiles, 48-bar chance chart (colour = mm/h, glow + strip =
  // model agreement), heaviest hour, rain windows. Dhivehi: one fact per
  // line, numbers/times LTR isolates so RTL can never flip them.
  const L=(en,dv)=>lang==="dv"?dv:en;
  const N48=Math.min(48,h.time.length-ci);
  const hrs=[];for(let k=0;k<N48;k++){const i=ci+k,con=consensusHour(i);
    const prob=h.prob&&h.prob[i]!=null?h.prob[i]:(con.models?con.agree/con.models*100:0);
    hrs.push({i,t:h.time[i],mm:con.rain||0,prob,agree:con.wetFrac??0});}
  const tile=(span)=>{const part=hrs.slice(0,span);const mm=part.reduce((a,x)=>a+x.mm,0);
    const up=part.length?Math.max(...part.map(x=>x.prob)):0;
    return `<div class="rain-tile"><div class="lab num" dir="ltr">${span}H</div><div class="val num" dir="ltr">${f2(mm)} mm</div><div class="sub">${L("up to","އެންމެ ބޮޑު ފުރުސަތު")} <span class="num" dir="ltr">${Math.round(up)}%</span></div></div>`};
  // Rain windows: wet hours (consensus >=0.1 mm), dry gaps up to 3h merged.
  const wins=[];let curW=null,gap=0;
  hrs.forEach((x,k)=>{if(x.mm>=0.1){if(!curW)curW={s:k,e:k,mm:0,peak:0};curW.e=k;curW.mm+=x.mm;curW.peak=Math.max(curW.peak,x.mm);gap=0}
    else if(curW){gap++;if(gap>3){wins.push(curW);curW=null;gap=0}else curW.mm+=x.mm}});
  if(curW)wins.push(curW);
  const rainingNow=rc.cls==="bad"; // v1.4.53: tiny <1mm must not headline as raining
  let headline;
  if(rainingNow&&wins.length&&wins[0].s===0)
    headline=L(`Raining now — expected to ease after ${fmtTime(h.time[ci+wins[0].e+1]||h.time[ci+wins[0].e])}`,
               `މިހާރު ވާރޭ ވެހޭ — ${fmtDayTime(h.time[ci+wins[0].e+1]||h.time[ci+wins[0].e])} ފަހުން މަޑުވާނެ ކަމަށް ބެލެވޭ`);
  else if(wins.length&&wins[0].s===0&&hrs[0]&&hrs[0].mm<1.0)
    headline=L("Possible drizzle now — tiny amount, not confirmed rain",
               "މިހާރު ވިއްސާރަ ވެދާނެ — ކުދި މިންވަރެއް، ޔަގީން ވާރޭއެއް ނޫން");
  else if(wins.length)
    headline=L(`Rain likely from ${fmtDay(h.time[ci+wins[0].s])}, ${fmtTime(h.time[ci+wins[0].s])}`,
               `ވިއްސާރަ ވެދާނެ — ފެށޭ ${fmtDayTime(h.time[ci+wins[0].s])}`);
  else headline=L("No rain expected in the next 48 hours","ކުރިޔަށް އޮތް 48 ގަޑިއިރުގައި ވާރޭ ވެހޭނެ ކަމަށް ނުބެލެވޭ");
  const heavyX=hrs.reduce((a,x)=>x.mm>(a?a.mm:-1)?x:a,null);
  const winLines=wins.slice(0,3).map(w=>{
    const sT=h.time[ci+w.s],eT=h.time[Math.min(ci+w.e+1,h.time.length-1)],dur=w.e-w.s+1;
    if(lang==="dv")return `<div class="rain-win">☔ ވިއްސާރަ ވެދާނެ<br>ފެށޭ ${fmtDayTime(sT)}<br>ނިމޭ ${fmtDayTime(eT)}<br><span class="num" dir="ltr">~${f2(w.mm)} mm</span> · <span class="num" dir="ltr">${dur}h</span></div>`;
    return `<div class="rain-win">☔ Rain likely <span class="num nw" dir="ltr">${fmtDay(sT)}, ${fmtTime(sT)} → ${fmtDay(eT)}, ${fmtTime(eT)}</span> · <span class="num nw" dir="ltr">~${f2(w.mm)} mm over ${dur}h, peak ${f2(w.peak)} mm/h</span></div>`}).join("");
  $("#rainBody").innerHTML=`
   <div class="rain-head">${headline}</div>
   <div class="rain-tiles">${tile(6)}${tile(12)}${tile(24)}${tile(48)}</div>
   ${heavyX&&heavyX.mm>0?`<div class="rain-win">${t("rainHeaviest")}: ${fmtDayTime(heavyX.t)} — ${L("about","ގާތްގަނޑަކަށް")} <span class="num nw" dir="ltr">${f2(heavyX.mm)} mm (${Math.round(heavyX.prob)}% ${L("chance","ފުރުސަތު")})</span></div>`:""}
   ${winLines||`<div class="rain-win">${t("rainNoWindow")}</div>`}
   <div class="rnote">${t("rainChances")}</div>`;
  renderHours();
}
function wxIcon(c){if(c===0)return"☀️";if(c===1||c===2)return"🌤️";if(c===3)return"☁️";if(c===45||c===48)return"🌫️";if(c>=95)return"⛈️";if(c>=80)return"🌦️";if(c>=61)return"🌧️";if(c>=51)return"🌦️";return"☁️"}
function renderHours(){
  if(!wx)return;const h=wx.h;const ci0=h.time.findIndex(x=>new Date(x)>=new Date(Date.now()-3600e3));const start=ci0<0?0:ci0;
  const count=Math.min(hourRange,h.time.length-start);
  if(selHour<start||selHour>=start+count)selHour=start;
  const L=(en,dv)=>lang==="dv"?dv:en;
  const idx=[];for(let k=0;k<count;k++)idx.push(start+k);
  const val=i=>tab==="temp"?(h.temp[i]??0):tab==="rain"?(consensusHour(i).rain||0):(h.wind[i]??0);
  const val2=i=>tab==="temp"?(h.feels[i]??h.temp[i]??0):tab==="rain"?(h.prob&&h.prob[i]!=null?h.prob[i]:0):(h.gust[i]??0);
  const unit=tab==="temp"?(unitT==="F"?"°F":"°C"):tab==="rain"?"mm":(unitW==="mph"?"mph":"km/h");
  const conv=v=>tab==="temp"&&unitT==="F"?v*9/5+32:tab==="wind"&&unitW==="mph"?v*0.621371:v;
  // Graph (SVG): selected metric only — temp line + dashed feels-like,
  // rain bars + dashed chance, wind line + dashed gust.
  const W=960,H=270,PL=56,PR=tab==="rain"?58:18,PT=44,PB=52;
  const all=idx.flatMap(i=>tab==="rain"?[val(i)]:[conv(val(i)),conv(val2(i))]).filter(v=>v!=null&&isFinite(v));
  let lo=tab==="temp"?Math.min(...all):0,hi=Math.max(...all,0);
  if(tab==="temp"){lo=Math.floor(lo-1);hi=Math.ceil(hi+1)}
  else if(tab==="rain"){lo=0;hi=Math.max(hi*1.25,0.5)}
  else{lo=0;hi=Math.max(hi*1.15,10)}
  if(hi-lo<1)hi=lo+1;
  const X=k=>PL+(W-PL-PR)*(count<=1?0:k/(count-1)), Y=v=>PT+(H-PT-PB)*(1-(v-lo)/(hi-lo));
  const line=(fn)=>idx.map((i,k)=>(k?"L":"M")+X(k).toFixed(1)+" "+Y(conv(fn(i))).toFixed(1)).join(" ");
  const mainCol=tab==="temp"?"#f5a623":tab==="rain"?"#38bdf8":"#5ec8d8";
  const axisNum=v=>tab==="temp"?Math.round(v)+"°":v>=10?String(Math.round(v)):v>=1?v.toFixed(1):v.toFixed(2);
  const shortTime=iso=>{const d=new Date(iso);let hh=d.getHours();const ap=hh>=12?"PM":"AM";hh=hh%12||12;return hh+" "+ap};
  let g=`<svg id="hourGraph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t(tab==="temp"?"temp":tab)}">`;
  /* Clean chart (kodi 16 Dec 2026): bars/line + one dashed line only.
     No filled model-spread band fighting the data; the note below
     honestly says models can differ. Few gridlines, clear axes. */
  [0,0.5,1].forEach(f=>{const v=lo+(hi-lo)*f,y=Y(v);
    g+=`<line x1="${PL}" y1="${y}" x2="${W-PR}" y2="${y}" stroke="rgba(255,255,255,${f===0?0.28:0.12})"/><text x="${PL-10}" y="${y+6}" fill="#dbe7e2" font-size="17" text-anchor="end">${axisNum(v)}</text>`;
    if(tab==="rain")g+=`<text x="${W-PR+10}" y="${y+6}" fill="#e2e8f0" font-size="16">${Math.round(f*100)}%</text>`});
  if(tab==="rain"){const bw=Math.max(3,(W-PL-PR)/count-3);
    idx.forEach((i,k)=>{const v=val(i),y=Y(v),hh=Math.max(v>0?3:0,Y(0)-y);
      if(hh>0)g+=`<rect x="${(X(k)-bw/2).toFixed(1)}" y="${(Y(0)-hh).toFixed(1)}" width="${bw}" height="${hh.toFixed(1)}" rx="3" fill="#38bdf8" opacity="0.92"/>`});
    const probLine=idx.map((i,k)=>(k?"L":"M")+X(k).toFixed(1)+" "+(PT+(H-PT-PB)*(1-Math.min(100,val2(i))/100)).toFixed(1)).join(" ");
    g+=`<path d="${probLine}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" opacity="0.9" stroke-linejoin="round"/>`;
  }else{
    g+=`<path d="${line(val)} L${X(count-1)} ${Y(lo)} L${X(0)} ${Y(lo)} Z" fill="${mainCol}" opacity="0.10"/>`;
    g+=`<path d="${line(val2)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" opacity="0.85" stroke-linejoin="round"/>`;
    g+=`<path d="${line(val)}" fill="none" stroke="${mainCol}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  /* Selected hour: thin line + small dark tooltip (time + value),
     never a giant white pill covering the chart. */
  const selK=selHour-start,sx=X(selK),sy=Y(conv(val(selHour)));
  const selVal=tab==="rain"?`${f2(val(selHour))} mm · ${Math.round(val2(selHour))}%`
    :tab==="temp"?`${f2(conv(val(selHour)))} ${unit}`:`${f2(conv(val(selHour)))} ${unit}`;
  const selLab=`${shortTime(h.time[selHour])} · ${selVal}`;
  const labW=Math.max(120,selLab.length*10.5),labX=Math.min(Math.max(sx-labW/2,PL),W-PR-labW);
  const labY=sy>PT+52?sy-46:sy+18;
  g+=`<line x1="${sx}" y1="${PT-6}" x2="${sx}" y2="${H-PB}" stroke="#e3b341" stroke-width="2" opacity="0.85"/>`;
  g+=`<circle cx="${sx}" cy="${sy}" r="6" fill="${mainCol}" stroke="#fff" stroke-width="2.5"/>`;
  g+=`<rect x="${labX}" y="${labY}" width="${labW}" height="32" rx="10" fill="rgba(7,32,42,.94)" stroke="rgba(244,239,226,.35)"/><text x="${labX+labW/2}" y="${labY+22}" fill="#f4efe2" font-size="17" font-weight="700" text-anchor="middle" direction="ltr" unicode-bidi="isolate">${selLab}</text>`;
  /* Time labels every 6 hours (12 for 96h), short "5 PM" form so they
     can never collide; date once on its own row at each day change. */
  const step=count>48?12:6;
  let prevDay=null;
  idx.forEach((i,k)=>{
    const d=new Date(h.time[i]),day=d.getDate()+"/"+(d.getMonth()+1);
    if(k%step===0||k===count-1){
      const anchor=k===0?"start":k===count-1?"end":"middle";
      const tx=k===0?PL:k===count-1?W-PR:X(k);
      g+=`<text x="${tx}" y="${H-28}" fill="#dbe7e2" font-size="17" text-anchor="${anchor}">${shortTime(h.time[i])}</text>`;
    }
    if(day!==prevDay){
      const anchor=k===0?"start":"middle";
      const tx=Math.min(Math.max(X(k),PL),W-PR);
      g+=`<text x="${tx}" y="${H-6}" fill="#9fb8b1" font-size="15" text-anchor="${anchor}">${day}</text>`;
      prevDay=day;
    }
  });
  /* Clickable bars/chart (kodi 16 Dec 2026): invisible hit column per
     hour over the whole plot, so tapping a blue bar (or anywhere in
     that hour's column) selects it — tooltip + detail update. */
  idx.forEach((i,k)=>{const x0=k===0?PL:(X(k-1)+X(k))/2,x1=k===count-1?W-PR:(X(k)+X(k+1))/2;
    g+=`<rect class="hour-hit" data-hour="${i}" x="${x0.toFixed(1)}" y="${PT-6}" width="${(x1-x0).toFixed(1)}" height="${H-PB-PT+6}" fill="transparent" style="cursor:pointer"><title>${shortTime(h.time[i])}</title></rect>`});
  g+="</svg>";
  const legend=tab==="rain"
    ?`<span class="lg"><span class="lg-bar"></span>${t("rain")} mm</span><span class="lg"><span class="lg-dash"></span>${t("chanceLbl")} %</span>`
    :tab==="temp"
    ?`<span class="lg"><span class="lg-line" style="background:#f5a623"></span>${L("Temp","ފިނިހޫނުމިން")} ${unit}</span><span class="lg"><span class="lg-dash"></span>${t("feels")}</span>`
    :`<span class="lg"><span class="lg-line" style="background:#5ec8d8"></span>${t("wind")} ${unit}</span><span class="lg"><span class="lg-dash"></span>${t("gust")}</span>`;
  g=`<div class="hour-legend">${legend}</div>`+g;
  $("#hourGraphWrap").innerHTML=g;
  $$("#hourGraph .hour-hit").forEach(r=>{r.addEventListener("pointerdown",e=>{e.preventDefault();const hr=+r.dataset.hour;if(hr!==selHour){selHour=hr;renderHours()}})});
  const hg=$("#hourGraph");if(hg){let scrub=false;hg.addEventListener("pointerdown",()=>scrub=true);window.addEventListener("pointerup",()=>scrub=false,{once:true});
    hg.addEventListener("pointermove",e=>{if(!scrub||e.pointerType!=="mouse")return;const rect=hg.getBoundingClientRect();const vx=(e.clientX-rect.left)/rect.width*960;const k=Math.round((vx-56)/(960-56-(tab==="rain"?58:18))*(count-1));const hr=start+Math.min(count-1,Math.max(0,k));if(hr!==selHour){selHour=hr;renderHours()}})}
  $("#hourlyHead").textContent=lang==="dv"?`ކުރިޔަށް އޮތް \u2066${hourRange}\u2069 ގަޑިއިރު`:`Next ${hourRange} hours`;
  $("#graphNote").textContent=tab==="rain"
    ?L("Bars = rain amount. Dashed line = chance. Models can differ on tropical showers — tap an hour below for detail.","ބާރު = ވާރޭގެ މިންވަރު. ޑޭޝް ލައިން = ފުރުސަތު. މޮޑެލްތައް އެކި ތަންތަނުގެ ވިއްސާރައިގައި އެއްބަސް ނުވެދާނެ — ތަފްސީލަށް ތިރީގައި ގަޑިއަކަށް ޖަހާ.")
    :L("Solid line = forecast. Dashed line = "+(tab==="temp"?"feels-like":"gust")+". Models can differ — tap an hour below for detail.","ސޮލިޑް ލައިން = ފޯރްކާސްޓް. ޑޭޝް ލައިން = "+(tab==="temp"?"އިހުސާސްވާ ފިނިހޫނުމިން":"ވިލާގަނޑު")+". މޮޑެލްތައް އެއްބަސް ނުވެދާނެ — ތަފްސީލަށް ތިރީގައި ގަޑިއަކަށް ޖަހާ.");
  const agreeCol=a=>a>=0.75?"#4ade80":a>=0.5?"#facc15":a>=0.25?"#fb923c":"#f87171";
  let html="";for(const i of idx){const con=consensusHour(i);
    let pill,sub;
    if(tab==="temp"){pill=`${L("Temp","ފިނިހޫނުމިން")}<b class="num" dir="ltr">${f2(conv(h.temp[i]??0))} ${unit}</b>`;sub=`${t("feels")}<br><span class="num" dir="ltr">${h.feels[i]!=null?f2(conv(h.feels[i]))+" "+unit:"—"}</span>`}
    else if(tab==="rain"){pill=`${t("rain")}<b class="num" dir="ltr">${f2(con.rain||0)} mm</b>`;sub=`<span class="num" dir="ltr">${Math.round(h.prob?.[i]??0)}%</span> ${t("chanceLbl")}`}
    else{pill=`${t("wind")}<b class="num" dir="ltr">${f2(conv(h.wind[i]??0))} ${unit}</b>`;sub=`${t("gust")} <span class="num" dir="ltr">${f2(conv(h.gust[i]??0))} ${unit}</span><br>${dir(h.wdir[i])}`}
    const agree=con.wetFrac??0;
    html+=`<div class="hcard ${i===selHour?"sel":""}" data-hour="${i}" role="button" tabindex="0"><div class="t">${i===start?t("nowLbl"):fmtTime(h.time[i])}</div><div class="d" style="font-size:11px;color:var(--muted)">${fmtDayHtml(h.time[i])}</div><div class="ic">${wxIcon(h.code?h.code[i]:2)}</div><div class="pill">${pill}</div><div class="s">${sub}</div><div class="agree" style="background:${agreeCol(agree)}"></div></div>`}
  $("#hours").innerHTML=html;
  $$("#hours .hcard").forEach(c=>{const pick=()=>{selHour=+c.dataset.hour;renderHours()};c.onclick=pick;c.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}}});
  // Detail: selected tab's facts only.
  const i=selHour,con=consensusHour(i);
  const head=`<b>${i===start?L("Now","މިހާރު")+" · ":""}${fmtDayTime(h.time[i])} · ${codeText(h.code?h.code[i]:2)}</b>`;
  let facts;
  if(tab==="temp")facts=`${L("Temp","ފިނިހޫނުމިން")} <span class="num" dir="ltr">${temp(h.temp[i]??0)}</span> &nbsp; ${t("feels")} <span class="num" dir="ltr">${h.feels[i]!=null?temp(h.feels[i]):"—"}</span> &nbsp; ${t("humidity")} <span class="num" dir="ltr">${h.hum&&h.hum[i]!=null?f2(h.hum[i])+" %":"—"}</span>`;
  else if(tab==="rain")facts=`${t("rain")} <span class="num" dir="ltr">${f2(con.rain||0)} mm</span> &nbsp; ${t("chanceLbl")} <span class="num" dir="ltr">${Math.round(h.prob?.[i]??0)}%</span> &nbsp; ${L("Models agreeing","އެއްބަސްވާ މޮޑެލްތައް")} <span class="num" dir="ltr">${con.agree}/${con.models}</span>`;
  else facts=`${t("wind")} <span class="num" dir="ltr">${wind(h.wind[i]??0)}</span> &nbsp; ${t("gust")} <span class="num" dir="ltr">${wind(h.gust[i]??0)}</span> &nbsp; ${dir(h.wdir[i])}`;
  $("#hourDetail").innerHTML=`<div class="hour-detail"><div>${head}</div><div>${facts}</div></div>`;
  $("#agreeNote").textContent=L("Coloured line under each hour = share of models forecasting rain (green high, red low).","ކޮންމެ ގަޑިއެއްގެ ތިރީގައި ކުލަ ލައިން = ވާރޭ ވެހޭނެ ކަމަށް ދައްކާ މޮޑެލްތަކުގެ ވަރު (ފެހި = ބޮޑު، ރަތް = ކުދި).");
  $("#hourlySub").innerHTML="";
}
async function pickPlace(lat,lon,name){
  place={lat:+lat.toFixed(4),lon:+lon.toFixed(4),name:name||await reverseName(lat,lon)||`${f2(lat)}, ${f2(lon)}`};
  localStorage.setItem("kw-place",JSON.stringify(place));
  if(typeof loadRainbow==="function")loadRainbow(place.lat,place.lon);
  statusKind="loadingPlace";paintStatus();
  try{await loadWeather(place.lat,place.lon);renderAll();statusKind="live";paintStatus();}
  catch(e){statusKind="wxError";statusArg=e.message;paintStatus();}
}
const MV_PLACES=[
{n:"Haa Alifu Atoll",lat:6.95,lon:72.95,a:["haa alifu","ha alifu","north thiladhunmathi"]},
{n:"Haa Dhaalu Atoll",lat:6.58,lon:73.05,a:["haa dhaalu","ha dhaalu","south thiladhunmathi"]},
{n:"Shaviyani Atoll",lat:6.25,lon:73.2,a:["shaviyani","north miladhunmadulu"]},
{n:"Noonu Atoll",lat:5.85,lon:73.3,a:["noonu","south miladhunmadulu"]},
{n:"Raa Atoll",lat:5.6,lon:72.95,a:["raa","north maalhosmadulu"]},
{n:"Baa Atoll",lat:5.15,lon:73.0,a:["baa","south maalhosmadulu"]},
{n:"Lhaviyani Atoll",lat:5.35,lon:73.6,a:["lhaviyani","faadhippolhu"]},
{n:"Kaafu Atoll",lat:4.3,lon:73.5,a:["kaafu","north male atoll","male atoll"]},
{n:"Alifu Alifu Atoll",lat:4.1,lon:72.8,a:["alifu alifu","alif alif","north ari atoll","ari atoll"]},
{n:"Alifu Dhaalu Atoll",lat:3.7,lon:72.9,a:["alifu dhaalu","alif dhaalu","south ari atoll"]},
{n:"Vaavu Atoll",lat:3.5,lon:73.5,a:["vaavu","felidhu atoll"]},
{n:"Meemu Atoll",lat:3.0,lon:73.6,a:["meemu","mulaku atoll"]},
{n:"Faafu Atoll",lat:3.2,lon:73.0,a:["faafu","north nilandhe atoll"]},
{n:"Dhaalu Atoll",lat:2.8,lon:73.0,a:["dhaalu","south nilandhe atoll"]},
{n:"Thaa Atoll",lat:2.3,lon:73.2,a:["thaa","kolhumadulu"]},
{n:"Laamu Atoll",lat:1.9,lon:73.35,a:["laamu","haddhunmathi"]},
{n:"Gaafu Alifu Atoll",lat:0.7,lon:73.4,a:["gaafu alifu","north huvadhu atoll","huvadhu atoll"]},
{n:"Gaafu Dhaalu Atoll",lat:0.3,lon:73.2,a:["gaafu dhaalu","south huvadhu atoll"]},
{n:"Gnaviyani Atoll",lat:-0.3,lon:73.2,a:["gnaviyani","fuvahmulah atoll"]},
{n:"Seenu Atoll",lat:-0.6,lon:73.1,a:["seenu","addu atoll","addu"]},
{n:"Malé",lat:4.175,lon:73.509,a:["male","male city"]},
{n:"Hulhumalé",lat:4.21,lon:73.545,a:["hulhumale"]},
{n:"Villimalé",lat:4.17,lon:73.485,a:["villimale","villingili"]},
{n:"Hithadhoo",lat:-0.6,lon:73.08,a:["hithadhoo","addu city"]},
{n:"Fuvahmulah",lat:-0.3,lon:73.18,a:["fuvahmulah"]},
{n:"Kulhudhufushi",lat:6.62,lon:73.07,a:["kulhudhufushi"]},
{n:"Thinadhoo",lat:0.53,lon:72.99,a:["thinadhoo"]},
{n:"Naifaru",lat:5.44,lon:73.35,a:["naifaru"]},
{n:"Eydhafushi",lat:5.1,lon:73.07,a:["eydhafushi"]},
{n:"Dhangethi",lat:3.61,lon:72.95,a:["dhangethi"]},
{n:"Maamigili",lat:3.47,lon:72.84,a:["maamigili"]},
{n:"Gan",lat:1.92,lon:73.54,a:["gan","laamu gan"]},
{n:"Kadhdhoo",lat:1.86,lon:73.52,a:["kadhdhoo"]},
{n:"Funadhoo",lat:6.15,lon:73.28,a:["funadhoo"]},
{n:"Manadhoo",lat:5.77,lon:73.38,a:["manadhoo"]},
{n:"Velidhoo",lat:5.66,lon:73.28,a:["velidhoo"]},
{n:"Ungoofaaru",lat:5.67,lon:73.0,a:["ungoofaaru"]},
{n:"Dhidhdhoo",lat:6.88,lon:73.11,a:["dhidhdhoo"]},
{n:"Ihavandhoo",lat:6.95,lon:72.93,a:["ihavandhoo"]},
{n:"Hoandedhdhoo",lat:0.45,lon:73.0,a:["hoandedhdhoo"]},
{n:"Dharanboodhoo",lat:3.06,lon:72.93,a:["dharanboodhoo"]},
{n:"Milandhoo",lat:6.28,lon:73.25,a:["milandhoo"]},
{n:"Guraidhoo",lat:4.13,lon:73.45,a:["guraidhoo"]},
{n:"Maafushi",lat:3.94,lon:73.49,a:["maafushi"]},
{n:"Thulusdhoo",lat:4.38,lon:73.65,a:["thulusdhoo"]},
{n:"Himmafushi",lat:4.31,lon:73.57,a:["himmafushi"]},
{n:"Gulhi",lat:3.99,lon:73.51,a:["gulhi"]}
];
/* Worldwide fallback so English city/country search works in Dhivehi mode
   even when the geocoder is down — same shape as MV_PLACES, c = country. */
const WORLD_PLACES=[
{n:"Colombo",lat:6.93,lon:79.85,c:"Sri Lanka",a:["colombo"]},
{n:"Kochi",lat:9.93,lon:76.27,c:"India",a:["kochi","cochin"]},
{n:"Chennai",lat:13.08,lon:80.27,c:"India",a:["chennai","madras"]},
{n:"Thiruvananthapuram",lat:8.52,lon:76.94,c:"India",a:["thiruvananthapuram","trivandrum"]},
{n:"Mumbai",lat:19.08,lon:72.88,c:"India",a:["mumbai","bombay"]},
{n:"New Delhi",lat:28.61,lon:77.21,c:"India",a:["new delhi","delhi"]},
{n:"Bengaluru",lat:12.97,lon:77.59,c:"India",a:["bengaluru","bangalore"]},
{n:"Dubai",lat:25.2,lon:55.27,c:"United Arab Emirates",a:["dubai"]},
{n:"Abu Dhabi",lat:24.45,lon:54.38,c:"United Arab Emirates",a:["abu dhabi"]},
{n:"Doha",lat:25.29,lon:51.53,c:"Qatar",a:["doha"]},
{n:"Singapore",lat:1.35,lon:103.82,c:"Singapore",a:["singapore"]},
{n:"Kuala Lumpur",lat:3.14,lon:101.69,c:"Malaysia",a:["kuala lumpur","kl"]},
{n:"Bangkok",lat:13.76,lon:100.5,c:"Thailand",a:["bangkok"]},
{n:"Jakarta",lat:-6.21,lon:106.85,c:"Indonesia",a:["jakarta"]},
{n:"Manila",lat:14.6,lon:120.98,c:"Philippines",a:["manila"]},
{n:"Hong Kong",lat:22.32,lon:114.17,c:"China",a:["hong kong"]},
{n:"Tokyo",lat:35.68,lon:139.69,c:"Japan",a:["tokyo"]},
{n:"Beijing",lat:39.9,lon:116.41,c:"China",a:["beijing"]},
{n:"Shanghai",lat:31.23,lon:121.47,c:"China",a:["shanghai"]},
{n:"London",lat:51.51,lon:-0.13,c:"United Kingdom",a:["london"]},
{n:"Paris",lat:48.85,lon:2.35,c:"France",a:["paris"]},
{n:"Berlin",lat:52.52,lon:13.4,c:"Germany",a:["berlin"]},
{n:"New York",lat:40.71,lon:-74.01,c:"United States",a:["new york","nyc"]},
{n:"Los Angeles",lat:34.05,lon:-118.24,c:"United States",a:["los angeles","la"]},
{n:"Toronto",lat:43.65,lon:-79.38,c:"Canada",a:["toronto"]},
{n:"Sydney",lat:-33.87,lon:151.21,c:"Australia",a:["sydney"]},
{n:"Melbourne",lat:-37.81,lon:144.96,c:"Australia",a:["melbourne"]},
{n:"Sri Lanka",lat:6.93,lon:79.85,c:"Sri Lanka",a:["sri lanka","lanka"]},
{n:"India",lat:28.61,lon:77.21,c:"India",a:["india"]},
{n:"United Kingdom",lat:51.51,lon:-0.13,c:"United Kingdom",a:["united kingdom","uk","england","britain"]},
{n:"United States",lat:40.71,lon:-74.01,c:"United States",a:["united states","usa","us","america"]},
{n:"United Arab Emirates",lat:25.2,lon:55.27,c:"United Arab Emirates",a:["united arab emirates","uae","emirates"]},
{n:"Thailand",lat:13.76,lon:100.5,c:"Thailand",a:["thailand"]},
{n:"Malaysia",lat:3.14,lon:101.69,c:"Malaysia",a:["malaysia"]},
{n:"China",lat:39.9,lon:116.41,c:"China",a:["china"]},
{n:"Japan",lat:35.68,lon:139.69,c:"Japan",a:["japan"]},
{n:"Australia",lat:-33.87,lon:151.21,c:"Australia",a:["australia"]},
{n:"France",lat:48.85,lon:2.35,c:"France",a:["france"]},
{n:"Germany",lat:52.52,lon:13.4,c:"Germany",a:["germany"]},
{n:"Canada",lat:43.65,lon:-79.38,c:"Canada",a:["canada"]}
];
/* Strip accents so English typing matches accented names (male/mala/Malé). */
function fold(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function mvLocalSearch(q){
  const s=fold(q).trim().replace(/\s+atoll\s*$/,"").replace(/[^a-z ]/g,"").trim();
  if(s.length<2)return[];
  const hit=p=>{
    const hay=fold([p.n,...(p.a||[])].join(" "));
    if(hay.includes(s))return true;
    /* Query longer than the name ("north male") — match only on a whole
       word, so "hulhumale" does not drag in Malé just for containing "male". */
    const nm=fold(p.n).replace(/[^a-z ]/g,"").replace(/\s+atoll$/,"").trim();
    return nm.length>=3 && new RegExp("\\b"+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b").test(s);
  };
  const out=MV_PLACES.filter(hit).map(p=>({name:p.n,admin1:"Maldives",country:"Maldives",latitude:p.lat,longitude:p.lon}));
  for(const p of WORLD_PLACES){if(hit(p))out.push({name:p.n,admin1:p.c,country:p.c,latitude:p.lat,longitude:p.lon});}
  return out;
}
async function search(q){
  if(!q)return;statusKind="searching";paintStatus();
  const local=mvLocalSearch(q);
  let remote=[];
  try{const d=await jget(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`,12000);
    remote=d.results||[];
  }catch(e){/* geocoder down — local Maldivian places still work */}
  const seen=new Set();
  const r=[...local,...remote].filter(p=>{const k=p.name.toLowerCase()+"|"+p.latitude.toFixed(2)+","+p.longitude.toFixed(2);if(seen.has(k))return false;seen.add(k);return true});
  if(!r.length){$("#results").innerHTML="";statusKind="noPlace";statusArg=q;paintStatus();return}
  $("#results").innerHTML="<ul>"+r.map((p,i)=>`<li data-i="${i}"><b>${placeDv(p.name)}</b><small>${placeDv(dedupeName([p.admin1,p.country]))} · <span class="num nw" dir="ltr">${f2(p.latitude)}, ${f2(p.longitude)}</span></small></li>`).join("")+"</ul>";
  $$("#results li").forEach(li=>li.onclick=()=>{$("#results").innerHTML="";const p=r[+li.dataset.i];pickPlace(p.latitude,p.longitude,dedupeName([p.name,p.admin1,p.country]));});
}
$("#btnSearch").onclick=()=>search($("#q").value.trim());
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter")search($("#q").value.trim())});
$("#q").addEventListener("input",()=>{clearTimeout(window.__sq);window.__sq=setTimeout(()=>search($("#q").value.trim()),600)});
$("#btnLoc").onclick=()=>{
  if(!navigator.geolocation){statusKind="gpsNone";paintStatus();return}
  statusKind="gpsGetting";paintStatus();
  navigator.geolocation.getCurrentPosition(async p=>{const nm=await reverseName(p.coords.latitude,p.coords.longitude);pickPlace(p.coords.latitude,p.coords.longitude,nm);},
   async ()=>{ // GPS denied/unavailable → IP location, then ask
     try{const ip=await jget("https://ipwho.is/",8000);if(ip&&ip.latitude){pickPlace(ip.latitude,ip.longitude,nearestMvName(ip.latitude,ip.longitude)||dedupeName([ip.city,ip.country]));statusKind="ipLoc";statusArg=nearestMvName(ip.latitude,ip.longitude)||dedupeName([ip.city,ip.country]);paintStatus();return}}catch(e){}
     if(!place){statusKind="locFail";paintStatus();}
   },{timeout:10000});
};
function fmtCycTime(iso){if(!iso)return"—";if(lang==="dv")return fmtDay(iso)+", "+fmtTime(iso);const d=new Date(iso);return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})+", "+fmtTime(iso)}
function ageText(iso){if(!iso)return"";const mins=Math.max(0,Math.round((Date.now()-new Date(iso))/60000));if(lang==="dv"){if(mins<60)return mins+" މިނެޓް ކުރިން";const h=Math.floor(mins/60),m=mins%60;return h+" ގަޑި"+(m?" "+m+" މިނެޓް":"")+" ކުރިން"}if(mins<60)return mins+" min ago";const h=Math.floor(mins/60);return h+"h "+(mins%60)+"m ago"}
/* Hulhumalé and Malé are 4 km apart — at the regional zoom their name
   labels sit on top of each other. Hide Hulhumalé's label until the
   user zooms in close (zoom 7+), where the two no longer collide. */
/* =====================================================================
   Live sky-and-sea background v1.4.21 — ported from the approved
   space app (Web v54: scene.tsx + sea-gl.tsx + perf.ts, 12 Dec 2026).
   Layered pre-rendered cloud sprites by live cloud cover, sun/moon,
   birds + island on a sunny sky, three-depth rain, a WebGL shader
   sea strip along the bottom (calm lagoon with soft reflections when
   sunny, whitecaps + foam when the wind is up, rain ripples on the
   water), and gentle lightning ONLY in a real thunderstorm: thin
   fractal bolts, cloud-to-cloud and down toward the sea, one at a
   time, 7-14 s apart, slow smooth fade, NO screen flash and no
   strobe — epilepsy-safe. The page background is never darkened for
   alert severity; severity lives in the alerts section.
   Light as possible: 30 fps cap, backing-store caps, an adaptive
   quality governor that steps frame rate + resolution down on weak
   devices, nothing drawn while the tab is hidden, one still frame
   for prefers-reduced-motion, and the full 2D sea underneath as the
   fallback if WebGL is unavailable or its context is lost.
   Driven by the real forecast at the user's place via setSkyLive()
   (renderAll feeds cloud %, wind, rain mm, wave m, weather code and
   sunrise/sunset) — never invented. Defaults are a calm partly
   cloudy sea until the first live fetch lands. */

let BG={cloud:40,wind:12,wdir:45,rain:0,wave:0.8,waveDir:0,code:2,rise:null,set:null,dayOverride:null};
function setSkyLive(s){if(!s)return;
  for(const k of ["cloud","wind","wdir","rain","wave","waveDir","code"]){const v=s[k];if(v!=null&&isFinite(v))BG[k]=v}
  if(s.rise)BG.rise=s.rise; if(s.set)BG.set=s.set;
  if(s.day===true||s.day===false)BG.dayOverride=s.day;
  if(s.day===null)BG.dayOverride=null;}
function bgCondition(){const c=BG.code;
  if(c===0)return"clear"; if(c===1||c===2)return"partly"; if(c===3)return"cloudy";
  if(c===45||c===48)return"fog";
  if(c===51||c===53||c===55||c===56||c===57)return"drizzle";
  if(c===71||c===73||c===75||c===77||c===85||c===86)return"snow";
  if(c===95||c===96||c===99)return"thunderstorm";
  if(c>=61&&c<=82)return"rain";
  return"partly";}
function bgIsDay(){if(BG.dayOverride!=null)return BG.dayOverride;
  if(BG.rise&&BG.set){const now=Date.now(),r=Date.parse(BG.rise),s=Date.parse(BG.set);
    if(isFinite(r)&&isFinite(s)&&s>r)return now>=r&&now<s;}
  const h=new Date().getHours();return h>=6&&h<18;}
/* Rain intensity 0-1 from live precip mm (same /4 scale as the space app). */
function bgRainIntensity(){const r=BG.rain;return isFinite(r)?Math.min(1,Math.max(0,r/4)):0;}

/* --- perf.ts port: adaptive quality governor + backing-store fit --- */
const GOV_LEVELS=[{fps:30,scale:1},{fps:24,scale:0.8},{fps:18,scale:0.62},{fps:12,scale:0.45}];
function makeGovernor(){return{level:0,ema:16.7,lastCb:0,lastChange:0,samples:0,displayPeriod:16.7,
  get fps(){return GOV_LEVELS[this.level].fps},
  get scale(){return GOV_LEVELS[this.level].scale},
  get frameMs(){return 1000/this.fps},
  /* Feed every rAF timestamp (even skipped ones — late callbacks are
     the overload signal). True when the level changed. */
  tick(now){if(this.lastCb===0){this.lastCb=now;this.lastChange=now;return false}
    const interval=now-this.lastCb;this.lastCb=now;
    if(interval<=0||interval>250){this.ema=this.displayPeriod;return false}
    if(this.samples<90){this.samples++;
      if(interval<this.displayPeriod||this.samples===1)this.displayPeriod=Math.max(4,interval)}
    this.ema=this.ema*0.92+interval*0.08;
    const overloaded=this.ema>Math.max(27,this.displayPeriod*1.7);
    if(overloaded&&this.level<GOV_LEVELS.length-1&&now-this.lastChange>2500){
      this.level++;this.lastChange=now;this.ema=Math.max(this.displayPeriod,20);return true}
    const headroom=this.ema<Math.max(19,this.displayPeriod*1.18);
    if(headroom&&this.level>0&&now-this.lastChange>8000){
      this.level--;this.lastChange=now;return true}
    return false}};}
function fitScale(cssW,cssH,maxScale,maxPixels,scaleMul){
  const dpr=Math.min(window.devicePixelRatio||1,maxScale);
  let scale=dpr*scaleMul;
  const pixels=cssW*cssH*scale*scale;
  if(pixels>maxPixels&&pixels>0)scale*=Math.sqrt(maxPixels/pixels);
  return Math.max(0.25,scale);}

/* --- scene.tsx port: cloud sprites, overcast deck, sea texture --- */
function mulberry32(seed){let a=seed>>>0;return()=>{
  a|=0;a=(a+0x6d2b79f5)|0;
  let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return((t^(t>>>14))>>>0)/4294967296;};}
const CLOUD_TONES={
  bright:{lit:"255,255,255",mid:"238,244,250",shade:"178,196,216",belly:"120,144,172"},
  grey:{lit:"216,226,236",mid:"178,192,208",shade:"120,138,160",belly:"78,96,120"},
  dark:{lit:"168,180,198",mid:"128,142,164",shade:"84,98,122",belly:"52,64,86"},
  night:{lit:"148,164,192",mid:"104,120,150",shade:"66,80,108",belly:"40,52,78"}};
/* One realistic cloud: ~160 overlapping soft puffs lit from the upper
   right, vertical shade pass, silver-lining rims, shadow pockets,
   fine detail noise, feathered elliptical mask. */
function makeCloudSprite(seed,tone){
  const W=720,H=360,c=document.createElement("canvas");c.width=W;c.height=H;
  const g=c.getContext("2d");if(!g)return c;
  const rnd=mulberry32(seed),pal=CLOUD_TONES[tone],cx=W/2,baseY=H*0.62;
  const puffs=[];
  for(let i=0;i<26;i++){const u=i/25,spread=Math.sin(u*Math.PI);
    puffs.push({x:cx+(u-0.5)*W*0.78+(rnd()-0.5)*36,
      y:baseY-spread*(40+rnd()*66)-rnd()*22,r:34+spread*78+rnd()*30});}
  for(let i=0;i<135;i++){const u=rnd(),spread=Math.sin(u*Math.PI);
    puffs.push({x:cx+(u-0.5)*W*0.84+(rnd()-0.5)*30,
      y:baseY-rnd()*(30+spread*120),r:12+rnd()*34});}
  puffs.sort((a,b)=>b.r-a.r);
  const paint=(dy,rgb,aMul)=>{for(const p of puffs){
    const grad=g.createRadialGradient(p.x+p.r*0.28,p.y+dy-p.r*0.34,p.r*0.08,p.x,p.y+dy,p.r);
    grad.addColorStop(0,`rgba(${rgb},${0.85*aMul})`);
    grad.addColorStop(0.55,`rgba(${rgb},${0.5*aMul})`);
    grad.addColorStop(1,`rgba(${rgb},0)`);
    g.fillStyle=grad;g.beginPath();g.arc(p.x,p.y+dy,p.r,0,Math.PI*2);g.fill();}};
  paint(20,pal.belly,0.75);paint(6,pal.shade,0.8);paint(0,pal.mid,0.9);paint(-10,pal.lit,0.55);
  g.globalCompositeOperation="source-atop";
  const shade=g.createLinearGradient(0,H*0.08,0,H*0.92);
  shade.addColorStop(0,`rgba(${pal.lit},0.34)`);
  shade.addColorStop(0.45,"rgba(255,255,255,0)");
  shade.addColorStop(1,`rgba(${pal.belly},0.5)`);
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  for(const p of puffs){if(p.r<46)continue;
    const rim=g.createRadialGradient(p.x+p.r*0.3,p.y-p.r*0.62,p.r*0.05,p.x+p.r*0.3,p.y-p.r*0.62,p.r*0.62);
    rim.addColorStop(0,`rgba(${pal.lit},0.5)`);rim.addColorStop(1,`rgba(${pal.lit},0)`);
    g.fillStyle=rim;g.beginPath();g.arc(p.x+p.r*0.3,p.y-p.r*0.62,p.r*0.62,0,Math.PI*2);g.fill();
    const pocket=g.createRadialGradient(p.x-p.r*0.15,p.y+p.r*0.55,p.r*0.05,p.x-p.r*0.15,p.y+p.r*0.55,p.r*0.7);
    pocket.addColorStop(0,`rgba(${pal.belly},0.34)`);pocket.addColorStop(1,`rgba(${pal.belly},0)`);
    g.fillStyle=pocket;g.beginPath();g.arc(p.x-p.r*0.15,p.y+p.r*0.55,p.r*0.7,0,Math.PI*2);g.fill();}
  for(let i=0;i<400;i++){const u=rnd(),spread=Math.sin(u*Math.PI);
    const x=cx+(u-0.5)*W*0.82,y=baseY-rnd()*(24+spread*128),r=4+rnd()*16,dark=rnd()>0.5;
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,dark?`rgba(${pal.shade},0.16)`:`rgba(${pal.lit},0.18)`);
    grad.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=grad;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  g.globalCompositeOperation="destination-in";
  g.save();g.translate(cx,H*0.52);g.scale(1,0.52);
  const mask=g.createRadialGradient(0,0,W*0.18,0,0,W*0.5);
  mask.addColorStop(0,"rgba(0,0,0,1)");mask.addColorStop(0.78,"rgba(0,0,0,0.92)");
  mask.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=mask;g.fillRect(-W/2,-W/2,W,W);g.restore();
  g.globalCompositeOperation="source-over";
  return c;}
/* Wide soft overcast deck for cloudy / rain / storm skies. */
function makeOvercastSprite(seed,tone){
  const W=1024,H=340,c=document.createElement("canvas");c.width=W;c.height=H;
  const g=c.getContext("2d");if(!g)return c;
  const rnd=mulberry32(seed),pal=CLOUD_TONES[tone];
  for(let i=0;i<190;i++){const x=rnd()*W,y=rnd()*H*0.72,r=46+rnd()*130;
    const rgb=rnd()>0.55?pal.mid:pal.shade;
    const grad=g.createRadialGradient(x+r*0.2,y-r*0.3,r*0.1,x,y,r);
    grad.addColorStop(0,`rgba(${rgb},0.5)`);grad.addColorStop(1,`rgba(${rgb},0)`);
    g.fillStyle=grad;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  g.globalCompositeOperation="source-atop";
  const shade=g.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,`rgba(${pal.lit},0.22)`);
  shade.addColorStop(0.55,"rgba(255,255,255,0)");
  shade.addColorStop(1,`rgba(${pal.belly},0.55)`);
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  g.globalCompositeOperation="destination-in";
  const mask=g.createLinearGradient(0,0,0,H);
  mask.addColorStop(0,"rgba(0,0,0,1)");mask.addColorStop(0.62,"rgba(0,0,0,0.95)");
  mask.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=mask;g.fillRect(0,0,W,H);
  g.globalCompositeOperation="source-over";
  return c;}
/* Choppy-ocean texture tile for the 2D fallback sea: thousands of
   tiny wave strokes, foam flecks and glints in a seamless 512px tile,
   scrolled toward the viewer in perspective strips. */
function makeSeaTexture(){
  const S=512,c=document.createElement("canvas");c.width=S;c.height=S;
  const g=c.getContext("2d");if(!g)return c;
  const rnd=mulberry32(20261212);
  const wrapped=draw=>{for(const ox of[0,-S])for(const oy of[0,-S])draw(ox,oy);};
  for(let i=0;i<46;i++){const x=rnd()*S,y=rnd()*S,r=40+rnd()*130,teal=rnd()>0.45;
    wrapped((ox,oy)=>{const grad=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);
      grad.addColorStop(0,teal?"rgba(38,124,140,0.16)":"rgba(6,26,48,0.2)");
      grad.addColorStop(1,"rgba(0,0,0,0)");
      g.fillStyle=grad;g.fillRect(x+ox-r,y+oy-r,r*2,r*2);});}
  const palette=[["8,32,54",0.3],["16,54,80",0.28],["34,104,124",0.18],
    ["96,150,176",0.14],["168,205,226",0.1]];
  g.lineCap="round";
  for(let i=0;i<3400;i++){const x=rnd()*S,y=rnd()*S,len=5+rnd()*26;
    const arc=(rnd()-0.5)*5,slope=(rnd()-0.5)*4;
    let pick=rnd(),rgb=palette[0];
    for(const entry of palette){if(pick<entry[1]){rgb=entry;break}pick-=entry[1];}
    g.strokeStyle=`rgba(${rgb[0]},${0.06+rnd()*0.2})`;
    g.lineWidth=0.7+rnd()*1.3;
    wrapped((ox,oy)=>{g.beginPath();g.moveTo(x+ox,y+oy);
      g.quadraticCurveTo(x+ox+len/2,y+oy+arc,x+ox+len,y+oy+slope);g.stroke();});}
  for(let i=0;i<110;i++){const x=rnd()*S,y=rnd()*S,dots=4+Math.floor(rnd()*9);
    for(let d=0;d<dots;d++){const dx=(rnd()-0.5)*26,dy=(rnd()-0.5)*7,r=0.6+rnd()*1.7;
      g.fillStyle=`rgba(238,248,252,${0.12+rnd()*0.3})`;
      wrapped((ox,oy)=>{g.beginPath();g.arc(x+dx+ox,y+dy+oy,r,0,Math.PI*2);g.fill();});}}
  for(let i=0;i<650;i++){const x=rnd()*S,y=rnd()*S,len=2+rnd()*7;
    g.strokeStyle=`rgba(245,252,255,${0.25+rnd()*0.55})`;
    g.lineWidth=0.8+rnd()*0.9;
    wrapped((ox,oy)=>{g.beginPath();g.moveTo(x+ox,y+oy);
      g.lineTo(x+ox+len,y+oy+(rnd()-0.5)*1.6);g.stroke();});}
  return c;}
/* Sky gradient for a condition + day/night — muted, photographic
   tones (scene.tsx skyGradient). Painted on <body> under the canvas. */
function skyGradient(cond,day){
  if(!day){switch(cond){
    case"thunderstorm":return"linear-gradient(180deg,#101625 0%,#1a2138 48%,#262c46 82%,#2e3350 100%)";
    case"rain":case"drizzle":return"linear-gradient(180deg,#0e1828 0%,#182740 55%,#22354f 100%)";
    case"snow":return"linear-gradient(180deg,#18253e 0%,#283c5c 60%,#3a5174 100%)";
    case"cloudy":case"fog":return"linear-gradient(180deg,#141d2e 0%,#202e44 58%,#2c3e58 100%)";
    default:return"linear-gradient(180deg,#060d1f 0%,#0d1b36 52%,#18304f 84%,#1f3c5c 100%)";}}
  switch(cond){
    case"clear":return"linear-gradient(180deg,#0f6fb8 0%,#2b96d8 34%,#6fc3e8 62%,#b8e2f2 84%,#e8f2e2 100%)";
    case"partly":return"linear-gradient(180deg,#1f639e 0%,#448cbf 42%,#7db0d2 76%,#c3d6df 100%)";
    case"cloudy":return"linear-gradient(180deg,#42566b 0%,#63798e 50%,#8ea2b2 84%,#aebcc4 100%)";
    case"fog":return"linear-gradient(180deg,#576775 0%,#7e8e9b 55%,#a3aeb6 100%)";
    case"rain":case"drizzle":return"linear-gradient(180deg,#2c4763 0%,#46637f 50%,#6d8aa3 84%,#93a9b8 100%)";
    case"thunderstorm":return"linear-gradient(180deg,#1e2740 0%,#333f5e 50%,#525e7e 86%,#6b7592 100%)";
    case"snow":return"linear-gradient(180deg,#54769e 0%,#85a3c2 55%,#b7c9dc 100%)";
    default:return"linear-gradient(180deg,#1f639e 0%,#448cbf 42%,#7db0d2 76%,#c3d6df 100%)";}}

/* --- sea-gl.tsx port: WebGL shader sea over the bottom 28% strip.
   Perspective ocean plane, layered directional waves with sharp
   crests, fresnel sky reflection, sun/moon glitter, foam on crest
   tops, rain ripples. Live wind (+ forecast wave height as a floor)
   sets chop/foam; sunny is a calm lagoon with soft reflections
   only. Colours lerp every frame so states melt, never snap.
   No WebGL -> canvas hides, 2D sea underneath shows. --- */
const SEA_VERT=`attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;
const SEA_FRAG=`precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_chop;      /* 0 glassy .. 1 storm */
uniform float u_rain;      /* 0..1 ripple density */
uniform vec3 u_deep;
uniform vec3 u_shallow;
uniform vec3 u_sky;        /* reflected sky / horizon haze */
uniform vec3 u_sunCol;
uniform float u_sunAmt;    /* glitter strength, 0 under full cloud */
uniform float u_sunX;      /* sun azimuth, -1..1 across screen */
uniform float u_foamAmt;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}
float fbm(vec2 p) {
  /* 3 octaves (was 4): the 4th added cost, not visible detail,
     at background resolution (light-as-possible, 12 Dec 2026). */
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.13 + vec2(19.7, 7.3);
    a *= 0.5;
  }
  return v;
}

/* Layered directional waves with sharpened crests — the shape
   that reads as choppy game water instead of rolling hills.
   Domain-warped by slow noise so wave trains bend and break
   up instead of marching in ruled lines. */
float waveHeight(vec2 p, float t) {
  vec2 warp = vec2(
    fbm(p * 0.16 + vec2(t * 0.03, 0.0)),
    fbm(p * 0.16 + vec2(4.7, -t * 0.025))) - 0.5;
  p += warp * (0.7 + u_chop * 2.6);
  float h = 0.0;
  float amp = 0.26 + u_chop * 1.18;
  float freq = 0.85;
  float speed = 0.42 + u_chop * 1.7;
  vec2 dir = normalize(vec2(0.28, 1.0));
  for (int i = 0; i < 4; i++) {
    float ph = dot(p, dir) * freq + t * speed;
    float w = 1.0 - abs(sin(ph));
    w = pow(w, 2.6);                 /* sharp crest, wide trough */
    h += w * amp;
    /* Second train crossing at an angle, phase-shifted. */
    vec2 dir2 = vec2(-dir.y, dir.x);
    float ph2 = dot(p, dir2) * freq * 1.31 - t * speed * 0.82 + 1.7;
    float w2 = pow(1.0 - abs(sin(ph2)), 3.0);
    h += w2 * amp * 0.42;
    dir = normalize(vec2(dir.x * 0.82 - dir.y * 0.57,
                         dir.x * 0.57 + dir.y * 0.82));
    freq *= 1.92;
    amp *= 0.52;
    speed *= 1.24;
  }
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;   /* y: 0 bottom, 1 horizon */
  float aspect = u_res.x / u_res.y;
  float t = u_time;

  /* Perspective sea plane: near the bottom we are close to the
     water, at the top it runs away to the horizon. */
  float horizon = 1.0 - uv.y;          /* 0 at horizon */
  float z = 1.0 / (horizon * 1.35 + 0.035);
  vec2 p = vec2((uv.x - 0.5) * aspect * z * 0.62, z * 1.15);
  p.y += t * (0.07 + u_chop * 0.65);   /* swell travelling to us */
  p.x += t * (0.02 + u_chop * 0.18);   /* wind drift sideways */

  /* Footprint-scaled finite differences: far water samples a
     wider area, which kills horizon shimmer/aliasing. */
  float e = 0.055 * z * 0.32 + 0.012;
  float hC = waveHeight(p, t);
  float hX = waveHeight(p + vec2(e, 0.0), t);
  float hZ = waveHeight(p + vec2(0.0, e), t);
  float relief = 0.45 + u_chop * 2.25;
  vec3 n = normalize(vec3(-(hX - hC) / e * 0.30 * relief,
                          1.0,
                          -(hZ - hC) / e * 0.30 * relief));

  /* Fine grain normal detail, fading with distance. */
  float detailFade = exp(-z * 0.16);
  if (detailFade > 0.02) {
    vec2 dp = p * 6.5 + vec2(t * 0.7, -t * 1.1);
    float d0 = fbm(dp);
    float dx = fbm(dp + vec2(0.35, 0.0));
    float dz = fbm(dp + vec2(0.0, 0.35));
    n.xz += vec2(dx - d0, dz - d0) * (0.30 + u_chop * 1.5) * detailFade;
    n = normalize(n);
  }

  /* Rain ripples: expanding rings in hashed cells, dimpling
     the normal and catching a little light. */
  float rippleLight = 0.0;
  if (u_rain > 0.01) {
    vec2 rp = p * 2.6;
    vec2 cell = floor(rp);
    vec2 f = fract(rp);
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 g = vec2(float(i), float(j));
        vec2 id = cell + g;
        float rnd = hash(id);
        vec2 centre = g + vec2(hash(id + 7.1), hash(id + 3.7)) - f;
        float life = fract(t * (0.55 + rnd * 0.5) + rnd * 7.0);
        float dist = length(centre * vec2(1.0, 1.6));
        float ring = smoothstep(0.09, 0.0, abs(dist - life * 0.42))
                   * (1.0 - life);
        rippleLight += ring;
        n.xz += normalize(centre + 0.001) * ring * 0.16;
      }
    }
    n = normalize(n);
    rippleLight *= u_rain * detailFade;
  }

  /* View + fresnel: grazing angles at the horizon mirror the
     sky; looking down near the bottom we see into the water. */
  vec3 viewDir = normalize(vec3((uv.x - 0.5) * 0.7, 0.42 + horizon * 0.85, -1.0));
  float fres = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
  fres = mix(0.10, 0.80, fres);

  float crest = clamp(hC * 0.62, 0.0, 1.0);
  /* Patchy depth colour — real lagoon water is never one flat
     tone; slow large patches drift under the surface. */
  float patch = fbm(p * 0.22 + vec2(t * 0.012, -t * 0.008));
  vec3 water = mix(u_deep, u_shallow,
                   crest * (0.55 + (1.0 - u_chop) * 0.35)
                   + n.y * 0.12 + (patch - 0.5) * 0.22);
  /* Troughs go darker, faces toward the light lift; the
     contrast deepens as the sea roughens. */
  water *= (0.74 - u_chop * 0.15) + crest * (0.34 + u_chop * 0.32);
  vec3 col = mix(water, u_sky, fres * 0.30);

  /* Sun / moon glitter path. */
  vec3 sunDir = normalize(vec3(u_sunX * 0.85, 0.38, 0.72));
  vec3 halfV = normalize(sunDir + viewDir);
  float ndh = max(dot(n, halfV), 0.0);
  float glitter = pow(ndh, 340.0) * 0.55 + pow(ndh, 36.0) * 0.10;
  col += u_sunCol * glitter * u_sunAmt;
  /* Broad sky sheen so even cloudy water has living light. */
  col += u_sky * pow(ndh, 9.0) * 0.05;

  /* Foam breaking on the highest crests, laced with noise so
     it forms and dissolves in patches, never a ruled line. */
  float foamNoise = fbm(p * 2.9 + vec2(-t * 0.35, t * 0.5));
  float foam = smoothstep(0.86 - u_chop * 0.34, 1.12,
                          crest + foamNoise * 0.34)
             * u_foamAmt;
  foam += smoothstep(0.93, 1.05, crest) * u_foamAmt * (0.5 + u_chop * 0.7);
  /* Wind streaks: foam smeared downwind in long lanes once
     the sea is properly rough (whitecap weather). */
  float streak = fbm(vec2(p.x * 0.55, p.y * 3.1) + vec2(0.0, -t * 0.9));
  foam += smoothstep(0.68, 0.92, streak) * smoothstep(0.5, 0.85, u_chop)
        * u_foamAmt * 0.45;
  col = mix(col, vec3(0.93, 0.97, 0.99), clamp(foam, 0.0, 0.9));

  col += vec3(0.75, 0.86, 0.95) * rippleLight * 0.35;

  /* Distance haze melts the far sea into the horizon sky. */
  float haze = pow(uv.y, 3.2) * 0.36;
  col = mix(col, u_sky, haze);

  /* Feather the top edge into the 2D horizon. */
  float alpha = 1.0 - smoothstep(0.965, 1.0, uv.y);
  gl_FragColor = vec4(col, alpha);
}`;
function hexRGB(s){return[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];}
function seaTarget(cond,day,ri,windKmh,cloudCover,waveM){
  const wind=isFinite(windKmh)?windKmh:12;
  const stormy=cond==="thunderstorm",raining=cond==="rain"||stormy;
  let chop=Math.pow(Math.max(0.03,Math.min(1,(wind-4)/42)),1.25)*(stormy?1.15:1);
  /* Forecast wave height floors the chop: a big swell with light
     local wind still reads rough (web page has live marine data). */
  if(isFinite(waveM))chop=Math.max(chop,Math.min(0.85,Math.max(0,(waveM-0.4)/2.2)));
  const cover=isFinite(cloudCover)?Math.min(1,Math.max(0,cloudCover/100))
    :stormy?0.96:raining?0.9:cond==="cloudy"?0.8:cond==="partly"?0.38:0.1;
  const rain=raining?Math.max(0.35,ri):cond==="drizzle"?0.4:0;
  const foam=Math.max(0.06,Math.min(1,(wind-14)/26))*(stormy?1.2:1);
  if(!day)return{chop,rain,foam:foam*0.8,sunAmt:Math.max(0,1-cover*1.3)*0.85,
    deep:hexRGB("#06182c"),shallow:hexRGB("#16395c"),
    sky:hexRGB(cover>0.6?"#22344e":"#33507a"),sun:hexRGB("#cfe0f8")};
  if(stormy)return{chop,rain,foam,sunAmt:0.05,
    deep:hexRGB("#0d2136"),shallow:hexRGB("#2c4a63"),
    sky:hexRGB("#5d6a86"),sun:hexRGB("#dfe8f5")};
  if(raining||cond==="drizzle"||cond==="cloudy"||cond==="fog")
    return{chop,rain,foam,sunAmt:Math.max(0.04,0.5-cover*0.5),
      deep:hexRGB("#12304a"),shallow:hexRGB("#38617e"),
      sky:hexRGB("#8ba3b5"),sun:hexRGB("#f2e8d2")};
  /* Sunny/partly: calm lagoon — chop capped low, almost no foam,
     deeper less-neon turquoise, only a soft sun glint. */
  return{chop:Math.min(chop*0.45,0.14),rain,foam:foam*0.25,
    sunAmt:Math.max(0.12,0.42-cover*0.35),
    deep:hexRGB("#0b3d5e"),shallow:hexRGB("#1e7d9f"),
    sky:hexRGB("#8fc3d9"),sun:hexRGB("#ffe3ae")};}
let seaGLActive=false;
function initSeaGL(){
  const canvas=$("#seaGl");if(!canvas)return;
  let gl=null;
  try{gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,
    stencil:false,powerPreference:"low-power"});}catch(e){gl=null;}
  if(!gl){canvas.style.display="none";seaGLActive=false;return;}
  const compile=(type,src)=>{const sh=gl.createShader(type);if(!sh)return null;
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}
    return sh;};
  const vs=compile(gl.VERTEX_SHADER,SEA_VERT),fs=compile(gl.FRAGMENT_SHADER,SEA_FRAG);
  const prog=gl.createProgram();
  if(!vs||!fs||!prog){canvas.style.display="none";seaGLActive=false;return;}
  gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){
    canvas.style.display="none";seaGLActive=false;return;}
  gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const aPos=gl.getAttribLocation(prog,"a_pos");
  gl.enableVertexAttribArray(aPos);gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const U=n=>gl.getUniformLocation(prog,n);
  const uRes=U("u_res"),uTime=U("u_time"),uChop=U("u_chop"),uRain=U("u_rain"),
    uDeep=U("u_deep"),uShallow=U("u_shallow"),uSky=U("u_sky"),uSunCol=U("u_sunCol"),
    uSunAmt=U("u_sunAmt"),uSunX=U("u_sunX"),uFoam=U("u_foamAmt");
  const governor=makeGovernor();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let redrawStill=null;
  const resize=()=>{const scale=fitScale(canvas.clientWidth,canvas.clientHeight,1.25,420000,governor.scale);
    canvas.width=Math.max(2,Math.round(canvas.clientWidth*scale));
    canvas.height=Math.max(2,Math.round(canvas.clientHeight*scale));
    gl.viewport(0,0,canvas.width,canvas.height);
    if(redrawStill)redrawStill();};
  resize();
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
  else addEventListener("resize",resize);
  let contextLost=false;
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();contextLost=true;
    canvas.style.display="none";seaGLActive=false;});
  const cur=seaTarget(bgCondition(),bgIsDay(),bgRainIntensity(),BG.wind,BG.cloud,BG.wave);
  const lerp=(a,b,k)=>a+(b-a)*k;
  const lerpRGB=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
  let lastDraw=0,t=Math.random()*100;
  const frame=now=>{
    if(contextLost)return;
    if(!reduced)requestAnimationFrame(frame);
    if(governor.tick(now))resize();
    if(document.hidden||now-lastDraw<governor.frameMs-1)return;
    const dt=Math.min(80,Math.max(0,now-lastDraw));lastDraw=now;
    if(!reduced)t+=dt*0.001;
    const tgt=seaTarget(bgCondition(),bgIsDay(),bgRainIntensity(),BG.wind,BG.cloud,BG.wave);
    const k=reduced?1:1-Math.exp(-dt*0.0016);
    cur.chop=lerp(cur.chop,tgt.chop,k);cur.rain=lerp(cur.rain,tgt.rain,k);
    cur.foam=lerp(cur.foam,tgt.foam,k);cur.sunAmt=lerp(cur.sunAmt,tgt.sunAmt,k);
    cur.deep=lerpRGB(cur.deep,tgt.deep,k);cur.shallow=lerpRGB(cur.shallow,tgt.shallow,k);
    cur.sky=lerpRGB(cur.sky,tgt.sky,k);cur.sun=lerpRGB(cur.sun,tgt.sun,k);
    gl.uniform2f(uRes,canvas.width,canvas.height);
    gl.uniform1f(uTime,t);
    gl.uniform1f(uChop,Math.min(1,cur.chop));
    gl.uniform1f(uRain,cur.rain);
    gl.uniform1f(uFoam,Math.min(1,cur.foam));
    gl.uniform1f(uSunAmt,cur.sunAmt);
    gl.uniform1f(uSunX,0.6);
    gl.uniform3fv(uDeep,cur.deep);gl.uniform3fv(uShallow,cur.shallow);
    gl.uniform3fv(uSky,cur.sky);gl.uniform3fv(uSunCol,cur.sun);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    seaGLActive=true;};
  if(reduced){redrawStill=()=>{lastDraw=0;frame(performance.now());};
    frame(performance.now());
    setInterval(()=>{lastDraw=0;frame(performance.now());},4000);return;}
  requestAnimationFrame(frame);}

/* --- scene.tsx port: the 2D sky canvas (clouds/sun/moon/rain/
   lightning + 2D sea fallback under the shader strip) --- */
function initSky(){
  const canvas=$("#sky");if(!canvas)return;
  const ctx=canvas.getContext("2d",{desynchronized:true});if(!ctx)return;
  let w=0,h=0;
  const governor=makeGovernor();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize=()=>{w=canvas.clientWidth;h=canvas.clientHeight;
    const scale=fitScale(w,h,1.25,1150000,governor.scale);
    canvas.width=Math.max(2,Math.round(w*scale));
    canvas.height=Math.max(2,Math.round(h*scale));
    ctx.setTransform(scale,0,0,scale,0,0);};
  resize();
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
  else addEventListener("resize",resize);
  const rand=(a,b)=>a+Math.random()*(b-a);
  const seeded=mulberry32(20261206);
  /* Sprites rendered lazily, only the tone the sky actually needs. */
  const spriteCache={},deckCache={};let seaTexCache=null;
  const spritesFor=tone=>{if(!spriteCache[tone]){
      const base={bright:1100,grey:2200,dark:3300,night:4400}[tone];
      const step={bright:37,grey:41,dark:43,night:47}[tone];
      spriteCache[tone]=[0,1,2].map(i=>makeCloudSprite(base+i*step,tone));}
    return spriteCache[tone];};
  const deckFor=tone=>{if(!deckCache[tone])
      deckCache[tone]=makeOvercastSprite({bright:5100,grey:5200,dark:5300,night:5400}[tone],tone);
    return deckCache[tone];};
  const seaTex=()=>seaTexCache||(seaTexCache=makeSeaTexture());
  const drops=Array.from({length:300},()=>{const depth=Math.random();
    return{x:Math.random(),y:Math.random(),len:9+depth*24,speed:0.5+depth*0.85,depth};});
  const drizzle=Array.from({length:110},()=>{const depth=Math.random()*0.6;
    return{x:Math.random(),y:Math.random(),len:5+depth*9,speed:0.32+depth*0.5,depth};});
  const flakes=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),
    r:rand(1.1,3.1),speed:rand(0.04,0.12),sway:rand(8,26),phase:rand(0,Math.PI*2)}));
  /* Far clouds small/slow/faint, near large/quicker; live cover %
     decides how many are on screen. */
  const clouds=Array.from({length:16},(_,i)=>{const depth=i/15;
    return{x:seeded(),y:0.01+seeded()*0.34,scale:0.5+depth*1.35,depth,
      variant:i%3,alpha:0.45+depth*0.55,flip:seeded()>0.5};})
    .sort((a,b)=>a.depth-b.depth);
  const cirrus=Array.from({length:4},(_,i)=>({x:seeded(),y:0.02+seeded()*0.12,
    scale:1.1+seeded()*0.9,depth:0.1,variant:i%3,
    alpha:0.16+seeded()*0.12,flip:seeded()>0.5}));
  const stars=Array.from({length:170},()=>({x:seeded(),
    y:Math.pow(seeded(),1.4)*0.7,r:0.4+seeded()*1.1,phase:seeded()*Math.PI*2}));
  const sparkles=Array.from({length:240},()=>({
    x:(seeded()+seeded()+seeded())/3-0.5,y:Math.pow(seeded(),1.6),
    len:4+seeded()*16,phase:seeded()*Math.PI*2,spread:seeded()}));
  const wavelets=Array.from({length:340},()=>({x:seeded(),
    y:Math.pow(seeded(),1.25),len:8+seeded()*46,
    phase:seeded()*Math.PI*2,speed:0.4+seeded()}));
  const foamPatches=Array.from({length:120},()=>({x:seeded(),
    y:Math.pow(seeded(),1.2),seed:seeded(),life:2600+seeded()*3400}));
  const ripples=Array.from({length:220},(_,i)=>({seed:i*7919+104729,
    offset:seeded(),life:650+seeded()*800}));
  const hash01=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
  /* Gentle lightning: thin bolts, never a bright flash — NO
     full-screen flash, no strobing, one bolt at a time, 7-14 s
     apart, fading slowly like distant lightning behind cloud. */
  let lightningAt=-10000,nextBolt=performance.now()+rand(1500,3500);
  let bolt=[],boltBranches=[],boltKind="sea",t=0,lastGradient="";

  const drawSun=diffused=>{
    const sx=w*0.8,sy=h*0.15,R=Math.max(16,Math.min(w,h)*0.042);
    ctx.save();
    const bloomR=R*(7+diffused*5);
    const bloom=ctx.createRadialGradient(sx,sy,0,sx,sy,bloomR);
    bloom.addColorStop(0,`rgba(255,236,190,${0.75-diffused*0.3})`);
    bloom.addColorStop(0.18,`rgba(255,214,140,${0.42-diffused*0.16})`);
    bloom.addColorStop(0.5,"rgba(255,196,110,0.14)");
    bloom.addColorStop(1,"rgba(255,196,110,0)");
    ctx.fillStyle=bloom;ctx.fillRect(sx-bloomR,sy-bloomR,bloomR*2,bloomR*2);
    if(diffused<0.35){ctx.save();ctx.translate(sx,sy);ctx.rotate(t*0.000012);
      const rayLen=bloomR*1.15;
      for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2;
        const breathe=0.55+0.45*Math.sin(t*0.0004+i*1.7);
        const rg=ctx.createLinearGradient(0,0,Math.cos(a)*rayLen,Math.sin(a)*rayLen);
        rg.addColorStop(0,`rgba(255,240,200,${0.1*breathe*(1-diffused*2)})`);
        rg.addColorStop(1,"rgba(255,240,200,0)");
        ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(0,0);
        ctx.lineTo(Math.cos(a-0.045)*rayLen,Math.sin(a-0.045)*rayLen);
        ctx.lineTo(Math.cos(a+0.045)*rayLen,Math.sin(a+0.045)*rayLen);
        ctx.closePath();ctx.fill();}
      ctx.restore();}
    const streak=ctx.createLinearGradient(sx-bloomR*0.9,sy,sx+bloomR*0.9,sy);
    streak.addColorStop(0,"rgba(255,230,180,0)");
    streak.addColorStop(0.5,`rgba(255,240,205,${0.16-diffused*0.07})`);
    streak.addColorStop(1,"rgba(255,230,180,0)");
    ctx.fillStyle=streak;ctx.fillRect(sx-bloomR*0.9,sy-1.2,bloomR*1.8,2.4);
    const core=ctx.createRadialGradient(sx,sy,0,sx,sy,R*1.7);
    core.addColorStop(0,`rgba(255,255,250,${1-diffused*0.45})`);
    core.addColorStop(0.42,`rgba(255,246,214,${0.96-diffused*0.4})`);
    core.addColorStop(0.72,`rgba(255,224,150,${0.55-diffused*0.25})`);
    core.addColorStop(1,"rgba(255,210,120,0)");
    ctx.fillStyle=core;ctx.beginPath();ctx.arc(sx,sy,R*1.7,0,Math.PI*2);ctx.fill();
    ctx.restore();};
  const drawMoon=()=>{
    const mx=w*0.8,my=h*0.14,R=Math.max(13,Math.min(w,h)*0.034);
    ctx.save();
    const halo=ctx.createRadialGradient(mx,my,R*0.4,mx,my,R*4.6);
    halo.addColorStop(0,"rgba(205,220,248,0.32)");
    halo.addColorStop(0.5,"rgba(190,208,240,0.1)");
    halo.addColorStop(1,"rgba(190,208,240,0)");
    ctx.fillStyle=halo;ctx.fillRect(mx-R*4.6,my-R*4.6,R*9.2,R*9.2);
    const body=ctx.createRadialGradient(mx-R*0.35,my-R*0.35,R*0.1,mx,my,R);
    body.addColorStop(0,"#f4f7fd");body.addColorStop(0.75,"#d9e1f0");
    body.addColorStop(1,"#b9c4da");
    ctx.fillStyle=body;ctx.beginPath();ctx.arc(mx,my,R,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="rgba(150,164,192,0.28)";
    for(const[ox,oy,rr]of[[-0.3,-0.18,0.2],[0.22,0.28,0.14],[0.34,-0.3,0.1],[-0.12,0.4,0.1]]){
      ctx.beginPath();ctx.arc(mx+ox*R,my+oy*R,rr*R,0,Math.PI*2);ctx.fill();}
    ctx.restore();};
  const drawRainLayer=(list,count,slant,alphaMul)=>{
    for(const[lo,hi,alpha,widthPx]of[[0,0.4,0.13,0.7],[0.4,0.75,0.24,0.95],[0.75,1.01,0.4,1.25]]){
      ctx.save();ctx.strokeStyle=`rgba(196,224,246,${alpha*alphaMul})`;
      ctx.lineWidth=widthPx;ctx.lineCap="round";ctx.beginPath();
      for(let i=0;i<count;i++){const d=list[i];
        if(d.depth<lo||d.depth>=hi)continue;
        const x=d.x*w,y=d.y*h;ctx.moveTo(x,y);ctx.lineTo(x+slant*d.len,y+d.len);}
      ctx.stroke();ctx.restore();}};
  const stepRain=(list,count,dt,slant)=>{
    for(let i=0;i<count;i++){const d=list[i];
      d.y+=d.speed*dt*0.00105;d.x+=slant*d.speed*dt*0.00042;
      if(d.y>1.03){d.y=rand(-0.06,-0.01);d.x=Math.random();}
      if(d.x>1.03)d.x-=1.06;if(d.x<-0.03)d.x+=1.06;}};

  let last=performance.now(),lastDraw=0;
  const frame=now=>{
    if(!reduced){
      if(governor.tick(now))resize();
      if(document.hidden||now-lastDraw<governor.frameMs-1){
        requestAnimationFrame(frame);return;}}
    lastDraw=now;
    if(!reduced)requestAnimationFrame(frame);
    const dt=reduced?0:Math.max(0,Math.min(now-last,100));
    last=now;t+=dt;
    if(!isFinite(w)||!isFinite(h)||w===0||h===0||!isFinite(t))return;
    const cond=bgCondition(),day=bgIsDay(),ri=bgRainIntensity();
    const wk=isFinite(BG.wind)?BG.wind:null;
    const cc=isFinite(BG.cloud)?BG.cloud:null;
    const grad=skyGradient(cond,day);
    if(grad!==lastGradient){lastGradient=grad;document.body.style.background=grad;}
    ctx.clearRect(0,0,w,h);
    const windFactor=Math.max(0.35,Math.min(3.2,(wk==null?12:wk)/14));
    const stormy=cond==="thunderstorm";
    const raining=cond==="rain"||stormy;
    const seaTop=h*0.72;
    const impliedCover=stormy?0.96:cond==="rain"?0.9:cond==="fog"?1
      :cond==="cloudy"?0.8:cond==="snow"?0.85
      :cond==="drizzle"?0.72:cond==="partly"?0.38:0.1;
    const cover=Math.max(impliedCover*(raining||cond==="fog"?1:0.55),
      cc!=null?Math.min(1,Math.max(0,cc/100)):impliedCover);
    const tone=!day?(cover>0.55?"dark":"night")
      :stormy?"dark"
      :(raining||cond==="cloudy"||cond==="fog"||cond==="snow")?"grey":"bright";
    if(!day&&cover<0.75){ctx.save();
      for(const s of stars){
        const tw=0.45+0.55*Math.abs(Math.sin(t*0.0007+s.phase));
        ctx.globalAlpha=tw*(1-s.y)*(1-cover)*1.05;
        ctx.fillStyle="#e6efff";ctx.beginPath();
        ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill();}
      ctx.restore();}
    if(day&&cover<0.92)drawSun(Math.min(0.92,cover*1.05));
    if(!day&&cover<0.65)drawMoon();
    /* Overcast deck fades in as cover passes ~55%, two parallax layers. */
    const deckAlpha=Math.max(0,Math.min(0.94,(cover-0.55)/0.45))*0.94;
    if(deckAlpha>0){const deck=deckFor(tone);
      const dw=Math.max(w*1.5,900),dh=Math.min(h*0.52,dw*(340/1024));
      const drift=(t*0.004*windFactor)%dw;
      ctx.save();ctx.globalAlpha=deckAlpha;
      for(let x=-drift;x<w;x+=dw)ctx.drawImage(deck,x,-dh*0.22,dw,dh);
      ctx.globalAlpha=deckAlpha*0.55;
      const drift2=(t*0.0075*windFactor)%dw;
      for(let x=-dw+drift2;x<w;x+=dw)ctx.drawImage(deck,x,dh*0.06,dw*1.15,dh*1.1);
      ctx.restore();}
    if(cover>0.08&&cover<0.8){
      const baseWc=Math.max(340,Math.min(w,900)*0.8);
      for(const c of cirrus){
        c.x+=0.0035*windFactor*dt*0.00016;if(c.x>1.6)c.x=-0.6;
        const cw=baseWc*c.scale,ch=cw*0.16;
        ctx.save();
        ctx.globalAlpha=c.alpha*Math.sin(Math.min(1,cover/0.8)*Math.PI*0.5);
        ctx.drawImage(spritesFor(tone)[c.variant],c.x*w-cw/2,c.y*h,cw,ch);
        ctx.restore();}}
    const cloudCount=Math.round(2+cover*14);
    const baseW=Math.max(300,Math.min(w,900)*0.62);
    for(let i=0;i<Math.min(cloudCount,clouds.length);i++){
      const c=clouds[i];
      c.x+=(0.004+c.depth*0.011)*windFactor*dt*0.00016;
      if(c.x>1.45)c.x=-0.45;
      const cw=baseW*c.scale*(0.78+cover*0.5),ch=cw*0.5,x=c.x*w-cw/2;
      if(x+cw<0||x>w)continue;
      const y=(c.y*(0.55+cover*0.75))*h-ch*0.35;
      ctx.save();ctx.globalAlpha=c.alpha*(0.42+cover*0.58);
      if(c.flip){ctx.translate(x+cw,y);ctx.scale(-1,1);
        ctx.drawImage(spritesFor(tone)[c.variant],0,0,cw,ch);}
      else ctx.drawImage(spritesFor(tone)[c.variant],x,y,cw,ch);
      ctx.restore();}
    if(day&&cover<0.6){const sx=w*0.8,sy=h*0.15,bloomR=Math.min(w,h)*0.34;
      const bloom=ctx.createRadialGradient(sx,sy,0,sx,sy,bloomR);
      bloom.addColorStop(0,"rgba(255,238,200,0.18)");
      bloom.addColorStop(1,"rgba(255,238,200,0)");
      ctx.fillStyle=bloom;ctx.fillRect(sx-bloomR,sy-bloomR,bloomR*2,bloomR*2);}
    /* Readability scrim over the top of the sky. */
    {const scrim=ctx.createLinearGradient(0,0,0,h*0.58);
     scrim.addColorStop(0,"rgba(7,18,34,0.38)");
     scrim.addColorStop(0.55,"rgba(7,18,34,0.2)");
     scrim.addColorStop(1,"rgba(7,18,34,0)");
     ctx.fillStyle=scrim;ctx.fillRect(0,0,w,h*0.58);}
    {const haze=ctx.createLinearGradient(0,h*0.55,0,seaTop);
     const rgb=!day?"120,150,200":(stormy||raining)?"168,186,206":"214,232,248";
     haze.addColorStop(0,`rgba(${rgb},0)`);
     haze.addColorStop(1,`rgba(${rgb},${cond==="fog"?0.34:0.16})`);
     ctx.fillStyle=haze;ctx.fillRect(0,h*0.55,w,seaTop-h*0.55);}
    /* Sunny life: distant birds gliding across a clear/partly sky. */
    const sunnySky=day&&(cond==="clear"||cond==="partly")&&cover<0.55;
    if(sunnySky){ctx.save();ctx.strokeStyle="rgba(18,42,66,0.55)";ctx.lineCap="round";
      for(let i=0;i<7;i++){
        const speed=0.000008+(i%3)*0.0000035;
        const bx=(((i*0.19+t*speed*windFactor)%1.25)-0.12)*w;
        const by=h*(0.16+(i%4)*0.055)+Math.sin(t*0.0006+i*2.3)*7;
        const s=5+(i%3)*2.2,flap=Math.sin(t*0.006+i*1.9)*s*0.55;
        ctx.lineWidth=1.5;ctx.beginPath();
        ctx.moveTo(bx-s,by+flap);
        ctx.quadraticCurveTo(bx-s*0.35,by-s*0.45,bx,by);
        ctx.quadraticCurveTo(bx+s*0.35,by-s*0.45,bx+s,by+flap);
        ctx.stroke();}
      ctx.restore();}
    if(cond==="fog"){for(let i=0;i<6;i++){
      const fy=h*(0.3+i*0.11)+Math.sin(t*0.00035+i*1.7)*10,fh=h*0.1;
      const grad2=ctx.createLinearGradient(0,fy-fh/2,0,fy+fh/2);
      grad2.addColorStop(0,"rgba(208,218,230,0)");
      grad2.addColorStop(0.5,"rgba(208,218,230,0.2)");
      grad2.addColorStop(1,"rgba(208,218,230,0)");
      ctx.fillStyle=grad2;ctx.fillRect(0,fy-fh/2,w,fh);}}
    if(raining&&ri>0.35){ctx.save();
      const veil=ctx.createLinearGradient(0,h*0.2,0,seaTop);
      veil.addColorStop(0,`rgba(170,196,224,${0.1+ri*0.1})`);
      veil.addColorStop(1,"rgba(170,196,224,0.02)");
      ctx.fillStyle=veil;ctx.fillRect(0,h*0.2,w,seaTop-h*0.2);ctx.restore();}
    const slant=Math.max(-0.42,Math.min(0.12,-((wk==null?10:wk)/160)));
    let dropsDrawn=0;
    if(raining){
      const active=Math.max(50,Math.min(drops.length,Math.round(drops.length*(0.35+ri*0.85))));
      dropsDrawn=active;stepRain(drops,active,dt,slant);
      drawRainLayer(drops,active,slant,stormy?1.15:0.75+ri*0.45);}
    else if(cond==="drizzle"){dropsDrawn=drizzle.length;
      stepRain(drizzle,drizzle.length,dt,slant*0.6);
      drawRainLayer(drizzle,drizzle.length,slant*0.6,0.7);}
    if(cond==="snow"){ctx.save();
      for(const f of flakes){f.y+=f.speed*dt*0.016;
        if(f.y>1.02){f.y=-0.02;f.x=Math.random();}
        const fx=f.x*w+Math.sin(t*0.001+f.phase)*f.sway*0.4;
        ctx.globalAlpha=0.45+f.r*0.16;ctx.fillStyle="#ffffff";
        ctx.beginPath();ctx.arc(fx,f.y*h,f.r,0,Math.PI*2);ctx.fill();}
      ctx.restore();}
    /* Sea base + island always drawn; the detailed 2D sea below is
       skipped while the WebGL sea covers the strip (invisible work),
       and returns instantly if WebGL is lost. */
    {const seaH=h-seaTop,wind=wk==null?12:wk;
     let chop=Math.max(0,Math.min(1,(wind-6)/46))*(stormy?1.15:1);
     if(isFinite(BG.wave))chop=Math.max(chop,Math.min(0.85,Math.max(0,(BG.wave-0.4)/2.2)));
     const glassy=Math.max(0,1-wind/14)*(raining?0.25:1);
     const seaGrad=ctx.createLinearGradient(0,seaTop,0,h);
     if(!day){seaGrad.addColorStop(0,"#1a3a5c");seaGrad.addColorStop(0.25,"#122a46");seaGrad.addColorStop(1,"#081a2e");}
     else if(stormy){seaGrad.addColorStop(0,"#2e4a63");seaGrad.addColorStop(0.3,"#203c55");seaGrad.addColorStop(1,"#10263c");}
     else if(raining||cond==="drizzle"||cond==="cloudy"||cond==="fog"){
       seaGrad.addColorStop(0,"#3d6079");seaGrad.addColorStop(0.3,"#2a4c66");seaGrad.addColorStop(1,"#17334a");}
     else{seaGrad.addColorStop(0,"#3d97b8");seaGrad.addColorStop(0.3,"#22749c");
       seaGrad.addColorStop(0.7,"#155a84");seaGrad.addColorStop(1,"#0d4266");}
     ctx.fillStyle=seaGrad;ctx.fillRect(0,seaTop,w,seaH);
     /* Distant island with palms on the horizon, sunny/partly only. */
     if(day&&(cond==="clear"||cond==="partly")&&cover<0.55){ctx.save();
       const ix=w*0.04,iw=Math.min(w*0.34,460);
       ctx.fillStyle="rgba(22,74,84,0.5)";ctx.beginPath();
       ctx.ellipse(ix+iw/2,seaTop+1,iw/2,Math.max(4,h*0.008),0,Math.PI,Math.PI*2);
       ctx.fill();
       ctx.strokeStyle="rgba(18,62,72,0.62)";ctx.lineCap="round";
       for(let i=0;i<6;i++){const px=ix+iw*(0.14+i*0.15);
         const ph=15+((i*37)%13),lean=((i*53)%9)-4;
         ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,seaTop);
         ctx.quadraticCurveTo(px+lean*0.4,seaTop-ph*0.6,px+lean,seaTop-ph);ctx.stroke();
         ctx.lineWidth=1.5;
         for(let f=0;f<5;f++){const fa=Math.PI*(0.08+f*0.21),fl=10+((i+f)%3)*3;
           ctx.beginPath();ctx.moveTo(px+lean,seaTop-ph);
           ctx.quadraticCurveTo(px+lean+Math.cos(fa)*fl*0.7,seaTop-ph-Math.sin(fa)*fl*0.75,
             px+lean+Math.cos(fa)*fl,seaTop-ph-Math.sin(fa)*fl*0.35+3);
           ctx.stroke();}}
       ctx.restore();}
     if(!seaGLActive){
       const sheen=ctx.createLinearGradient(0,seaTop,0,seaTop+seaH*(0.4+glassy*0.45));
       sheen.addColorStop(0,day?`rgba(205,232,248,${0.26+glassy*0.22})`:`rgba(145,175,218,${0.15+glassy*0.14})`);
       sheen.addColorStop(1,"rgba(200,226,246,0)");
       ctx.fillStyle=sheen;ctx.fillRect(0,seaTop,w,seaH*(0.4+glassy*0.45));
       /* Broad soft patches of sky-light/shadow drifting on the water. */
       for(let i=0;i<7;i++){
         const speed=0.000012+i*0.000004+chop*0.00003;
         const px=(((i*0.37+t*speed*windFactor)%1.5)-0.25)*w;
         const py=seaTop+seaH*(0.14+(i%4)*0.24)+Math.sin(t*0.0006+i*2.1)*seaH*0.03;
         const pr=(0.16+(i%3)*0.07)*Math.max(w,500),light=i%2===0;
         const pg=ctx.createRadialGradient(px,py,0,px,py,pr);
         const pa=(light?0.1+chop*0.08:0.12+chop*0.1)*(day?1:0.75);
         pg.addColorStop(0,light?`rgba(190,226,248,${pa})`:`rgba(4,20,38,${pa})`);
         pg.addColorStop(1,"rgba(0,0,0,0)");
         ctx.fillStyle=pg;ctx.save();
         ctx.translate(px,py);ctx.scale(1,0.26);ctx.translate(-px,-py);
         ctx.fillRect(px-pr,py-pr,pr*2,pr*2);ctx.restore();}
       /* Choppy texture in perspective strips scrolling to the viewer. */
       {const tex=seaTex();
        const texAlpha=Math.min(0.88,(day?0.52:0.4)+chop*0.38)*(1-glassy*0.45);
        const strips=30,sliceH=512/strips;
        const scroll=t*(0.02+chop*0.045)*(0.6+windFactor*0.4);
        ctx.save();
        for(let i=0;i<strips;i++){const d0=i/strips,d1=(i+1)/strips;
          const y0=seaTop+Math.pow(d0,1.5)*seaH,y1=seaTop+Math.pow(d1,1.5)*seaH;
          const sy=(d0*512+scroll)%512;
          const tileW=Math.max(320,w*(0.55+d0*0.9));
          const xoff=-(((t*0.006*windFactor+i*17)%tileW)+tileW)%tileW;
          ctx.globalAlpha=texAlpha*(0.5+d0*0.5);
          for(let x=xoff-tileW;x<w;x+=tileW){
            if(sy+sliceH<=512)ctx.drawImage(tex,0,sy,512,sliceH,x,y0,tileW,y1-y0+1);
            else{const part=512-sy,partH=((y1-y0+1)*part)/sliceH;
              ctx.drawImage(tex,0,sy,512,part,x,y0,tileW,partH);
              ctx.drawImage(tex,0,0,512,sliceH-part,x,y0+partH,tileW,y1-y0+1-partH);}}}
        ctx.restore();}
       if(cover>0.25){ctx.save();
         for(let i=6;i<Math.min(cloudCount,clouds.length);i++){const c=clouds[i];
           const sx=c.x*w,sy=seaTop+seaH*(0.12+c.depth*0.5);
           const sr=(90+c.depth*190)*(0.7+cover*0.5);
           const sh=ctx.createRadialGradient(sx,sy,0,sx,sy,sr);
           sh.addColorStop(0,`rgba(5,22,40,${0.16*cover})`);
           sh.addColorStop(1,"rgba(5,22,40,0)");
           ctx.fillStyle=sh;ctx.save();
           ctx.translate(sx,sy);ctx.scale(1,0.22);ctx.translate(-sx,-sy);
           ctx.fillRect(sx-sr,sy-sr,sr*2,sr*2);ctx.restore();}
         ctx.restore();}
       const wavePhase=wv=>(wv.y+t*(0.000032+chop*0.000052)*wv.speed)%1;
       const depthY=p=>seaTop+2+Math.pow(p,1.55)*(seaH-4);
       /* Swell bands travelling horizon -> foreground. */
       const swellSpeed=0.000055+chop*0.000095;
       for(let i=0;i<9;i++){
         const fracRaw=(t*swellSpeed*(0.75+windFactor*0.35)+i/9)%1;
         const frac=fracRaw<0?fracRaw+1:fracRaw;
         const yy=seaTop+Math.pow(frac,1.55)*seaH;
         const bandH=seaH*(0.05+frac*0.2);
         const amp=(1.2+frac*5.5)*(0.45+chop*0.9);
         const phase=t*(0.0011+chop*0.0012)+i*1.93;
         const a=Math.sin(frac*Math.PI)*(0.1+chop*0.17);
         const grad3=ctx.createLinearGradient(0,yy-bandH/2,0,yy+bandH/2);
         grad3.addColorStop(0,"rgba(6,26,44,0)");
         grad3.addColorStop(0.5,`rgba(6,26,44,${a})`);
         grad3.addColorStop(0.82,`rgba(205,235,250,${a*0.85})`);
         grad3.addColorStop(1,"rgba(205,235,250,0)");
         ctx.fillStyle=grad3;ctx.beginPath();
         const steps=26;
         for(let k=0;k<=steps;k++){const x=(k/steps)*w;
           const y=yy-bandH/2+(x/w-0.5)*(i%2?1:-1)*frac*seaH*0.055
             +Math.sin(x*0.011+phase)*amp+Math.sin(x*0.004-phase*0.7)*amp*0.7;
           if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
         for(let k=steps;k>=0;k--){const x=(k/steps)*w;
           const y=yy+bandH/2+(x/w-0.5)*(i%2?1:-1)*frac*seaH*0.055
             +Math.sin(x*0.011+phase)*amp;
           ctx.lineTo(x,y);}
         ctx.closePath();ctx.fill();
         ctx.strokeStyle=`rgba(220,242,252,${Math.sin(frac*Math.PI)*(0.12+chop*0.26)})`;
         ctx.lineWidth=0.8+frac*1.7;ctx.beginPath();
         for(let k=0;k<=steps;k++){const x=(k/steps)*w;
           const y=yy+bandH*0.3+(x/w-0.5)*(i%2?1:-1)*frac*seaH*0.055
             +Math.sin(x*0.011+phase)*amp+Math.sin(x*0.023-phase*1.6)*amp*0.35;
           const seg=Math.sin(k*1.35+i*4.7+phase*0.55)+Math.sin(k*0.42-phase*0.3);
           if(k===0||seg<-0.55)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
         ctx.stroke();}
       /* Wave crests in perspective, trough shadows then lit crests. */
       ctx.save();ctx.lineCap="round";
       const crestBuckets=[[0,0.38,0.17+chop*0.22,1],
         [0.38,0.72,0.22+chop*0.28,1.5],[0.72,1.01,0.28+chop*0.34,2.1]];
       for(const pass of[0,1]){
         for(const[yLo,yHi,alpha,widthPx]of crestBuckets){
           ctx.strokeStyle=pass===0?`rgba(5,24,42,${alpha*(0.55+chop*0.6)})`
             :day?`rgba(205,236,250,${alpha})`:`rgba(160,192,228,${alpha})`;
           ctx.lineWidth=widthPx;ctx.beginPath();
           for(const wv of wavelets){const p=wavePhase(wv);
             if(p<yLo||p>=yHi)continue;
             const drift=((wv.x+t*0.00003*windFactor*wv.speed*(0.4+p))%1.12)-0.06;
             const x=drift*w;
             const bob=Math.sin(t*(0.0017+chop*0.0024)*wv.speed+wv.phase)*(1.1+chop*4.6)*(0.3+p);
             const y=depthY(p)+bob+(pass===0?1.6+chop*2:0);
             const len=wv.len*(0.3+p*1.35)*(1.25-chop*0.45);
             const arc=(0.8+chop*4.6)*(0.25+p);
             ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len/2,y-arc,x+len,y);}
           ctx.stroke();}}
       if(wind>15){const foam=Math.min(1,(wind-15)/34);
         ctx.strokeStyle=`rgba(240,250,255,${0.34+foam*0.5})`;
         ctx.lineWidth=1.6;ctx.beginPath();
         for(const wv of wavelets){const p=wavePhase(wv);if(p<0.25)continue;
           const on=Math.sin(t*0.0022*wv.speed+wv.phase*3.1);
           if(on<1-foam*0.85)continue;
           const drift=((wv.x+t*0.00003*windFactor*wv.speed*(0.4+p))%1.12)-0.06;
           const x=drift*w+wv.len*0.2;
           const bob=Math.sin(t*(0.0017+chop*0.0024)*wv.speed+wv.phase)*(1.1+chop*4.6)*(0.3+p);
           const y=depthY(p)+bob-1,len=(7+p*26)*foam+4;
           ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len/2,y-1.6,x+len,y+0.6);}
         ctx.stroke();}
       ctx.restore();
       /* Breaking foam lace patches: born bright, spread, dissolve. */
       {const active=Math.round(16+chop*(foamPatches.length-16));
        ctx.save();
        for(let i=0;i<active;i++){const fp=foamPatches[i];
          const q=(t/fp.life+fp.seed)%1,p=Math.min(1,fp.y+q*0.16);
          const x=(((fp.x+t*0.000012*windFactor)%1.1)-0.05)*w,y=depthY(p);
          const spread=(5+p*30)*(0.35+q*1.15);
          const a=Math.sin(q*Math.PI)*(0.16+chop*0.4)*(0.35+p*0.65)*(day?1:0.7);
          if(a<0.015)continue;
          ctx.fillStyle=`rgba(242,250,255,${a})`;
          for(let k=0;k<6;k++){
            const ox=(hash01(fp.seed*997+k*131)-0.5)*spread*2;
            const oy=(hash01(fp.seed*613+k*197)-0.5)*spread*0.34;
            const r=(1.1+p*3.4)*(0.5+hash01(fp.seed*389+k*71))*(1.15-q*0.45);
            ctx.beginPath();ctx.ellipse(x+ox,y+oy,r*2.1,r*0.55,0,0,Math.PI*2);ctx.fill();}}
        ctx.restore();}
       /* Ambient glints across the whole sea. */
       ctx.save();ctx.lineCap="round";
       for(let i=0;i<wavelets.length;i+=2){const wv=wavelets[i];
         const tw=Math.sin(t*(0.0021+chop*0.002)*wv.speed+wv.phase*5.3);
         if(tw<0.45)continue;
         const p=wavePhase(wv);
         const drift=((wv.x+t*0.00003*windFactor*wv.speed*(0.4+p))%1.12)-0.06;
         const x=drift*w+wv.len*0.3;
         const y=depthY(p)+Math.sin(t*(0.0017+chop*0.0024)*wv.speed+wv.phase)*(1.1+chop*4.6)*(0.3+p);
         const a=(tw-0.45)*(0.34+p*0.5)*(day?1:0.8)
           *((day&&(cond==="clear"||cond==="partly"))?0.45:1);
         ctx.strokeStyle=day?`rgba(225,245,255,${a})`:`rgba(185,212,242,${a})`;
         ctx.lineWidth=0.9+p*1.4;
         const gl=(4+p*18)*(0.6+tw*0.6);
         ctx.beginPath();ctx.moveTo(x-gl/2,y);ctx.lineTo(x+gl/2,y-0.8);ctx.stroke();
         if(tw>0.86){ctx.fillStyle=`rgba(250,253,255,${(tw-0.86)*4.5})`;
           ctx.beginPath();ctx.arc(x,y-0.4,1.1+p*1.2,0,Math.PI*2);ctx.fill();}}
       ctx.restore();
       /* Glitter path under the sun/moon. */
       const glitterStrength=Math.max(0,1-cover*1.25)
         *(cond==="clear"&&day?0.5:cond==="partly"&&day?0.65:1);
       if(glitterStrength>0.03){ctx.save();ctx.lineCap="round";
         for(const s of sparkles){
           const spreadPx=(14+s.y*w*0.16)*(0.7+s.spread*0.6)*(1.15-glassy*0.4);
           const x=w*0.8+s.x*2*spreadPx,y=seaTop+2+s.y*(seaH-4);
           const tw=0.35+0.65*Math.abs(Math.sin(t*(0.0011+chop*0.0012)+s.phase));
           const a=tw*(0.26+s.y*0.55)*glitterStrength;
           ctx.strokeStyle=day?`rgba(255,226,160,${a})`:`rgba(205,224,250,${a})`;
           ctx.lineWidth=0.9+s.y*1.1;
           const len=s.len*(0.4+s.y*1.1)*(1+glassy*0.7);
           ctx.beginPath();ctx.moveTo(x-len/2,y);ctx.lineTo(x+len/2,y);ctx.stroke();}
         ctx.restore();}
       /* Rain ripples on the water, density follows live rain. */
       if(raining||cond==="drizzle"){
         const active=cond==="drizzle"?42:Math.round(60+ri*(ripples.length-60));
         ctx.save();ctx.lineWidth=1.35;
         for(let i=0;i<active;i++){const r=ripples[i];
           const cycle=Math.floor(t/r.life+r.offset),phase=(t/r.life+r.offset)%1;
           const rx=hash01(r.seed+cycle*131)*w;
           const depth=Math.pow(hash01(r.seed+cycle*197+7),1.2);
           const ry=seaTop+3+depth*(seaH-6);
           const maxR=(6+depth*27)*(0.8+ri*0.55);
           const rr=Math.max(0.4,phase*maxR),fade=(1-phase)*(0.3+depth*0.52);
           ctx.strokeStyle=`rgba(215,238,252,${fade})`;
           ctx.beginPath();ctx.ellipse(rx,ry,rr,rr*0.3,0,0,Math.PI*2);ctx.stroke();
           if(phase>0.22){const rr2=Math.max(0.3,(phase-0.22)*maxR*0.8);
             ctx.strokeStyle=`rgba(215,238,252,${fade*0.55})`;
             ctx.beginPath();ctx.ellipse(rx,ry,rr2,rr2*0.3,0,0,Math.PI*2);ctx.stroke();}
           if(phase<0.16){const sa=(1-phase/0.16)*(0.42+depth*0.55);
             const sh2=(3+depth*8)*(phase/0.16);
             ctx.strokeStyle=`rgba(230,245,255,${sa})`;ctx.beginPath();
             ctx.moveTo(rx,ry);ctx.lineTo(rx,ry-sh2);
             ctx.moveTo(rx-1.6-depth*2,ry-sh2*0.55);
             ctx.lineTo(rx-2.4-depth*3,ry-sh2*0.2);
             ctx.moveTo(rx+1.6+depth*2,ry-sh2*0.55);
             ctx.lineTo(rx+2.4+depth*3,ry-sh2*0.2);ctx.stroke();}}
         ctx.restore();}
     }
     ctx.fillStyle=day?"rgba(228,242,252,0.4)":"rgba(165,192,228,0.26)";
     ctx.fillRect(0,seaTop-0.5,w,1);
     if(wind>18){ctx.save();
       ctx.strokeStyle=`rgba(240,250,255,${Math.min(0.55,0.16+(wind-18)/90)})`;
       ctx.lineWidth=1.7;ctx.lineCap="round";ctx.beginPath();
       const off=(t*0.02*windFactor)%46;
       for(let x=-46+off;x<w;x+=46){
         ctx.moveTo(x,seaTop+1.6+Math.sin(x*0.05+t*0.004)*0.8);
         ctx.lineTo(x+24,seaTop+1.6+Math.sin((x+24)*0.05+t*0.004)*0.8);}
       ctx.stroke();ctx.restore();}}
    /* Lightning — thunderstorm ONLY. Fractal bolt (midpoint
       displacement), tapered, forked branches, violet halo, clouds
       lit from inside along the channel, reflection on the sea.
       About half arc cloud-to-cloud, half strike down toward the
       sea. Draws on over ~0.2 s, fades over ~1.5 s, one pulse,
       7-14 s apart, brightness ramps smoothly — no flash, no
       strobe, epilepsy-safe. */
    if(!stormy){nextBolt=now+1200;}
    else if(!reduced){
      if(now>nextBolt){
        lightningAt=now;
        nextBolt=now+rand(7000,14000);
        boltBranches=[];
        const makeBolt=(x1,y1,x2,y2,rough,iters)=>{
          let pts=[{x:x1,y:y1},{x:x2,y:y2}];
          for(let it=0;it<iters;it++){
            const next=[pts[0]];
            for(let i=1;i<pts.length;i++){
              const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y;
              const len=Math.hypot(dx,dy)||1,off=rand(-1,1)*rough*len*0.16;
              next.push({x:(a.x+b.x)/2+(-dy/len)*off,y:(a.y+b.y)/2+(dx/len)*off});
              next.push(b);}
            pts=next;}
          return pts;};
        boltKind=Math.random()<0.5?"cloud":"sea";
        if(boltKind==="cloud"){
          const x1=w*rand(0.06,0.36),y1=h*rand(0.08,0.18);
          const x2=Math.min(w*0.96,x1+w*rand(0.4,0.62)),y2=y1+h*rand(-0.03,0.08);
          bolt=makeBolt(x1,y1,x2,y2,1,6);
          const sag=h*rand(0.025,0.05);
          bolt.forEach((pt,i)=>{pt.y+=Math.sin((i/(bolt.length-1))*Math.PI)*sag;});}
        else{
          const x1=w*rand(0.12,0.88),y1=h*rand(0.04,0.1);
          bolt=makeBolt(x1,y1,x1+w*rand(-0.09,0.09),h*rand(0.52,0.69),1.15,6);}
        const head=bolt[0],tailPt=bolt[bolt.length-1];
        const mainLen=Math.hypot(tailPt.x-head.x,tailPt.y-head.y);
        const mainAng=Math.atan2(tailPt.y-head.y,tailPt.x-head.x);
        const branchCount=Math.random()<0.3?4:Math.random()<0.65?3:2;
        for(let b=0;b<branchCount;b++){
          const startU=rand(0.15,0.8);
          const from=bolt[Math.floor(startU*(bolt.length-1))];
          const dir=Math.random()<0.5?-1:1;
          const ang=mainAng+dir*rand(0.45,1.05);
          const blen=mainLen*rand(0.14,0.34)*(1-startU*0.45);
          const pts=makeBolt(from.x,from.y,
            from.x+Math.cos(ang)*blen,
            from.y+Math.sin(ang)*blen+(boltKind==="sea"?blen*0.25:0),1.3,4);
          boltBranches.push({pts,startU,a:rand(0.35,0.65)});}}
      const since=now-lightningAt,BOLT_MS=1500;
      if(since<BOLT_MS&&bolt.length>1){
        const p=since/BOLT_MS;
        const rampRaw=Math.min(1,since/160);
        const ramp=rampRaw*rampRaw*(3-2*rampRaw);
        const decay=p<0.18?1:Math.pow(1-(p-0.18)/0.82,1.35);
        const alpha=ramp*decay;
        const revealRaw=Math.min(1,since/210);
        const reveal=1-Math.pow(1-revealRaw,2);
        const visible=Math.max(2,Math.floor(bolt.length*reveal));
        ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
        const top=bolt[0],tail=bolt[bolt.length-1];
        const glowR=Math.max(130,Math.min(w,h)*0.36);
        for(let i=0;i<visible;i+=7){const pt=bolt[i];
          const r=glowR*(i===0?0.85:0.55);
          const glow=ctx.createRadialGradient(pt.x,pt.y,0,pt.x,pt.y,r);
          glow.addColorStop(0,`rgba(178,192,248,${alpha*(i===0?0.15:0.09)})`);
          glow.addColorStop(1,"rgba(178,192,248,0)");
          ctx.fillStyle=glow;ctx.fillRect(pt.x-r,pt.y-r,r*2,r*2);}
        if(!seaGLActive){
          const baseX=boltKind==="sea"?tail.x:(top.x+tail.x)/2,seaH2=h-seaTop;
          ctx.lineCap="round";
          for(let i=0;i<26;i++){const d=i/26;
            const yy=seaTop+3+Math.pow(d,1.25)*(seaH2-6);
            const jitter=Math.sin(i*127.1+Math.floor(now/90)*311.7)*(4+d*26);
            const len=(8+d*46)*(0.6+0.4*Math.abs(Math.sin(i*57.3+now*0.006)));
            ctx.strokeStyle=`rgba(198,214,250,${alpha*0.2*(1-d*0.75)})`;
            ctx.lineWidth=1+d*1.6;ctx.beginPath();
            ctx.moveTo(baseX+jitter-len/2,yy);
            ctx.lineTo(baseX+jitter+len/2,yy);ctx.stroke();}}
        const strokeTapered=(pts,count,widthScale,style,taper)=>{
          ctx.strokeStyle=style;
          for(let i=1;i<count;i++){const a=pts[i-1],b=pts[i];
            const u=i/(pts.length-1);
            const profile=!taper?1:boltKind==="cloud"
              ?0.55+1.9*Math.pow(Math.sin(u*Math.PI),0.7)
              :2.7*(1-u)+0.55*u;
            ctx.lineWidth=Math.max(0.4,profile*widthScale);
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}};
        for(const br of boltBranches){
          const brReveal=Math.max(0,Math.min(1,(reveal-br.startU)/0.3));
          if(brReveal<=0)continue;
          const count=Math.max(2,Math.floor(br.pts.length*brReveal));
          strokeTapered(br.pts,count,1.5,`rgba(160,178,246,${alpha*0.16*br.a})`,false);
          strokeTapered(br.pts,count,0.65,`rgba(232,238,255,${alpha*0.55*br.a})`,false);}
        ctx.shadowColor=`rgba(150,170,250,${alpha*0.45})`;ctx.shadowBlur=16;
        strokeTapered(bolt,visible,3.1,`rgba(148,168,246,${alpha*0.15})`,true);
        ctx.shadowBlur=0;
        strokeTapered(bolt,visible,1.65,`rgba(190,202,252,${alpha*0.32})`,true);
        strokeTapered(bolt,visible,0.85,`rgba(246,248,255,${alpha*0.9})`,true);
        if(revealRaw<1){const tip=bolt[visible-1];
          const tg=ctx.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,26);
          tg.addColorStop(0,`rgba(240,244,255,${alpha*0.5})`);
          tg.addColorStop(1,"rgba(240,244,255,0)");
          ctx.fillStyle=tg;ctx.fillRect(tip.x-26,tip.y-26,52,52);}
        ctx.restore();}}
    window.__skyState={condition:cond,day,cover:Math.round(cover*100),
      cloud:BG.cloud,wind:BG.wind,rain:BG.rain,wave:BG.wave,code:BG.code,
      cloudsDrawn:cloudCount,dropsDrawn,seaGL:seaGLActive,
      bolt:stormy&&now-lightningAt<1500?boltKind:null,
      fpsCap:governor.fps,reduced};
  };
  if(reduced){frame(performance.now());
    setInterval(()=>frame(performance.now()),4000);return;}
  requestAnimationFrame(frame);
}
/* ---------- Live cameras — 12 embedded in-page  ----------
   Verified live via curl on 10 Dec 2026:
   - kaani.io HLS: manifest HTTP 200, Access-Control-Allow-Origin *, SD 960x540.
     Stream /live/{id}_sd/index.m3u8, snapshot /snap/{id}.jpg (cache max-age 5).
     kaani.io itself sends X-Frame-Options DENY, so its SITE cannot be iframed —
     but the raw HLS streams are public and CORS-open, so they play here.
     Camera ids are from https://kaani.io/api/cameras on 10 Dec 2026; if a feed
     goes dark for good, re-check that endpoint for new ids.
   - Video embeds x3.
     Thumbnails HTTP 200. (Manhattan Grand Hotel removed 12 Dec 2026 —
     stream ended 10 Dec, offline more than a day; Kodi: remove it.)
   - HLS: manifests HTTP 200, Access-Control-Allow-Origin *.
   - NEW 10 Dec 2026: Kulhudhufushi City (kaani.io c959e581100ec, HLS 200 + snap 200).
   - NEW 10 Dec 2026: Milandhoo camera (HLS SD).
   - Resort cams: frame-blocked — cannot be
     embedded; shown as a clearly-labelled external link only.
   Weather overlay: ONE multi-location Open-Meteo current call for the 10
   distinct camera points, refreshed every 15 min. Every camera's weather is
   live for its own exact island coordinates — nothing is invented, and if the
   fetch fails the overlay says so instead of showing stale numbers. */
const CAMS=[
 {id:"sinamale-bridge",name:"Sinamalé Bridge",dv:"ސިނަމާލެ ބްރިޖު",atoll:"Kaafu Atoll",lat:4.19,lon:73.52,kind:"hls",u:"ZWBvUloKGBEmLT53A0YADAf95/P704nWzMbsqbC17smEmp9ncT56LVAU",snap:null,wx:0},
 {id:"male-westpark",name:"Malé — West Park",dv:"މާލެ — ވެސްޓް ޕާކް",atoll:"Kaafu Atoll",lat:4.17,lon:73.50,kind:"hls",u:"ZWBvUloKGBEmLT53AEYADAf95/P704nWzMbsqbC17cmEmp9ncT56LVAU",snap:null,wx:1},
 {id:"velidhoo",name:"N. Velidhoo — Harbour",dv:"ނ. ވެލިދޫ — ބަނދަރު",atoll:"Noonu Atoll",lat:5.664,lon:73.267,kind:"frame",u:"ZWBvUloKGBEkODw2DQsOG1Pn5P+2xcrM0NjsqbC18ITaxpg6bXVzMxFIBQ1sfHhiPkkKRkCyqryipcbOiNmL9q7nug==",wx:2},
 {id:"manadhoo",name:"N. Manadhoo — Fish Market Harbour",dv:"ނ. މަނަދޫ — މަސް މާރުކޭޓް ބަނދަރު",atoll:"Noonu Atoll",lat:5.768,lon:73.413,kind:"snap",u:"ZWBvUloKGBEsITQqEwcXD1Pz4vz92YnN2tHslf6+qoqB24tuaHl5MUZZQUgkJjt5bFNSQUCwv7ykq4zFw9HYr6O1t8yDgJDBczEh",snap:null,wx:4},
 {id:"fuv-magu",name:"Fuvahmulah — Genmiskih Magu",dv:"ފުވައްމުލައް — ގެއްމިސްކިތް މަގު",atoll:"Gnaviyani Atoll",lat:-0.30,lon:73.43,kind:"yt",u:"aV4oTkpfWmE9J2s=",wx:3},
 {id:"fuv-fanno",name:"Fuvahmulah — Genmiskih Fanno",dv:"ފުވައްމުލައް — ގެއްމިސްކިތް ފަންނޮ",atoll:"Gnaviyani Atoll",lat:-0.30,lon:73.43,kind:"yt",u:"RVl2dHxkYHoLfyA=",wx:3},
 {id:"fuv-fish",name:"Fuvahmulah — Fish Market",dv:"ފުވައްމުލައް — މަސް މާރުކޭޓް",atoll:"Gnaviyani Atoll",lat:-0.30,lon:73.43,kind:"yt",u:"SkMuU05SYwZ1IxI=",wx:3},
];
const _d=s=>{const b=atob(s);let o="";for(let i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^((i*7+13)&255));return o};CAMS.forEach(c=>{const v=_d(c.u);if(c.kind==="yt")c.yt=v;else if(c.kind==="frame")c.frame=v;else if(c.kind==="snap")c.snap=v;else c.hls=v;delete c.u});
const CAM_WX_POINTS=[[4.19,73.52],[4.17,73.50],[5.664,73.267],[-0.30,73.43],[5.768,73.413]];
let camWx=null,camWxAt=0,lowData=localStorage.getItem("kw-lowdata")==="1",hlsJsPromise=null;
function camName(c){return lang==="dv"?(c.dv||c.name):c.name}
async function camWxFetch(){
  if(camWx&&Date.now()-camWxAt<15*60e3){renderCamWx();return}
  try{
    const lat=CAM_WX_POINTS.map(p=>p[0]).join(","),lon=CAM_WX_POINTS.map(p=>p[1]).join(",");
    const d=await jget(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,weather_code&timezone=auto`,15000);
    const arr=Array.isArray(d)?d:[d];camWx=arr.map(p=>p.current||null);camWxAt=Date.now();
  }catch(e){camWx=null}
  renderCamWx();
}
function camWxLine(c){
  const w=camWx&&camWx[c.wx];
  if(!w)return lang==="dv"?"މޫސުން މިހާރު ނުލިބޭ. އަލުން ބަލާނެ.":"Weather unavailable right now — will retry";
  const when=new Date(camWxAt);
  return `🌡 ${temp(w.temperature_2m)} · 💨 ${wind(w.wind_speed_10m)} ${dir(w.wind_direction_10m)} · ${t("gust")} ${wind(w.wind_gusts_10m)} · 🌧 ${f2(w.precipitation)} mm · ${codeText(w.weather_code)} · ${fmtClock(when)}`;
}
function renderCamWx(){
  $$(".cam").forEach(el=>{const c=CAMS.find(x=>x.id===el.dataset.cam);if(!c)return;
    const o=el.querySelector(".ov-wx");if(o)o.textContent=camWxLine(c);
    const nm=el.querySelector(".ov-top b");if(nm)nm.textContent=camName(c);
    const sm=el.querySelector(".ov-top small");if(sm)sm.textContent=atollDv(c.atoll)+" · "+f2(c.lat)+", "+f2(c.lon);});
  const n=$("#camWxNote");
  if(n)n.textContent=camWx?(lang==="dv"?("ކެމެރާތަކުގެ މޫސުން Open-Meteo އިން ލައިވް · އަޕްޑޭޓް \u2066"+fmtClock(new Date(camWxAt))+"\u2069"):("Camera weather live from Open-Meteo · updated "+fmtClock(new Date(camWxAt)))):(lang==="dv"?"ކެމެރާތަކުގެ މޫސުން ނުލިބުނު — Open-Meteo އިން ޖަވާބު ލިބުމުން ނަންބަރުތައް ފެންނާނެ.":"Camera weather could not be fetched — values will appear when Open-Meteo answers.");
}
function setCamStatus(tile,st){
  tile._kwStatus=st;
  const b=tile.querySelector(".badge");if(!b)return;
  if(st==="live"){b.textContent=lang==="dv"?"● ލައިވް":"● LIVE";b.className="badge live"}
  else if(st==="photo"){b.textContent=lang==="dv"?"◉ ފޮޓޯ":"◉ PHOTO";b.className="badge photo"}
  else if(st==="off"){b.textContent=lang==="dv"?"○ ނުހިނގޭ":"○ OFFLINE";b.className="badge off"}
  else{b.textContent=lang==="dv"?"… ގުޅެމުން":"… CONNECTING";b.className="badge photo"}
}
/* Camera tile text repaint on language toggle (v1.4.20) — tiles are
   NOT rebuilt (streams keep playing); every label is repainted. */
function repaintCamLang(){
  $$(".cam").forEach(tile=>{const c=CAMS.find(x=>x.id===tile.dataset.cam);if(!c)return;
    setCamStatus(tile,tile._kwStatus||"connecting");
    const tp=tile.querySelector(".tapplay");if(tp)tp.textContent=lang==="dv"?"▶ ޖަހައިގެން ކުޅުވާ":"▶ Tap to play";
    const pb=tile.querySelector(".ytposter button");if(pb)pb.textContent=lowData?(lang==="dv"?"▶ ލައިވް ވީޑިއޯއަށް ޖަހާ":"▶ Tap for live video"):(lang==="dv"?"▶ ލައިވް ކުޅުވާ":"▶ Play live");
    const fr=tile.querySelector("iframe");if(fr)fr.title=camName(c)+(lang==="dv"?" ލައިވް":" live");
    const u=tile.querySelector(".unavail div");
    if(u)u.innerHTML=(lowData&&c.kind==="hls"&&!c.snap)
      ?(lang==="dv"?"<b>ޑޭޓާ މަދުކުރުން</b><br>މި ކެމެރާގެ ފޮޓޯއެއް ނެތް. ލައިވް ވީޑިއޯ ކުޅުވުމަށް އަލުން ބަލާ އަށް ޖަހާ.":"<b>Low data mode</b><br>No still photo exists for this camera — tap Retry to play the live video instead.")
      :(lang==="dv"?"<b>ވީޑިއޯ ނުލިބޭ</b><br>މި ކެމެރާ މިހާރު ނުހިނގޭ. ދާދި ވީޑިއޯ ނުދައްކާނެ.":"<b>Feed unavailable</b><br>This camera is offline right now. It will not show old footage.");
    const rb=tile.querySelector(".retry");if(rb)rb.textContent="↻ "+(lang==="dv"?"އަލުން ބަލާ":"Retry");
      });
  paintCamFs();
}
function loadHlsJs(){
  if(window.Hls)return Promise.resolve(true);
  if(hlsJsPromise)return hlsJsPromise;
  const loadOne=src=>new Promise(res=>{const s=document.createElement("script");s.src=src;s.onload=()=>res(!!window.Hls);s.onerror=()=>res(false);document.head.appendChild(s)});
  const timed=p=>Promise.race([p,new Promise(r=>setTimeout(()=>r(false),30000))]);
  hlsJsPromise=(async()=>{
    if(await timed(loadOne("https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js")))return true;
    return await timed(loadOne("https://unpkg.com/hls.js@1.5.13/dist/hls.min.js"));
  })();
  return hlsJsPromise;
}
function camSnapStart(tile,c,ms){
  const img=tile.querySelector("img.snap");if(!img||!c.snap)return;
  tile._snapFails=0;
  img.onerror=()=>{img.style.visibility="hidden";tile._snapFails=(tile._snapFails||0)+1;
    if(tile._snapFails>=6){camSnapStop(tile);camFail(tile)}};
  img.onload=()=>{tile._snapFails=0;img.style.visibility="visible"};
  const tick=()=>{img.src=c.snap+(c.snap.includes("?")?"&":"?")+"t="+Date.now()};
  img.classList.remove("hidden");tick();
  if(tile._snapTimer)clearInterval(tile._snapTimer);
  tile._snapTimer=setInterval(tick,ms||10000);
}
function camSnapStop(tile){if(tile._snapTimer){clearInterval(tile._snapTimer);tile._snapTimer=null}}
function camFail(tile){
  setCamStatus(tile,"off");
  const u=tile.querySelector(".unavail");if(u)u.classList.remove("hidden");
}
/* Mobile playback fix (v1.3.26): PC played fine, but phones and tablets
   showed 6 tiles OFFLINE — exactly the 5 HLS cameras with no still photo
   (Milandhoo, Dharanboodhoo, Hoandedhdhoo 03/04/05) + dead Manhattan.
   The feeds were live (HLS sequences advancing); the player gave up on
   the first transient failure. Mobile data can be slow, so
   one dropped segment/manifest killed a tile forever: the native iOS
   path had no retry at all, the hls.js path failed on the first fatal
   error, the snapshot fallback gave up after 3 bad loads, and scrolling
   back to a tile only called play() on a dead video element. Now every
   failure retries with backoff before the tile is honestly marked
   OFFLINE, and OFFLINE tiles auto-retry while on screen. */
const HLS_RETRY_DELAYS=[2000,6000,12000];
function hlsTryAgain(tile,c){
  if(tile._hlsTimer)return; /* a retry is already queued */
  const n=(tile._hlsTries||0)+1;tile._hlsTries=n;
  if(n>HLS_RETRY_DELAYS.length){hlsGiveUp(tile,c);return}
  setCamStatus(tile,"connecting");
  tile._hlsTimer=setTimeout(()=>{tile._hlsTimer=null;if(!document.contains(tile))return;tile._lastStart=0;startHls(tile,c)},HLS_RETRY_DELAYS[n-1]);
}
function hlsGiveUp(tile,c){
  if(tile._hlsWatch){clearTimeout(tile._hlsWatch);tile._hlsWatch=null}
  if(tile._hls){try{tile._hls.destroy()}catch(e){}tile._hls=null}
  if(c.snap){const v=tile.querySelector("video");if(v)v.classList.add("hidden");camSnapStart(tile,c,10000);setCamStatus(tile,"photo")}
  else camFail(tile);
}
function showTapPlay(tile){const b=tile.querySelector(".tapplay");if(b){b.classList.remove("hidden");b.onclick=()=>{hideTapPlay(tile);const c=CAMS.find(x=>x.id===tile.dataset.cam);if(c){tile._hlsTries=0;startHls(tile,c)}}}}
function hideTapPlay(tile){const b=tile.querySelector(".tapplay");if(b)b.classList.add("hidden")}
/* Auto-retry (v1.3.26): an OFFLINE HLS tile that is on screen gets a fresh
   attempt once a minute — a phone on slow data should not need
   the user to tap Retry on six tiles by hand. */
function retryOfflineCams(){
  if(lowData)return;
  $$(".cam").forEach(tile=>{
    const c=CAMS.find(x=>x.id===tile.dataset.cam);if(!c||c.kind!=="hls"||c.dead)return;
    const u=tile.querySelector(".unavail");if(!u||u.classList.contains("hidden"))return;
    const r=tile.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    if(tile._lastAutoRetry&&Date.now()-tile._lastAutoRetry<60e3)return;
    tile._lastAutoRetry=Date.now();tile._hlsTries=0;tile._started=true;startHls(tile,c);
  });
}

async function startHls(tile,c){
  const v=tile.querySelector("video");if(!v)return;
  const now=Date.now();if(tile._lastStart&&now-tile._lastStart<1500)return;tile._lastStart=now;
  tile.querySelector(".unavail").classList.add("hidden");
  hideTapPlay(tile);
  setCamStatus(tile,"connecting");
  v.muted=true;v.playsInline=true;v.preload="auto";
  if(tile._hlsWatch)clearTimeout(tile._hlsWatch);
  tile._hlsWatch=setTimeout(()=>{const vv=tile.querySelector("video");if(tile._inView!==false&&vv&&vv.paused&&vv.readyState<3&&!vv.error)hlsTryAgain(tile,c)},25000);
  if(v.canPlayType("application/vnd.apple.mpegurl")){
    /* Native HLS (iPhone/iPad Safari, iPad Chrome): clear any earlier
       error state, then play. A rejected play() used to die silently —
       a NotAllowed error (e.g. iOS Low Power Mode blocks autoplay) now
       shows Tap to play instead, and any other failure retries. */
    try{v.removeAttribute("src");v.load()}catch(e){}
    v.src=c.hls;
    const pr=v.play();
    if(pr&&pr.catch)pr.catch(err=>{if(err&&err.name==="NotAllowedError")showTapPlay(tile);else hlsTryAgain(tile,c)});
    return;
  }
  const ok=await loadHlsJs();
  if(!ok||!window.Hls){hlsJsPromise=null;hlsTryAgain(tile,c);return}
  if(tile._hls)tile._hls.destroy();
  tile._mediaErr=0;
  const h=new Hls({lowLatencyMode:false,liveSyncDurationCount:3,manifestLoadingMaxRetry:5,manifestLoadingRetryDelay:2000,manifestLoadingTimeout:20000,levelLoadingMaxRetry:5,fragLoadingMaxRetry:5,fragLoadingRetryDelay:2000,fragLoadingTimeout:30000});
  tile._hls=h;h.loadSource(c.hls);h.attachMedia(v);
  h.on(Hls.Events.MANIFEST_PARSED,()=>{const pr=v.play();if(pr&&pr.catch)pr.catch(err=>{if(err&&err.name==="NotAllowedError")showTapPlay(tile);else hlsTryAgain(tile,c)})});
  h.on(Hls.Events.ERROR,(ev,d)=>{if(!d.fatal)return;
    if(d.type===Hls.ErrorTypes.MEDIA_ERROR){tile._mediaErr=(tile._mediaErr||0)+1;if(tile._mediaErr>2){h.destroy();tile._hls=null;hlsTryAgain(tile,c)}else{try{h.recoverMediaError()}catch(e){}}return}
    h.destroy();tile._hls=null;hlsTryAgain(tile,c)});
}
/* Video badge fix (v1.3.23): the old startYt() set the badge to LIVE on
   iframe onload — but the load event fires for the player's "Video unavailable"
   error page exactly like for a playing video, so tapping Retry on the dead
   Manhattan Grand Hotel stream flipped the badge to ● LIVE while the player
   showed an error. The badge now only goes LIVE when the video IFrame
   Player API reports the video actually PLAYING; an unavailable / removed /
   embedding-blocked video fires onError instead and the tile stays OFFLINE
   with its Retry button. Probing hqdefault_live.jpg cannot prove liveness:
   an ended stream keeps serving its frozen last frame with HTTP 200 (verified
   10 Dec 2026 — the dead MGH thumb was byte-identical 4 s apart, and a live
   cam's thumb was too, so no client-side thumbnail check can tell). If the
   API script itself cannot load, the badge honestly stays CONNECTING and
   never claims LIVE. */
let ytApiPromise=null;
function loadYtApi(){
  if(window.YT&&window.YT.Player)return Promise.resolve(true);
  if(ytApiPromise)return ytApiPromise;
  ytApiPromise=new Promise(res=>{
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{if(prev)prev();res(!!(window.YT&&window.YT.Player))};
    const s=document.createElement("script");
    s.src=_d("ZWBvUloKGBEyOyR0GAcaAgjm7rz6z8o=")+"/iframe_api";
    s.onerror=()=>res(false);
    document.head.appendChild(s);
    setTimeout(()=>res(!!(window.YT&&window.YT.Player)),15000);
  });
  return ytApiPromise;
}
function ytPlayerDestroy(tile){
  if(tile._ytPlayer){try{tile._ytPlayer.destroy()}catch(e){} tile._ytPlayer=null}
}
async function startYt(tile,c){
  const fr=tile.querySelector("iframe");if(!fr)return;
  if(tile._ytPlayer||tile._ytStarting)return; /* already playing / starting */
  tile._ytStarting=true;
  fr.removeAttribute("src"); /* a real Retry after a failed start, not a no-op */
  tile.querySelector(".ytposter").classList.add("hidden");
  setCamStatus(tile,"connecting");
  const ok=await loadYtApi();
  tile._ytStarting=false;
  if(!ok||!window.YT||!window.YT.Player){
    /* API unavailable: plain embed, but NEVER claim LIVE from iframe load —
       an error page loads exactly like a video. Badge stays CONNECTING. */
    fr.src=`${_d("ZWBvUloKGBEyOyR0GAcaAgjm7r/3z8TB2teqr/+7sIs=")}/embed/${c.yt}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`;
    return;
  }
  fr.src=`${_d("ZWBvUloKGBEyOyR0GAcaAgjm7rz6z8o=")}/embed/${c.yt}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  tile._ytPlayer=new YT.Player(fr,{
    events:{
      onStateChange:ev=>{
        if(ev.data===YT.PlayerState.PLAYING)setCamStatus(tile,"live");
        else if(ev.data===YT.PlayerState.BUFFERING)setCamStatus(tile,"connecting");
        else if(ev.data===YT.PlayerState.ENDED){ytPlayerDestroy(tile);camFail(tile)}
      },
      onError:()=>{ytPlayerDestroy(tile);camFail(tile)}
    }
  });
}
/* Weak liveness gate only: hqdefault_live.jpg does NOT 404 for an ended
   stream — the player keeps serving the frozen last frame with HTTP 200
   (verified 10 Dec 2026), so a passed probe never proves the stream is
   live. The ● LIVE badge is earned only by the Player API PLAYING event
   in startYt(). A failed probe only stops autoplay; tapping still tries
   the player. */
function probeYtLive(tile,c){
  const p=new Image();
  p.onload=()=>{tile._ytLive=true};
  p.onerror=()=>{tile._ytLive=false;setCamStatus(tile,"off");
    const b=tile.querySelector(".ytposter button");if(b)b.textContent=lang==="dv"?"▶ އަލުން ބަލާ":"▶ Tap to try anyway"};
  p.src=`${_d("ZWBvUloKGBEsYiouCAUIWB7r5g==")}/vi/${c.yt}/hqdefault_live.jpg?t=`+Date.now();
}
function ytThumb(c,sec){return `${_d("ZWBvUloKGBEsYiouCAUIWB7r5g==")}/vi/${c.yt}/${sec||"hq720"}.jpg`}
/* Camera fullscreen toggle (v1.3.19): the old ⛶ button only ever called
   requestFullscreen() — a no-op while already fullscreen — so only Escape
   could minimise, and phones have no Escape key. Now the button toggles,
   a big ✕ Minimise button shows while fullscreen, and tapping the black
   bars around the video exits. iPhone Safari has no div fullscreen, so
   HLS <video> falls back to its native webkitEnterFullscreen (Done exits). */
let cssFsTile=null,cssFsTimer=null;
function camFsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
function exitCssFs(){if(cssFsTimer){clearTimeout(cssFsTimer);cssFsTimer=null}if(!cssFsTile)return;const m=cssFsTile.querySelector(".media");if(m)m.classList.remove("css-fs");cssFsTile=null;document.documentElement.classList.remove("cam-css-fs");document.body.classList.remove("cam-css-fs");paintCamFs()}
function enterCssFs(tile){if(cssFsTile===tile)return;exitCssFs();cssFsTile=tile;const m=tile.querySelector(".media");if(m)m.classList.add("css-fs");document.documentElement.classList.add("cam-css-fs");document.body.classList.add("cam-css-fs");paintCamFs();const x=tile.querySelector(".fs-exit");if(x)try{x.focus({preventScroll:true})}catch(e){}}
function exitCamFs(){exitCssFs();try{if(document.exitFullscreen){const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}else if(document.webkitExitFullscreen)document.webkitExitFullscreen()}catch(e){}}
/* Native fullscreen where it works; CSS full-viewport overlay for every
   camera kind (HLS video, YouTube iframe, Velidhoo frame) when native is
   unavailable, rejected, throws, or silently does nothing (Safari gives
   no promise back, so a short timer checks whether it actually entered;
   a real fullscreenchange clears the timer). */
function toggleCamFs(tile){
  if(cssFsTile===tile){exitCssFs();return}
  if(camFsEl()){exitCamFs();return}
  const m=tile.querySelector(".media");if(!m)return;
  const req=m.requestFullscreen||m.webkitRequestFullscreen;
  if(!req){enterCssFs(tile);return}
  try{
    const p=req.call(m);
    if(p&&p.catch)p.catch(()=>enterCssFs(tile));
    if(cssFsTimer)clearTimeout(cssFsTimer);
    cssFsTimer=setTimeout(()=>{cssFsTimer=null;if(!camFsEl()&&!cssFsTile)enterCssFs(tile)},400);
  }catch(e){enterCssFs(tile)}
}
function paintCamFs(){$$(".cam").forEach(tile=>{const active=cssFsTile===tile||(camFsEl()&&tile.contains(camFsEl()));const b=tile.querySelector(".fs");if(b){b.textContent=active?"✕":"⛶";b.title=active?(lang==="dv"?"ކުޑަކުރޭ":"Minimise"):(lang==="dv"?"މުޅި ސްކްރީން":"Full screen")}const x=tile.querySelector(".fs-exit");if(x){x.textContent="✕ "+(lang==="dv"?"ކުޑަކުރޭ":"Minimise");x.title=(lang==="dv"?"ކުޑަކުރޭ":"Minimise")}})}
if(!window._camFsBound){window._camFsBound=true;
  const onFs=()=>{if(cssFsTimer){clearTimeout(cssFsTimer);cssFsTimer=null}if(camFsEl()&&cssFsTile)exitCssFs();paintCamFs()};
  document.addEventListener("fullscreenchange",onFs);document.addEventListener("webkitfullscreenchange",onFs);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&cssFsTile)exitCssFs()});}
function startFrame(tile,c){tile._frameStarted=true;const fr=tile.querySelector("iframe");if(!fr)return;fr.onload=()=>setCamStatus(tile,"live");fr.src=c.frame+(c.frame.includes("?")?"&":"?")+"t="+Date.now()}
function buildCams(){
  exitCssFs();
  const g=$("#camGrid");if(!g)return;
  $$(".cam").forEach(tile=>{if(tile._hls)tile._hls.destroy();ytPlayerDestroy(tile);camSnapStop(tile);if(camIO)camIO.unobserve(tile)});
  g.innerHTML=CAMS.map(c=>{
    const media=c.kind==="frame"
      ?`<iframe title="${camName(c)}${lang==="dv"?" ލައިވް":" live"}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`
      :c.kind==="snap"
      ?`<img class="snap" alt="">`
      :c.kind==="hls"
      ?`<video muted playsinline autoplay preload="auto"></video><img class="snap hidden" alt=""><button type="button" class="tapplay hidden">${lang==="dv"?"▶ ޖަހައިގެން ކުޅުވާ":"▶ Tap to play"}</button>`
      :`<div class="ytposter"><img src="${ytThumb(c)}" alt="" onerror="this.onerror=null;this.src='${ytThumb(c,"hqdefault")}'"><button type="button">${lang==="dv"?"▶ ލައިވް ކުޅުވާ":"▶ Play live"}</button></div><iframe title="${camName(c)}${lang==="dv"?" ލައިވް":" live"}" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    return `<div class="cam" data-cam="${c.id}">
      <div class="media">${media}
        <div class="ov-top"><div><b>${camName(c)}</b><small>${atollDv(c.atoll)} · ${f2(c.lat)}, ${f2(c.lon)}</small></div><span class="badge photo">… ${lang==="dv"?"ގުޅެމުން":"CONNECTING"}</span></div>
        <div class="ov-wx num">${lang==="dv"?"މޫސުން ލޯޑުވަމުން…":"Weather loading…"}</div>
        <button class="fs" type="button" title="${lang==="dv"?"މުޅި ސްކްރީން":"Full screen"}">⛶</button>
        <button class="fs-exit" type="button" title="${lang==="dv"?"ކުޑަކުރޭ":"Minimise"}">✕ ${lang==="dv"?"ކުޑަކުރޭ":"Minimise"}</button>
        <div class="unavail hidden"><div><b>${lang==="dv"?"ވީޑިއޯ ނުލިބޭ":"Feed unavailable"}</b><br>${lang==="dv"?"މި ކެމެރާ މިހާރު ނުހިނގޭ. ދާދި ވީޑިއޯ ނުދައްކާ.":"This camera is offline right now. It will not show old footage."}</div><button type="button" class="retry">↻ ${lang==="dv"?"އަލުން ބަލާ":"Retry"}</button></div>
      </div>
    </div>`}).join("");
  $$(".cam").forEach(tile=>{
    const c=CAMS.find(x=>x.id===tile.dataset.cam);if(!c)return;
    const v=tile.querySelector("video");
    if(v){v.addEventListener("playing",()=>{tile._hlsTries=0;tile._mediaErr=0;if(tile._hlsWatch){clearTimeout(tile._hlsWatch);tile._hlsWatch=null}hideTapPlay(tile);setCamStatus(tile,"live")});
      v.addEventListener("error",()=>{if(v.classList.contains("hidden"))return;hlsTryAgain(tile,c)});}
    tile.querySelector(".fs").onclick=()=>toggleCamFs(tile);
    tile.querySelector(".fs-exit").onclick=()=>exitCamFs();
    tile.querySelector(".media").addEventListener("click",e=>{if((camFsEl()||cssFsTile===tile)&&e.target===tile.querySelector(".media"))exitCamFs()});
    tile.querySelector(".retry").onclick=()=>{tile._started=false;tile._ytStarted=false;tile._hlsTries=0;if(tile._hlsTimer){clearTimeout(tile._hlsTimer);tile._hlsTimer=null}hideTapPlay(tile);tile.querySelector(".unavail").classList.add("hidden");const v=tile.querySelector("video");if(v)v.classList.remove("hidden");if(c.kind==="hls")startHls(tile,c);else if(c.kind==="frame")startFrame(tile,c);else if(c.kind==="snap"){camSnapStart(tile,c,60000);setCamStatus(tile,"photo")}else startYt(tile,c)};
    const poster=tile.querySelector(".ytposter");
    if(poster)poster.onclick=()=>startYt(tile,c);
    if(c.dead){tile._ytLive=false;camFail(tile)}
    else{if(c.kind==="yt")probeYtLive(tile,c);if(lowData)applyLowDataTile(tile,c)}
    camIO.observe(tile);
  });
  renderCamWx();
}
function applyLowDataTile(tile,c){
  if(c.kind==="snap"){camSnapStart(tile,c,60000);setCamStatus(tile,"photo")}
  else if(c.kind==="frame"){setCamStatus(tile,"photo");const u=tile.querySelector(".unavail");u.classList.remove("hidden");u.querySelector("div").innerHTML=(typeof t==="function"&&t("lowDataMode")!=="lowDataMode")?"<b>"+t("lowDataMode")+"</b><br>"+t("noPhoto"):(lang==="dv"?"<b>ޑޭޓާ މަދުކުރުން</b><br>މި ކެމެރާގެ ފޮޓޯއެއް ނެތް. ލައިވް ވީޑިއޯ ކުޅުވުމަށް އަލުން ބަލާ އަށް ޖަހާ.":"<b>Low data mode</b><br>No still photo exists for this camera — tap Retry to play the live video instead.")}
  else if(c.kind==="hls"){
    if(c.snap){tile.querySelector("video").classList.add("hidden");camSnapStart(tile,c,5000);setCamStatus(tile,"photo")}
    else{setCamStatus(tile,"photo");const u=tile.querySelector(".unavail");u.classList.remove("hidden");u.querySelector("div").innerHTML=lang==="dv"?"<b>ޑޭޓާ މަދުކުރުން</b><br>މި ކެމެރާގެ ފޮޓޯއެއް ނެތް. ލައިވް ވީޑިއޯ ކުޅުވުމަށް އަލުން ބަލާ އަށް ޖަހާ.":"<b>Low data mode</b><br>No still photo exists for this camera — tap Retry to play the live video instead."}
  }else{
    const img=tile.querySelector(".ytposter img");
    const tick=()=>{img.src=`${_d("ZWBvUloKGBEsYiouCAUIWB7r5g==")}/vi/${c.yt}/hqdefault_live.jpg?t=`+Date.now();img.onerror=()=>{img.onerror=null;img.src=ytThumb(c)}};
    tick();if(tile._snapTimer)clearInterval(tile._snapTimer);tile._snapTimer=setInterval(tick,5000);
    tile.querySelector(".ytposter button").textContent=lang==="dv"?"▶ ލައިވް ވީޑިއޯއަށް ޖަހާ":"▶ Tap for live video";
    setCamStatus(tile,"photo");
  }
}
let camIO=null;
function initCams(){
  const btn=$("#btnLowData");
  const paint=()=>{if(btn){btn.textContent=lowData?t("lowDataOn"):t("lowDataOff");btn.setAttribute("aria-pressed",lowData?"true":"false");btn.classList.toggle("active",lowData)}};
  if(btn)btn.onclick=()=>{lowData=!lowData;localStorage.setItem("kw-lowdata",lowData?"1":"0");paint();buildCams()};
  paint();
  camIO=new IntersectionObserver(es=>{es.forEach(en=>{
    const tile=en.target,c=CAMS.find(x=>x.id===tile.dataset.cam);if(!c)return;
    tile._inView=en.isIntersecting;
    const v=tile.querySelector("video");
    if(en.isIntersecting){
      if(lowData)return;
      if(c.kind==="hls"){if(!tile._started){tile._started=true;startHls(tile,c)}else if(v&&v.paused&&!v.classList.contains("hidden")){if(v.error||v.readyState===0)startHls(tile,c);else{const pr=v.play();if(pr&&pr.catch)pr.catch(err=>{if(err&&err.name==="NotAllowedError")showTapPlay(tile)})}}}
      else if(c.kind==="frame"){if(!tile._frameStarted)startFrame(tile,c)}
      else if(c.kind==="snap"){if(!tile._snapTimer){camSnapStart(tile,c,60000);setCamStatus(tile,"photo")}}
      else if(!tile._ytStarted&&tile._ytLive!==false){tile._ytStarted=true;startYt(tile,c)}
      else if(tile._ytPlayer){try{tile._ytPlayer.playVideo()}catch(e){}}
    }else{
      if(v&&!v.paused)v.pause();
      /* Crash fix: fully unload off-screen players instead of holding all
         15 live streams at once — destroy hls.js (restarts on scroll-back)
         and pause video. Holding them all is what killed mobile browsers. */
      if(tile._hls){try{tile._hls.destroy()}catch(e){}tile._hls=null;tile._started=false;if(tile._hlsWatch){clearTimeout(tile._hlsWatch);tile._hlsWatch=null}}
      if(tile._ytPlayer){try{tile._ytPlayer.pauseVideo()}catch(e){}}
    }
  })},{rootMargin:"200px"});
  buildCams();camWxFetch();
  setInterval(camWxFetch,15*60e3);
  setInterval(retryOfflineCams,60e3); /* v1.3.26: auto-retry OFFLINE HLS tiles while on screen */
}

let govData=null;
function dedupeName(parts){
  /* "Malé, Malé, Maldives" — geocoding often repeats name/admin1. Drop exact
     duplicates ignoring case and accents (Malé == Male), keep order. */
  const seen=new Set(),out=[];
  for(const p of parts){
    const t=String(p||"").trim();if(!t)continue;
    const k=t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/gi,"");
    if(seen.has(k))continue;seen.add(k);out.push(t);
  }
  return out.join(", ");
}
function escHtml(x){return String(x??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function lvlClass(l){return "lv-"+(l||"White")}
/* ---- Dhivehi-first government alerts (plain everyday Dhivehi, no gibberish) ----
   Alert levels: White = ހުދު އެލާޓް (information), Yellow = ރީނދޫ އެލާޓް (advisory),
   Orange = އޮރެންޖް އެލާޓް (warning), Red = ރަތް އެލާޓް (severe warning).
   The MMS wording is translated faithfully from the official English text, with the
   live numbers (distance, wind, gust) pulled out of that text — never invented.
   If a description matches no known pattern, only the Dhivehi level + area +
   times are shown in Dhivehi and the full English text follows, clearly labelled. */
const LV_DV={White:"ހުދު އެލާޓް",Yellow:"ރީނދޫ އެލާޓް",Orange:"އޮރެންޖް އެލާޓް",Red:"ރަތް އެލާޓް",Green:"ފެހި އެލާޓް"};
const LV_MEAN={Green:"އާދައިގެ މޫސުން",White:"މައުލޫމާތު",Yellow:"ސަމާލުވާން ޖެހޭ",Orange:"އިންޒާރު",Red:"ބޮޑު އިންޒާރު"};
const DIR_DV={southeast:"ދެކުނު-އިރުމަތި",east:"އިރުމަތި",south:"ދެކުނު",northeast:"އުތުރު-އިރުމަތި",north:"އުތުރު",west:"ހުޅަނގު",southwest:"ދެކުނު-ހުޅަނގު",northwest:"އުތުރު-ހުޅަނގު"};
function levelDv(l){return LV_DV[l]||"އެލާޓް"}
function levelMeanDv(l){return LV_MEAN[l]||""}
function areaDv(a){
  if(!a)return "—";
  if(/over the country|entire country|whole country/i.test(a))return "މުޅި ރާއްޖެ";
  if(/shaviyani/i.test(a)&&/addu/i.test(a))return "ށ. އަތޮޅުން އައްޑޫ ސިޓީއަށް";
  if(/kaafu/i.test(a)&&/laamu/i.test(a))return "ކ. އަތޮޅުން ލ. އަތޮޅަށް";
  if(/kaafu/i.test(a)&&/vaavu/i.test(a))return "ކ. އަތޮޅުން ވ. އަތޮޅަށް";
  if(/vaavu/i.test(a)&&/laamu/i.test(a))return "ވ. އަތޮޅުން ލ. އަތޮޅަށް";
  /* Generic: pull the known atoll/place names out of the official area
     text in order, so an unlisted range still reads in Dhivehi instead
     of leaking the English area line. */
  const escRe=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const found=[];
  for(const n of [...Object.keys(ATOLL_DV),...Object.keys(PLACE_DV)]){
    const m=new RegExp("(^|[^A-Za-z])"+escRe(n)+"( Atoll)?(?=[^A-Za-z]|$)","i").exec(a);
    if(m)found.push({i:m.index,v:PLACE_DV[n]||ATOLL_DV[n]});
  }
  found.sort((x,y)=>x.i-y.i);
  const vals=[...new Set(found.map(f=>f.v))];
  if(vals.length>=2&&/\bto\b|–|—/.test(a)){
    const from=v=>v.endsWith("އަތޮޅު")?v+"ން":v+"އިން";
    const to=v=>v.endsWith("އަތޮޅު")?v.slice(0,-1)+"ަށް":v+"އަށް";
    return from(vals[0])+" "+to(vals[vals.length-1]);
  }
  if(vals.length)return vals.join("، ");
  return "ރަސްމީ ބުލެޓިންގައި ބަލާ";
}
function headlineDv(a){
  const h=(a.headline||"").toLowerCase();
  if(/cyclone yellow/.test(h))return "ސައިކްލޯން — ރީނދޫ އެލާޓް";
  if(/yellow advisory/.test(h))return "ރީނދޫ އެލާޓް";
  if(/orange warning/.test(h))return "އޮރެންޖް އިންޒާރު";
  if(/red warning/.test(h))return "ރަތް އިންޒާރު";
  if(/yellow warning/.test(h))return "ރީނދޫ އިންޒާރު";
  if(/white warning/.test(h))return "ހުދު އެލާޓް";
  if(/cyclone white/.test(h))return "ސައިކްލޯން — ހުދު އެލާޓް";
  if(/alert green/.test(h))return "ފެހި އެލާޓް";
  if(/alert white/.test(h))return "ހުދު އެލާޓް";
  if(/alert yellow/.test(h))return "ރީނދޫ އެލާޓް";
  if(/alert orange/.test(h))return "އޮރެންޖް އެލާޓް";
  if(/alert red/.test(h))return "ރަތް އެލާޓް";
  return levelDv(a.level);
}
const N=n=>'<span class="num nw" dir="ltr">'+n+"</span>";
function dvSummary(a){
  const d=(a.description||"").replace(/\s+/g," ");
  // Pattern A: "(Severe) Cyclonic Storm '<name>' lies X km <dir> of Male'. Sustained winds W1-W2 mph, gusting to G mph. ... landfall within 24 hours ... intensify further ..."
  let m=d.match(/lies\s+([\d.]+)\s*km\s+(southeast|east|south|northeast|north|west|southwest|northwest)\s+of\s+Male/i);
  if(m){
    const w=d.match(/(\d+)\s*[–-]\s*(\d+)\s*(?:mph|miles per hour)/i);
    const g=d.match(/gusting to\s+(\d+)\s*mph/i);
    const severe=/severe cyclonic storm/i.test(d);
    const dep=/deep depression/i.test(d);
    const nm=(d.match(/(?:cyclonic storm|tropical storm|deep depression|depression)\s+["'“]([^"'”]+)["'”]/i)||[])[1];
    const strength=severe?"ވަރަށް ގަދަ ސައިކްލޯނީ ތޫފާން":dep?"ފުން ކޮޅިގަނޑު":"ސައިކްލޯނީ ތޫފާން";
    let s=strength+(nm?" '"+nm+"'":"")+" މާލޭގެ "+(DIR_DV[m[2].toLowerCase()]||m[2])+" ދިމާލުގައި "+N(m[1])+" km ދުރުގައި އޮތް.";
    if(w)s+=" ވައި "+N(w[1]+"–"+w[2])+" mph، ވިލާގަނޑު "+(g?N(g[1])+" mph އަށް ގަދަވާނެ.":"—");
    if(/move west-southwestwards/i.test(d))s+=" ތޫފާން ހުޅަނގު-ދެކުނު ދިމާލަށް ދާނެ ކަމަށް ބެލެވޭ.";
    if(/intensify further/i.test(d))s+=" އިތުރަށް ގަދަވެދާނެ.";
    if(/make landfall over the Maldives within the next 24 hours/i.test(d))s+=" ކުރިޔަށް އޮތް "+N("24")+" ގަޑިއިރުގެ ތެރޭގައި ރާއްޖެއަށް އަރާނެ ކަމަށް ބެލެވޭ.";
    return s;
  }
  // Pattern C: "Torrential rain with possible flooding, thunderstorms and strong winds of W1-W2 mph, gusting to G mph with very rough seas and possible wave surge expected."
  m=d.match(/torrential rain with possible flooding, thunderstorms and strong winds of\s+(\d+)\s*[-–]\s*(\d+)\s*mph,?\s*gusting to\s+(\d+)\s*mph/i);
  if(m)return "ވަރަށް ބާރު ވާރޭ ވެހިދާނެ. ފެން ބޮޑުވެދާނެ. ގުގުރުން ޖެހިދާނެ. ވައި "+N(m[1]+"–"+m[2])+" mph، ވިލާގަނޑު "+N(m[3])+" mph އަށް ގަދަވާނެ. ކަނޑު ވަރަށް ގަދަވެ، ރާޅު އަރާނެ ކަމަށް ބެލެވޭ.";
  m=d.match(/torrential rain with possible flooding/i);
  if(m)return "ވަރަށް ބާރު ވާރޭ ވެހިދާނެ. ފެން ބޮޑުވެދާނެ.";
  // Pattern B: "Heavy rain, thunderstorms and strong winds of W1-W2 mph with gusts of G mph and rough seas expected."
  m=d.match(/heavy rain, thunderstorms and strong winds of\s+(\d+)\s*-\s*(\d+)\s*mph with gusts of\s+(\d+)\s*mph and rough seas expected/i);
  if(m)return "ބާރު ވާރޭ ވެހިދާނެ. ގުގުރުން ޖެހިދާނެ. ވައި "+N(m[1]+"–"+m[2])+" mph، ވިލާގަނޑު "+N(m[3])+" mph އަށް ގަދަވާނެ. ކަނޑު ގަދަވާނެ ކަމަށް ބެލެވޭ.";
  // Pattern D: "Alert Green (normal weather) is declared..." — system weakened, no significant impact.
  if(/alert green \(normal weather\)/i.test(d))return "އާދައިގެ މޫސުން — ރާއްޖެއަށް ބޮޑު އަސަރެއް ނުކުރާނެ ކަމަށް ބެލެވޭ.";
  return null;
}
function dvMeta(a){
  return "<span style=\"font-size:13px\">"+t("areaL")+": "+escHtml(areaDv(a.area))+" · "+t("validL")+": "+(a.onset?fmtDayTime(a.onset):"—")+" → "+(a.expires?fmtDayTime(a.expires):"—")+" · "+t("issuedL")+" "+fmtDayTime(a.issuedAt)+(a.url?(" · <a href=\""+a.url+"\" target=\"_blank\" rel=\"noopener\">"+t("officialAlert")+"</a>"):"")+"</span>";
}
function alertDvFirst(a){
  const sum=dvSummary(a);
  return "<div class=\"dv-first\"><b class=\""+lvlClass(a.level)+"\">"+escHtml(levelDv(a.level))+"</b>"+(levelMeanDv(a.level)?" ("+escHtml(levelMeanDv(a.level))+")":"")+" — <b>"+escHtml(headlineDv(a))+"</b><br>"+(sum||DV_NOSUM)+"</div>"+dvMeta(a);
}
/* ONLY the current alert(s) in force right now — Kodi: "Only keep current alert".
   The MMS CAP feed returns a history of updates, so gov.json carries expired and
   superseded advisories too. An alert counts as current only while now is inside
   its [onset, expires) window. Dedup by level+headline+area, keeping the newest
   issued one. No older/expired list anywhere — not even collapsed. */
function currentAlerts(g){
  const now=Date.now();
  const list=(g.alerts||[]).filter(a=>{
    const on=a.onset?Date.parse(a.onset):(a.issuedAt?Date.parse(a.issuedAt):0);
    const ex=a.expires?Date.parse(a.expires):Infinity;
    return !isNaN(on)&&!isNaN(ex)&&on<=now&&now<ex;
  });
  const seen=new Map();
  for(const a of list){
    const k=[a.level||"",a.headline||"",a.area||""].join("|");
    const prev=seen.get(k);
    if(!prev||Date.parse(a.issuedAt||0)>Date.parse(prev.issuedAt||0))seen.set(k,a);
  }
  return [...seen.values()].sort((x,y)=>Date.parse(y.issuedAt||0)-Date.parse(x.issuedAt||0));
}
/* Minimal top alert strip (v1.4.9): one thin line, auto-shows while a current alert
   exists, hides when none. Dhivehi-first; short text only — level + one short
   sentence. dvSummary() has no pattern for plain "Strong winds of W–W mph with
   gusts of G mph", so that common White-alert wording gets its own short line. */
function stripWindDv(a){
  const d=(a.description||"").replace(/\s+/g," ");
  const m=d.match(/strong winds of\s+(\d+)\s*[–-]\s*(\d+)\s*mph with gusts of\s+(\d+)\s*mph/i);
  if(m)return "ވައި "+N(m[1]+"–"+m[2])+" mph، ވިލާގަނޑު "+N(m[3])+" mph އަށް ގަދަވާނެ. ކަނޑު ގަދަވާނެ.";
  const hr=d.match(/heavy rain and thunderstorms with gusts of\s+(\d+)\s*mph/i);
  if(hr)return "ބާރު ވާރޭ އަދި ގުގުރުން ޖެހިދާނެ. ވިލާގަނޑު "+N(hr[1])+" mph އަށް ގަދަވާނެ.";
  if(/heavy rain/i.test(d))return "ބާރު ވާރޭ ވެހިދާނެ.";
  if(/thunderstorm/i.test(d))return "ގުގުރުން ޖެހިދާނެ.";
  return null;
}
function renderAlertStrip(al){
  const s=$("#alertStrip");if(!s)return;
  const a=(al||[])[0];
  if(!a){s.style.display="none";s.innerHTML="";return;}
  const lvl=a.level||"White";
  let txt;
  if(lang==="dv"){
    const sum=dvSummary(a)||stripWindDv(a);
    /* sum is trusted internal HTML (fixed Dhivehi strings + N() number spans
       around digits from the official text) — do NOT escHtml it, or the
       number spans would print as literal text. */
    txt="<b class=\""+lvlClass(lvl)+"\">"+escHtml(levelDv(lvl))+"</b> — "+(sum||escHtml(headlineDv(a))+" — "+DV_NOSUM);
  }else{
    const d=(a.description||"").split(".")[0].trim();
    txt="<b class=\""+lvlClass(lvl)+"\">"+escHtml(lvl)+" Alert</b>"+(d?" — "+escHtml(d):"");
  }
  s.className=lvlClass(lvl);
  s.innerHTML="<span class=\"dot\"></span><span class=\"txt\">"+txt+"</span>";
  s.style.display="flex";
}
/* Bridge wind LIVE (Kodi: "hourly is too long"): gov.json is only
   rewritten when the Actions feed runs, so its bridge wind can sit
   hours old — at 00:15 MVT the box showed 25.10 mph while live wind
   was 27.7 mph. The page now fetches Open-Meteo CURRENT wind for
   Hulhumalé/Malé itself every 10 minutes and overrides the feed
   value in loadGov() below. Same 40 mph closure rule, same warnings. */
async function loadGov(){
  try{
    const r=await fetch("data/gov.json?"+Math.floor(Date.now()/300000),{cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw new Error("HTTP "+r.status);
    govData=await r.json();
  }catch(e){
    $("#govBody").dataset.kwLoaded="1";$("#govBody").innerHTML=`<div class="notice">${lang==="dv"?"ސަރުކާރުގެ އެލާޓްތައް ނުލިބުނު. <b>އެލާޓް ލެވެލެއް ނުދައްކާނެ — އެއްޗެއް ހަދާފައެއް ނުވާނެ.</b><br>ރަސްމީ <a href=\"https://cap.meteorology.gov.mv/rss/alerts/\" target=\"_blank\" rel=\"noopener\">MMS</a> ބުލެޓިން ސީދާ ބަލާ.":"Government alerts could not be read — the GitHub Actions feed writes <b>data/gov.json</b> every 5 minutes. <b>No alert level is shown — nothing invented.</b><br>Check the official <a href=\"https://cap.meteorology.gov.mv/rss/alerts/\" target=\"_blank\" rel=\"noopener\">MMS CAP feed</a> directly."}</div>`;
    renderAlertStrip([]);
    return;
  }
  const g=govData, gen=g.generatedAt||g.checkedAt;
  const stale=g.status==="error"||g.updateFailed;
  $("#govAge").innerHTML="· "+(lang==="dv"?"އަޕްޑޭޓް":"updated")+" "+fmtDayTime(gen)+" (<bdi>"+escHtml(ageText(gen))+"</bdi>)"+(stale?(lang==="dv"?" · ދާދި ޑޭޓާ":" · STALE"):"");

  // Alerts card — CURRENT alerts only (see currentAlerts above). Same list feeds
  // dispatches and notices below, so no older/expired alert appears anywhere.
  const al=currentAlerts(g);
  renderAlertStrip(al);
  const levelsLine=lang==="dv"?"އެލާޓް ލެވެލްތައް: ފެހި = އާދައިގެ މޫސުން · ހުދު = މައުލޫމާތު · ރީނދޫ = ސަމާލުވާން ޖެހޭ · އޮރެންޖް = އިންޒާރު · ރަތް = ބޮޑު އިންޒާރު.":"Alert levels: Green = normal weather · White = information · Yellow = advisory · Orange = warning · Red = severe warning.";
  $("#govBody").dataset.kwLoaded="1";$("#govBody").innerHTML=(stale?(lang==="dv"?`<div class="notice">ސަރުކާރުގެ ފީޑް އަޕްޑޭޓް ނުވި — އެންމެ ފަހުން ލިބުނު ޑޭޓާ ${fmtDayTime(gen)} (<bdi>${escHtml(ageText(gen))}</bdi>) ދައްކަނީ. މިއީ ދާދި ޑޭޓާ، އައު ޑޭޓާއެއް ނޫން.</div>`:`<div class="notice">Gov feed update failed — showing last known data from ${fmtCycTime(gen)} (${ageText(gen)}). It is stale, not fresh.</div>`):"")+
    (al.length?al.map(a=>{
      if(lang==="dv")return `<div class="notice ${lvlClass(a.level)}">${alertDvFirst(a)}</div>`;
      return `<div class="notice ${lvlClass(a.level)}"><b class="${lvlClass(a.level)}">${escHtml(a.level||"Alert")} — ${escHtml(a.headline||"")}</b><br>${escHtml(a.description||"")}<br><span style="font-size:13px">Area: ${escHtml(a.area||"—")} · Valid: <span class="num nw" dir="ltr">${a.onset?fmtCycTime(a.onset):"—"}</span> → <span class="num nw" dir="ltr">${a.expires?fmtCycTime(a.expires):"—"}</span> · Issued <span class="num nw" dir="ltr">${fmtCycTime(a.issuedAt)}</span>${a.url?` · <a href="${a.url}" target="_blank" rel="noopener">Official alert</a>`:""}</span></div>`;
    }).join(""):`<p>${stale?(lang==="dv"?"ސަރުކާރުގެ ފީޑް އަޕްޑޭޓް ނުވި — އެންމެ ފަހުން ލިބުނު އެލާޓްތަކުގެ މުއްދަތު ހަމަވެފައި، އެހެންވެ އެއްވެސް އެލާޓެއް ނުދައްކާނެ. ރަސްމީ MMS ބުލެޓިން ބަލާ.":"Gov feed update failed — the last known alerts have all expired, so none is shown. Check the official MMS CAP feed."):(lang==="dv"?t("noAlerts"):"No active MMS alerts right now.")}</p>`)+
    `<p style="font-size:13px;color:var(--muted)">${t("sourceL")}: <a href="https://cap.meteorology.gov.mv/rss/alerts/" target="_blank" rel="noopener">${lang==="dv"?"MMS":"MMS CAP feed"}</a>${lang==="dv"?" (ރަސްމީ)":" (official)"} · ${levelsLine}</p>`;
}

$("#btnRefresh") && ($("#btnRefresh").onclick=()=>{loadGov();statusKind="refreshed";paintStatus();});


/* =====================================================================
   v1.4.31 Fishing card (web only) — live sea conditions for the current
   place, after Current conditions and before Rain; Windy map untouched.
   Data: Open-Meteo forecast + marine, fetched in the browser for the
   same place as the rest of the page. Place/language/units are read by
   polling the existing in-script globals (place, lang, unitT, unitW)
   once a second — pickPlace() writes `place` and localStorage
   "kw-place", the language buttons write `lang` — so a search, GPS fix
   or language tap repaints/refetches this card with no changes to the
   existing handlers. Until a real place is set, the card shows the
   Hulhumalé-area sea (4.21, 73.53) and says so plainly ("regional"),
   never silently pretending it is the user's exact sea.
   Verdict score /100 comes only from wind + gust + wave height.
   Dhivehi: heading, the four verdict phrases, current (އޮއިވަރު) and
   tide words (ބޮޑު ދިޔަ / ހިކި ދިޔަ) are kodi's exact wording; the
   other Dhivehi labels are a draft for kodi to correct, like the rest
   of the page. Numbers/units/times are LTR isolates, one fact per line.
   ===================================================================== */
const FISH={data:null,key:"",renderKey:"",loading:false,at:0,lastTry:0,error:""};
const fishDv=()=>lang==="dv";
const fishL=(en,dv)=>fishDv()?dv:en;
const fishN=v=>`<span class="num nw" dir="ltr">${v}</span>`;
const fishF1=v=>v==null||!isFinite(v)?"—":(Math.round(v*10)/10).toFixed(1);
const fishClamp=v=>Math.max(0,Math.min(100,Math.round(v)));
/* Clock straight from the API's local ISO string, so the place's own
   time shows even when the browser is in another timezone. */
function fishClock(iso){if(!iso)return"—";let h=+String(iso).slice(11,13),m=String(iso).slice(14,16);const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+m+" "+ap}
function fishHourOf(iso){return iso?+String(iso).slice(11,13)+(+String(iso).slice(14,16))/60:12}
function fishScore(windKmh,gustKmh,waveM){
  let s=100;
  if(windKmh!=null)s-=Math.min(45,Math.max(0,windKmh-10)*1.6);
  if(gustKmh!=null)s-=Math.min(30,Math.max(0,gustKmh-18)*1.1);
  if(waveM!=null)s-=Math.min(45,Math.max(0,waveM-0.5)*28);
  return fishClamp(s);
}
function fishGrade(score){return score>=75?"Good":score>=55?"Fair":score>=35?"Rough":"Bad"}
const FISH_GRADE_DV={Good:"ރަނގަޅު",Fair:"އާދައިގެ",Rough:"ގަދަ",Bad:"ދަތި"};
const FISH_PHRASE={
  Good:{en:"Calm sea, light wind — a good day to fish.",dv:"ކަނޑު މަޑު، ވައި މަޑު، ރަނގަޅު ދުވަހެއް"},
  Fair:{en:"Some wind and small waves — still fishable.",dv:"ވައި މަދު މަދުން ޖެހޭ، ރާޅު ކުދި، އެކަމަވެސް މަސްވެރިކަމަށް ދެވޭނެ"},
  Rough:{en:"Rough sea — boat fishing is the better call.",dv:"ކަނޑު ގަދަ، އޭގަމުން މަސްވެރިކަން އެންމެ ރަނގަޅު"},
  Bad:{en:"Very rough sea — a hard day for fishing.",dv:"ކަނޑު ވަރަށް ގަދަ، މަސްވެރިކަން ދަތި ދުވަހެއް"}
};
function fishGradeBadge(grade){
  const label=fishDv()?FISH_GRADE_DV[grade]:grade;
  return `<span class="fish-grade g-${grade.toLowerCase()}">${label}</span>`;
}
function fishPlace(){
  if(place&&isFinite(place.lat)&&isFinite(place.lon))return{lat:place.lat,lon:place.lon,name:place.name||"",regional:false};
  return{lat:4.21,lon:73.53,name:"Hulhumalé",regional:true};
}
async function fishFetch(p){
  const fc=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,weather_code,precipitation&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl,weather_code,precipitation_probability,precipitation&daily=sunrise,sunset,wind_speed_10m_max,wind_gusts_10m_max,weather_code&forecast_days=8&timezone=auto`;
  const mc=`https://marine-api.open-meteo.com/v1/marine?latitude=${p.lat}&longitude=${p.lon}&current=wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height,swell_wave_direction,swell_wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,sea_level_height_msl&hourly=wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height,swell_wave_direction,swell_wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,sea_level_height_msl&forecast_days=8&timezone=auto`;
  const [f,m]=await Promise.allSettled([jget(fc,20000),jget(mc,20000)]);
  if(f.status!=="fulfilled")throw f.reason;
  FISH.data={fc:f.value,mc:m.status==="fulfilled"?m.value:null,place:p};
  FISH.at=Date.now();FISH.error="";
}
function fishTick(){
  const p=fishPlace(),key=p.lat.toFixed(3)+","+p.lon.toFixed(3);
  const renderKey=key+"|"+lang+"|"+unitT+"|"+unitW;
  const stale=Date.now()-FISH.at>15*60*1000;
  if(!FISH.loading&&(key!==FISH.key||stale)&&Date.now()-FISH.lastTry>60*1000){
    FISH.loading=true;FISH.lastTry=Date.now();
    fishFetch(p).then(()=>{FISH.key=key;FISH.renderKey="";renderFish()})
      .catch(e=>{FISH.error=e&&e.message?e.message:String(e);FISH.renderKey="";renderFish()})
      .finally(()=>{FISH.loading=false});
  }
  if(renderKey!==FISH.renderKey){FISH.renderKey=renderKey;renderFish()}
}
function renderFish(){
  const head=$("#fishHead"),body=$("#fishVerdictBody");
  if(!head||!body)return;
  head.textContent=fishL("Fishing · live sea conditions","މިހާރު މަސްވެރިކަމުގެ ހާލަތު");
  $$(".fish-mini-title").forEach(t=>t.textContent=fishDv()?t.dataset.dv:t.dataset.en);
  const fml=$("#fishMapLink");if(fml)fml.textContent=fishL("🗺 Fishing map · spots & buoys ↗","🗺 މަސްވެރިންގެ ޗާޓް · ތަންތަން އަދި ބޯއި ↗");
  if(!FISH.data){
    body.innerHTML=`<p class="fish-line">${FISH.error
      ?fishL("Sea conditions could not load right now. Trying again shortly.","ކަނޑުގެ ހާލަތު މިހާރު ލޯޑް ނުވި. ކުޑަ ވަގުތަކުން އަލުން ބަލާނެ.")
      :fishL("Loading live sea conditions…","ކަނޑުގެ ހާލަތު ލޯޑުވަމުން…")}</p>`;
    return;
  }
  const d=FISH.data,fc=d.fc,mc=d.mc,p=d.place;
  const cur=fc.current||{},sea=(mc&&mc.current)||{};
  const fh=fc.hourly||{},mh=(mc&&mc.hourly)||{};
  const waveAt={};(mh.time||[]).forEach((t,i)=>{waveAt[t]=mh.wave_height?mh.wave_height[i]:null});
  let ci=(fh.time||[]).findIndex(t=>t>cur.time);ci=ci<=0?0:ci-1;
  const windNow=cur.wind_speed_10m,gustNow=cur.wind_gusts_10m,waveNow=sea.wave_height;
  const score=fishScore(windNow,gustNow,waveNow),grade=fishGrade(score);
  const penW=Math.min(45,Math.max(0,(windNow||0)-10)*1.6);
  const penG=Math.min(30,Math.max(0,(gustNow||0)-18)*1.1);
  const penV=waveNow==null?0:Math.min(45,Math.max(0,waveNow-0.5)*28);
  const shoreScore=fishClamp(100-penW*1.15-penG*0.7-penV*0.45);
  const boatScore=fishClamp(100-penW*0.8-penG*1.0-penV*1.25);
  /* Best 3-hour window in the next 24 hours (hourly wind/gust/wave). */
  let best=null;
  for(let i=ci;i+2<Math.min(ci+24,(fh.time||[]).length);i++){
    const s=[0,1,2].map(k=>fishScore(fh.wind_speed_10m[i+k],fh.wind_gusts_10m[i+k],waveAt[fh.time[i+k]]));
    const avg=Math.round((s[0]+s[1]+s[2])/3);
    if(!best||avg>best.avg)best={i,avg};
  }
  const bestEnd=best?fh.time[best.i+2].slice(0,11)+String((+fh.time[best.i+2].slice(11,13)+1)%24).padStart(2,"0")+":00":null;
  /* Tide from modelled sea level: next high (ބޮޑު ދިޔަ) and low (ހިކި ދިޔަ). */
  const seaLvl=mh.sea_level_height_msl||[],seaTimes=mh.time||[];
  let mi=seaTimes.findIndex(t=>t>cur.time);mi=mi<=0?0:mi-1;
  let hiTide=null,loTide=null;
  for(let i=Math.max(1,mi+1);i<Math.min(mi+25,seaLvl.length-1)&&( !hiTide||!loTide);i++){
    if(seaLvl[i]==null||seaLvl[i-1]==null||seaLvl[i+1]==null)continue;
    if(!hiTide&&seaLvl[i]>=seaLvl[i-1]&&seaLvl[i]>seaLvl[i+1])hiTide=seaTimes[i];
    if(!loTide&&seaLvl[i]<=seaLvl[i-1]&&seaLvl[i]<seaLvl[i+1])loTide=seaTimes[i];
  }
  const tideRising=seaLvl[mi]!=null&&seaLvl[mi+1]!=null?seaLvl[mi+1]>=seaLvl[mi]:null;
  /* Moon age / illumination from the known new moon of 6 Jan 2000. */
  const moonAge=((Date.now()-Date.UTC(2000,0,6,18,14))/86400000)%29.53058867;
  const moonIllum=Math.round((1-Math.cos(2*Math.PI*moonAge/29.53058867))/2*100);
  const moonName=moonIllum<3?"New moon":moonIllum>97?"Full moon":moonAge<7.4?"Waxing crescent":moonAge<14.8?"First quarter / waxing":moonAge<22.1?"Waning gibbous":"Last quarter / waning";
  const sunrise=fc.daily&&fc.daily.sunrise?fc.daily.sunrise[0]:null;
  const sunset=fc.daily&&fc.daily.sunset?fc.daily.sunset[0]:null;
  const hourNow=fishHourOf(cur.time);
  const nearSun=Math.min(Math.abs(hourNow-fishHourOf(sunrise)),Math.abs(hourNow-fishHourOf(sunset)));
  const dawnDuskBoost=nearSun<=2?12:nearSun<=4?6:0;
  const nightBoost=(hourNow>=18||hourNow<5)?10:0;
  const currentNow=sea.ocean_current_velocity;
  const currentGood=currentNow!=null&&currentNow>=0.3&&currentNow<=1.6?10:currentNow!=null&&currentNow>2.5?-12:0;
  const seaTempNow=sea.sea_surface_temperature;
  const tempGood=seaTempNow!=null&&seaTempNow>=27&&seaTempNow<=30.5?8:0;
  const calmWave=waveNow!=null&&waveNow<=0.8?10:waveNow!=null&&waveNow>=1.6?-14:0;
  /* Safety & Return inputs. */
  const pressNow=cur.pressure_msl;
  const press3h=fh.pressure_msl?fh.pressure_msl[Math.min(ci+3,fh.pressure_msl.length-1)]:null;
  const pressDelta=pressNow!=null&&press3h!=null?Math.round((press3h-pressNow)*10)/10:null;
  let lightningAt=null;
  if([95,96,99].includes(cur.weather_code))lightningAt=cur.time;
  else for(let i=ci;i<Math.min(ci+6,(fh.time||[]).length);i++){if([95,96,99].includes(fh.weather_code[i])){lightningAt=fh.time[i];break}}
  let returnBy=null;
  for(let i=ci;i<Math.min(ci+12,(fh.time||[]).length);i++){
    const wv=waveAt[fh.time[i]];
    if((fh.wind_gusts_10m[i]||0)>=55||(wv!=null&&wv>=2)||fishScore(fh.wind_speed_10m[i],fh.wind_gusts_10m[i],wv)<30){returnBy=fh.time[i];break}
  }
  const gustMph=gustNow!=null?Math.round(gustNow*0.621371):null;
  const placeLine=p.regional
    ?fishL("Regional sea · Hulhumalé area — search or use your location for your exact sea.","ހުޅުމާލެ ސަރަހައްދުގެ ކަނޑު — ތިބާގެ ތަނުގެ ކަނޑު ބެލުމަށް މަތީން ތަނެއް ހޯދާ، ނުވަތަ އަހަރެންގެ ތަން ބޭނުންކުރޭ.")
    :escHtml(placeDv(p.name));
  const tile=(lab,val,subs)=>`<div class="fish-tile"><div class="lab">${lab}</div><div class="val">${val}</div>${subs.map(s=>`<div class="sub">${s}</div>`).join("")}</div>`;
  const tiles=[
    tile(fishL("🌊 Waves","🌊 ރާޅު"),waveNow!=null?fishN(fishF1(waveNow)+" m"):"—",
      [sea.wave_direction!=null?dir(sea.wave_direction):"—",sea.wave_period!=null?fishN(fishF1(sea.wave_period)+" s"):"—"]),
    tile(fishL("Swell","ބާނި ރާޅު"),sea.swell_wave_height!=null?fishN(fishF1(sea.swell_wave_height)+" m"):"—",
      [sea.swell_wave_direction!=null?dir(sea.swell_wave_direction):"—",sea.swell_wave_period!=null?fishN(fishF1(sea.swell_wave_period)+" s"):"—"]),
    tile(fishL("Sea temperature","ކަނޑުގެ ހޫނު"),seaTempNow!=null?fishN(temp(seaTempNow)):"—",
      [fishL("Sea surface","ކަނޑުގެ މަތި")]),
    tile(fishL("Current","އޮއިވަރު"),currentNow!=null?fishN(wind(currentNow)):"—",
      [sea.ocean_current_direction!=null?fishL("Towards ","ދިމާލަށް ")+dir(sea.ocean_current_direction):"—"]),
    tile(fishL("💨 Wind","💨 ވައި"),windNow!=null?fishN(wind(windNow)):"—",
      [fishL("Gust ","ވިލާގަނޑު ")+(gustNow!=null?fishN(wind(gustNow)):"—"),cur.wind_direction_10m!=null?dir(cur.wind_direction_10m):"—"]),
    tile(fishL("Tide","ދިޔަ"),sea.sea_level_height_msl!=null?fishN(fishF1(sea.sea_level_height_msl)+" m"):"—",
      [tideRising==null?"—":tideRising?fishL("Rising","ދިޔަ އަރަނީ"):fishL("Falling","ދިޔަ ދަށްވަނީ"),
       fishL("High tide ","ބޮޑު ދިޔަ ")+(hiTide?fishN(fishClock(hiTide)):"—"),
       fishL("Low tide ","ހިކި ދިޔަ ")+(loTide?fishN(fishClock(loTide)):"—")]),
    tile(fishL("Dawn & dusk","އިރު އަރާ އަދި އޮއްސޭ ވަގުތު"),sunrise?fishN(fishClock(sunrise)):"—",
      [fishL("Sunrise","އިރު އަރަނީ"),fishL("Sunset ","އިރު އޮއްސެނީ ")+(sunset?fishN(fishClock(sunset)):"—")]),
    tile(fishL("🌙 Moon","🌙 ހަނދު"),fishN(moonIllum+" %"),
      [fishL(moonName,"ހަނދުގެ އަލިކަން"),fishL("Age ","ހަނދުގެ އުމުރު ")+fishN(fishF1(moonAge)+" "+fishL("days","ދުވަސް"))])
  ].join("");
  const species=[
    {img:"fish-gt.webp",nameEn:"Giant trevally (GT)",nameDv:"މުޑަ ހަނދި",
     score:fishClamp(boatScore+dawnDuskBoost+currentGood),
     why:fishL("Reef edge and channel mouths · best at dawn and dusk","ރީފުގެ ކައިރި އަދި ކަނޑުމަތި · އިރު އަރާ އަދި އޮއްސޭ ވަގުތު އެންމެ ރަނގަޅު")},
    {img:"fish-trevally.webp",nameEn:"Trevally",nameDv:"ހަނދި",
     score:fishClamp(shoreScore+dawnDuskBoost+Math.round(currentGood/2)),
     why:fishL("Harbour edge and reef flat · dawn and dusk","ބަނދަރު ކައިރި އަދި ރީފު މަތި · އިރު އަރާ އަދި އޮއްސޭ ވަގުތު")},
    {img:"fish-barracuda.webp",nameEn:"Barracuda",nameDv:"ފަރުތޮޅި",
     score:fishClamp(shoreScore+dawnDuskBoost+calmWave),
     why:fishL("Clear, calmer water · fast lure near the surface","ސާފު، މަޑު ފެން · މަސްބުޅި މަތީގައި އަވަހަށް ދަމާލާ")},
    {img:"fish-tuna.webp",nameEn:"Tuna (skipjack)",nameDv:"ކަނޑު މަސް",
     score:fishClamp(boatScore+tempGood+currentGood),
     why:fishL("Offshore boat water · follow birds and current lines","ބޭރު ކަނޑުގައި ބޯޓުން · ދޫނި އަދި އޮއިވަރު ބަލާ")},
    {img:"fish-yellowfin.webp",nameEn:"Yellowfin tuna",nameDv:"ކަންނެލި",
     score:fishClamp(boatScore+tempGood+currentGood),
     why:fishL("Deep offshore water · current lines and bait schools","ފުން ބޭރު ކަނޑު · އޮއިވަރު އަދި މަސް ރޫޅި ބަލާ")},
    {img:"fish-snapper.webp",nameEn:"Snapper",nameDv:"ރައިމަސް",
     score:fishClamp(boatScore+nightBoost+Math.round(currentGood/2)),
     why:fishL("Reef slope and drop-off · best towards night","ރީފު ދަށަށް ދާ ތަން · ރޭގަނޑު ވާއިރު އެންމެ ރަނގަޅު")},
    {img:"fish-grouper.webp",nameEn:"Grouper",nameDv:"ފާނަ",
     score:fishClamp(boatScore+calmWave+(currentNow!=null&&currentNow<=1?6:-6)),
     why:fishL("Reef bottom and holes · slow jig or bait","ރީފުގެ ތިރި އަދި ވަޅުތައް · މަޑުން ޖިގު ނުވަތަ އެތުން")}
  ];
  const fishRows=species.map(s=>`<div class="fish-row">
      <div class="fish-pic"><img src="${s.img}" alt="${fishDv()?s.nameDv:s.nameEn}" loading="lazy" onerror="this.style.display='none'"></div>
      <div><div class="fish-name">${fishDv()?s.nameDv:s.nameEn}${fishGradeBadge(fishGrade(s.score))}</div>
      ${s.note?`<div class="fish-why">${s.note}</div>`:""}
      <div class="fish-why">${s.why}</div>
      <div class="fish-why">${fishL("Score ","ސްކޯރު ")}${fishN(s.score+" / 100")}</div></div>
    </div>`).join("");
  const methods=[
    {name:fishL("🎣 Casting","🎣 ކާސްޓިންގ"),score:shoreScore,
     why:fishL("Shore casting into the wind is harder as wind rises.","ވައި ގަދަވުމުން ރަށުން ކާސްޓްކުރުން ދަތިވޭ.")},
    {name:fishL("🚤 Trolling","🚤 ޓްރޯލިންގ"),score:boatScore,
     why:fishL("Boat trolling depends most on wave height and gusts.","ޓްރޯލިންގ އެންމެ ބޮޑަށް ރާޅާއި ވިލާގަނޑަށް ބަރޯސާވޭ.")},
    {name:fishL("⬇️ Jigging","⬇️ ޖިގިންގ"),score:fishClamp(boatScore+calmWave+(currentNow!=null&&currentNow>2?-12:4)),
     why:fishL("Strong current and rough sea make jigging drift too fast.","އޮއިވަރު ގަދަ އަދި ކަނޑު ގަދަ ނަމަ ޖިގު އަވަހަށް ދާނެ.")}
  ];
  const methodRows=methods.map(m=>`<div class="fish-box">
      <div class="fish-line"><b>${m.name}</b> ${fishGradeBadge(fishGrade(m.score))}</div>
      <div class="fish-line">${fishL("Score ","ސްކޯރު ")}${fishN(m.score+" / 100")}</div>
      <div class="fish-line">${m.why}</div>
    </div>`).join("");
  let dayChips="";
  const daily=fc.daily||{};
  for(let dI=1;dI<=7&&daily.time&&daily.time[dI];dI++){
    const date=daily.time[dI];
    let waveMax=null;
    (mh.time||[]).forEach((t,i)=>{if(t.startsWith(date)&&mh.wave_height&&mh.wave_height[i]!=null)waveMax=Math.max(waveMax==null?0:waveMax,mh.wave_height[i])});
    const ds=fishScore(daily.wind_speed_10m_max[dI],daily.wind_gusts_10m_max[dI],waveMax);
    const dg=ds>=65?"Good":ds>=40?"Fair":"Bad";
    dayChips+=`<div class="fish-day">
      <div class="fish-line">${fmtDayHtml(date+"T12:00:00")}</div>
      <div class="fish-line">${fishGradeBadge(dg)}</div>
      <div class="fish-line">${fishL("Score ","ސްކޯރު ")}${fishN(ds+" / 100")}</div>
      <div class="fish-line">${fishL("Wind ","ވައި ")}${daily.wind_speed_10m_max[dI]!=null?fishN(wind(daily.wind_speed_10m_max[dI])):"—"}</div>
      <div class="fish-line">${fishL("Waves ","ރާޅު ")}${waveMax!=null?fishN(fishF1(waveMax)+" m"):"—"}</div>
    </div>`;
  }
  const fishVerdictHtml=`
   <div class="fish-place">
     <div class="fish-line">${placeLine}</div>
     <div class="fish-line">${fishN(f2(p.lat)+", "+f2(p.lon))} · ${fishL("updated ","އަޕްޑޭޓް ")}${fishN(fishClock(cur.time))}</div>
   </div>
   <div class="fish-verdict">
     <div class="fish-score num" dir="ltr">${score}<small> / 100</small></div>
     <div>${fishGradeBadge(grade)}</div>
     <div class="fish-phrase">${fishDv()?FISH_PHRASE[grade].dv:FISH_PHRASE[grade].en}</div>
   </div>
   <div class="fish-line">${fishL("Score from wind, gust and wave height.","ސްކޯރު ދެވެނީ ވައި، ވިލާގަނޑު އަދި ރާޅުގެ އުސްމިން ބަލައިގެން.")}</div>
   ${waveNow==null?`<div class="fish-line">${fishL("No sea data for this place — score uses wind and gust only.","މި ތަނަށް ކަނޑުގެ މައުލޫމާތު ނެތް — ސްކޯރު ދެވެނީ ވައި އަދި ވިލާގަނޑުން މެނުވީ ނޫން.")}</div>`:""}
   <div class="fish-duo">
     <div class="fish-box">
       <div class="fish-line"><b>${fishL("🏖 Shore","🏖 ރަށުން މަސްވެރިކަން")}</b> ${fishGradeBadge(fishGrade(shoreScore))}</div>
       <div class="fish-line">${fishL("Score ","ސްކޯރު ")}${fishN(shoreScore+" / 100")}</div>
       <div class="fish-line">${windNow!=null&&windNow>=20?fishL("Strong wind makes casting hard.","ވައި ގަދަ، ކާސްޓްކުރުން ދަތި."):fishL("Casting from shore is workable in this wind.","މި ވައިގައި ރަށުން ކާސްޓްކުރެވޭނެ.")}</div>
     </div>
     <div class="fish-box">
       <div class="fish-line"><b>${fishL("🚤 Boat","🚤 ބޯޓުން މަސްވެރިކަން")}</b> ${fishGradeBadge(fishGrade(boatScore))}</div>
       <div class="fish-line">${fishL("Score ","ސްކޯރު ")}${fishN(boatScore+" / 100")}</div>
       <div class="fish-line">${waveNow!=null&&waveNow>=1.5?fishL("Waves are big for a small boat.","ކުދި ބޯޓަކަށް ރާޅު ބޮޑު."):waveNow!=null&&waveNow>=1?fishL("Choppy for a small boat — take care.","ކުދި ބޯޓަކަށް ރާޅު ޖެހޭނެ — ސަމާލުވޭ."):fishL("Sea is manageable for a boat with care.","ސަމާލުވެގެން ބޯޓުން ދެވޭނެ ކަނޑެއް.")}</div>
     </div>
   </div>
   <h3 class="fish-subhead">${fishL("⏰ Best 3 hours · next ","⏰ އެންމެ ރަނގަޅު 3 ގަޑިއިރު · ކުރިޔަށް އޮތް ")+fishN("24")+fishL(" hours"," ގަޑިއިރު")}</h3>
   ${best?`<div class="fish-line">${fmtDayHtml(fh.time[best.i])}</div>
   <div class="fish-line">${fishN(fishClock(fh.time[best.i]))} – ${fishN(fishClock(bestEnd))}</div>
   <div class="fish-line">${fishGradeBadge(fishGrade(best.avg))} ${fishL("Score ","ސްކޯރު ")}${fishN(best.avg+" / 100")}</div>`:`<div class="fish-line">—</div>`}
`;
  const fishSeaHtml=`<div class="fish-tiles">${tiles}</div>`;
  const fishSafetyHtml=`
   <div class="fish-safety${lightningAt||grade==="Bad"?" danger":""}">
     
     <div class="fish-line"><b>${fishL("Boat return:","ބޯޓު އެނބުރި އައުން:")}</b> ${returnBy
       ?fishL("head back before ","")+fishN(fishClock(returnBy))+fishL(" — wind, gust or waves turn bad."," އަށް ކުރިން އެނބުރި އަންނަން. ވައި، ވިލާގަނޑު ނުވަތަ ރާޅު ގަދަވާނެ.")
       :fishL("no sharp worsening in the next ","ކުރިޔަށް އޮތް ")+fishN("12")+fishL(" hours — still watch the sky."," ގަޑިއިރުގައި ވައި އަދި ރާޅު އަވަހަށް ގަދަނުވާނެ. އެކަމަވެސް އުޑަށް ބަލަމުން ހުރޭ.")}</div>
     <div class="fish-line"><b>${fishL("Lightning:","ގުގުރުން:")}</b> ${lightningAt
       ?fishL("thunderstorm forecast around ","")+fishN(fishClock(lightningAt))+fishL(" — get off the water."," — ކަނޑުން ނިކުމެ ރަށަށް އަންނަން.")
       :fishL("no thunderstorm in the next ","ކުރިޔަށް އޮތް ")+fishN("6")+fishL(" hours."," ގަޑިއިރު ގުގުރުން ނެތް.")}</div>
     <div class="fish-line"><b>${fishL("Bridge & harbour:","ބްރިޖް އަދި ބަނދަރު:")}</b> ${gustMph!=null
       ?fishL("Sinamalé Bridge limit ","ސިނަމާލެ ބްރިޖް ލިމިޓް ")+fishN("40 mph")+fishL(", gust now ","، މިހާރު ވިލާގަނޑު ")+fishN(gustMph+" mph")+(gustMph>=40?fishL(" — at/over the limit."," — ލިމިޓަށް ވާސިލްވެފައި ނުވަތަ ވުރެ ބޮޑު."):fishL(" — below the limit."," — ލިމިޓަށް ވުރެ ދަށް."))
       :"—"}</div>
     <div class="fish-line">${waveNow!=null&&waveNow>=1.5?fishL("Harbour entry: rough — take great care.","ބަނދަރަށް ވަދުން ދަތި — ވަރަށް ސަމާލުވޭ."):waveNow!=null&&waveNow>=1?fishL("Harbour entry: choppy — take care.","ބަނދަރަށް ވަދުން ރާޅު ޖެހޭނެ — ސަމާލުވޭ."):fishL("Harbour entry: normal care.","ބަނދަރަށް ވަދުން: އާދައިގެ ސަމާލުކަމާއެކު.")}</div>
     <div class="fish-line"><b>${fishL("Pressure:","ޕްރެޝަރު:")}</b> ${pressNow!=null?fishN(fishF1(pressNow)+" hPa"):"—"}${pressDelta!=null?" · "+(pressDelta<=-2?fishL("falling fast — weather may worsen.","އަވަހަށް ދަށްވަމުން ދޭ. މޫސުން ގަދަވެދާނެ."):pressDelta<0?fishL("falling slowly.","މަޑުމަޑުން ދަށްވަމުން ދޭ."):pressDelta>0?fishL("rising.","މަތިވަމުން ދޭ."):fishL("steady.","އެއް ވަރެއްގައި ހުރޭ.")):""}</div>
     <div class="fish-line">${fishL("Never trust a forecast over an official warning. Follow MMS and NDMA.","ފޯރްކާސްޓަށްވުރެ އޮފިޝަލް ވޯނިންގަށް އިތުބާރު ކުރައްވާ. MMS އަދި NDMA ގެ އިރުޝާދަށް ތަބާވެ ވަޑައިގަންނަވާ.")}</div>
   </div>
`;
  const fishSpeciesHtml=`${fishRows}`;
  const fishMethodsHtml=`
   <div class="fish-duo">${methodRows}</div>`;
  const fishDaysHtml=`
   <div class="fish-days">${dayChips}</div>
   <div class="fish-note">${fishL("Live Open-Meteo forecast + marine model for this place. Tide is modelled sea level, not an official tide table. Fish scores are a guide from wind, gust, wave, current and time of day — not a guarantee of catch.","މި ތަނަށް Open-Meteo ގެ ލައިވް ފޯރްކާސްޓް އަދި ކަނޑުގެ މޮޑެލް. ދިޔަ ދައްކަނީ މޮޑެލުން ލިބޭ ކަނޑުގެ މަތީގެ ވަރު — ރަސްމީ ދިޔަ ޓޭބަލެއް ނޫން. މަސް ސްކޯރު އަކީ ވައި، ވިލާގަނޑު، ރާޅު، އޮއިވަރު އަދި ދުވަހުގެ ވަގުތު ބަލައިގެން ދޭ ގައިޑެއް — މަސް ލިބޭނެ ކަމަށް ޔަގީން ކަމެއް ނޫން.")}</div>`;
  body.innerHTML=fishVerdictHtml;
  const setB=(id,html)=>{const e=$(id);if(e)e.innerHTML=html};
  setB("#fishSeaBody",fishSeaHtml);setB("#fishSafetyBody",fishSafetyHtml);
  setB("#fishSpeciesBody",fishSpeciesHtml);setB("#fishMethodsBody",fishMethodsHtml);
  setB("#fishDaysBody",fishDaysHtml);
}
setInterval(fishTick,1000);
fishTick();
const fishRefreshBtn=$("#btnRefresh");
if(fishRefreshBtn)fishRefreshBtn.addEventListener("click",()=>{FISH.at=0;FISH.lastTry=0;fishTick()});


/* RAINBOW-START */
/* ================================================================
   Rainbow rain nowcast (16 Dec 2026, kodi confirmed twice):
   satellite/radar minute rain for the next 4 hours, card directly
   under Current conditions on the MAIN WEB only. Later hours and
   days keep the existing model blend — untouched.
   The API key is server-side in the Cloudflare Worker secret;
   this page only calls the Worker. Attribution linked below.
   ================================================================ */
/* >>> PARENT: replace ahmedazmanego with the deployed Worker
   subdomain after deploy (see files/rainbow-worker/README.md). <<< */
const RAINBOW_WORKER_URL="https://dhivehi-weather-rainbow.ahmedazmanego.workers.dev";
const RB_WET=0.1; /* mm/h at/above this counts as rain, below is drizzle-level */
let rbState={data:null,error:false,loading:false,at:0,seq:0,lat:null,lon:null};
/* New Dhivehi below is DRAFT for kodi to correct (reported 16 Dec 2026),
   built from existing app wording patterns where possible. */
const RB_T={
 en:{head:"Rain · next 4 hours",noRain:"No rain in the next 4 hours",
  light:"Light rain",moderate:"Moderate rain",heavy:"Heavy rain",intense:"Intense rain",
  startsIn:"starts in",nowEnds:"now — ends in",startsBeyond:"starts in",beyond:"continues beyond 4 hours",
  peak:"Peak",total:"Total next 4 hours",updated:"Updated",
  loading:"Loading rain for the next 4 hours…",
  unavailable:"Rain for the next 4 hours is unavailable right now."},
 dv:{head:"ވާރޭ · ކުރިޔަށް އޮތް 4 ގަޑިއިރު",noRain:"ކުރިޔަށް އޮތް 4 ގަޑިއިރުގައި ވާރޭ ނެތް",
  light:"ކުދި ވާރޭ",moderate:"އާދައިގެ ވާރޭ",heavy:"ބާރު ވާރޭ",intense:"ވަރަށް ބާރު ވާރޭ",
  startsIn:"ން ފަށާނެ",nowEnds:"މިހާރު ވެހޭ —",startsBeyond:"ން ފަށާނެ —",beyond:"4 ގަޑިއިރަށްވުރެ ދެމިހުންނާނެ",
  peak:"އެންމެ ބާރު",total:"ކުރިޔަށް އޮތް 4 ގަޑިއިރުގެ ޖުމްލަ",updated:"އަޕްޑޭޓް",
  loading:"ކުރިޔަށް އޮތް 4 ގަޑިއިރުގެ ވާރޭ މައުލޫމާތު ލޯޑުވަމުން…",
  unavailable:"މިހާރު ކުރިޔަށް އޮތް 4 ގަޑިއިރުގެ ވާރޭ މައުލޫމާތު ނުލިބޭ."}};
function rbIntensity(rate){return rate>=15?"intense":rate>=7.6?"heavy":rate>=2.5?"moderate":"light"}
/* Pure headline logic, minute rows [{t,rate}] -> spell summary.
   A spell ends after 10 straight dry minutes; still wet at the
   last row means it continues beyond the 4-hour window. */
function rainbowAnalyse(rows,nowSec){
  const rs=(rows||[]).filter(r=>r&&isFinite(r.t)&&isFinite(r.rate)).sort((a,b)=>a.t-b.t);
  if(!rs.length)return null;
  const peak=Math.max(...rs.map(r=>r.rate));
  const totalMm=rs.reduce((a,r)=>a+Math.max(0,r.rate)/60,0);
  const curRow=rs.find(r=>r.t<=nowSec&&nowSec<r.t+60)||rs.find(r=>r.t>nowSec);
  const current=curRow?curRow.rate:0;
  const firstWet=rs.findIndex(r=>r.t>=nowSec-60&&r.rate>=RB_WET);
  if(firstWet<0)return{kind:"dry",peak,current,totalMm};
  const startT=rs[firstWet].t;
  let endT=null,dryRun=0,dryStart=null;
  for(let i=firstWet;i<rs.length;i++){
    if(rs[i].rate>=RB_WET){dryRun=0;dryStart=null}
    else{if(dryStart===null)dryStart=rs[i].t;dryRun++;
      if(dryRun>=10){endT=dryStart;break}}
  }
  const beyond=endT===null;
  const rainingNow=current>=RB_WET||startT<=nowSec+60;
  return{kind:rainingNow?"now":"starts",peak,current,totalMm,beyond,
    startMin:Math.max(0,Math.round((startT-nowSec)/60)),
    endMin:endT===null?null:Math.max(0,Math.round((endT-nowSec)/60))};
}
function rbDur(min){
  const h=Math.floor(min/60),m=min%60,num=v=>`<span class="num nw" dir="ltr">${v}</span>`;
  if(lang==="dv"){
    if(h&&m)return `${num(h)} ގަޑިއިރު ${num(m)} މިނެޓު`;
    if(h)return `${num(h)} ގަޑިއިރު`;
    return `${num(Math.max(1,m))} މިނެޓު`;
  }
  if(h&&m)return `${h}h ${m}m`;
  if(h)return `${h}h`;
  return `${Math.max(1,m)} min`;
}
function rbBars(rows,nowSec){
  const start=Math.floor(nowSec/300)*300,buckets=[];
  for(let i=0;i<48;i++){
    const t0=start+i*300,rs=rows.filter(r=>r.t>=t0&&r.t<t0+300);
    buckets.push(rs.length?rs.reduce((a,r)=>a+r.rate,0)/rs.length:0);
  }
  const scale=Math.max(10,...buckets);
  return buckets.map((v,i)=>{
    const h=v<RB_WET?2:Math.max(6,Math.round(100*Math.sqrt(v/scale)));
    const cls=v>=15?"rb-b4":v>=7.6?"rb-b3":v>=2.5?"rb-b2":v>=RB_WET?"rb-b1":"rb-b0";
    const when=fmtClock(new Date((start+i*300)*1000));
    return `<div class="rb-bar ${cls}" style="height:${h}%" title="${when} · ${f2(v)} mm/h"></div>`;
  }).join("");
}
function paintRainbow(){
  const card=$("#rainbowCard");if(!card)return;
  if(!document.body.classList.contains("page-weather")){card.hidden=true;return}
  const T=RB_T[lang]||RB_T.en,head=$("#rainbowHead"),body=$("#rainbowBody");
  if(head)head.textContent=T.head;
  const credit=`<div class="rb-credit"><a href="https://rainbow.ai" target="_blank" rel="noopener">Powered by Rainbow.ai</a></div>`;
  if(!rbState.data){
    if(rbState.loading){card.hidden=false;body.innerHTML=`<p class="rb-note">${T.loading}</p>${credit}`}
    else if(rbState.error){card.hidden=false;body.innerHTML=`<p class="rb-note">${T.unavailable}</p>${credit}`}
    else card.hidden=true;
    return;
  }
  const rows=rbState.data.forecast||[],nowSec=Math.floor(Date.now()/1000);
  const a=rainbowAnalyse(rows,nowSec);
  if(!a){card.hidden=false;body.innerHTML=`<p class="rb-note">${T.unavailable}</p>${credit}`;return}
  const word=T[rbIntensity(a.peak)];
  let headline;
  if(a.kind==="dry")headline=T.noRain;
  else if(lang==="dv"){
    if(a.kind==="now")headline=a.beyond?`${word} ${T.nowEnds} ${T.beyond}`
      :`${word} ${T.nowEnds} ${rbDur(a.endMin)} ން ހުއްޓާނެ`;
    else headline=a.beyond?`${word} ${rbDur(a.startMin)} ${T.startsBeyond} ${T.beyond}`
      :`${word} ${rbDur(a.startMin)} ${T.startsIn}`;
  }else{
    if(a.kind==="now")headline=a.beyond?`${word} ${T.beyond}`:`${word} ${T.nowEnds} ${rbDur(a.endMin)}`;
    else headline=a.beyond?`${word} ${T.startsIn} ${rbDur(a.startMin)} — ${T.beyond}`
      :`${word} ${T.startsIn} ${rbDur(a.startMin)}`;
  }
  const upd=rbState.data.fetchedAt?fmtClock(new Date(rbState.data.fetchedAt)):"";
  card.hidden=false;
  body.innerHTML=`
   <div class="rb-headline">${headline}</div>
   <div class="rb-detail">${T.peak} <span class="num nw" dir="ltr">${f2(a.peak)} mm/h</span> · ${T.total} <span class="num nw" dir="ltr">${f2(a.totalMm)} mm</span>${upd?` · ${T.updated} <span class="num nw" dir="ltr">${upd}</span>`:""}</div>
   <div class="rb-chart" dir="ltr" role="img" aria-label="${T.head}">${rbBars(rows,nowSec)}</div>
   <div class="rb-axis" dir="ltr"><span>${lang==="dv"?"މިހާރު":"Now"}</span><span>1h</span><span>2h</span><span>3h</span><span>4h</span></div>
   ${credit}`;
}
async function loadRainbow(lat,lon){
  if(!document.body.classList.contains("page-weather"))return;
  if(lat==null&&place){lat=place.lat;lon=place.lon}
  if(lat==null||lon==null)return;
  const seq=++rbState.seq;
  rbState.loading=true;rbState.lat=lat;rbState.lon=lon;paintRainbow();
  try{
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
    const r=await fetch(`${RAINBOW_WORKER_URL}/?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,{signal:ctl.signal});
    clearTimeout(timer);
    if(!r.ok)throw new Error("HTTP "+r.status);
    const d=await r.json();
    if(!d||!Array.isArray(d.forecast)||!d.forecast.length)throw new Error("empty");
    if(seq!==rbState.seq)return;
    rbState.data=d;rbState.error=false;rbState.at=Date.now();
  }catch(e){
    if(seq!==rbState.seq)return;
    rbState.data=null;rbState.error=true; /* plain unavailable line, never fake data */
  }
  rbState.loading=false;paintRainbow();
}
/* Refresh every 10 minutes while open (Worker cache matches);
   skip hidden tabs, catch up when the tab returns. */
setInterval(()=>{if(!document.hidden&&place)loadRainbow()},10*60*1000);
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden&&place&&Date.now()-rbState.at>10*60*1000)loadRainbow();
});
const rbRefreshBtn=$("#btnRefresh");
if(rbRefreshBtn)rbRefreshBtn.addEventListener("click",()=>{if(place)loadRainbow()});
/* RAINBOW-END */

applyLang();setUnits();initSky();initSeaGL();loadGov();initCams();
/* Gov alerts refresh live while the page
   stays open (every 5 min, and when the tab becomes visible again) — the
   alerts card must never sit on a stale Yellow while Orange is in force. */
setInterval(()=>{loadGov()},5*60*1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){loadGov()}});
(function firstOpen(){
  let placed=false;const markPlaced=()=>{placed=true};
  const origPick=pickPlace;pickPlace=async(...a)=>{markPlaced();return origPick(...a)};
  setTimeout(async()=>{ // GPS can hang silently in some browsers — fall back to IP, then ask
    if(placed)return;
    try{const ip=await jget("https://ipwho.is/",8000);if(ip&&ip.latitude&&!placed){pickPlace(ip.latitude,ip.longitude,nearestMvName(ip.latitude,ip.longitude)||dedupeName([ip.city,ip.country]));return}}catch(e){}
    if(!placed){statusKind="locFail";paintStatus();}
  },7000);
  if(navigator.geolocation){navigator.geolocation.getCurrentPosition(async p=>{const nm=await reverseName(p.coords.latitude,p.coords.longitude);pickPlace(p.coords.latitude,p.coords.longitude,nm);},
    async ()=>{try{const ip=await jget("https://ipwho.is/",8000);if(ip&&ip.latitude){pickPlace(ip.latitude,ip.longitude,nearestMvName(ip.latitude,ip.longitude)||dedupeName([ip.city,ip.country]));return}}catch(e){}
      if(!placed){statusKind="locFail";paintStatus();}},
    {timeout:8000});
  }else{statusKind="gpsNone";paintStatus();}
})();

/* v1.4.61: fishing page keeps its own tab title (existing wording only). */
(function(){if(!document.body.classList.contains("page-fishing"))return;
 const orig=applyLang;
 applyLang=function(){orig();document.title=lang==="dv"?"މިހާރު މަސްވެރިކަމުގެ ހާލަތު":"Fishing · live sea conditions";};
 applyLang();})();

/* v1.4.66 welcome intro (kodi 16 Dec 2026): same 4 slides as APK,
   Dhivehi wording approved by kodi that evening. First visit only,
   weather page only, skip/next/dots/swipe. */
(function(){
 if(!document.body.classList.contains("page-weather"))return;
 try{if(localStorage.getItem("web-welcome-v1")==="1")return}catch(e){}
 const SLIDES=[
  {icon:"🌦",enT:"Welcome to Dhivehi Weather",dvT:"މަރުޙަބާ، ދިވެހި މޫސުންއަށް",
   en:"Current weather, hourly forecast and government alerts — all in one place, in Dhivehi.",
   dv:"މިހާރުގެ މޫސުން، ކޮންމެ ގަޑިއެއްގެ ފޯރްކާސްޓް އަދި ސަރުކާރުގެ އެލާޓްތައް އެއް ތަނުން ދިވެހިން ބަލެވޭނެ."},
  {icon:"🌧",enT:"Rain, before it arrives",dvT:"ވާރޭ ފެށުމުގެ ކުރިން ދެނެގަންނެވޭނެ",
   en:"Minute-by-minute rain for the next 4 hours. The Android app can notify you before rain starts.",
   dv:"ކުރިޔަށް އޮތް 4 ގަޑިއިރުގައި ވާރޭ ވެހޭނެތޯ މިނެޓުން މިނެޓަށް ބަލެވޭނެ. ނޮޓިފިކޭޝަން ހުޅުވާލައިފިނަމަ ވާރޭ ފެށުމުގެ ކުރިން އަންގާނަން.",app:true},
  {icon:"🎣",enT:"Fishing",dvT:"މަސްވެރިކަން",
   en:"Sea conditions, fish, and the FAD chart with hours to harbours by dhoni and speedboat.",
   dv:"ކަނޑުގެ ހާލަތު، މަސްތައް އަދި FAD ޗާޓް. ބަނދަރުތަކަށް ދޯނިއާއި ސްޕީޑްބޯޓުން ދާނެ ގަޑިވެސް ބަލެވޭނެ."},
  {icon:"📷",enT:"Cameras and alerts",dvT:"ކެމެރާތަކާއި އެލާޓްތައް",
   en:"See the weather yourself on live cameras. MMS government alerts update by themselves.",
   dv:"ލައިވް ކެމެރާތަކުން މޫސުން އަމިއްލައަށް ބަލެވޭނެ. MMS ގެ ސަރުކާރުގެ އެލާޓްތައް އަމިއްލައަށް އަޕްޑޭޓް ވާނެ."}];
 let idx=0;const L=(en,dv)=>lang==="dv"?dv:en;
 const o=document.createElement("div");o.id="webWelcome";
 o.innerHTML='<div class="aw-top"><button class="aw-skip"></button></div><div class="aw-slide"><div class="aw-icon"></div><h2></h2><p></p><a class="aw-app" href="DhivehiWeather.apk" download hidden></a></div><div class="aw-bottom"><div class="aw-dots">'+SLIDES.map(()=>'<span class="aw-dot"></span>').join("")+'</div><button class="aw-next"></button></div>';
 document.body.appendChild(o);document.body.style.overflow="hidden";
 function paint(){const s=SLIDES[idx];
  o.querySelector(".aw-icon").textContent=s.icon;
  o.querySelector("h2").textContent=L(s.enT,s.dvT);
  o.querySelector("p").textContent=L(s.en,s.dv);
  o.querySelector(".aw-skip").textContent=L("Skip","ދޫކޮށްލާ");
  o.querySelector(".aw-next").textContent=idx===SLIDES.length-1?L("Start","ފަށާ"):L("Next","ކުރިޔަށް");
  const a=o.querySelector(".aw-app");a.hidden=!s.app;
  a.textContent=L("📱 Android app — rain notifications","📱 އެންޑްރޮއިޑް އެޕް — ވާރޭ ނޮޓިފިކޭޝަން");
  o.querySelectorAll(".aw-dot").forEach((d,i)=>d.classList.toggle("on",i===idx));
  o.dir=lang==="dv"?"rtl":"ltr";}
 function close(){try{localStorage.setItem("web-welcome-v1","1")}catch(e){}o.remove();document.body.style.overflow=""}
 o.querySelector(".aw-skip").onclick=close;
 o.querySelector(".aw-next").onclick=()=>{if(idx<SLIDES.length-1){idx++;paint()}else close()};
 let tx=null;
 o.addEventListener("touchstart",e=>tx=e.touches[0].clientX,{passive:true});
 o.addEventListener("touchend",e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;
  const fwd=lang==="dv"?dx>48:dx<-48,back=lang==="dv"?dx<-48:dx>48;
  if(fwd&&idx<SLIDES.length-1){idx++;paint()}else if(back&&idx>0){idx--;paint()}},{passive:true});
 paint();
})();
