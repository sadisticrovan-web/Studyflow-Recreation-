/* StudyFlow PWA glue: service worker, install button, update toast, offline pill */
(function(){
"use strict";
function $(i){return document.getElementById(i)}
var secure=location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1";
var standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var deferred=null,waiting=null,reloading=false;

function offline(){var o=$("offl");if(o)o.hidden=navigator.onLine!==false;var t=$("offtxt");
 if(t)t.textContent=standalone?"Installed. StudyFlow opens without internet after its first load. "+(navigator.onLine===false?"You are offline right now.":"You are online."):
  (secure?"StudyFlow can work offline once it has loaded one time online. ":"Offline mode needs the app to be opened from an https:// address. ")+(navigator.onLine===false?"You are offline right now.":"You are online.")+" The AI assistant still needs internet unless offline AI is set up.";}
window.addEventListener("online",offline);window.addEventListener("offline",offline);offline();

function showInstall(){
 var w=$("instwrap"),h=$("iosinst");
 if(standalone){if(w)w.hidden=true;if(h)h.hidden=true;var m=$("instmsg");if(m)m.textContent="StudyFlow is installed on this device.";return}
 if(w)w.hidden=!deferred;
 if(h)h.hidden=!(ios&&!deferred)}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;showInstall()});
window.addEventListener("appinstalled",function(){deferred=null;standalone=true;var m=$("instmsg");if(m)m.textContent="Installed! Open StudyFlow from your home screen.";showInstall();offline()});
var ib=$("instbtn");
if(ib)ib.onclick=function(){
 if(!deferred)return;var m=$("instmsg");deferred.prompt();
 deferred.userChoice.then(function(c){if(m)m.textContent=c&&c.outcome==="accepted"?"Installing…":"Install cancelled. You can try again any time.";deferred=null;showInstall()}).catch(function(){})};
showInstall();

function editorOpen(){var s=$("sheet");return s&&!s.hidden}
function offerUpdate(reg){
 waiting=reg.waiting;if(!waiting)return;
 (function tryShow(){if(editorOpen()||(window.SFV&&SFV.isOpen()))return setTimeout(tryShow,1500);$("utoast").hidden=false})()}
var ur=$("ureload");
if(ur)ur.onclick=function(){if(waiting)waiting.postMessage("SKIP_WAITING");else location.reload()};

if("serviceWorker" in navigator&&secure){
 window.addEventListener("load",function(){
  navigator.serviceWorker.register("sw.js").then(function(reg){
   if(reg.waiting&&navigator.serviceWorker.controller)offerUpdate(reg);
   reg.addEventListener("updatefound",function(){var nw=reg.installing;if(!nw)return;
    nw.addEventListener("statechange",function(){if(nw.state==="installed"&&navigator.serviceWorker.controller)offerUpdate(reg)})});
   setInterval(function(){reg.update().catch(function(){})},60*60*1000);
  }).catch(function(){});
  navigator.serviceWorker.addEventListener("controllerchange",function(){if(reloading)return;reloading=true;location.reload()});
 })}
})();
