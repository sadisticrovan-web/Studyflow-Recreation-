/* StudyFlow full-screen attachment viewer. Global: SFV.open(items, index) */
(function(){
"use strict";
var root=null,items=[],idx=0,cur=null,urls=[],pushed=false,zs={s:1,x:0,y:0},ptrs={},pinch0=0,sw0=null,det=false,lastFocus=null;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var I={x:"M18 6L6 18M6 6l12 12",l:"M15 18l-6-6 6-6",r:"M9 18l6-6-6-6",dl:"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",sh:"M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13",ex:"M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3",inf:"M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01",file:"M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6"};
function ic(n){return'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+I[n]+'"/></svg>'}
function fmtDate(s){var d=new Date(s);return isNaN(d)?"Unknown":d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})}
function revoke(){urls.forEach(function(u){try{URL.revokeObjectURL(u)}catch(e){}});urls=[]}
function mkURL(b){var u=URL.createObjectURL(b);urls.push(u);return u}

function open(list,i){
 if(!list||!list.length)return;
 close(true);items=list;idx=Math.max(0,Math.min(i||0,list.length-1));lastFocus=document.activeElement;
 root=document.createElement("div");root.className="vw";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Attachment viewer");
 root.innerHTML='<div class="vw-top"><div class="vw-title"><b id="vw-n"></b><small id="vw-s"></small></div><button class="ib" type="button" data-v="close" aria-label="Close viewer">'+ic("x")+'</button></div>'+
 '<div class="vw-stage" id="vw-st"><button class="ib vw-nav prev" type="button" data-v="prev" aria-label="Previous attachment">'+ic("l")+'</button><div id="vw-c" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center"></div><button class="ib vw-nav next" type="button" data-v="next" aria-label="Next attachment">'+ic("r")+'</button></div>'+
 '<div class="vw-msg" id="vw-m" role="status"></div><div class="vw-det glass" id="vw-d" hidden></div>'+
 '<div class="vw-bar"><button class="btn sm" type="button" data-v="dl">'+ic("dl")+'Download</button><button class="btn sm" type="button" data-v="open">'+ic("ex")+'Open</button><button class="btn sm" type="button" data-v="share">'+ic("sh")+'Share</button><button class="btn sm" type="button" data-v="det">'+ic("inf")+'Details</button></div>';
 document.body.appendChild(root);document.body.classList.add("vlock");
 root.addEventListener("click",onClick);
 var st=root.querySelector("#vw-st");
 st.addEventListener("touchstart",swStart,{passive:true});st.addEventListener("touchend",swEnd,{passive:true});
 document.addEventListener("keydown",onKey,true);
 try{history.pushState({sfv:1},"");pushed=true}catch(e){pushed=false}
 window.addEventListener("popstate",onPop);
 show();root.querySelector('[data-v="close"]').focus()}
function close(quiet){
 if(!root)return;
 document.removeEventListener("keydown",onKey,true);window.removeEventListener("popstate",onPop);
 root.remove();root=null;revoke();document.body.classList.remove("vlock");det=false;
 if(pushed&&!quiet){pushed=false;try{history.back()}catch(e){}}else pushed=false;
 if(lastFocus&&lastFocus.focus&&!quiet)try{lastFocus.focus()}catch(e){}}
function onPop(){if(root){pushed=false;close(true);if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}}
function onKey(e){
 if(!root)return;
 if(e.key==="Escape"){e.stopPropagation();e.preventDefault();close()}
 else if(e.key==="ArrowLeft")go(-1);else if(e.key==="ArrowRight")go(1);
 else if(e.key==="Tab"){var f=[].slice.call(root.querySelectorAll("button:not([hidden])")).filter(function(b){return b.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}}
function swStart(e){if(e.touches.length===1&&zs.s<=1.05)sw0={x:e.touches[0].clientX,y:e.touches[0].clientY};else sw0=null}
function swEnd(e){if(!sw0||!e.changedTouches.length)return;var dx=e.changedTouches[0].clientX-sw0.x,dy=e.changedTouches[0].clientY-sw0.y;sw0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)}
function go(n){if(items.length<2||!root)return;idx=(idx+n+items.length)%items.length;show()}
function msg(t,ms){var m=root&&root.querySelector("#vw-m");if(!m)return;m.textContent=t;if(t)setTimeout(function(){if(m.textContent===t)m.textContent=""},ms||3500)}
function getBlob(it){return it.blob?Promise.resolve(it.blob):SFS.getFile(it.id)}

function show(){
 revoke();zs={s:1,x:0,y:0};ptrs={};
 var it=items[idx],c=root.querySelector("#vw-c"),k=SFS.kind(it),my=idx;
 root.querySelector("#vw-n").textContent=it.name;
 root.querySelector("#vw-s").textContent=(items.length>1?(idx+1)+" of "+items.length+" · ":"")+SFS.human(it.size);
 root.querySelectorAll(".vw-nav").forEach(function(b){b.hidden=items.length<2});
 root.querySelector("#vw-d").hidden=true;det=false;cur=null;msg("");
 c.innerHTML='<p class="vw-load" role="status">Loading…</p>';
 getBlob(it).then(function(b){
  if(!root||my!==idx)return;
  if(!b){cur=null;c.innerHTML='<div class="vw-file"><div class="vw-fi">'+ic("file")+'</div><h3>'+esc(it.name)+'</h3><p>This file isn\'t stored on this device.</p><p class="vw-note">It may have come from another device or an imported task list. Restore a Full Backup to get the file back.</p></div>';return}
  cur=b;var u;
  if(k==="image"){u=mkURL(b);c.innerHTML='<div class="vw-zoom" id="vw-z"><img alt="'+esc(it.name)+'" draggable="false"></div>';var im=c.querySelector("img");im.onerror=function(){c.innerHTML=fileCard(it,"This image format can't be previewed in this browser.")};im.src=u;bindZoom(c.querySelector("#vw-z"),im)}
  else if(k==="video"){u=mkURL(b);c.innerHTML='<video class="vw-media" controls playsinline preload="metadata" aria-label="'+esc(it.name)+'"></video>';var v=c.querySelector("video");v.onerror=function(){c.innerHTML=fileCard(it,"This video format can't be played in this browser. Use Download or Open.")};v.src=u}
  else if(k==="audio"){u=mkURL(b);c.innerHTML='<div class="vw-aud"><div class="vw-fi">'+ic("file")+'</div><h3 style="overflow-wrap:anywhere;text-align:center">'+esc(it.name)+'</h3><audio controls preload="metadata"></audio></div>';var a=c.querySelector("audio");a.onerror=function(){msg("This audio format can't be played here. Use Download or Open.",5000)};a.src=u}
  else if(k==="pdf"){
   if(/Android/i.test(navigator.userAgent)&&!/Windows/i.test(navigator.userAgent)){c.innerHTML=fileCard(it,"PDF preview isn't reliable on this phone. Use Open or Download.")}
   else{u=mkURL(b);c.innerHTML='<iframe class="vw-pdf" title="'+esc(it.name)+'"></iframe>';c.querySelector("iframe").src=u}}
  else if(k==="text"){
   if(b.size>400*1024){c.innerHTML=fileCard(it,"This text file is large. Use Open or Download.");return}
   b.text().then(function(t){if(!root||my!==idx)return;var p=document.createElement("pre");p.className="vw-text";p.tabIndex=0;p.textContent=t;c.innerHTML="";c.appendChild(p)}).catch(function(){c.innerHTML=fileCard(it,"This file couldn't be read as text.")})}
  else c.innerHTML=fileCard(it,"No preview is available for this file type.")
 }).catch(function(e){if(root&&my===idx){c.innerHTML=fileCard(it,(e&&e.message)||"Couldn't read this file.")}})}
function fileCard(it,note){return'<div class="vw-file"><div class="vw-fi">'+ic("file")+'<b>'+esc((SFS.ext(it.name)||"file").toUpperCase().slice(0,5))+'</b></div><h3>'+esc(it.name)+'</h3><p>'+SFS.human(it.size)+' · '+esc(it.mime||"unknown type")+'</p><p class="vw-note">'+esc(note)+'</p></div>'}

function bindZoom(z,im){
 function apply(){if(zs.s<=1){zs.x=0;zs.y=0}im.style.transform="translate("+zs.x+"px,"+zs.y+"px) scale("+zs.s+")";z.style.cursor=zs.s>1?"grab":"zoom-in"}
 function dist(){var p=Object.keys(ptrs).map(function(k){return ptrs[k]});return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
 z.addEventListener("pointerdown",function(e){z.setPointerCapture(e.pointerId);ptrs[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(ptrs).length===2)pinch0=dist()/zs.s});
 z.addEventListener("pointermove",function(e){
  var p=ptrs[e.pointerId];if(!p)return;var n=Object.keys(ptrs).length;
  if(n===2){ptrs[e.pointerId]={x:e.clientX,y:e.clientY};zs.s=Math.max(1,Math.min(6,dist()/pinch0));apply()}
  else if(n===1&&zs.s>1){zs.x+=e.clientX-p.x;zs.y+=e.clientY-p.y;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};apply()}});
 function up(e){delete ptrs[e.pointerId]}
 z.addEventListener("pointerup",up);z.addEventListener("pointercancel",up);
 z.addEventListener("wheel",function(e){e.preventDefault();zs.s=Math.max(1,Math.min(6,zs.s*(e.deltaY<0?1.15:.87)));apply()},{passive:false});
 var lt=0;z.addEventListener("click",function(){var n=Date.now();if(n-lt<320){zs.s=zs.s>1?1:2.5;apply()}lt=n})}

function onClick(e){
 var b=e.target.closest("[data-v]");if(!b)return;var a=b.dataset.v,it=items[idx];
 if(a==="close")return close();
 if(a==="prev")return go(-1);if(a==="next")return go(1);
 if(a==="det"){det=!det;var d=root.querySelector("#vw-d");d.hidden=!det;
  d.innerHTML='<dl><dt>Name</dt><dd>'+esc(it.name)+'</dd><dt>Type</dt><dd>'+esc(it.mime||"unknown")+'</dd><dt>Size</dt><dd>'+SFS.human(it.size)+'</dd><dt>Added</dt><dd>'+esc(fmtDate(it.addedAt))+'</dd></dl>';return}
 if(!cur)return msg("This file isn't stored on this device.");
 if(a==="dl"){SFS.download(cur,it.name);return msg("Download started.")}
 if(a==="open"){var u=mkURL(cur),w=window.open(u,"_blank");if(!w){SFS.download(cur,it.name);msg("Pop-up blocked, so the file was downloaded instead.")}return}
 if(a==="share"){SFS.share(cur,it).then(function(r){if(r==="downloaded")msg("Sharing isn't supported here, so the file was downloaded.");else if(r==="shared")msg("Shared.")})}}

window.SFV={open:open,close:function(){close()},isOpen:function(){return!!root}};
})();
