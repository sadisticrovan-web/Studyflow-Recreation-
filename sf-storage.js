/* StudyFlow attachment storage: IndexedDB blobs, thumbnails, backup/restore (.zip). Global: SFS */
(function(){
"use strict";
var DB="studyflow-files",db=null,urlCache={},thumbBusy={};
function open(){
 if(db)return Promise.resolve(db);
 return new Promise(function(res,rej){
  if(!window.indexedDB)return rej(mk("nodb","This browser can't store files (IndexedDB is unavailable)."));
  var r;try{r=indexedDB.open(DB,1)}catch(e){return rej(fix(e))}
  r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains("files"))d.createObjectStore("files");if(!d.objectStoreNames.contains("thumbs"))d.createObjectStore("thumbs")};
  r.onsuccess=function(){db=r.result;db.onversionchange=function(){db.close();db=null};db.onclose=function(){db=null};res(db)};
  r.onerror=function(){rej(fix(r.error))};
  r.onblocked=function(){rej(mk("blocked","Storage is busy in another StudyFlow tab. Close other tabs and try again."))}})}
function mk(code,msg){var e=new Error(msg);e.code=code;e.friendly=true;return e}
function fix(e){
 if(e&&e.friendly)return e;
 var n=(e&&e.name)||"",m=(e&&e.message)||"";
 if(n==="QuotaExceededError"||/quota|full/i.test(m))return mk("quota","Your device is out of storage space for StudyFlow. Free up some space or remove large files, then try again.");
 if(n==="SecurityError"||/denied|private/i.test(m))return mk("denied","This browser is blocking file storage (private mode or blocked site data). Allow site data for StudyFlow and try again.");
 return mk("fail","Storage problem: "+(m||n||"unknown error")+". Nothing was lost; please try again.")}
function run(stores,mode,fn){
 return open().then(function(d){return new Promise(function(res,rej){
  var t;try{t=d.transaction(stores,mode)}catch(e){return rej(fix(e))}
  var out;
  t.oncomplete=function(){res(out)};
  t.onerror=function(){rej(fix(t.error))};
  t.onabort=function(){rej(fix(t.error||new Error("Transaction aborted")))};
  try{out=fn(t)}catch(e){try{t.abort()}catch(x){}rej(fix(e))}})})}
function reqP(r){return new Promise(function(res,rej){r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(fix(r.error))}})}
function putFile(id,blob){return run(["files","thumbs"],"readwrite",function(t){t.objectStore("files").put(blob,id);t.objectStore("thumbs").delete(id)})}
function putMany(entries){return run(["files","thumbs"],"readwrite",function(t){var f=t.objectStore("files"),th=t.objectStore("thumbs");entries.forEach(function(e){f.put(e.blob,e.id);th.delete(e.id)})})}
function getFile(id){return open().then(function(d){return reqP(d.transaction("files").objectStore("files").get(id))})}
function hasFile(id){return open().then(function(d){return reqP(d.transaction("files").objectStore("files").count(id))}).then(function(n){return n>0})}
function delFiles(ids){
 ids=(ids||[]).filter(Boolean);if(!ids.length)return Promise.resolve();
 ids.forEach(function(id){if(urlCache[id]){try{URL.revokeObjectURL(urlCache[id])}catch(e){}delete urlCache[id]}});
 return run(["files","thumbs"],"readwrite",function(t){ids.forEach(function(id){t.objectStore("files").delete(id);t.objectStore("thumbs").delete(id)})})}
function allKeys(){return open().then(function(d){return reqP(d.transaction("files").objectStore("files").getAllKeys())})}

/* ---- helpers ---- */
function human(n){n=+n||0;if(n<1024)return n+" B";if(n<1048576)return(n/1024).toFixed(n<10240?1:0)+" KB";if(n<1073741824)return(n/1048576).toFixed(n<10485760?1:0)+" MB";return(n/1073741824).toFixed(2)+" GB"}
function ext(name){var m=/\.([A-Za-z0-9]{1,6})$/.exec(name||"");return m?m[1].toLowerCase():""}
function kind(a){
 var m=String(a.mime||"").toLowerCase(),e=ext(a.name);
 if(m.indexOf("image/")===0||["jpg","jpeg","png","gif","webp","bmp","svg","avif"].indexOf(e)>=0)return"image";
 if(m.indexOf("video/")===0||["mp4","webm","mov","m4v","ogv"].indexOf(e)>=0)return"video";
 if(m.indexOf("audio/")===0||["mp3","wav","m4a","ogg","oga","aac","flac"].indexOf(e)>=0)return"audio";
 if(m==="application/pdf"||e==="pdf")return"pdf";
 if(m.indexOf("text/")===0||["txt","md","csv","json","log","xml","html","css","js"].indexOf(e)>=0)return"text";
 return"file"}
function safeName(n){n=String(n||"file").replace(/[\\\/:*?"<>|\u0000-\u001f]/g,"_").replace(/^\.+/,"").trim();return(n||"file").slice(0,120)}
function newId(){return"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function metaOf(file,name){return{id:newId(),name:safeName(name||file.name||"file"),mime:file.type||"application/octet-stream",size:file.size,addedAt:new Date().toISOString()}}
function cleanAtt(a){
 if(!a||typeof a!=="object"||typeof a.id!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(a.id))return null;
 var s=+a.size;return{id:a.id,name:safeName(a.name),mime:String(a.mime||"application/octet-stream").slice(0,100),size:s>=0?s:0,addedAt:String(a.addedAt||"").slice(0,40)}}
function objURL(id,blob){if(!urlCache[id])urlCache[id]=URL.createObjectURL(blob);return urlCache[id]}

/* ---- thumbnails (cached in IndexedDB) ---- */
function drawThumb(src,w,h){
 var max=160,k=Math.min(1,max/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
 c.getContext("2d").drawImage(src,0,0,c.width,c.height);
 return new Promise(function(res){c.toBlob(function(b){res(b)},"image/jpeg",.8)})}
function imgThumb(blob){
 if(window.createImageBitmap)return createImageBitmap(blob).then(function(bm){var p=drawThumb(bm,bm.width,bm.height);if(bm.close)bm.close();return p}).catch(function(){return null});
 return new Promise(function(res){var u=URL.createObjectURL(blob),i=new Image();i.onload=function(){drawThumb(i,i.naturalWidth,i.naturalHeight).then(function(b){URL.revokeObjectURL(u);res(b)})};i.onerror=function(){URL.revokeObjectURL(u);res(null)};i.src=u})}
function vidThumb(blob){
 return new Promise(function(res){
  var u=URL.createObjectURL(blob),v=document.createElement("video"),done=false;
  function fin(b){if(done)return;done=true;URL.revokeObjectURL(u);v.removeAttribute("src");v.load();res(b)}
  v.muted=true;v.playsInline=true;v.preload="metadata";
  v.onloadeddata=function(){try{v.currentTime=Math.min(1,(v.duration||2)/2)}catch(e){fin(null)}};
  v.onseeked=function(){if(!v.videoWidth)return fin(null);drawThumb(v,v.videoWidth,v.videoHeight).then(fin).catch(function(){fin(null)})};
  v.onerror=function(){fin(null)};setTimeout(function(){fin(null)},5000);v.src=u})}
function thumbURL(att,blobMaybe){
 var k=kind(att);if(k!=="image"&&k!=="video")return Promise.resolve(null);
 var key="t:"+att.id;if(urlCache[key])return Promise.resolve(urlCache[key]);
 if(thumbBusy[att.id])return thumbBusy[att.id];
 var p=open().then(function(d){return reqP(d.transaction("thumbs").objectStore("thumbs").get(att.id))}).then(function(tb){
  if(tb)return tb;
  return(blobMaybe?Promise.resolve(blobMaybe):getFile(att.id)).then(function(b){
   if(!b)return null;
   return(k==="image"?imgThumb(b):vidThumb(b)).then(function(t){
    if(t)run(["thumbs"],"readwrite",function(x){x.objectStore("thumbs").put(t,att.id)}).catch(function(){});
    return t})})
 }).then(function(t){delete thumbBusy[att.id];if(!t)return null;urlCache[key]=URL.createObjectURL(t);return urlCache[key]}).catch(function(){delete thumbBusy[att.id];return null});
 thumbBusy[att.id]=p;return p}

/* ---- storage info ---- */
function estimate(){return navigator.storage&&navigator.storage.estimate?navigator.storage.estimate().catch(function(){return null}):Promise.resolve(null)}
function persisted(){return navigator.storage&&navigator.storage.persisted?navigator.storage.persisted().catch(function(){return false}):Promise.resolve(false)}
function persist(){return navigator.storage&&navigator.storage.persist?navigator.storage.persist().catch(function(){return false}):Promise.resolve(false)}

/* ---- share / download ---- */
function download(blob,name){var a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
function share(blob,att){
 var f;try{f=new File([blob],att.name,{type:att.mime||blob.type})}catch(e){f=null}
 if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:att.name}).then(function(){return"shared"}).catch(function(e){if(e&&e.name==="AbortError")return"cancelled";download(blob,att.name);return"downloaded"});
 download(blob,att.name);return Promise.resolve("downloaded")}

/* ---- backup ---- */
function pad(n){return n<10?"0"+n:""+n}
function backup(meta,atts,onProg){
 if(!window.JSZip)return Promise.reject(mk("nozip","The backup library didn't load. Reload the page and try again."));
 var Z=new JSZip(),missing=[],i=0;
 Z.file("data.json",JSON.stringify(meta,null,2),{compression:"DEFLATE",createFolders:false});
 var chain=Promise.resolve();
 atts.forEach(function(a){chain=chain.then(function(){return getFile(a.id)}).then(function(b){
  if(b)Z.file("attachments/"+a.id+"_"+safeName(a.name),b,{binary:true,compression:"STORE",createFolders:false});else missing.push(a.name);
  i++;if(onProg)onProg(i/Math.max(1,atts.length)*.7)})});
 return chain.then(function(){return Z.generateAsync({type:"blob",compression:"STORE"},function(m){if(onProg)onProg(.7+m.percent/100*.3)})}).then(function(blob){return{blob:blob,missing:missing}})}
function restoreRead(file,onProg){
 if(!window.JSZip)return Promise.reject(mk("nozip","The backup library didn't load. Reload the page and try again."));
 function bad(m){return mk("badbackup",m+" Nothing was changed.")}
 return JSZip.loadAsync(file).catch(function(){throw bad("That file isn't a valid StudyFlow backup (it couldn't be opened as a .zip).")}).then(function(Z){
  var names=Object.keys(Z.files);
  for(var i=0;i<names.length;i++){var n=names[i];if(/(^|\/)\.\.(\/|$)/.test(n)||n.charAt(0)==="/"||n.indexOf("\\")>=0)throw bad("The backup contains an unsafe file path.")}
  var df=Z.file("data.json");if(!df)throw bad("This zip has no data.json, so it isn't a StudyFlow backup.");
  return df.async("string").then(function(txt){
   var j;try{j=JSON.parse(txt)}catch(e){throw bad("The backup's data.json is damaged.")}
   if(!j||j.app!=="studyflow-backup"||!Array.isArray(j.tasks))throw bad("This isn't a StudyFlow backup file.");
   var list=[],seen={};
   j.tasks.forEach(function(t){if(t&&Array.isArray(t.atts))t.atts.forEach(function(a){var c=cleanAtt(a);if(!c)throw bad("The backup lists an attachment with an invalid ID.");if(!seen[c.id]){seen[c.id]=1;list.push(c)}})});
   var entries=[],chain=Promise.resolve(),k=0;
   list.forEach(function(a){chain=chain.then(function(){
    var ent=null;names.forEach(function(n){if(n.indexOf("attachments/"+a.id+"_")===0)ent=Z.file(n)});
    if(!ent)throw bad("An attachment file listed in the backup is missing ("+a.name+").");
    return ent.async("blob")}).then(function(b){
     if(b.size!==a.size)throw bad("An attachment's size doesn't match the backup record ("+a.name+").");
     entries.push({id:a.id,blob:new Blob([b],{type:a.mime}),att:a});k++;if(onProg)onProg(k/Math.max(1,list.length))})});
   return chain.then(function(){return{data:j,entries:entries}})})})}
function restoreWrite(entries){return entries.length?putMany(entries):Promise.resolve()}

window.SFS={open:open,putFile:putFile,putMany:putMany,getFile:getFile,hasFile:hasFile,delFiles:delFiles,allKeys:allKeys,human:human,kind:kind,ext:ext,safeName:safeName,metaOf:metaOf,cleanAtt:cleanAtt,newId:newId,objURL:objURL,thumbURL:thumbURL,estimate:estimate,persisted:persisted,persist:persist,download:download,share:share,backup:backup,restoreRead:restoreRead,restoreWrite:restoreWrite,pad:pad,fixErr:fix};
})();
