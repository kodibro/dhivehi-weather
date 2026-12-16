/* Dhivehi Weather APK v1.4.66 — welcome slides, rain-alert toggle,
   and the bridge that tells native code the saved place + language
   so background rain notifications check the right place.
   Dhivehi slide wording is DRAFT for Kodi to correct. */
(function(){
"use strict";
function N(){return window.DhivehiNative||null}
function lang(){try{return localStorage.getItem("kw-lang2")||"dv"}catch(e){return "dv"}}
function L(en,dv){return lang()==="dv"?dv:en}
var SLIDES=[
 {icon:"🌦",enT:"Welcome to Dhivehi Weather",dvT:"މަރުޙަބާ، ދިވެހި މޫސުންއަށް",
  en:"Current weather, every hour, and government alerts — all in one place, in Dhivehi first.",
  dv:"މިހާރުގެ މޫސުން، ކޮންމެ ގަޑިއެއްގެ ފޯރްކާސްޓް އަދި ސަރުކާރުގެ އެލާޓްތައް އެއް ތަނުން ދިވެހިން ބަލެވޭނެ."},
 {icon:"🌧",enT:"Rain, before it arrives",dvT:"ވާރޭ ފެށުމުގެ ކުރިން ދެނެގަންނެވޭނެ",
  en:"Minute-by-minute rain for the next 4 hours. Turn on notifications and we will tell you before rain starts.",
  dv:"ކުރިޔަށް އޮތް 4 ގަޑިއިރުގައި ވާރޭ ވެހޭނެތޯ މިނެޓުން މިނެޓަށް ބަލެވޭނެ. ނޮޓިފިކޭޝަން ހުޅުވާލައިފިނަމަ ވާރޭ ފެށުމުގެ ކުރިން އަންގާނަން.",enable:true},
 {icon:"🎣",enT:"Fishing",dvT:"މަސްވެރިކަން",
  en:"Sea conditions, fish, and the FAD chart with harbours and hours by dhoni and speedboat.",
  dv:"ކަނޑުގެ ހާލަތު، މަސްތައް އަދި FAD ޗާޓް. ބަނދަރުތަކަށް ދޯނިއާއި ސްޕީޑްބޯޓުން ދާނެ ގަޑިވެސް ބަލެވޭނެ."},
 {icon:"📷",enT:"Cameras and alerts",dvT:"ކެމެރާތަކާއި އެލާޓްތައް",
  en:"See the weather yourself on live cameras. MMS government alerts update by themselves.",
  dv:"ލައިވް ކެމެރާތަކުން މޫސުން އަމިއްލައަށް ބަލެވޭނެ. MMS ގެ ސަރުކާރުގެ އެލާޓްތައް އަމިއްލައަށް އަޕްޑޭޓް ވާނެ."}
];
function alertsOn(){try{return localStorage.getItem("apk-rain-alerts")==="1"}catch(e){return false}}
function setAlerts(on){
  try{localStorage.setItem("apk-rain-alerts",on?"1":"0")}catch(e){}
  if(N()&&N().setRainAlerts)try{N().setRainAlerts(on)}catch(e){}
  paintToggle();
}
function enableAlerts(){
  if(N()&&N().requestNotifications)try{N().requestNotifications()}catch(e){}
  setAlerts(true);
}
/* ---- welcome overlay ---- */
var idx=0,overlay=null;
function paintSlide(){
  if(!overlay)return;
  var s=SLIDES[idx];
  overlay.querySelector(".aw-icon").textContent=s.icon;
  overlay.querySelector("h2").textContent=L(s.enT,s.dvT);
  overlay.querySelector("p").textContent=L(s.en,s.dv);
  overlay.querySelector(".aw-skip").textContent=L("Skip","ދޫކޮށްލާ");
  overlay.querySelector(".aw-next").textContent=idx===SLIDES.length-1?L("Start","ފަށާ"):L("Next","ކުރިޔަށް");
  var en=overlay.querySelector(".aw-enable");
  en.hidden=!s.enable;
  en.textContent=alertsOn()?L("✓ Rain notifications on","✓ ވާރޭ ނޮޓިފިކޭޝަން ހުޅުވިފައި"):L("🔔 Enable rain notifications","🔔 ވާރޭ ނޮޓިފިކޭޝަން ހުޅުވާ");
  en.classList.toggle("done",alertsOn());
  overlay.querySelectorAll(".aw-dot").forEach(function(d,i){d.classList.toggle("on",i===idx)});
  overlay.dir=lang()==="dv"?"rtl":"ltr";
}
function closeWelcome(){
  try{localStorage.setItem("apk-welcome-v1","1")}catch(e){}
  if(N()&&N().markWelcomeSeen)try{N().markWelcomeSeen()}catch(e){}
  if(overlay)overlay.hidden=true;
  /* Welcome done: now load sky/cameras/map/GPS behind it. */
  if(window.__apkReleaseHeavy)window.__apkReleaseHeavy();
}
function showWelcome(){
  if(!overlay){
    overlay=document.createElement("div");overlay.id="apkWelcome";
    overlay.innerHTML='<div class="aw-rings"></div><div class="aw-top"><button class="aw-skip"></button></div>'+
      '<div class="aw-slide"><div class="aw-icon"></div><h2></h2><p></p><button class="aw-enable"></button></div>'+
      '<div class="aw-bottom"><div class="aw-dots">'+SLIDES.map(function(){return '<span class="aw-dot"></span>'}).join("")+
      '</div><button class="aw-next"></button></div>';
    document.body.appendChild(overlay);
    overlay.querySelector(".aw-skip").onclick=closeWelcome;
    overlay.querySelector(".aw-next").onclick=function(){if(idx<SLIDES.length-1){idx++;paintSlide()}else closeWelcome()};
    overlay.querySelector(".aw-enable").onclick=function(){enableAlerts();paintSlide()};
    var tx=null;
    overlay.addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});
    overlay.addEventListener("touchend",function(e){
      if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;
      var fwd=lang()==="dv"?dx>48:dx<-48, back=lang()==="dv"?dx<-48:dx>48;
      if(fwd&&idx<SLIDES.length-1){idx++;paintSlide()}
      else if(back&&idx>0){idx--;paintSlide()}
    },{passive:true});
  }
  idx=0;overlay.hidden=false;paintSlide();
}
function welcomeSeen(){
  try{if(localStorage.getItem("apk-welcome-v1")==="1")return true}catch(e){}
  if(N()&&N().getState)try{var st=JSON.parse(N().getState());if(st&&st.welcomeSeen)return true}catch(e){}
  return false;
}
/* ---- rain alert toggle card (weather page, after Rainbow card) ---- */
function paintToggle(){
  var b=document.getElementById("apkRainToggle");if(!b)return;
  b.textContent=alertsOn()?L("🔔 Rain alerts: ON","🔔 ވާރޭ އެލާޓް: ހުޅުވިފައި"):L("🔕 Rain alerts: OFF","🔕 ވާރޭ އެލާޓް: ބަންދު");
  b.classList.toggle("on",alertsOn());
  var p=document.getElementById("apkRainNote");
  if(p)p.textContent=L("A notification before rain starts at your saved place. Checked every 15 minutes.",
    "ތިބާގެ ރައްކާކުރި ތަނުގައި ވާރޭ ފެށުމުގެ ކުރިން ނޮޓިފިކޭޝަނެއް. ކޮންމެ 15 މިނެޓަކުން ޗެކްކުރޭ.");
  var h=document.getElementById("apkRainHead");
  if(h)h.textContent=L("Rain notifications","ވާރޭ ނޮޓިފިކޭޝަން");
  var r=document.getElementById("apkReplay");
  if(r)r.textContent=L("Show welcome slides again","މަރުޙަބާ ސްލައިޑްތައް އަލުން ދައްކާ");
  var u=document.getElementById("apkCheckUpdate");
  if(u)u.textContent=L("Check for app updates","އެޕް އަޕްޑޭޓް ހުރިތޯ ބަލާ");
  var v=document.getElementById("apkVersionLine");
  if(v){var st=nativeState();var live=(document.body.textContent.match(/v1\.4\.\d+/)||[""])[0];
    v.textContent=L("App ","އެޕް ")+(st.appVersion?"v"+st.appVersion:"")+(live?L(" · Live "," · ލައިވް ")+live:"");}
}
function addToggleCard(){
  if(!document.body.classList.contains("page-weather"))return;
  if(document.getElementById("apkRainCard"))return;
  var card=document.createElement("section");card.className="card";card.id="apkRainCard";
  card.innerHTML='<h2>🔔 <span id="apkRainHead"></span></h2><div class="apk-row"><p id="apkRainNote"></p>'+
    '<button id="apkRainToggle"></button></div><button id="apkReplay"></button>'+
    '<div id="apkUpdateBox"></div><button id="apkCheckUpdate"></button>'+
    '<div id="apkVersionLine" style="font-size:13px;opacity:.75"></div>';
  var rb=document.getElementById("rainbowCard");
  if(rb&&rb.parentNode)rb.parentNode.insertBefore(card,rb.nextSibling);
  else{var w=document.querySelector(".wrap");if(w)w.appendChild(card)}
  document.getElementById("apkRainToggle").onclick=function(){
    if(alertsOn())setAlerts(false);else enableAlerts();
  };
  document.getElementById("apkReplay").onclick=showWelcome;
  document.getElementById("apkCheckUpdate").onclick=function(){checkUpdate(true)};
  paintToggle();
}
/* ---- bridge sync: saved place + language -> native ---- */
var lastSync="";
function syncNative(){
  if(!N()||!N().setPlace)return;
  var place=null;try{place=JSON.parse(localStorage.getItem("kw-place")||"null")}catch(e){}
  var key=JSON.stringify([place,lang(),alertsOn()]);
  if(key===lastSync)return;lastSync=key;
  try{
    if(place&&isFinite(place.lat)&&isFinite(place.lon))
      N().setPlace(place.lat,place.lon,place.name||"",lang());
    else if(N().setLanguage)N().setLanguage(lang());
    if(N().setRainAlerts)N().setRainAlerts(alertsOn());
  }catch(e){}
}
/* ---- in-app APK update (kodi 16 Dec 2026) ----
   Checks apk-version.json on the live site (throttled 6h, silent
   offline). Newer versionCode -> banner; tap downloads the APK via
   native DownloadManager and opens the Android installer (user
   confirms — Android requires it). Dhivehi wording DRAFT for kodi. */
function nativeState(){
  if(N()&&N().getState)try{return JSON.parse(N().getState())||{}}catch(e){}
  return {};
}
var updateInfo=null;
function paintUpdate(msg){
  var box=document.getElementById("apkUpdateBox");if(!box)return;
  if(updateInfo){
    box.innerHTML='<div style="background:rgba(227,179,65,.16);border:2px solid #e3b341;border-radius:14px;padding:14px;margin:10px 0">'+
      '<b style="font-size:18px">'+L("Update available","އަޕްޑޭޓެއް ލިބޭ")+" v"+updateInfo.versionName+"</b><br>"+
      '<button id="apkDownloadUpdate" style="margin-top:10px;min-height:52px;padding:12px 28px;border-radius:999px;border:0;background:#e3b341;color:#1c1607;font-size:18px;font-weight:800">'+
      L("⬇ Download update","⬇ އަޕްޑޭޓް ޑައުންލޯޑް ކުރޭ")+"</button></div>";
    document.getElementById("apkDownloadUpdate").onclick=function(){
      this.textContent=L("Downloading…","ޑައުންލޯޑް ވަމުން…");this.disabled=true;
      if(N()&&N().downloadUpdate)try{N().downloadUpdate(updateInfo.url)}catch(e){}
    };
  }else if(msg){
    box.innerHTML='<div style="padding:8px 0;font-size:15px">'+msg+"</div>";
  }else box.innerHTML="";
}
function checkUpdate(manual){
  var now=Date.now(),last=0;
  try{last=+localStorage.getItem("apk-update-check")||0}catch(e){}
  if(!manual&&now-last<6*3600000)return;
  try{localStorage.setItem("apk-update-check",String(now))}catch(e){}
  if(manual)paintUpdate(L("Checking…","ބަލަމުން…"));
  fetch("https://kodibro.github.io/dhivehi-weather/apk-version.json?t="+Math.floor(now/600000),{cache:"no-store"})
    .then(function(r){return r.ok?r.json():null})
    .then(function(j){
      if(!j)return;
      var mine=nativeState().versionCode||0;
      if(j.versionCode>mine){updateInfo=j;paintUpdate();}
      else if(manual)paintUpdate(L("✓ App is up to date","✓ އެޕް އަޕްޑޭޓް ވެފައި"));
    }).catch(function(){if(manual)paintUpdate(L("No connection — try again later","އިންޓަރނެޓް ނެތް — ފަހުން އަލުން މަސައްކަތްކުރޭ"));});
}
function init(){
  addToggleCard();syncNative();setTimeout(function(){checkUpdate(false)},4000);
  setInterval(syncNative,2000);
  ["btnEN","btnDV"].forEach(function(id){
    var b=document.getElementById(id);
    if(b)b.addEventListener("click",function(){setTimeout(function(){paintToggle();paintSlide();syncNative()},60)});
  });
  if(document.body.classList.contains("page-weather")&&!welcomeSeen())
    showWelcome(); /* immediately, alone — heavy load deferred */
  else if(window.__apkReleaseHeavy)window.__apkReleaseHeavy();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.apkShowWelcome=showWelcome;
})();
