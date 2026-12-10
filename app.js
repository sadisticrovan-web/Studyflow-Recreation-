
(function(){
var KEY="hw-tracker-v1",KS="hw-subjects-v1",KP="hw-pass-v1",KSET="sf-settings-v1";
var BASE=["Homework","Assignment","Quiz","Performance Task","Written Work","Project","Group Activity","Exam"],CST=["Hands-on Activity","Competency Assessment"],ALLT=BASE.concat(CST),PR={High:0,Medium:1,Low:2},PRESET=[215,320,145,28,275,48,180,245,100];
function defSubs(){return[{id:"s1",name:"Effective Communication",hue:215},{id:"s2",name:"Mabisang Komunikasyon",hue:320},{id:"s3",name:"General Science",hue:145},{id:"s4",name:"General Mathematics",hue:28},{id:"s5",name:"Life and Career Skills",hue:275},{id:"s6",name:"Kasaysayan",full:"Pag-aaral ng Kasaysayan at Lipunang Pilipino",hue:48},{id:"s7",name:"Computer Systems Servicing (NC II)",hue:180}]}
var P={home:"M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",list:"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",plus:"M12 5v14M5 12h14",cal:"M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",check:"M5 12.5l4.5 4.5L19 7.5",sliders:"M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",sun:"M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",moon:"M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z",edit:"M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",trash:"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",search:"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",x:"M6 6l12 12M18 6L6 18",left:"M15 5l-7 7 7 7",right:"M9 5l7 7-7 7",clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",alert:"M12 9v4M12 17h.01M10.3 4l-8 14a2 2 0 0 0 1.7 3h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0z",award:"M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3",repeat:"M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"};
var NAVI=["home","list","plus","cal","spark","check","sliders"];
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>'}
var CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var tasks=[],subjects=defSubs(),passing=75,S={theme:"dark",accent:"aurora",name:"",calm:false};
var cur="dash",status="open",subF="All",prio="Medium",editId=null,draft=[],dlgFn=null,toastT=null,anim=true,calMode="month",calRef=new Date(),selDay="";
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function pad(n){return String(n).padStart(2,"0")}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function today(){return iso(new Date())}
function mondayOf(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function dd(s){var n=new Date();n.setHours(0,0,0,0);return Math.round((parse(s)-n)/864e5)}
function fmt(s){return parse(s).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}
function fmtN(n){return String(Math.round(n*100)/100)}
function fmtP(n){return fmtN(n)+"%"}
function uid(){return Date.now()*1000+Math.floor(Math.random()*1000)}
function find(id){return tasks.filter(function(t){return String(t.id)===String(id)})[0]}
function pct(t){return t.score!=null?t.score/(t.max||100)*100:null}
function subj(id){return subjects.filter(function(s){return s.id===id})[0]}
function sname(id){var s=subj(id);return s?s.name:""}
function st(id,x){var a=[],s=subj(id);if(x)a.push(x);if(s)a.push("--sc:hsl("+s.hue+" var(--sat) var(--lig))");return a.length?' style="'+a.join(";")+'"':""}
function isCS(id){return id==="s7"}
function calm(){return document.body.classList.contains("calm")||matchMedia("(prefers-reduced-motion: reduce)").matches}
function norm(t){
if(!t||typeof t!=="object"||!t.title||!validISO(t.due))return null;
var scr=t.score,mx=t.max,sid=t.sid?String(t.sid):"";
if((mx==null||mx==="")&&typeof scr==="string"&&scr.indexOf("/")>0){var q=scr.split("/");scr=q[0];mx=q[1]}
scr=parseFloat(scr);mx=parseFloat(mx);
if(sid&&!subj(sid))sid="";
if(!sid&&t.subject){var nm=String(t.subject).trim().slice(0,40);if(nm){var s=subjects.filter(function(x){return x.name.toLowerCase()===nm.toLowerCase()||(x.full||"").toLowerCase()===nm.toLowerCase()})[0];
if(!s){s={id:"c"+uid(),name:nm,hue:PRESET[subjects.length%PRESET.length]};subjects.push(s)}sid=s.id}}
return{id:t.id||uid(),title:String(t.title).slice(0,120),type:ALLT.indexOf(t.type)>=0?t.type:"Homework",sid:sid,due:t.due,
score:isNaN(scr)?null:scr,max:(isNaN(mx)||mx<=0)?null:mx,est:(function(){var e=Math.round(parseFloat(t.est));return e>0&&e<=1440?e:null})(),group:String(t.group||""),notes:String(t.notes||""),
priority:PR[t.priority]!=null?t.priority:"Medium",repeat:["daily","weekly","monthly"].indexOf(t.repeat)>=0?t.repeat:"none",
steps:Array.isArray(t.steps)?t.steps.filter(function(s){return s&&s.t}).map(function(s){return{t:String(s.t).slice(0,80),d:!!s.d}}):[],atts:normAtts(t.atts),done:!!t.done,spawned:!!t.spawned,doneAt:/^\d{4}-\d{2}-\d{2}$/.test(t.doneAt||"")?t.doneAt:"",importBatch:typeof t.importBatch==="string"?t.importBatch:"",dueTime:/^([01]\d|2[0-3]):[0-5]\d$/.test(t.dueTime||"")?t.dueTime:"",sourceRef:t.sourceRef&&typeof t.sourceRef==="object"?t.sourceRef:null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch(e){}}
function saveSubs(){try{localStorage.setItem(KS,JSON.stringify(subjects))}catch(e){}}
function saveS(){try{localStorage.setItem(KSET,JSON.stringify(S))}catch(e){}}
function cleanSub(x){return x&&x.id&&x.name?{id:String(x.id),name:String(x.name).slice(0,40),full:x.full?String(x.full).slice(0,80):"",hue:(+x.hue>=0&&+x.hue<360)?+x.hue:215}:null}
function loadAll(){
try{var o=JSON.parse(localStorage.getItem(KSET)||"null");if(o&&typeof o==="object"){if(o.theme==="light")S.theme="light";if(["ocean","orchid"].indexOf(o.accent)>=0)S.accent=o.accent;S.name=String(o.name||"").slice(0,30);S.calm=!!o.calm}}catch(e){}
try{var a=JSON.parse(localStorage.getItem(KS)||"null");if(Array.isArray(a))subjects=a.map(cleanSub).filter(Boolean)}catch(e){}
try{var p=parseFloat(localStorage.getItem(KP));if(p>=0&&p<=100)passing=p}catch(e){}
try{var r=JSON.parse(localStorage.getItem(KEY)||"[]");tasks=(Array.isArray(r)?r:[]).map(norm).filter(Boolean)}catch(e){tasks=[]}
saveSubs();save()}
function applyS(){var r=document.documentElement;r.dataset.theme=S.theme;r.dataset.accent=S.accent;document.body.classList.toggle("calm",S.calm);
$("qtheme").innerHTML=ic(S.theme==="dark"?"sun":"moon");
document.querySelectorAll("[data-th]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.th===S.theme))});
document.querySelectorAll("[data-ac]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.ac===S.accent))});
$("calm").setAttribute("aria-checked",String(S.calm))}
function dueText(t){if(t.done)return "Due "+fmt(t.due);var d=dd(t.due);
if(d<0)return "Overdue by "+(-d)+(d===-1?" day":" days");
if(d===0)return "Due today";if(d===1)return "Due tomorrow";return "Due "+fmt(t.due)}
function nextDue(s,r){var d=parse(s);
if(r==="daily")d.setDate(d.getDate()+1);else if(r==="weekly")d.setDate(d.getDate()+7);
else{var day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
return iso(d)}
function setDone(t,v){t.done=v;t.doneAt=v?today():"";
if(v&&t.repeat!=="none"&&!t.spawned){var nd=nextDue(t.due,t.repeat),g=0;while(nd<today()&&g++<400)nd=nextDue(nd,t.repeat);
tasks.push(Object.assign({},t,{id:uid(),due:nd,done:false,doneAt:"",spawned:false,score:null,max:null,atts:[],steps:t.steps.map(function(s){return{t:s.t,d:false}})}));
t.spawned=true;toast("Next one added, due "+fmt(nd)+".",null,"ok")}}
function num(el,to){var from=+el.dataset.v||0,suf=el.dataset.suf||"";el.dataset.v=to;
if(from===to||calm()){el.textContent=to+suf;return}
var t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/800),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e)+suf;if(k<1)requestAnimationFrame(f)})(t0)}
function pass(v){return v<passing}
function grades(){
var groups=subjects.map(function(s){return{s:s,a:[]}}),other={s:null,a:[]},all=[];
tasks.forEach(function(t){var p=pct(t);if(p==null)return;all.push(p);(groups.filter(function(x){return x.s.id===t.sid})[0]||other).a.push(p)});
if(other.a.length)groups.push(other);
var avg=function(a){return a.reduce(function(x,y){return x+y},0)/a.length};
return{groups:groups,all:all,ov:all.length?avg(all):null,avg:avg}}
function card(t,i){
var td=today(),late=!t.done&&t.due<td,d=dd(t.due),soon=!t.done&&!late&&d<=1,p=pct(t),sd=t.steps.filter(function(s){return s.d}).length,n=t.steps.length;
return '<article class="task glass'+(anim?' in':'')+(t.done?' dn':'')+(late?' late':'')+'"'+st(t.sid,"--i:"+Math.min(i||0,10))+'>'+
'<button class="chk" data-tick="'+t.id+'" aria-pressed="'+t.done+'" aria-label="Mark done: '+esc(t.title)+'">'+CHK+'</button><div><h3>'+esc(t.title)+'</h3>'+
'<div class="meta">'+(sname(t.sid)?'<span class="sj"><i class="dot"></i>'+esc(sname(t.sid))+'</span>':'')+'<span>'+esc(t.type)+'</span><span class="due'+(late?' late':'')+'">'+dueText(t)+'</span></div>'+
'<div class="tags">'+(t.done?'<span class="tag st-done">Completed</span>':late?'<span class="tag st-late">Overdue</span>':'')+(soon?'<span class="tag st-soon">Due soon</span>':'')+'<span class="tag p-'+t.priority+'">'+t.priority+'</span>'+(t.repeat!=="none"?'<span class="tag">Repeats '+t.repeat+'</span>':'')+(t.est?'<span class="tag">~'+t.est+' min</span>':'')+(p!=null?'<span class="tag'+(pass(p)?' p-High':'')+'">'+fmtN(t.score)+'/'+fmtN(t.max||100)+' &middot; '+fmtP(p)+'</span>':'')+'</div>'+
(t.group?'<div class="meta">Group: '+esc(t.group)+'</div>':'')+
(n?'<div class="sp" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(sd/n*100)+'"><i style="width:'+(sd/n*100)+'%"></i></div><div class="meta">'+sd+' of '+n+' steps done</div><ul class="steps">'+t.steps.map(function(s,k){return '<li'+(s.d?' class="d"':'')+'><input type="checkbox" data-id="'+t.id+'" data-sid="'+k+'"'+(s.d?' checked':'')+' aria-label="Step: '+esc(s.t)+'"><span>'+esc(s.t)+'</span></li>'}).join("")+'</ul>':'')+
(t.notes?'<div class="notes">'+esc(t.notes)+'</div>':'')+attsHTML(t)+aiBtns(t)+'</div>'+
'<div class="ta"><button class="ib sm" data-edit="'+t.id+'" aria-label="Edit '+esc(t.title)+'">'+ic("edit")+'</button><button class="ib sm" data-del="'+t.id+'" aria-label="Delete '+esc(t.title)+'">'+ic("trash")+'</button></div></article>'}
function mini(t,tk){var late=!t.done&&t.due<today();
return '<div class="up'+(t.done?' dn':'')+(late?' late':'')+'"'+st(t.sid)+'>'+(tk?'<button class="chk sm" data-tick="'+t.id+'" aria-pressed="'+t.done+'" aria-label="Mark done: '+esc(t.title)+'">'+CHK+'</button>':'<i class="dot"></i>')+
'<button class="ut" data-edit="'+t.id+'"><span>'+esc(t.title)+'</span><small>'+(sname(t.sid)?esc(sname(t.sid))+' &middot; ':'')+dueText(t)+'</small></button><span class="tag p-'+t.priority+'">'+t.priority+'</span></div>'}
function empty(title,msg,cta){return '<div class="empty glass"><div class="eb">'+ic("check")+'</div><h3>'+title+'</h3><p>'+msg+'</p>'+(cta?'<button class="btn pri" data-add>Add a task</button>':'')+'</div>'}
function setRing(p){var r=$("ring"),b=$("pbar");
if(anim&&!calm()){r.style.transition="none";b.style.transition="none";r.style.strokeDashoffset=326.7;b.style.width="0%";r.getBoundingClientRect();r.style.transition="";b.style.transition=""}
requestAnimationFrame(function(){requestAnimationFrame(function(){r.style.strokeDashoffset=326.7*(1-p/100);b.style.width=p+"%"})})}
function rDash(){
var td=today(),open=tasks.filter(function(t){return !t.done}),late=open.filter(function(t){return t.due<td}),done=tasks.length-open.length,p=tasks.length?Math.round(done/tasks.length*100):0;
if(anim)document.querySelectorAll("#v-dash [data-v]").forEach(function(e){e.dataset.v=0});
$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
var h=new Date().getHours();$("greet").textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+(S.name?", "+S.name:"");
num($("n-total"),tasks.length);num($("n-todo"),open.length);num($("n-late"),late.length);num($("n-done"),done);num($("n-pct"),p);
$("pbar").parentNode.setAttribute("aria-valuenow",p);setRing(p);
$("pmsg").textContent=!tasks.length?"Add your first task to get started.":late.length?late.length+(late.length===1?" task is":" tasks are")+" overdue. Start there.":open.length?open.length+" to go. You’ve got this.":"All caught up. Nice work.";
var ws=iso(mondayOf(new Date())),we=iso(addDays(mondayOf(new Date()),6)),g=grades();
num($("p-week"),tasks.filter(function(t){return t.done&&t.doneAt>=ws&&t.doneAt<=we}).length);
num($("p-due"),open.filter(function(t){return t.due>=ws&&t.due<=we}).length);
num($("p-high"),open.filter(function(t){return t.priority==="High"}).length);
$("p-avg").textContent=g.ov==null?"–":fmtP(g.ov);
var up=open.slice().sort(function(a,b){return a.due.localeCompare(b.due)}).slice(0,5);
$("upl").innerHTML=up.length?up.map(function(t){return mini(t,true)}).join(""):'<p class="none">Nothing due. Enjoy the calm.</p>'}
function match(t){
if(subF!=="All"&&t.sid!==subF)return false;
var ty=$("ftype").value;if(ty&&t.type!==ty)return false;
var q=$("q").value.trim().toLowerCase();
if(q&&(t.title+" "+sname(t.sid)+" "+((subj(t.sid)||{}).full||"")+" "+t.notes).toLowerCase().indexOf(q)<0)return false;
var p=$("fpri").value;if(p&&t.priority!==p)return false;
if($("fwhen").value==="week"){var ws=mondayOf(new Date());if(t.due<iso(ws)||t.due>iso(addDays(ws,6)))return false}
return true}
function rTasks(){
var box=$("subs");box.innerHTML="";
[{id:"All",name:"All subjects"}].concat(subjects).forEach(function(s){var b=document.createElement("button");b.type="button";b.className="chip";
if(s.id!=="All")b.setAttribute("style","--sc:hsl("+s.hue+" var(--sat) var(--lig))");
b.textContent=s.name;b.setAttribute("aria-pressed",String(s.id===subF));b.onclick=function(){subF=s.id;render(true)};box.appendChild(b)});
document.querySelectorAll("[data-st]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.st===status))});
var td=today(),so=$("sort").value;
var v=tasks.filter(function(t){return match(t)&&(status==="all"||(status==="open"&&!t.done)||(status==="done"&&t.done)||(status==="late"&&!t.done&&t.due<td))});
v.sort(function(a,b){
if(so==="added")return b.id-a.id;
if(so==="subject")return (sname(a.sid)||"~").localeCompare(sname(b.sid)||"~")||a.due.localeCompare(b.due);
if(so==="priority")return PR[a.priority]-PR[b.priority]||a.due.localeCompare(b.due);
return a.due.localeCompare(b.due)});
$("tcount").textContent=v.length+(v.length===1?" task":" tasks");
$("tlist").innerHTML=v.length?v.map(card).join(""):(tasks.length?empty("Nothing matches","Try a different filter or clear your search."):empty("No tasks yet","Add your first homework, project or group activity and it will show up here.",true))}
function dotsFor(ts){var td=today();return ts.slice(0,3).map(function(t){var late=!t.done&&t.due<td;return '<i'+(late?' class="r"':st(t.sid))+'></i>'}).join("")+(ts.length>3?'<em>+</em>':'')}
function rCal(){
var td=today();if(!selDay)selDay=td;
document.querySelectorAll("[data-cm]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.cm===calMode))});
var h;
if(calMode==="month"){
var y=calRef.getFullYear(),m=calRef.getMonth(),first=new Date(y,m,1),start=mondayOf(first),weeks=Math.ceil((((first.getDay()+6)%7)+new Date(y,m+1,0).getDate())/7);
$("caltitle").textContent=calRef.toLocaleDateString(undefined,{month:"long",year:"numeric"});
h='<div class="cal glass"><div class="dow">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(function(d){return '<span>'+d+'</span>'}).join("")+'</div><div class="mg">';
for(var i=0;i<weeks*7;i++){var d=addDays(start,i),s=iso(d),ts=tasks.filter(function(t){return t.due===s});
h+='<button class="cd'+(d.getMonth()!==m?' out':'')+(s===td?' today':'')+(s===selDay?' sel':'')+'" data-day="'+s+'" aria-label="'+esc(d.toDateString())+', '+ts.length+' tasks"><span>'+d.getDate()+'</span><span class="dots">'+dotsFor(ts)+'</span></button>'}
h+='</div></div>';$("selwrap").hidden=false;
$("seltitle").textContent=parse(selDay).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
var sl=tasks.filter(function(t){return t.due===selDay});
$("sellist").innerHTML=sl.length?sl.map(function(t){return mini(t,true)}).join(""):'<p class="none">Nothing due this day.</p>'
}else{
var ws=mondayOf(calRef),we=addDays(ws,6),o={month:"short",day:"numeric"};
$("caltitle").textContent=ws.toLocaleDateString(undefined,o)+" – "+we.toLocaleDateString(undefined,o);
h='<div class="week">';
for(var k=0;k<7;k++){var dy=addDays(ws,k),ds=iso(dy),tt=tasks.filter(function(t){return t.due===ds});
h+='<section class="dc glass'+(ds===td?' today':'')+(anim?' in':'')+'" style="--i:'+k+'"><h3>'+dy.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"})+(ds===td?' (today)':'')+'</h3>'+(tt.length?tt.map(function(t){return mini(t,true)}).join(""):'<p class="none" style="padding:6px 0">Nothing due</p>')+'</section>'}
h+='</div>';$("selwrap").hidden=true}
$("calbody").innerHTML=h;
var up=tasks.filter(function(t){return !t.done}).sort(function(a,b){return a.due.localeCompare(b.due)}).slice(0,6);
$("upc").innerHTML=up.length?up.map(function(t){return mini(t,false)}).join(""):'<p class="none">No upcoming deadlines.</p>'}
function rDone(){
var g=grades(),dn=tasks.filter(function(t){return t.done}).sort(function(a,b){return (b.doneAt||b.due).localeCompare(a.doneAt||a.due)});
var low=g.ov!=null&&pass(g.ov);
$("gradebox").innerHTML='<div class="ov glass"><b'+(low?' class="bad"':'')+'>'+(g.ov==null?'–':fmtP(g.ov))+'</b><div><h3>Overall average</h3><small>'+(g.ov==null?'Add a score to a task to see your grades, on a 0 to 100 scale.':g.all.length+' graded '+(g.all.length===1?'task':'tasks')+' &middot; passing grade '+fmtN(passing))+'</small></div>'+(low?'<span class="below">Below passing</span>':'')+'</div>'+
g.groups.map(function(x,i){var a=x.a,av=a.length?g.avg(a):0,lw=a.length&&pass(av);
return '<div class="sg glass'+(anim?' in':'')+'"'+st(x.s?x.s.id:"","--i:"+Math.min(i,10))+'><h3>'+esc(x.s?x.s.name:"No subject")+(lw?'<span class="below">Below passing</span>':'')+'</h3>'+(a.length?'<div class="gs"><div><b'+(lw?' class="bad"':'')+'>'+fmtP(av)+'</b><small>Average</small></div><div><b>'+fmtP(Math.max.apply(null,a))+'</b><small>Highest</small></div><div><b>'+fmtP(Math.min.apply(null,a))+'</b><small>Lowest</small></div><div><b>'+a.length+'</b><small>Graded</small></div></div>':'<small>No graded tasks yet.</small>')+'</div>'}).join("");
$("dcount").textContent=dn.length+" completed";
$("dlist").innerHTML=dn.length?dn.map(card).join(""):empty("Nothing completed yet","Finished tasks land here with their scores.")}
function rSet(){renderManage();applyS();$("pass").value=passing;updAI();rStorage()}
function render(a){anim=a!==false;var late=tasks.filter(function(t){return !t.done&&t.due<today()}).length;
$("bdg").hidden=!late;$("bdg").textContent=late;
({dash:rDash,tasks:rTasks,cal:rCal,done:rDone,settings:rSet,ai:rAI})[cur]();hydrateAtts()}
function go(v){cur=v;document.querySelectorAll(".view").forEach(function(s){var on=s.id==="v-"+v;s.hidden=!on;s.classList.toggle("on",on)});
document.querySelectorAll("#nav [data-go]").forEach(function(b){b.setAttribute("aria-current",b.dataset.go===v?"page":"false")});
window.scrollTo(0,0);if(v==="settings")$("sname").value=S.name;render(true)}
function toast(m,undo,kind){clearTimeout(toastT);var t=$("toast");t.className="toast glass"+(kind?" "+kind:"");t.innerHTML=(kind==="ok"?ic("check"):"")+"<span>"+esc(m)+"</span>";
if(undo){var b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent="Undo";b.onclick=function(){undo();t.hidden=true};t.appendChild(b)}
t.hidden=false;toastT=setTimeout(function(){t.hidden=true},6000)}
function err(id,m){$("e-"+id).textContent=m}
function clearErr(){["title","due","score","est"].forEach(function(i){err(i,"")})}
function syncGrp(){$("grpwrap").hidden=$("type").value!=="Group Activity"}
function setPills(){document.querySelectorAll("#priseg [data-p]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.p===prio))})}
function renderSteps(){$("steplist").innerHTML=draft.map(function(s,i){return '<li><span>'+esc(s.t)+'</span><button type="button" class="btn sm" data-rm="'+i+'" aria-label="Remove step '+esc(s.t)+'">Remove</button></li>'}).join("")}
function addStep(){var v=$("step").value.trim();if(v){draft.push({t:v,d:false});$("step").value="";renderSteps()}$("step").focus()}
function buildTypes(sel,keep){var list=BASE.concat(isCS($("subject").value)?CST:[]);if(keep&&list.indexOf(keep)<0)list.push(keep);
$("type").innerHTML=list.map(function(t){return '<option>'+t+'</option>'}).join("");$("type").value=list.indexOf(sel)>=0?sel:"Homework";syncGrp()}
function fillSubjects(){var cur=$("subject").value;
$("subject").innerHTML='<option value="">No subject</option>'+subjects.map(function(s){return '<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>'}).join("");
$("subject").value=subj(cur)?cur:"";buildTypes($("type").value)}
function resetForm(){editId=null;$("f").reset();draft=[];rows=[];renderRows();err("att","");$("aprog").hidden=true;prio="Medium";setPills();renderSteps();buildTypes("Homework");clearErr();$("due").value=today()}
function openSheet(id){var t=id?find(id):null;resetForm();editId=t?t.id:null;
if(t){["title","due","repeat","group","notes"].forEach(function(k){$(k).value=t[k]});$("subject").value=subj(t.sid)?t.sid:"";buildTypes(t.type,t.type);
$("score").value=t.score==null?"":t.score;$("max").value=t.max==null?"":t.max;$("est").value=t.est==null?"":t.est;prio=t.priority;setPills();draft=t.steps.map(function(s){return{t:s.t,d:s.d}});renderSteps();syncGrp();rows=(t.atts||[]).map(function(a){return{a:Object.assign({},a),file:null,removed:false,edit:false}});renderRows()}
$("ftitle").textContent=t?"Edit task":"New task";$("savel").textContent=t?"Save changes":"Add task";
var s=$("sheet");s.hidden=false;document.body.classList.add("lock");requestAnimationFrame(function(){s.classList.add("open");$("title").focus({preventScroll:true})})}
function closeSheet(){var s=$("sheet");s.classList.remove("open");document.body.classList.remove("lock");setTimeout(function(){s.hidden=true},calm()?0:320)}
function askConfirm(text,yes,fn){dlgFn=fn;$("dtext").textContent=text;$("dyes").textContent=yes;$("dlg").hidden=false;$("dyes").focus()}
function askDel(id){var t=find(id);if(!t)return;
askConfirm("Delete “"+t.title+"”? You can undo right after.","Delete",function(){
var i=tasks.findIndex(function(x){return String(x.id)===String(id)});if(i<0)return;
var d=tasks.splice(i,1)[0];save();render(false);schedulePurge((d.atts||[]).map(function(a){return a.id}));
toast("Deleted “"+d.title+"”.",function(){tasks.splice(Math.min(i,tasks.length),0,d);save();render(false)})})}
function tick(b){var t=find(b.dataset.tick);if(!t)return;var v=!t.done;setDone(t,v);save();b.setAttribute("aria-pressed",String(v));
var row=b.closest(".task,.up");if(row)row.classList.toggle("dn",v);setTimeout(function(){render(false)},calm()?0:450)}
function renderManage(){$("mlist").innerHTML=subjects.length?subjects.map(function(s){return '<li class="mrow"'+st(s.id)+'><button type="button" class="sw" data-hue="'+esc(s.id)+'" aria-label="Change colour for '+esc(s.name)+'"></button><div class="mn"><input data-name="'+esc(s.id)+'" value="'+esc(s.name)+'" maxlength="40" aria-label="Subject name">'+(s.full?'<small>'+esc(s.full)+'</small>':'')+'</div><button type="button" class="btn sm" data-sdel="'+esc(s.id)+'">Delete</button></li>'}).join(""):'<li class="none">No subjects yet. Add one below or reset to the defaults.</li>'}
function subsChanged(){saveSubs();fillSubjects();renderManage();render(false)}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
if(d.go)return go(d.go);
if(d.add!==undefined)return openSheet();
if(d.tick)return tick(b);
if(d.edit)return openSheet(d.edit);
if(d.del)return askDel(d.del);
if(d.day){selDay=d.day;return render(false)}
if(d.st){status=d.st;return render(true)}
if(d.cm){calMode=d.cm;return render(true)}
if(d.cn!==undefined){var n=+d.cn;if(n===0){calRef=new Date();selDay=today()}else if(calMode==="month")calRef=new Date(calRef.getFullYear(),calRef.getMonth()+n,1);else calRef=addDays(calRef,7*n);return render(false)}
if(d.th){S.theme=d.th;saveS();return applyS()}
if(d.ac){S.accent=d.ac;saveS();return applyS()}
if(d.p){prio=d.p;return setPills()}
if(d.rm!==undefined){draft.splice(+d.rm,1);return renderSteps()}
if(d.hue){var s=subj(d.hue),i=PRESET.indexOf(s.hue);s.hue=PRESET[(i+1)%PRESET.length];return subsChanged()}
if(d.sdel){var x=subj(d.sdel);if(!x)return;askConfirm("Delete the subject “"+x.name+"”? Its tasks are kept and will show no subject.","Delete subject",function(){
subjects=subjects.filter(function(y){return y.id!==x.id});tasks.forEach(function(t){if(t.sid===x.id)t.sid=""});if(subF===x.id)subF="All";save();subsChanged()})}});
document.addEventListener("change",function(e){var el=e.target;
if(el.dataset.sid!==undefined){var t=find(el.dataset.id);if(t){t.steps[+el.dataset.sid].d=el.checked;save();render(false)}return}
if(el.dataset.name){var s=subj(el.dataset.name);if(!s)return;var v=el.value.trim();if(!v){el.value=s.name;err("sub","A subject needs a name.");return}err("sub","");s.name=v;subsChanged()}});
["ftype","fpri","fwhen","sort"].forEach(function(i){$(i).addEventListener("change",function(){render(true)})});
$("q").addEventListener("input",function(){render(false)});
$("subject").addEventListener("change",function(){buildTypes($("type").value)});
$("type").addEventListener("change",syncGrp);
$("addstep").onclick=addStep;
$("step").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();addStep()}});
$("sx").onclick=closeSheet;$("cancel").onclick=closeSheet;
$("sheet").addEventListener("click",function(e){if(e.target===this)closeSheet()});
$("f").addEventListener("submit",function(e){
e.preventDefault();clearErr();if($("step").value.trim())addStep();
var g=function(i){return $(i).value.trim()},title=g("title"),due=g("due"),sc=g("score"),mx=g("max"),bad=null,s=null,m=null;
if(!title){err("title","Enter a title for the task.");bad=bad||"title"}
if(!/^\d{4}-\d{2}-\d{2}$/.test(due)){err("due","Pick a due date.");bad=bad||"due"}
if(sc!==""){s=parseFloat(sc);m=mx===""?100:parseFloat(mx);
if(isNaN(s)||s<0){err("score","Score must be a number, 0 or more.");bad=bad||"score"}
else if(isNaN(m)||m<=0){err("score","The “out of” value must be a number above 0, such as 100.");bad=bad||"max"}}
var estV=null,es=g("est");if(es!==""){estV=Math.round(parseFloat(es));if(isNaN(estV)||estV<=0||estV>1440){err("est","Enter minutes between 1 and 1440.");bad=bad||"est";estV=null}}
if(bad){$(bad).focus();return}
var type=g("type"),data={title:title,type:type,sid:g("subject"),due:due,priority:prio,repeat:g("repeat"),score:s,max:s==null?null:m,group:type==="Group Activity"?g("group"):"",notes:g("notes"),est:estV,steps:draft.map(function(x){return{t:x.t,d:x.d}})};
var adding=editId==null,btn=$("save");
if(attBusy)return;
var wr=rows.filter(function(r){return r.file&&!r.removed}),keep=rows.filter(function(r){return !r.removed}).map(function(r){return r.a}),gone=rows.filter(function(r){return r.removed&&!r.file}).map(function(r){return r.a.id});
if((wr.length||keep.length||gone.length)&&!window.SFS){err("att","File storage didn't load. Reload the page and try again.");return}
btn.disabled=true;attBusy=true;err("att","");
saveAttFiles(wr).then(function(){
data.atts=keep;
if(adding)tasks.push(Object.assign({id:uid(),done:false,spawned:false,doneAt:""},data));else{var t=find(editId);if(t)Object.assign(t,data)}
save();render(false);
if(gone.length)SFS.delFiles(gone).catch(function(){});
btn.classList.add("ok");
setTimeout(function(){btn.classList.remove("ok");btn.disabled=false;attBusy=false;closeSheet();toast(adding?"Task added":"Changes saved",null,"ok")},calm()?100:700)
}).catch(function(e){attBusy=false;btn.disabled=false;$("aprog").hidden=true;err("att",((e&&e.friendly&&e.message)||(window.SFS?SFS.fixErr(e).message:"Couldn't save the files."))+" Your task and files were not saved, so you can try again.")})});
$("dyes").onclick=function(){$("dlg").hidden=true;var f=dlgFn;dlgFn=null;if(f)f()};
$("dno").onclick=function(){$("dlg").hidden=true;dlgFn=null};
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(!$("dlg").hidden)$("dno").click();else if(!$("sheet").hidden)closeSheet()}});
$("qtheme").onclick=function(){S.theme=S.theme==="dark"?"light":"dark";saveS();applyS()};
$("calm").onclick=function(){S.calm=!S.calm;saveS();applyS()};
$("sname").addEventListener("change",function(){S.name=this.value.trim().slice(0,30);saveS()});
$("pass").addEventListener("change",function(){var v=parseFloat(this.value);
if(isNaN(v)||v<0||v>100){err("pass","Enter a number from 0 to 100.");this.value=passing;return}
err("pass","");passing=v;try{localStorage.setItem(KP,String(v))}catch(e){}render(false)});
$("addsub").onclick=function(){var v=$("newsub").value.trim();
if(!v){err("sub","Type a name for the new subject.");$("newsub").focus();return}
if(subjects.some(function(s){return s.name.toLowerCase()===v.toLowerCase()})){err("sub","You already have a subject with that name.");return}
err("sub","");var used=subjects.map(function(s){return s.hue}),h=PRESET.filter(function(x){return used.indexOf(x)<0})[0];if(h==null)h=PRESET[subjects.length%PRESET.length];
subjects.push({id:"c"+uid(),name:v,hue:h});$("newsub").value="";subsChanged()};
$("newsub").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("addsub").click()}});
$("resetsub").onclick=function(){askConfirm("Reset to the 7 default subjects? Subjects you added are removed, and renames and colours go back to the defaults. Tasks in removed subjects are kept with no subject.","Reset subjects",function(){
subjects=defSubs();tasks.forEach(function(t){if(!subj(t.sid))t.sid=""});if(!subj(subF))subF="All";save();subsChanged()})};
function msg(m,raw){$("dmsg").textContent=m;$("raw").hidden=!raw;$("raw").value=raw||""}
$("export").onclick=function(){
var json=JSON.stringify({app:"homework-tracker",version:3,exported:today(),passing:passing,subjects:subjects,tasks:tasks},null,2),name="studyflow-"+today()+".json";
var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([json],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);msg("Export started. It contains tasks only. Use Full Backup to include attachment files.")};
$("import").onclick=function(){$("imp").click()};
$("imp").onchange=function(){var f=this.files[0],inp=this;if(!f)return;var r=new FileReader();
r.onload=function(){try{var j=JSON.parse(r.result),list=Array.isArray(j)?j:j.tasks;if(!Array.isArray(list))throw 0;
if(!Array.isArray(j)){
if(Array.isArray(j.subjects))j.subjects.map(cleanSub).filter(Boolean).forEach(function(n){var i=subjects.findIndex(function(x){return x.id===n.id});if(i>=0)subjects[i]=n;else subjects.push(n)});
if(typeof j.passing==="number"&&j.passing>=0&&j.passing<=100){passing=j.passing;try{localStorage.setItem(KP,String(passing))}catch(e){}$("pass").value=passing}}
var arr=list.map(norm).filter(Boolean);
if(!arr.length){msg("That file has no tasks I can read.");return}
arr.forEach(function(n){var i=tasks.findIndex(function(x){return String(x.id)===String(n.id)});if(i>=0)tasks[i]=n;else tasks.push(n)});
save();saveSubs();fillSubjects();renderManage();render(false);msg("Imported "+arr.length+(arr.length===1?" task.":" tasks.")+" Tasks and subjects with the same ID were updated.")}
catch(e){msg("That file could not be read. Choose a JSON file exported from StudyFlow.")}inp.value=""};
r.onerror=function(){msg("That file could not be read.")};r.readAsText(f)};
function aiBtns(t){return'<div class="aih"><button class="aib" type="button" data-ax="explain" data-id="'+t.id+'">'+ic("spark")+'Explain This</button><button class="aib" type="button" data-ax="quiz" data-id="'+t.id+'">'+ic("list")+'Make a Quiz</button><button class="aib" type="button" data-ax="sum" data-id="'+t.id+'">'+ic("edit")+'Summarize My Notes</button></div>'}
/* ================= AI STUDY ASSISTANT ================= */
P.spark="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z";
P.send="M22 2L11 13M22 2l-7 20-4-9-9-4z";
var KAI="sf-ai-v1",KPLAN="sf-plan-v1",MINSUF=2;
var A={mode:"online",min:120},plan=null,planDraft=null,chat=[],busy=false,reqId=0,sreq=0,wl=null,eng=null,engP=null,engId="",engState="idle",engPct=0,engTxt="",qa=null;
var ALIAS={s1:["english","eng","effcom","oral comm"],s2:["filipino","fil","komunikasyon"],s3:["science","sci","gen sci"],s4:["math","maths","gen math","genmath"],s5:["lcs","career","life skills"],s6:["history","kasaysayan","ap","araling panlipunan"],s7:["css","computer","ict","tvl","servicing"]};
var DEFMIN={"Homework":30,"Assignment":45,"Quiz":40,"Performance Task":60,"Written Work":45,"Project":90,"Group Activity":60,"Exam":60,"Hands-on Activity":60,"Competency Assessment":45};
var WD={mon:1,monday:1,lunes:1,tue:2,tues:2,tuesday:2,martes:2,wed:3,weds:3,wednesday:3,miyerkules:3,miyerkoles:3,thu:4,thur:4,thurs:4,thursday:4,huwebes:4,fri:5,friday:5,biyernes:5,sat:6,saturday:6,sabado:6,sun:0,sunday:0};
var MO={jan:1,january:1,enero:1,feb:2,february:2,pebrero:2,mar:3,march:3,marso:3,apr:4,april:4,abril:4,may:5,mayo:5,jun:6,june:6,hunyo:6,jul:7,july:7,hulyo:7,aug:8,august:8,agosto:8,sep:9,sept:9,september:9,setyembre:9,oct:10,october:10,oktubre:10,nov:11,november:11,nobyembre:11,dec:12,december:12,disyembre:12};
var GREET="Hey! I'm your StudyFlow AI. Ready to make studying easier? Ask me anything about your assignments, grades, or subjects.";
var DISC="AI can make mistakes. Always verify important academic information.";

/*PURE-START*/
function clip(s,n){s=String(s==null?"":s).replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n-1)+"…":s}
function fmtMin(m){m=Math.round(m);return m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+(m%60)+" min":"")}
function wdl(s){return parse(s).toLocaleDateString("en-US",{weekday:"long"})}
function relT(s){var d=dd(s);return d<0?"overdue by "+(-d)+(d===-1?" day":" days"):d===0?"due today":d===1?"due tomorrow":"due in "+d+" days"}
function tzName(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"local time"}catch(e){return"local time"}}
function weekBounds(){var m=mondayOf(new Date());return[iso(m),iso(addDays(m,6))]}
function mkErr(code,msg){var e=new Error(msg);e.code=code;return e}
function parseJSON(raw){
 var s=String(raw||"").replace(/```(?:json)?/gi,"").trim(),a=s.indexOf("{"),b=s.lastIndexOf("}"),a2=s.indexOf("["),b2=s.lastIndexOf("]");
 var tries=[];if(a>=0&&b>a)tries.push(s.slice(a,b+1));if(a2>=0&&b2>a2)tries.push(s.slice(a2,b2+1));
 for(var i=0;i<tries.length;i++){var c=tries[i];
  try{return JSON.parse(c)}catch(e){try{return JSON.parse(c.replace(/,\s*([}\]])/g,"$1"))}catch(e2){}}}
 return null}
function n1(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim()}
var STOP=["and","ng","at","sa","of","the","nc","ii","ang","mga"];
function ntoks(s){return n1(s).split(" ").filter(function(w){return w.length>=2&&STOP.indexOf(w)<0})}
function hasPhrase(hay,ph){return(" "+hay+" ").indexOf(" "+ph+" ")>=0}
function subjScore(s,q){
 if(!q)return 0;
 var nm=n1(s.name),fl=n1(s.full||"");
 if(q===nm||(fl&&q===fl))return 100;
 var al=(ALIAS[s.id]||[]).map(n1);
 if(al.indexOf(q)>=0)return 90;
 var qt=q.split(" ").filter(Boolean),nt=ntoks(s.name).concat(ntoks(s.full||""));
 if(!qt.length)return 0;
 var all=qt.every(function(w){return w.length>=3&&nt.some(function(x){return x.indexOf(w)===0})});
 if(all)return 60+qt.length*5;
 var atoks=[];al.forEach(function(a){a.split(" ").forEach(function(w){if(atoks.indexOf(w)<0)atoks.push(w)})});
 if(qt.every(function(w){return atoks.indexOf(w)>=0}))return 70;
 return 0}
function scanScore(s,text){
 var t=n1(text);if(!t)return 0;
 var best=0;
 (ALIAS[s.id]||[]).forEach(function(a){a=n1(a);if(a.length>=3&&hasPhrase(t,a))best=Math.max(best,80)});
 [s.name,s.full||""].forEach(function(nm){nm=n1(nm);if(nm&&hasPhrase(t,nm))best=Math.max(best,95)});
 var words=t.split(" ").filter(function(w){return w.length>=4}),nt=ntoks(s.name).concat(ntoks(s.full||"")),cnt=0;
 words.forEach(function(w){if(nt.some(function(x){return x.indexOf(w)===0}))cnt++});
 if(cnt)best=Math.max(best,40+cnt*10);
 return best}
function subjCandidates(ai,text){
 var q=n1(ai),sc=[];
 if(q){sc=subjects.map(function(s){return{s:s,v:subjScore(s,q)}})}
 var top=sc.reduce(function(m,x){return Math.max(m,x.v)},0);
 if(top<50){sc=subjects.map(function(s){return{s:s,v:scanScore(s,text)}});top=sc.reduce(function(m,x){return Math.max(m,x.v)},0)}
 if(top<50)return[];
 return sc.filter(function(x){return x.v===top}).map(function(x){return x.s})}
function guessType(text,cs){
 var l=n1(text);
 if(/\bperformance task\b|\bpt\b/.test(l))return"Performance Task";
 if(cs&&/\bhands on\b/.test(l))return"Hands-on Activity";
 if(cs&&/\bcompetency\b/.test(l))return"Competency Assessment";
 if(/\bquiz/.test(l))return"Quiz";
 if(/\b(exam|test|periodical|long test)\b/.test(l))return"Exam";
 if(/\bproject\b/.test(l))return"Project";
 if(/\bgroup\b/.test(l))return"Group Activity";
 if(/\b(essay|written|reflection|report|sanaysay)\b/.test(l))return"Written Work";
 if(/\bassignment\b/.test(l))return"Assignment";
 if(/\bhomework\b|\bpagsasanay\b/.test(l))return"Homework";
 return null}
function guessPrio(text){
 var l=n1(text);
 if(!/prio|urgent|important|mataas|mababa|katamtaman|asap/.test(l))return{p:null,mentioned:false};
 if(/\bhigh\b.{0,14}prio|prio\w*\W+(is\s+|level\s+)?high|\burgent\b|\bmataas\b|\basap\b|\bimportant\b/.test(l))return{p:"High",mentioned:true};
 if(/\blow\b.{0,14}prio|prio\w*\W+(is\s+|level\s+)?low|\bmababa\b/.test(l))return{p:"Low",mentioned:true};
 if(/\b(medium|mid|normal|katamtaman)\b.{0,14}prio|prio\w*\W+(is\s+)?(medium|normal)|\bkatamtaman\b/.test(l))return{p:"Medium",mentioned:true};
 return{p:null,mentioned:true}}
function validISO(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;var d=parse(s);return iso(d)===s}
function resolveDate(text){
 var s=" "+String(text||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[,;]/g," ").replace(/\s+/g," ")+" ";
 var td=new Date();td.setHours(0,0,0,0);
 var m,yr=td.getFullYear();
 function build(y,mo,dy,explicit){var d=new Date(y,mo-1,dy);if(d.getMonth()!==mo-1||d.getDate()!==dy)return null;
  if(!explicit&&d<td){var d2=new Date(y+1,mo-1,dy);if(d2.getMonth()===mo-1)return{date:iso(d2),note:"That date has already passed this year, so I used next year."}}
  return{date:iso(d)}}
 if(m=/\b(\d{4})-(\d{2})-(\d{2})\b/.exec(s)){var r0=build(+m[1],+m[2],+m[3],true);if(r0)return r0}
 if(/\b(day after tomorrow|samakalawa)\b/.test(s))return{date:iso(addDays(td,2))};
 if(/\b(today|ngayon|ngayong araw|tonight)\b/.test(s))return{date:iso(td)};
 if(/\b(tomorrow|tmrw|tomorow|bukas)\b/.test(s))return{date:iso(addDays(td,1))};
 if(m=/\bin (\d{1,2}) (day|days|week|weeks)\b/.exec(s))return{date:iso(addDays(td,+m[1]*(m[2].charAt(0)==="w"?7:1)))};
 if(m=/\bsa loob ng (\d{1,2}) (araw|linggo)\b/.exec(s))return{date:iso(addDays(td,+m[1]*(m[2]==="linggo"?7:1)))};
 var mre="(jan|january|enero|feb|february|pebrero|mar|march|marso|apr|april|abril|may|mayo|jun|june|hunyo|jul|july|hulyo|aug|august|agosto|sep|sept|september|setyembre|oct|october|oktubre|nov|november|nobyembre|dec|december|disyembre)";
 var a=new RegExp("\\b"+mre+"\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+(\\d{4}))?\\b").exec(s);
 var b=new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?"+mre+"\\b(?:\\s+(\\d{4}))?").exec(s);
 if(a){var ra=build(a[3]?+a[3]:yr,MO[a[1]],+a[2],!!a[3]);if(ra)return ra}
 if(b){var rb=build(b[3]?+b[3]:yr,MO[b[2]],+b[1],!!b[3]);if(rb)return rb}
 if(m=/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(s)){
  var x=+m[1],y=+m[2],yy=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):yr,ex=!!m[3],c=[];
  if(x>12&&y<=12)c.push(build(yy,y,x,ex));else if(y>12&&x<=12)c.push(build(yy,x,y,ex));
  else if(x<=12&&y<=12){c.push(build(yy,x,y,ex));if(x!==y)c.push(build(yy,y,x,ex))}
  c=c.filter(Boolean);
  if(c.length===1)return c[0];
  if(c.length>1)return{opts:c.map(function(z){return z.date}),msg:"Is "+m[0]+" month/day or day/month?"}}
 var wre=new RegExp("\\b(?:(next|this|coming|susunod na)\\s+)?("+Object.keys(WD).sort(function(p,q){return q.length-p.length}).join("|")+")\\b");
 if(m=wre.exec(s)){
  var tdow=WD[m[2]],q=m[1],mon=mondayOf(td),thisW=addDays(mon,(tdow+6)%7),nextW=addDays(thisW,7),nm=wdl(iso(thisW));
  if(q==="next"||q==="susunod na"){
   if(thisW>=td)return{opts:[iso(thisW),iso(nextW)],msg:"“Next "+nm+"” could mean this week’s "+nm+" or next week’s. Which one?"};
   return{date:iso(nextW)}}
  var ahead=(tdow-td.getDay()+7)%7;
  if(ahead===0)return{opts:[iso(td),iso(addDays(td,7))],msg:"Today is "+nm+". Did you mean today or next "+nm+"?"};
  return{date:iso(addDays(td,ahead))}}
 if(/\b(next week|susunod na linggo)\b/.test(s)){var nmn=addDays(mondayOf(td),7);return{opts:[0,1,2,3,4].map(function(i){return iso(addDays(nmn,i))}),msg:"Which day next week?"}}
 return null}
function subStats(){
 return subjects.map(function(s){
  var all=tasks.filter(function(t){return t.sid===s.id}),g=[],ng=0;
  all.forEach(function(t){var p=pct(t);if(p!=null)g.push({p:p,k:t.doneAt||t.due});else if(t.done)ng++});
  var avg=g.length?g.reduce(function(a,x){return a+x.p},0)/g.length:null;
  var status=g.length<MINSUF?"insufficient":(avg<passing?"below":"ok");
  g.sort(function(a,b){return a.k.localeCompare(b.k)});
  var trend=null;
  if(g.length>=4){var h=Math.floor(g.length/2),f=g.slice(0,h),l=g.slice(g.length-h),av=function(a){return a.reduce(function(x,y){return x+y.p},0)/a.length},dl=av(l)-av(f);trend=dl>3?"improving":dl<-3?"slipping":"steady"}
  return{s:s,open:all.filter(function(t){return !t.done}).length,g:g,avg:avg,status:status,ng:ng,trend:trend}})}
function stText(x){return x.status==="below"?"BELOW the passing grade":x.status==="ok"?"at or above the passing grade":"not enough graded tasks to rate (needs "+MINSUF+")"}
function effort(t){
 var base=t.est||DEFMIN[t.type]||30,n=t.steps.length,m=base;
 if(n){var rem=t.steps.filter(function(s){return !s.d}).length;m=base*Math.max(rem/n,.2)}
 return{min:Math.max(15,Math.round(m/5)*5),guess:!t.est}}
function planReason(t,di,j,hi,k,s,over){
 var a=di<0?"Overdue by "+(-di)+(di===-1?" day":" days"):di===0?"Due today":di===1?"Due tomorrow":"Due "+fmt(t.due);
 if(t.priority==="High")a+=", high priority";
 var x;
 if(di<0)x="It is already late, so it goes first.";
 else if(over)x="This day is over your time limit. Consider shortening other work or adding study time.";
 else if(di<=1)x="The deadline is very close, so it comes early.";
 else if(j<hi-1)x="Placed early to leave a buffer before the deadline.";
 else x="Placed here to keep each day's workload balanced.";
 if(s.n>1)x+=" Part "+(k+1)+" of "+s.n+": a long task split into shorter sessions.";
 if(/Quiz|Exam/.test(t.type))x+=" Short reviews beat cramming.";
 if(s.e.guess)x+=" Time is a default guess for "+t.type+" (no estimate saved).";
 return a+". "+x}
function buildPlan(cap){
 var days=[],i;
 for(i=0;i<7;i++)days.push({date:iso(addDays(new Date(),i)),items:[],tot:0});
 var open=tasks.filter(function(t){return !t.done}).sort(function(a,b){return a.due.localeCompare(b.due)||PR[a.priority]-PR[b.priority]||String(a.title).localeCompare(b.title)});
 var inw=[],far=[],later=[];
 open.forEach(function(t){(dd(t.due)<=6?inw:far).push(t)});
 function sess(t){var e=effort(t),n=Math.max(1,Math.ceil(e.min/45)),len=Math.max(15,Math.round(e.min/n/5)*5);return{e:e,n:n,len:len}}
 function pick(t,lo,hi){
  var best=lo,bs=1e9,j;
  for(j=lo;j<=hi;j++){var d=days[j],same=0,sameT=0;
   d.items.forEach(function(x){if(t.sid&&x.sid===t.sid)same++;if(x.tid===t.id)sameT++});
   var sc=d.tot+same*20+sameT*45+j*.25;if(sc<bs){bs=sc;best=j}}
  return best}
 function item(t,s,k,j,di,hi,over,reason){
  return{tid:t.id,sid:t.sid,title:t.title,subj:sname(t.sid),hue:(subj(t.sid)||{}).hue,type:t.type,min:s.len,pri:t.priority,due:t.due,late:di<0,over:over,part:s.n>1?(k+1)+" of "+s.n:"",reason:reason,d:false}}
 inw.forEach(function(t){
  var di=dd(t.due),hi=Math.max(0,Math.min(6,di)),s=sess(t),prev=0,k;
  for(k=0;k<s.n;k++){
   var j=pick(t,prev,hi),over=days[j].tot+s.len>cap;
   days[j].tot+=s.len;
   days[j].items.push(item(t,s,k,j,di,hi,over,planReason(t,di,j,hi,k,s,over)));
   prev=j}});
 far.forEach(function(t){
  var di=dd(t.due),s=sess(t);
  if(di<=14){
   var bj=-1,bt=1e9,j;for(j=0;j<7;j++){if(days[j].tot<bt){bt=days[j].tot;bj=j}}
   if(bj>=0&&bt+s.len<=cap){
    days[bj].tot+=s.len;
    var it=item(t,{n:1,len:s.len,e:s.e},0,bj,di,bj,false,"Due "+fmt(t.due)+", after this week. A short head start because you have spare time.");
    days[bj].items.push(it);return}}
  later.push({title:t.title,due:t.due,subj:sname(t.sid)})});
 days.forEach(function(d){d.items.sort(function(a,b){return a.due.localeCompare(b.due)||PR[a.pri]-PR[b.pri]})});
 var total=days.reduce(function(a,d){return a+d.tot},0),cnt=days.reduce(function(a,d){return a+d.items.length},0);
 return{made:today(),cap:cap,days:days.map(function(d){return{date:d.date,items:d.items}}),later:later,total:total,count:cnt,late:inw.filter(function(t){return dd(t.due)<0}).length}}
/*PURE-END*/

/* ---- storage ---- */
function saveA(){try{localStorage.setItem(KAI,JSON.stringify(A))}catch(e){}}
function savePlan(){try{if(plan)localStorage.setItem(KPLAN,JSON.stringify(plan));else localStorage.removeItem(KPLAN)}catch(e){}}
function loadA(){
 try{var o=JSON.parse(localStorage.getItem(KAI)||"null");if(o&&typeof o==="object"){if(o.mode==="offline")A.mode="offline";var m=+o.min;if(m>=15&&m<=720)A.min=Math.round(m)}}catch(e){}
 try{var p=JSON.parse(localStorage.getItem(KPLAN)||"null");if(p&&Array.isArray(p.days)&&p.cap)plan=p}catch(e){}
 chat=[{r:"a",t:GREET,greet:true}]}

/* ---- markdown-lite ---- */
function md(s){
 s=String(s==null?"":s).replace(/\r/g,"");
 var out=[],lst=null;
 function close(){if(lst){out.push("</"+lst+">");lst=null}}
 function inl(x){return esc(x).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>")}
 s.split("\n").forEach(function(l){
  var m;
  if(m=/^\s*#{1,4}\s+(.*)$/.exec(l)){close();out.push("<h4>"+inl(m[1])+"</h4>")}
  else if(m=/^\s*[-*•]\s+(.*)$/.exec(l)){if(lst!=="ul"){close();out.push("<ul>");lst="ul"}out.push("<li>"+inl(m[1])+"</li>")}
  else if(m=/^\s*\d+[.)]\s+(.*)$/.exec(l)){if(lst!=="ol"){close();out.push("<ol>");lst="ol"}out.push("<li>"+inl(m[1])+"</li>")}
  else if(!l.trim()){close()}
  else{close();out.push("<p>"+inl(l)+"</p>")}});
 close();return out.join("")}

/* ---- context (read-only snapshot, only what the request needs) ---- */
function tline(t,nl){
 var sd=t.steps.filter(function(s){return s.d}).length;
 return"- "+clip(t.title,90)+" | "+(sname(t.sid)||"no subject")+" | "+t.type+" | due "+t.due+" ("+wdl(t.due).slice(0,3)+", "+relT(t.due)+") | priority "+t.priority+(t.est?" | est. "+t.est+" min":"")+(t.steps.length?" | steps done "+sd+"/"+t.steps.length:"")+(nl&&t.notes?' | notes: "'+clip(t.notes,nl)+'"':"")}
function aiContext(small){
 var td=today(),wb=weekBounds(),open=tasks.filter(function(t){return !t.done}).sort(function(a,b){return a.due.localeCompare(b.due)||PR[a.priority]-PR[b.priority]}),
  maxO=small?14:40,nl=small?90:220,L=[],ss=subStats();
 L.push("Today is "+wdl(td)+" "+td+" (timezone "+tzName()+"). Current school week: Mon "+wb[0]+" to Sun "+wb[1]+".");
 L.push("Passing grade: "+fmtN(passing)+"%. All grades are percentages from recorded score / maximum score. A subject needs at least "+MINSUF+" graded tasks to be rated.");
 L.push("SUBJECTS ("+ss.length+"):");
 if(!ss.length)L.push("- none");
 ss.forEach(function(x){L.push("- "+x.s.name+(x.s.full?" ("+x.s.full+")":"")+" | unfinished tasks: "+x.open+" | graded tasks: "+x.g.length+" | average: "+(x.avg==null?"no grades recorded":fmtP(x.avg))+" | status: "+stText(x)+(x.ng?" | completed tasks with no score: "+x.ng:""))});
 L.push("UNFINISHED TASKS ("+open.length+(open.length>maxO?", showing the first "+maxO+" by due date":"")+"):");
 if(!open.length)L.push("- none");
 open.slice(0,maxO).forEach(function(t){L.push(tline(t,nl))});
 var od=open.filter(function(t){return t.due<td});
 L.push("OVERDUE ("+od.length+"): "+(od.length?od.slice(0,10).map(function(t){return clip(t.title,60)+" (due "+t.due+")"}).join("; "):"none"));
 var wk=open.filter(function(t){return t.due>=wb[0]&&t.due<=wb[1]});
 L.push("UNFINISHED AND DUE THIS WEEK ("+wk.length+"): "+(wk.length?wk.map(function(t){return clip(t.title,60)+" ("+wdl(t.due).slice(0,3)+" "+t.due+")"}).join("; "):"none"));
 var qz=open.filter(function(t){return /Quiz|Exam/.test(t.type)});
 L.push("NEXT QUIZ OR EXAM: "+(qz.length?tline(qz[0],nl).slice(2):"none recorded"));
 var gr=tasks.filter(function(t){return pct(t)!=null}).sort(function(a,b){return(b.doneAt||b.due).localeCompare(a.doneAt||a.due)}).slice(0,small?8:25);
 L.push("RECENT GRADED TASKS ("+gr.length+"):");
 if(!gr.length)L.push("- none");
 gr.forEach(function(t){L.push("- "+clip(t.title,60)+" | "+(sname(t.sid)||"no subject")+" | "+fmtN(t.score)+"/"+fmtN(t.max||100)+" = "+fmtP(pct(t)))});
 return L.join("\n")}
function langHint(){
 for(var i=chat.length-1;i>=0;i--)if(chat[i].r==="u"&&chat[i].t)return'Reply in the same language as this sample of the student\'s own writing (English, Filipino, or Taglish): "'+clip(chat[i].t,100)+'".';
 return"Reply in English."}
function sysChat(){
 var small=A.mode==="offline";
 return"You are StudyFlow AI, a friendly personal study tutor inside the StudyFlow homework planner.\nRULES:\n1. Use ONLY the STUDENT DATA below for anything about assignments, deadlines, grades, subjects, notes or progress. Never invent or guess any of them. If something is not in the data, say plainly that it isn't recorded.\n2. Averages and counts in the data are already calculated. Quote them; do not recalculate. A subject marked \"not enough graded tasks\" must not be called good or bad.\n3. You are read-only. You cannot add, edit, delete or complete tasks, or change grades or deadlines. If asked to, explain how to do it in the app (the + button, the Tasks tab, AI Quick Add, or Plan My Week) and that the student must confirm.\n4. Reply in the same language as the student's last message (English, Filipino, or Taglish).\n5. Be concise, warm and practical. Use short lists. Never guarantee future grades.\n6. For \"what should I do first\" rank by: overdue, nearest due date, High priority, then estimated effort, and explain briefly.\n7. If asked to help prepare for a quiz, use the quiz or exam in the data and its notes; if notes are missing, say so and suggest adding notes.\n\nSTUDENT DATA (read-only snapshot, "+(small?"shortened":"full")+"):\n"+aiContext(small)}

/* ---- errors ---- */
function errInfo(e){
 var code=(e&&(e.code||(e.error&&e.error.code)))||"",m="";
 if(e){if(typeof e==="string")m=e;else m=e.message||(e.error&&(typeof e.error==="string"?e.error:e.error.message))||e.msg||""}
 if(typeof m!=="string")m="";
 if(typeof code!=="string")code=String(code);
 if(["busy","net","noload","empty","nogpu","nomodel","gpufail","fmt","off"].indexOf(code)>=0&&m)return m;
 var l=(code+" "+m).toLowerCase();
 if(/out of memory|oom|device.?lost|memory/.test(l))return"Your device ran out of memory while running the offline AI. Close other tabs or apps and try again, or switch to online mode.";
 if(/quotaexceeded|storage.*(full|quota)|no space/.test(l))return"This device doesn't have enough free storage to save the offline AI model. Free up some space, then press Retry.";
 if(/exit\(|program terminated|aborted\(|runtimeerror|unreachable|webgpu|gpu|shader|dxc|buffer|device.*limit|limit.*device|max.*binding/.test(l))return"Offline AI couldn't start on this device. Its graphics memory or driver stopped the model. Switch to online mode, or press Retry to try a smaller model.";
 if(/context.?window|too long|maximum context|token limit/.test(l))return"That request was too long for the AI model. Try a shorter question, or clear the chat and ask again.";
 if(/auth|sign.?in|log.?in|popup|cancel|closed|denied|unauthor|token_auth/.test(l))return"Puter sign-in was cancelled, blocked or not finished. Online AI needs a free Puter sign-in the first time. Allow pop-ups for this page, then press Retry.";
 if(/rate.?limit|quota|credit|insufficient|too many|\b429\b|usage limit/.test(l))return"The online AI service has hit a usage limit for now. Wait a bit and press Retry, or try again later.";
 if(/network|fetch|timeout|timed out|offline|unavailable|502|503|504|service|failed to load|load failed|import/.test(l))return"I couldn't reach the AI service. Check your connection and press Retry."+(A.mode==="offline"?" (Offline mode still needs a connection the first time, to download the engine and model.)":"");
 return m?"The AI ran into a problem: "+clip(m,200):"Something went wrong while contacting the AI. Please try again."}
function waitFor(fn,ms){return new Promise(function(res){var t0=Date.now();(function p(){if(fn())return res(true);if(Date.now()-t0>ms)return res(false);setTimeout(p,150)})()})}
async function ensurePuter(){
 if(window.puter&&puter.ai)return;
 if(await waitFor(function(){return window.puter&&puter.ai},window.__puterFail?0:5000))return;
 window.__puterFail=0;
 await new Promise(function(res){var s=document.createElement("script");s.src="https://js.puter.com/v2/";s.onload=res;s.onerror=res;document.head.appendChild(s);setTimeout(res,10000)});
 if(!(window.puter&&puter.ai)){window.__puterFail=1;updAI();throw mkErr("noload","Puter.js could not be loaded. Check your connection or any ad/script blocker, then press Retry.")}
 updAI()}
function textOf(r){
 if(r==null)return"";if(typeof r==="string")return r;
 var c=r.message&&r.message.content;
 if(typeof c==="string")return c;
 if(Array.isArray(c))return c.map(function(x){return typeof x==="string"?x:(x&&x.text)||""}).join("");
 if(typeof r.text==="string")return r.text;
 return""}
async function puterChat(messages,onText){
 if(navigator.onLine===false)throw mkErr("net","You appear to be offline. Connect to the internet to use online AI, or switch to offline mode (needs WebGPU).");
 await ensurePuter();
 var resp=await puter.ai.chat(messages,false,{stream:true}),acc="";
 if(resp&&typeof resp[Symbol.asyncIterator]==="function"){
  for await(var part of resp){var tx=part&&typeof part.text==="string"?part.text:(typeof part==="string"?part:"");if(tx){acc+=tx;if(onText)onText(acc)}}}
 else{acc=textOf(resp);if(onText)onText(acc)}
 if(!acc.trim())throw mkErr("empty","The AI sent back an empty answer. Please try again.");
 return acc}
async function gpuCheck(){
 if(!navigator.gpu)throw mkErr("nogpu","WebGPU isn't available in this browser or device, so offline AI can't run here. You can switch back to online mode.");
 var ad=null;try{ad=await navigator.gpu.requestAdapter()}catch(e){}
 if(!ad)throw mkErr("nogpu","This browser has WebGPU, but no compatible graphics adapter was found, so offline AI can't run on this device. You can switch back to online mode.");
 return ad}
var WL_VER="0.2.79",WL_URL="https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@"+WL_VER+"/+esm",KBAD="sf_wl_bad_"+WL_VER,KOK="sf_wl_ok_"+WL_VER,engFail="";
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function lowEnd(){return /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent||"")||(navigator.deviceMemory&&navigator.deviceMemory<=4)}
function modelName(id){return String(id||"").replace(/-MLC$/,"").replace(/-q\d.*$/,"").replace(/-Instruct/,"").replace(/-/g," ")}
function badIds(){var o=lsGet(KBAD,{}),now=Date.now(),r={};for(var k in o)if(now-o[k]<6048e5)r[k]=1;return r}
function markBad(id){var o=lsGet(KBAD,{});o[id]=Date.now();lsSet(KBAD,o)}
function pickModels(list,f16){
 /* Ordered candidates. Phones and low-memory devices start small; others start with the best quality model. */
 var bases=lowEnd()?["Qwen2.5-0.5B-Instruct","SmolLM2-360M-Instruct"]:["Qwen2.5-1.5B-Instruct","Llama-3.2-1B-Instruct","Qwen2.5-0.5B-Instruct","SmolLM2-360M-Instruct"],
  qs=f16?["q4f16_1","q4f32_1"]:["q4f32_1"],out=[],bad=badIds(),last=lsGet(KOK,"");
 bases.forEach(function(b){qs.forEach(function(q){var id=b+"-"+q+"-MLC";if(list.indexOf(id)>=0&&out.indexOf(id)<0)out.push(id)})});
 var ok=out.filter(function(x){return !bad[x]});
 if(!ok.length){lsSet(KBAD,{});ok=out}
 if(last&&ok.indexOf(last)>0){ok.splice(ok.indexOf(last),1);ok.unshift(last)}
 return ok}
function isNetErr(x){var l=String(x&&(x.message||x)||"").toLowerCase();return /networkerror|failed to fetch|load failed|network|timeout|timed out|err_internet|offline/.test(l)&&!/exit\(|abort/.test(l)}
async function loadEngine(){
 if(eng)return eng;
 if(engP)return engP;
 engP=(async function(){
  engState="loading";engPct=0;engTxt="Preparing…";engFail="";updAI();
  try{
   var ad=await gpuCheck(),f16=!!(ad.features&&ad.features.has&&ad.features.has("shader-f16"));
   engTxt="Loading the offline AI engine…";updAI();
   if(!wl){try{wl=await import(WL_URL)}catch(ie){throw mkErr("net","The offline AI engine couldn't be downloaded"+(navigator.onLine===false?" because you're offline. Connect once to download it.":". Check your connection and press Retry."))}}
   var list=((wl.prebuiltAppConfig&&wl.prebuiltAppConfig.model_list)||[]).map(function(x){return x.model_id}),cands=pickModels(list,f16);
   if(!cands.length)throw mkErr("nomodel","No small enough offline model is available in this version of WebLLM.");
   var lastErr=null,tried=0,ctx=lowEnd()?2048:4096;
   for(var i=0;i<cands.length&&tried<3;i++){
    var id=cands[i];engId=id;engPct=0;engTxt="Downloading "+modelName(id)+"…";updAI();
    try{
     var lastUp=0,gotProg=false,cfg={initProgressCallback:function(p){gotProg=true;engPct=p&&p.progress||0;engTxt=(p&&p.text)||"";var n=Date.now();if(n-lastUp>250){lastUp=n;updAI()}}},co={context_window_size:ctx},e=null;
     if(wl.CreateWebWorkerMLCEngine&&window.Worker){
      var w=null;
      try{
       w=new Worker("wl-worker.js",{type:"module"});
       var dead=new Promise(function(_,rej){w.addEventListener("error",function(ev){rej(mkErr(gotProg?"wkcrash":"noworker","worker"))},{once:true})});
       e=await Promise.race([wl.CreateWebWorkerMLCEngine(w,id,cfg,co),dead]);
      }catch(we){
       try{if(w)w.terminate()}catch(_){}
       if(!we||we.code!=="noworker")throw we; /* a real model failure: handled by the fallback chain */
       e=null /* module workers unsupported: use the main thread */
      }}
     if(!e)e=await wl.CreateMLCEngine(id,cfg,co);
     eng=e;engState="ready";lsSet(KOK,id);updAI();return e
    }catch(x){
     lastErr=x;
     if(isNetErr(x))throw x; /* a download problem, not a device problem: don't blame the model */
     tried++;markBad(id);
     try{await wl.deleteModelAllInfoInCache(id)}catch(_){} /* drop a possibly half-written or corrupt copy */
     engTxt="That model didn't start on this device. Trying a smaller one…";engPct=0;updAI()
    }}
   engFail="Offline AI couldn't start on this device. Its graphics memory or driver stopped the model"+(lastErr&&lastErr.message?" ("+clip(String(lastErr.message),80)+")":"")+". Online mode works on any device.";
   throw mkErr("gpufail",engFail)
  }catch(x){engState="error";engP=null;updAI();throw x}
 })();
 return engP}
async function wlChat(messages,onText,max){
 var e=await loadEngine();
 var chunks=await e.chat.completions.create({messages:messages,stream:true,temperature:.4,max_tokens:max||700}),acc="";
 for await(var ch of chunks){var d=ch.choices&&ch.choices[0]&&ch.choices[0].delta&&ch.choices[0].delta.content;if(d){acc+=d;if(onText)onText(acc)}}
 if(!acc.trim())throw mkErr("empty","The AI sent back an empty answer. Please try again.");
 return acc}
async function runAI(messages,onText,max){
 if(busy)throw mkErr("busy","The assistant is still working on another request. Please wait a moment.");
 busy=true;updAI();
 try{return A.mode==="offline"?await wlChat(messages,onText,max):await puterChat(messages,onText)}
 finally{busy=false;updAI();var b=$("csend");if(b)b.disabled=false}}

/* ---- status, mode, banner ---- */
function updAI(){
 var off=A.mode==="offline",cls="ok",tx;
 if(off){
  if(!navigator.gpu){cls="bad";tx="Offline AI · WebGPU unavailable"}
  else if(engState==="loading"){cls="warn";tx="Offline AI · loading "+modelName(engId)+" "+Math.round(engPct*100)+"%"}
  else if(engState==="ready"){cls="ok";tx="Offline AI · "+modelName(engId)+" ready"+(busy?" · thinking…":"")}
  else if(engState==="error"){cls="bad";tx="Offline AI · couldn't start on this device"}
  else{cls="warn";tx="Offline AI · model not loaded yet"}
 }else{
  if(navigator.onLine===false){cls="bad";tx="No connection · online AI unavailable"}
  else if(window.__puterFail&&!window.puter){cls="bad";tx="Online · Puter.js could not load"}
  else if(!window.puter){cls="warn";tx="Online · connecting to Puter AI…"}
  else{cls="ok";tx="Online · Puter AI"+(busy?" · thinking…":"")}}
 var p=$("aistat");
 if(p){p.className="pill-st "+cls;$("aistxt").textContent=tx;
  document.querySelectorAll("#modeseg [data-mode]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.mode===A.mode))});
  $("modeinfo").textContent=off?"Offline mode runs a small model ("+(engId?modelName(engId):(lowEnd()?"Qwen2.5 0.5B":"Qwen2.5 1.5B"))+") inside this browser with WebGPU. It needs a WebGPU-compatible browser and device, enough free memory, and a first-time download of roughly 0.4 to 1 GB. If a model doesn't start, a smaller one is tried automatically. Not every phone supports it. The first setup also needs an internet connection. After the model is loaded, your questions stay on this device.":"Online mode uses Puter.js (free, no API key). The first time, Puter may ask you to sign in with a free account. Your question and only the task, subject and grade details needed to answer it are sent to Puter's AI service.";
  var lm=$("loadmodel");lm.hidden=!(off&&navigator.gpu&&engState!=="ready"&&engState!=="loading");lm.textContent=engState==="error"?"Try again with a smaller model":"Download and load model";
  var mp=$("mprog");mp.hidden=!(off&&engState==="loading");
  if(!mp.hidden){$("mptxt").textContent=engTxt||"Loading…";$("mpbar").style.width=Math.round(engPct*100)+"%";mp.querySelector("[role=progressbar]").setAttribute("aria-valuenow",Math.round(engPct*100))}}
 var ro=$("runoff");if(ro){ro.setAttribute("aria-checked",String(off));$("gpuline").textContent=navigator.gpu?"WebGPU: detected. Your device may still not have enough memory for the model.":"WebGPU: not detected in this browser, so offline AI can't run here."}}
function showBanner(msg,retry,online){
 $("aibt").textContent=msg;$("aibr").hidden=!retry;$("aibo").hidden=!online;$("aibanner").hidden=false;
 $("aibr").onclick=function(){hideBanner();if(retry)retry()}}
function hideBanner(){$("aibanner").hidden=true}
function gpuBanner(){if(A.mode==="offline"&&!navigator.gpu)showBanner("Offline AI is selected, but WebGPU isn't available in this browser or device, so it can't run. Nothing was switched for you. You can go back to online mode.",null,true)}
function toOnline(){A.mode="online";saveA();hideBanner();updAI();toast("Switched to online mode.")}
function setMode(m){
 if(m===A.mode)return;
 if(m==="offline"){
  if(!navigator.gpu){showBanner("WebGPU isn't available in this browser or device, so offline AI can't run here. Online mode stays on.",null,false);updAI();return}
  askConfirm("Run AI offline? It runs a small model inside your browser using WebGPU. This needs a compatible browser and device, enough free memory, and a large first-time download (about 1 GB or more). Not every phone supports it. Switch anyway?","Use offline AI",function(){A.mode="offline";saveA();hideBanner();updAI();toast("Offline AI selected. The model downloads the first time you use it.")});
  return}
 A.mode="online";saveA();hideBanner();updAI();toast("Online AI selected.")}
async function loadModelClick(){
 hideBanner();
 try{await loadEngine();toast("Offline model ready.",null,"ok")}
 catch(e){showBanner(errInfo(e),loadModelClick,true)}}

/* ---- chat ---- */
function bub(m,i){
 var u=m.r==="u",body;
 if(m.typing)body='<span class="typing" role="status" aria-label="StudyFlow AI is typing"><i></i><i></i><i></i></span>';
 else if(m.err)body='<div class="eline">'+ic("alert")+'<span>'+esc(m.err)+'</span></div><div class="btns"><button class="btn sm pri" type="button" data-ax="cretry">Retry</button>'+(A.mode==="offline"?'<button class="btn sm" type="button" data-ax="toonline">Switch to online mode</button>':'')+'</div>';
 else body=u?'<p>'+esc(m.t).replace(/\n/g,"<br>")+'</p>':md(m.t);
 return'<div class="mr '+(u?'u':'a')+'" data-i="'+i+'">'+(u?'':'<span class="av">'+ic("spark")+'</span>')+'<div class="bub">'+body+'</div></div>'}
function renderChat(){var l=$("chatlog");l.innerHTML=chat.map(bub).join("");l.scrollTop=l.scrollHeight}
function pushMsg(m){chat.push(m);var l=$("chatlog");l.insertAdjacentHTML("beforeend",bub(m,chat.length-1).replace('class="mr ','class="mr in '));l.scrollTop=l.scrollHeight;return l.lastElementChild}
function renderSugs(){
 var gm=subjects.filter(function(s){return s.name==="General Mathematics"})[0]||subjects[0],
  q=["What's due this week?","What should I study first?","How am I doing in "+(gm?gm.name:"my subjects")+"?","Which subjects need improvement?","Help me prepare for my next quiz."];
 $("sugs").innerHTML=q.map(function(x){return'<button type="button" data-ax="sug">'+esc(x)+'</button>'}).join("")}
async function answer(){
 var my=++reqId,tm={r:"a",t:"",typing:true},el=pushMsg(tm),be=el.querySelector(".bub"),log=$("chatlog"),got=false,pend=false,lastT="";
 var hist=chat.filter(function(m){return !m.greet&&!m.typing&&!m.err&&m.t}).slice(-(A.mode==="offline"?4:10)),
  msgs=[{role:"system",content:sysChat()}].concat(hist.map(function(m){return{role:m.r==="u"?"user":"assistant",content:m.t}}));
 $("csend").disabled=true;
 function paint(){pend=false;if(my!==reqId)return;var near=log.scrollHeight-log.scrollTop-log.clientHeight<140;be.innerHTML=md(lastT);if(near)log.scrollTop=log.scrollHeight}
 try{
  var full=await runAI(msgs,function(t){if(my!==reqId)return;if(!got){got=true;tm.typing=false}lastT=t;tm.t=t;if(!pend){pend=true;setTimeout(function(){requestAnimationFrame(paint)},90)}});
  if(my!==reqId)return;
  tm.typing=false;tm.t=full;lastT=full;paint()
 }catch(e){
  if(my!==reqId)return;
  tm.typing=false;tm.t="";tm.err=errInfo(e);renderChat()}
 finally{$("csend").disabled=false}}
function sendChat(text){
 text=String(text||"").trim();if(!text)return false;
 if(busy){toast("Please wait for the current answer to finish.");return false}
 hideBanner();chat.push({r:"u",t:text});renderChat();answer();return true}
function askClear(){
 askConfirm("Clear this conversation? Your tasks, grades, notes and other saved data are not affected.","Clear chat",function(){reqId++;chat=[{r:"a",t:GREET,greet:true}];renderChat();$("csend").disabled=false;toast("Chat cleared.")})}
function autoGrow(){var t=$("cin");t.style.height="auto";t.style.height=Math.min(120,t.scrollHeight)+"px"}

/* ---- AI sheet ---- */
function openAI(title,html){
 sreq++;$("aititle").textContent=title;$("aibody").innerHTML=html;
 var s=$("aisheet");s.hidden=false;document.body.classList.add("lock");
 requestAnimationFrame(function(){s.classList.add("open")});$("aisx").focus({preventScroll:true})}
function closeAI(){
 sreq++;var s=$("aisheet");s.classList.remove("open");document.body.classList.remove("lock");
 setTimeout(function(){if(!s.classList.contains("open"))s.hidden=true},calm()?0:320)}
function loadingHTML(txt){return'<div class="typing" role="status" aria-label="'+esc(txt)+'"><i></i><i></i><i></i></div> <small>'+esc(txt)+'</small>'}
function showErr(el,e,retry){
 el.innerHTML='<div class="aierrbox" role="alert"><div class="eline">'+ic("alert")+'<span>'+esc(errInfo(e))+'</span></div><div class="btns"></div></div>';
 var bx=el.querySelector(".btns");
 if(retry){var r=document.createElement("button");r.type="button";r.className="btn sm pri";r.textContent="Retry";r.onclick=function(){retry()};bx.appendChild(r)}
 if(A.mode==="offline"){var o=document.createElement("button");o.type="button";o.className="btn sm";o.textContent="Switch to online mode";o.onclick=function(){toOnline();showErr(el,mkErr("off","Switched to online mode. Press Retry to try again."),retry)};bx.appendChild(o)}
 updAI()}
async function stream(el,msgs,retry,opt){
 opt=opt||{};var my=++sreq;
 el.innerHTML=loadingHTML(opt.label||(A.mode==="offline"&&engState!=="ready"?"Loading the offline model…":"Thinking…"));
 try{
  var lastP=0,full=await runAI(msgs,opt.quiet?null:function(t){var n=Date.now();if(n-lastP<140)return;lastP=n;if(my===sreq&&el.isConnected)el.innerHTML=md(t)},opt.max);
  if(my!==sreq)return null;
  if(!opt.quiet)el.innerHTML=md(full);
  return full
 }catch(e){if(my===sreq&&el.isConnected)showErr(el,e,retry);return null}}
function disc(){return'<p class="mute" style="font-size:.8rem;margin:14px 0 0">'+DISC+'</p>'}

/* ---- Plan My Week ---- */
function wd(s){return parse(s).toLocaleDateString(undefined,{weekday:"long"}).toUpperCase()}
function dotStyle(h){return h==null?"":' style="--sc:hsl('+h+' var(--sat) var(--lig))"'}
function planHTML(p,acc){
 var td=today();
 return p.days.map(function(d,di){
  var tot=d.items.reduce(function(a,x){return a+x.min},0),over=tot>p.cap;
  var h='<div class="pd glass"><div class="pdh"><h3>'+esc(wd(d.date))+(d.date===td?' · today':'')+'</h3><small>'+esc(fmt(d.date))+' · '+(tot?fmtMin(tot):'free')+' of '+fmtMin(p.cap)+'</small></div><div class="sp'+(over?' over':'')+'" aria-hidden="true"><i style="width:'+Math.min(100,tot/p.cap*100)+'%"></i></div>';
  if(!d.items.length)h+='<p class="none" style="padding:10px 0 2px">Nothing scheduled. Rest or catch up.</p>';
  d.items.forEach(function(x,k){
   var tk=find(x.tid),dn=x.d||(acc&&tk&&tk.done);
   h+='<div class="pit'+(dn?' dn':'')+'"><div class="pit1">'+(acc?'<button type="button" class="chk sm" data-ax="pdone" data-d="'+di+'" data-k="'+k+'" aria-pressed="'+!!x.d+'" aria-label="Mark this session done in the plan: '+esc(x.title)+'">'+CHK+'</button>':'')+'<b>'+esc(x.title)+'</b><span class="tag p-'+x.pri+'">'+x.pri+'</span><span class="tag">'+fmtMin(x.min)+'</span></div>'+
   '<div class="meta">'+(x.subj?'<span class="sj"><i class="dot"'+dotStyle(x.hue)+'></i>'+esc(x.subj)+'</span>':'')+'<span>'+esc(x.type)+'</span>'+(x.part?'<span>Session '+esc(x.part)+'</span>':'')+'<span class="due'+(x.late?' late':'')+'">'+(x.late?'Overdue, ':'')+'due '+esc(fmt(x.due))+'</span></div><div class="why">'+esc(x.reason)+'</div></div>'});
  return h+'</div>'}).join("")}
function openPlan(){
 var open=tasks.filter(function(t){return !t.done});
 if(!open.length){openAI("Plan My Week",'<div class="empty"><div class="eb">'+ic("check")+'</div><h3>Nothing to plan</h3><p>You have no unfinished tasks. Add some tasks first, then come back.</p></div>');return}
 openAI("Plan My Week","");showPlan(A.min,true)}
function showPlan(cap,withNote){
 planDraft=buildPlan(cap);var p=planDraft;
 var warn=[];
 if(p.late)warn.push(p.late+(p.late===1?" task is":" tasks are")+" overdue and scheduled first.");
 var ov=p.days.filter(function(d){return d.items.reduce(function(a,x){return a+x.min},0)>cap}).length;
 if(ov)warn.push(ov+(ov===1?" day goes":" days go")+" over your study time. Deadlines are tight, so consider adding time or asking for an extension.");
 var h='<p class="mute" style="margin:0 0 10px">Review the plan first. Nothing changes until you accept, and accepting never edits deadlines or task status.</p>'+
 '<div class="fg" style="grid-template-columns:1fr auto;align-items:end;margin-bottom:10px"><label class="fld">Study time you have each day (minutes)<input id="pmin" type="number" min="15" max="720" step="15" inputmode="numeric" value="'+cap+'"></label><button class="btn" type="button" data-ax="replan">Update plan</button></div><p class="err" id="e-pmin"></p>'+
 '<div class="aicoach"><b>'+p.count+(p.count===1?' session':' sessions')+' · '+fmtMin(p.total)+' over the next 7 days</b>'+(warn.length?'<div class="why" style="color:var(--warn)">'+warn.map(esc).join(" ")+'</div>':'')+'</div>'+
 '<div class="aicoach" style="margin-top:8px"><b>Tutor note</b><div class="aout" id="plannote" style="min-height:0;margin-top:6px"></div></div>'+
 planHTML(p,false);
 if(p.later.length)h+='<div class="pd glass"><h3>Not scheduled this week</h3><p class="why">These are due later or there was no spare time.</p>'+p.later.slice(0,8).map(function(x){return'<div class="pit"><b>'+esc(x.title)+'</b><div class="meta">'+(x.subj?'<span>'+esc(x.subj)+'</span>':'')+'<span>due '+esc(fmt(x.due))+'</span></div></div>'}).join("")+(p.later.length>8?'<p class="why">+'+(p.later.length-8)+' more</p>':'')+'</div>';
 h+='<div class="btns" style="margin-top:14px"><button class="btn pri" type="button" style="flex:1" data-ax="planok">Accept plan</button><button class="btn" type="button" data-ax="aiclose">Close</button></div>'+disc();
 $("aibody").innerHTML=h;
 if(withNote)planNote()}
function planNote(){
 var el=$("plannote");if(!el||!planDraft)return;
 var p=planDraft,lines=p.days.filter(function(d){return d.items.length}).map(function(d){return wdl(d.date)+" "+d.date+": "+d.items.map(function(x){return x.title+" ("+(x.subj||"no subject")+", "+x.min+" min, "+x.pri+" priority, due "+x.due+")"}).join("; ")}).join("\n");
 var msgs=[{role:"system",content:"You are StudyFlow AI, a warm study tutor. A study schedule was already built by the app. Write a short overview (at most 5 sentences) of this plan and give 2 practical study tips. Do not change the schedule, do not invent tasks, deadlines or grades, and refer only to the items listed. "+langHint()},
  {role:"user",content:"Today is "+wdl(today())+" "+today()+". Daily study time available: "+p.cap+" minutes.\nSCHEDULE:\n"+(lines||"nothing scheduled")+"\n"+(p.later.length?"NOT SCHEDULED (due later): "+p.later.slice(0,6).map(function(x){return x.title+" (due "+x.due+")"}).join("; "):"")}];
 stream(el,msgs,planNote,{max:350})}
function acceptPlan(){
 if(!planDraft)return;
 plan=JSON.parse(JSON.stringify(planDraft));plan.made=today();savePlan();rPlanBox();closeAI();toast("Plan saved. Your tasks were not changed.",null,"ok")}
function rPlanBox(){
 var b=$("planbox");
 if(!plan){b.innerHTML="";return}
 b.innerHTML='<div class="sh" style="margin-top:6px"><h3>Your study plan</h3><small>Accepted '+esc(fmt(plan.made))+'</small></div><p class="mute" style="margin:0 2px 4px;font-size:.85rem">Ticking a session only tracks this plan. It never changes your tasks, deadlines or grades.</p>'+planHTML(plan,true)+'<div class="btns" style="margin:12px 0"><button class="btn sm" type="button" data-ax="plandel">Discard plan</button></div>'}

/* ---- Study helpers ---- */
function taskFacts(t){
 return"Title: "+t.title+"\nSubject: "+(sname(t.sid)||"not set")+"\nType: "+t.type+"\nDue: "+t.due+" ("+relT(t.due)+")\nPriority: "+t.priority+(t.est?"\nEstimated study time: "+t.est+" min":"")+(t.steps.length?"\nSteps: "+t.steps.map(function(s){return(s.d?"[done] ":"[todo] ")+s.t}).join("; "):"")+"\nStudent notes: "+(t.notes?'"""\n'+clip(t.notes,A.mode==="offline"?900:2500)+'\n"""':"none saved")}
function helper(kind,id){
 var t=find(id);if(!t)return;
 if(kind==="explain")return doExplain(t);
 if(kind==="quiz")return openQuiz(t);
 return doSummary(t)}
function doExplain(t){
 openAI("Explain This",'<div class="meta" style="margin:0 0 10px"><b class="sj">'+esc(t.title)+'</b></div><div class="aout" id="aout"></div>'+disc());
 var msgs=[{role:"system",content:"You are StudyFlow AI, a friendly tutor for students. Explain the assignment in simple, student-friendly language. Use ONLY the facts given about the assignment. Do not invent requirements, rubrics, scores or deadlines. If the student has no notes saved, say so in one short sentence and explain from the title, subject and type only. "+langHint()+"\nFormat with these short headings: What it is asking, Key ideas to know, How to start (3 steps), One tip. Keep it under 220 words."},{role:"user",content:taskFacts(t)}];
 stream($("aout"),msgs,function(){doExplain(t)},{max:600})}
function doSummary(t){
 if(!String(t.notes||"").trim()){
  openAI("Summarize My Notes",'<div class="empty" style="padding:10px 0"><div class="eb">'+ic("edit")+'</div><h3>No notes to summarize yet</h3><p>“'+esc(t.title)+'” has no saved notes. Add your notes to the task first, then try again.</p><button class="btn pri" type="button" data-ax="editnotes" data-id="'+esc(t.id)+'">Add notes</button></div>');return}
 openAI("Summarize My Notes",'<div class="meta" style="margin:0 0 10px"><b class="sj">'+esc(t.title)+'</b></div><div class="aout" id="aout"></div>'+disc());
 var msgs=[{role:"system",content:"You are StudyFlow AI. Summarize ONLY the student's notes below. Never add facts, terms or examples that are not in the notes. "+langHint()+"\nUse exactly these four headings: Main ideas, Important terms, Key points, Short review notes. If a heading has nothing in the notes, write: Not mentioned in your notes. Be brief."},{role:"user",content:"Assignment: "+t.title+" ("+(sname(t.sid)||"no subject")+")\nNOTES:\n\"\"\"\n"+clip(t.notes,A.mode==="offline"?1200:3500)+"\n\"\"\""}];
 stream($("aout"),msgs,function(){doSummary(t)},{max:600})}
function openQuiz(t){
 qa=null;
 openAI("Make a Quiz",'<div class="meta" style="margin:0 0 6px"><b class="sj">'+esc(t.title)+'</b></div><p class="mute" style="margin:0 0 12px">'+(t.notes?"Questions will be based on your saved notes and this assignment.":"No notes are saved, so questions will be general for this subject and title and may not match your lessons. Add notes for a better quiz.")+'</p>'+
 '<div class="fg" style="grid-template-columns:1fr 1fr"><label class="fld">Difficulty<select id="qdiff"><option>Easy</option><option selected>Medium</option><option>Hard</option></select></label><label class="fld">Questions<select id="qn"><option>3</option><option selected>5</option><option>8</option></select></label></div><button class="btn pri" type="button" style="width:100%" data-ax="qgen" data-id="'+esc(t.id)+'">Generate quiz</button><div id="qbox" style="margin-top:14px"></div>'+disc())}
function quizMsgs(t,diff,n){
 return[{role:"system",content:"You write practice quizzes for students. Output ONLY one valid JSON object, with no markdown and no commentary."},
 {role:"user",content:"Write "+n+" multiple-choice practice questions at "+diff+" difficulty.\n"+taskFacts(t)+"\nRules: base the questions on the student notes when they exist; otherwise use widely taught, standard content for the subject and title. Exactly 4 options per question and exactly one correct option. Each explanation is 1 or 2 sentences. Write in the language of the notes or title (English or Filipino). Do not mention these rules.\nJSON shape: {\"questions\":[{\"q\":\"question\",\"options\":[\"A\",\"B\",\"C\",\"D\"],\"answer\":0,\"explanation\":\"why\"}]} where answer is the 0-based index of the correct option."}]}
function parseQuiz(raw){
 var j=parseJSON(raw);if(!j)return null;
 var arr=Array.isArray(j)?j:(j.questions||j.quiz||j.items);if(!Array.isArray(arr))return null;
 var out=[];
 arr.forEach(function(x){
  if(!x||typeof x.q!=="string"||!x.q.trim()||!Array.isArray(x.options))return;
  var o=x.options.map(function(v){return String(v==null?"":v).trim()}).filter(Boolean).slice(0,4);if(o.length<2)return;
  var a=x.answer;
  if(typeof a==="string"){var L="abcd".indexOf(a.trim().toLowerCase().charAt(0));var byText=o.indexOf(a.trim());a=/^[a-d]$/i.test(a.trim())?L:(byText>=0?byText:parseInt(a,10))}
  a=+a;if(!(a>=0&&a<o.length)||Math.floor(a)!==a)return;
  var ans=o[a],sh=o.slice();
  for(var i=sh.length-1;i>0;i--){var k=Math.floor(Math.random()*(i+1)),tmp=sh[i];sh[i]=sh[k];sh[k]=tmp}
  out.push({q:x.q.trim(),o:sh,a:sh.indexOf(ans),ex:String(x.explanation||"").trim()})});
 return out.length?out:null}
async function genQuiz(id){
 var t=find(id);if(!t)return;
 var diff=$("qdiff").value,n=+$("qn").value,box=$("qbox");
 qa=null;
 var raw=await stream(box,quizMsgs(t,diff,n),function(){genQuiz(id)},{quiet:true,max:1600,label:"Writing your quiz…"});
 if(raw==null)return;
 var qs=parseQuiz(raw);
 if(!qs){showErr(box,mkErr("fmt","The AI's quiz wasn't in a format I could read. Please press Retry."),function(){genQuiz(id)});return}
 qa={id:id,qs:qs,sel:qs.map(function(){return-1}),chk:false};renderQuiz()}
function renderQuiz(){
 var box=$("qbox");if(!qa||!box)return;
 var score=0;if(qa.chk)qa.qs.forEach(function(q,i){if(qa.sel[i]===q.a)score++});
 var h=(qa.chk?'<div class="aicoach" id="qscore"><b>You got '+score+' of '+qa.qs.length+' right.</b><div class="why">Review the explanations below, then try a new quiz.</div></div>':'<p class="mute" style="margin:0 0 8px">Pick an answer for each question. Answers stay hidden until you press Check.</p>');
 qa.qs.forEach(function(q,i){
  h+='<div class="qq"><b>'+(i+1)+'. '+esc(q.q)+'</b>'+q.o.map(function(o,j){
   var cls="qo";if(qa.chk){if(j===q.a)cls+=" right";else if(j===qa.sel[i])cls+=" wrong"}
   return'<button type="button" class="'+cls+'" data-ax="qopt" data-q="'+i+'" data-o="'+j+'" aria-pressed="'+(qa.sel[i]===j)+'"'+(qa.chk?' disabled':'')+'>'+String.fromCharCode(65+j)+'. '+esc(o)+'</button>'}).join("")+
  (qa.chk?'<div class="qex">'+(qa.sel[i]<0?'Skipped. ':qa.sel[i]===q.a?'Correct. ':'Not quite. ')+'The answer is '+String.fromCharCode(65+q.a)+'.'+(q.ex?' '+esc(q.ex):'')+'</div>':'')+'</div>'});
 h+='<div class="btns">'+(qa.chk?'':'<button class="btn pri" type="button" data-ax="qcheck">Check my answers</button>')+'<button class="btn" type="button" data-ax="quiz" data-id="'+esc(qa.id)+'">New quiz</button></div>';
 box.innerHTML=h;
 if(qa.chk){var s=$("qscore");if(s&&s.scrollIntoView)s.scrollIntoView({block:"start"})}}

/* ---- Grade Advisor ---- */
function openGrade(){
 var ss=subStats(),all=tasks.map(pct).filter(function(p){return p!=null}),ov=all.length?all.reduce(function(a,b){return a+b},0)/all.length:null;
 var h='<p class="mute" style="margin:0 0 10px">Passing grade: <b>'+fmtN(passing)+'%</b> (change it in Settings). A subject needs at least '+MINSUF+' graded tasks before it is rated.</p>'+
 '<div class="ov glass"><b'+(ov!=null&&ov<passing&&all.length>=MINSUF?' class="bad"':'')+'>'+(ov==null?'–':fmtP(ov))+'</b><div><h3>Overall average</h3><small>'+(ov==null?'No scores recorded yet. Add a score to a task to see your grades.':all.length+' graded '+(all.length===1?'task':'tasks'))+'</small></div></div>';
 if(!ss.length)h+='<p class="none">You have no subjects yet. Add some in Settings.</p>';
 ss.forEach(function(x){
  var tag=x.status==="below"?'<span class="below">Below passing</span>':x.status==="ok"?'<span class="tag st-done" style="margin-left:8px">On track</span>':'<span class="tag" style="margin-left:8px">'+(x.g.length?'Not enough grades yet':'No grades yet')+'</span>';
  h+='<div class="sg glass"'+st(x.s.id)+'><h3>'+esc(x.s.name)+tag+'</h3><div class="gs"><div><b'+(x.status==="below"?' class="bad"':'')+'>'+(x.avg==null?'–':fmtP(x.avg))+'</b><small>Average</small></div><div><b>'+x.g.length+'</b><small>Graded</small></div><div><b>'+x.ng+'</b><small>Done, no score</small></div><div><b style="font-size:.95rem">'+(x.trend?x.trend:'–')+'</b><small>Trend</small></div></div>'+
  (x.avg!=null?'<div class="gbar'+(x.status==="below"?' low':'')+'" aria-hidden="true"><i style="width:'+Math.max(2,Math.min(100,x.avg))+'%"></i><u style="left:'+Math.min(100,passing)+'%"></u></div>':'')+
  (x.g.length&&x.g.length<MINSUF?'<small>Needs '+(MINSUF-x.g.length)+' more graded task'+(MINSUF-x.g.length===1?'':'s')+' to be rated.</small>':'')+
  (x.trend==null&&x.g.length>=MINSUF?'<small>Trend appears after 4 graded tasks.</small>':'')+'</div>'});
 h+='<div class="btns" style="margin-top:14px"><button class="btn pri" type="button" style="flex:1" data-ax="advice">✦ Get advice from AI</button></div><div class="aout" id="aout" style="margin-top:12px"></div>'+disc();
 openAI("Grade Advisor",h)}
function doAdvice(){
 var ss=subStats(),lines=ss.map(function(x){return"- "+x.s.name+": graded tasks "+x.g.length+", average "+(x.avg==null?"none recorded":fmtP(x.avg))+", status: "+stText(x)+(x.trend?", trend: "+x.trend:"")+(x.ng?", completed tasks with no score: "+x.ng:"")+", unfinished tasks: "+x.open}).join("\n");
 var msgs=[{role:"system",content:"You are StudyFlow AI, an encouraging academic coach. Use ONLY the numbers given. Never invent grades or tasks, never rate a subject marked 'not enough graded tasks', and never guarantee future results. For each subject BELOW the passing grade give 2 or 3 concrete, practical steps. Mention subjects with no or few grades and suggest recording scores. Praise genuine strengths. End with one short encouraging line. Keep it under 250 words. "+langHint()},
  {role:"user",content:"Passing grade: "+fmtN(passing)+"%. Minimum graded tasks to rate a subject: "+MINSUF+".\n"+(lines||"No subjects.")}];
 stream($("aout"),msgs,doAdvice,{max:600})}

/* ---- AI Quick Add ---- */
function openQuick(){
 openAI("AI Quick Add",'<p class="mute" style="margin:0 0 10px">Describe a task in your own words (English, Filipino or Taglish). I will fill in a form for you to review. Nothing is saved until you press Confirm and Save.</p>'+
 '<form id="qaform" novalidate><label class="fld full">What do you need to do?<textarea id="qtext" maxlength="200" placeholder="e.g. Gen Math quiz on Friday"></textarea><span class="err" id="e-qtext"></span></label><div class="full qchips">'+["Gen Math quiz on Friday","Science project due next Monday, high priority","English essay due December 15"].map(function(x){return'<button type="button" class="chip" data-ax="qex">'+esc(x)+'</button>'}).join("")+'</div><div class="full btns"><button class="btn pri" type="submit" style="flex:1">'+ic("spark")+' Interpret</button></div></form><div class="aout" id="qout" style="margin-top:12px"></div>'+disc());
 setTimeout(function(){var t=$("qtext");if(t)t.focus({preventScroll:true})},60)}
function quickMsgs(text){
 var list=subjects.map(function(s){var al=ALIAS[s.id];return"- "+s.name+(s.full?" ("+s.full+")":"")+(al?" (also called: "+al.join(", ")+")":"")}).join("\n");
 return[{role:"system",content:"You turn a student's sentence into task details. Output ONLY one valid JSON object, no markdown, no commentary. Never guess: use null for anything not stated."},
 {role:"user",content:"Today is "+wdl(today())+" "+today()+" (timezone "+tzName()+").\nSentence: \""+clip(text,200)+"\"\nSubjects (answer with exactly one of these names, or null if unclear):\n"+(list||"- none")+"\nTypes (exactly one, or null): "+BASE.join(", ")+(subjects.some(function(s){return isCS(s.id)})?", Hands-on Activity, Competency Assessment":"")+"\nPriorities: High, Medium, Low (only if the student said one, otherwise null).\nJSON shape: {\"title\":\"short task title without the date\",\"subject\":null,\"type\":null,\"due_text\":\"the date words as written, or null\",\"due\":\"YYYY-MM-DD or null\",\"priority\":null}"}]}
async function interpretQuick(text){
 var out=$("qout");if(!out)return;
 var raw=await stream(out,quickMsgs(text),function(){interpretQuick(text)},{quiet:true,max:400,label:"Reading your sentence…"});
 if(raw==null)return;
 var j=parseJSON(raw);
 if(!j||typeof j!=="object"||Array.isArray(j)){showErr(out,mkErr("fmt","I couldn't read the AI's answer. Press Retry, or rephrase your sentence."),function(){interpretQuick(text)});return}
 showQuickForm(text,j)}
function showQuickForm(text,j){
 var notes=[],f={title:clip(j.title||"",120)||clip(text,120),sid:"",type:"Homework",due:"",prio:"Medium"};
 var cand=subjCandidates(j.subject,text);
 if(cand.length===1)f.sid=cand[0].id;
 else if(cand.length>1)notes.push({t:"subj",msg:"I found more than one possible subject. Which one did you mean?",o:cand.map(function(c){return{v:c.id,l:c.name}})});
 else notes.push({t:"",msg:"I couldn't match a subject from your list. Please choose one below, or leave it as “No subject”."});
 var dr=resolveDate(text);
 if(dr&&dr.date){f.due=dr.date;if(dr.note)notes.push({t:"",msg:dr.note})}
 else if(dr&&dr.opts)notes.push({t:"date",msg:dr.msg||"Which date did you mean?",o:dr.opts.map(function(d){return{v:d,l:wdl(d).slice(0,3)+", "+fmt(d).replace(/^\w+,\s*/,"")}})});
 else if(validISO(j.due)){f.due=j.due;notes.push({t:"",msg:"I read the date as "+fmt(j.due)+". Please check it."})}
 else notes.push({t:"",msg:"I couldn't find a due date in your sentence. Please pick one."});
 if(f.due&&f.due<today())notes.push({t:"",msg:"That due date is in the past. Is it right?"});
 var cs=isCS(f.sid),ty=guessType(text,cs);
 if(!ty&&ALLT.indexOf(j.type)>=0&&(cs||CST.indexOf(j.type)<0))ty=j.type;
 f.type=ty||"Homework";
 var gp=guessPrio(text),aip=PR[j.priority]!=null?j.priority:null;
 var pv=gp.p||(gp.mentioned?aip:null);
 if(pv)f.prio=pv;else notes.push({t:"",msg:"You didn't mention a priority, so I set Medium. Change it if needed."});
 var h='<div class="qnote" style="margin-bottom:10px">I understood: “'+esc(clip(text,200))+'”. Review and edit the details below.</div>'+
 notes.map(function(n){return'<div class="qnote" style="margin-bottom:8px"><div>'+esc(n.msg)+'</div>'+(n.o?'<div class="qchips">'+n.o.map(function(o){return'<button type="button" class="chip" data-ax="qpick" data-t="'+n.t+'" data-v="'+esc(o.v)+'">'+esc(o.l)+'</button>'}).join("")+'</div>':'')+'</div>'}).join("")+
 '<form id="qrform" novalidate><label class="fld full">Task title<input id="qtitle" maxlength="120"><span class="err" id="e-qtitle"></span></label>'+
 '<label class="fld">Subject<select id="qsubj"><option value="">No subject</option>'+subjects.map(function(s){return'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>'}).join("")+'</select></label>'+
 '<label class="fld">Type<select id="qtype"></select></label>'+
 '<label class="fld">Due date<input id="qdue" type="date"><span class="err" id="e-qdue"></span></label>'+
 '<label class="fld">Priority<select id="qprio"><option>Low</option><option>Medium</option><option>High</option></select></label>'+
 '<div class="full btns"><button class="btn pri" type="submit" style="flex:1">Confirm and Save</button><button class="btn" type="button" data-ax="aiclose">Cancel</button></div></form>'+disc();
 $("aibody").innerHTML=h;
 $("qtitle").value=f.title;$("qsubj").value=f.sid;qTypes(f.type);$("qdue").value=f.due;$("qprio").value=f.prio}
function qTypes(sel){
 var list=BASE.concat(isCS($("qsubj").value)?CST:[]);
 $("qtype").innerHTML=list.map(function(t){return'<option>'+t+'</option>'}).join("");
 $("qtype").value=list.indexOf(sel)>=0?sel:"Homework"}
function saveQuick(){
 var title=$("qtitle").value.trim(),due=$("qdue").value.trim(),bad=null;
 err("qtitle","");err("qdue","");
 if(!title){err("qtitle","Enter a title for the task.");bad="qtitle"}
 if(!validISO(due)){err("qdue","Pick a due date.");bad=bad||"qdue"}
 if(bad){$(bad).focus();return}
 var type=$("qtype").value;
 tasks.push({id:uid(),title:title,type:type,sid:$("qsubj").value,due:due,priority:$("qprio").value,repeat:"none",score:null,max:null,est:null,group:"",notes:"",steps:[],atts:[],done:false,spawned:false,doneAt:""});
 save();closeAI();render(false);toast("Task added",null,"ok")}

/* ---- view + events ---- */
function rAI(){
 updAI();renderSugs();renderChat();rPlanBox();gpuBanner()}
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-ax]");if(!b)return;
 var a=b.dataset.ax,d=b.dataset;
 try{
 switch(a){
  case"mode":return setMode(d.mode);
  case"plan":return openPlan();
  case"quick":return openQuick();
  case"grade":return openGrade();
  case"explain":case"quiz":case"sum":return helper(a,d.id);
  case"sug":return sendChat(b.textContent);
  case"clear":return askClear();
  case"cretry":if(busy)return toast("Please wait for the current answer to finish.");if(chat.length&&chat[chat.length-1].err)chat.pop();renderChat();return answer();
  case"toonline":return toOnline();
  case"aiclose":return closeAI();
  case"replan":var v=parseInt($("pmin").value,10);if(!(v>=15&&v<=720)){err("pmin","Enter minutes between 15 and 720.");return}err("pmin","");A.min=v;saveA();return showPlan(v,true);
  case"planok":return acceptPlan();
  case"plandel":return askConfirm("Discard your saved study plan? Your tasks are not affected.","Discard plan",function(){plan=null;savePlan();rPlanBox()});
  case"pdone":var it=plan&&plan.days[+d.d]&&plan.days[+d.d].items[+d.k];if(it){it.d=!it.d;savePlan();rPlanBox()}return;
  case"qgen":return genQuiz(d.id);
  case"qopt":if(qa&&!qa.chk){qa.sel[+d.q]=+d.o;b.parentNode.querySelectorAll(".qo").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))})}return;
  case"qcheck":if(qa){qa.chk=true;renderQuiz()}return;
  case"advice":return doAdvice();
  case"editnotes":closeAI();return openSheet(d.id);
  case"qex":$("qtext").value=b.textContent;$("qtext").focus();return;
  case"qpick":if(d.t==="subj"){$("qsubj").value=d.v;qTypes($("qtype").value)}else if(d.t==="date"){$("qdue").value=d.v}b.parentNode.querySelectorAll(".chip").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});return;
 }}catch(x){toast("Something went wrong with that AI action. The rest of StudyFlow is unaffected.")}});
document.addEventListener("submit",function(e){
 var id=e.target.id;
 if(id==="qaform"){e.preventDefault();var v=$("qtext").value.trim();if(!v){err("qtext","Type a sentence first.");return}err("qtext","");interpretQuick(v)}
 else if(id==="qrform"){e.preventDefault();saveQuick()}});
document.addEventListener("change",function(e){if(e.target.id==="qsubj")qTypes($("qtype").value)});
$("aisx").onclick=closeAI;
$("aisheet").addEventListener("click",function(e){if(e.target===this)closeAI()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("dlg").hidden&&!$("aisheet").hidden)closeAI()});
$("cform").addEventListener("submit",function(e){e.preventDefault();var v=$("cin").value;if(!v.trim())return;if(busy){toast("Please wait for the current answer to finish.");return}$("cin").value="";autoGrow();sendChat(v)});
$("cin").addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&matchMedia("(pointer:fine)").matches){e.preventDefault();$("cform").requestSubmit?$("cform").requestSubmit():$("csend").click()}});
$("cin").addEventListener("input",autoGrow);
$("aibo").onclick=toOnline;$("aibx").onclick=hideBanner;
$("loadmodel").onclick=loadModelClick;
$("runoff").onclick=function(){setMode(A.mode==="offline"?"online":"offline")};
window.addEventListener("online",updAI);window.addEventListener("offline",updAI);window.addEventListener("load",function(){updAI();setTimeout(updAI,3000)});
document.addEventListener("click",function(e){var b=e.target.closest("[data-aitask]");if(b)helper(b.dataset.aitask,b.dataset.id)});

/* ================= ATTACHMENTS, BACKUP, STORAGE ================= */
P.clip="M21 12.5l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8.3-8.3";
P.cam="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z";
P.vid="M23 7l-7 5 7 5zM3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z";
P.dl="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3";
P.up="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12";
var KPURGE="sf-purge-v1",ATT_WARN=200*1024*1024,rows=[],attBusy=false,ATTM={};
function hasS(){return !!window.SFS}
function normAtts(a){return hasS()&&Array.isArray(a)?a.map(SFS.cleanAtt).filter(Boolean):[]}
function szs(n){return hasS()?SFS.human(n):n+" B"}
function thHTML(a){
 var k=SFS.kind(a),lab=(SFS.ext(a.name)||"file").toUpperCase().slice(0,4);
 return '<span class="th" data-aid="'+esc(a.id)+'" data-k="'+k+'">'+(k==="image"||k==="video"?'':ic("clip"))+'<b>'+(k==="image"||k==="video"?'':esc(lab))+'</b></span>'}
function attsHTML(t){
 var L=t.atts||[];if(!L.length||!hasS())return"";
 return '<div class="atts" role="group" aria-label="Attachments">'+L.map(function(a,i){
  ATTM[a.id]=a;var k=SFS.kind(a),img=k==="image"||k==="video";
  return '<button type="button" class="att'+(img?' imgonly':'')+'" data-aopen="'+esc(t.id)+'" data-ai="'+i+'" aria-label="Open attachment '+esc(a.name)+', '+szs(a.size)+'">'+thHTML(a)+(img?'':'<span class="at"><span>'+esc(a.name)+'</span><small>'+szs(a.size)+'</small></span>')+'</button>'}).join("")+'</div>'}
function fileOfRow(id){var r=rows.filter(function(x){return x.a.id===id})[0];return r&&r.file?r.file:null}
function hydrateAtts(){
 if(!hasS())return;
 document.querySelectorAll(".th[data-aid]:not([data-h])").forEach(function(th){
  th.dataset.h="1";var id=th.dataset.aid,a=ATTM[id]||(rows.filter(function(x){return x.a.id===id})[0]||{}).a;if(!a)return;
  var f=fileOfRow(id);
  SFS.thumbURL(a,f).then(function(u){if(u&&th.isConnected){th.innerHTML='<img alt="" src="'+u+'">'}});
  if(!f){var host=th.closest(".att");SFS.hasFile(id).then(function(h){if(!h&&host&&host.isConnected){host.classList.add("gone");host.title="This file isn't stored on this device"}}).catch(function(){})}})}
function openAtts(t,i){
 if(!hasS()||!window.SFV)return;
 SFV.open((t.atts||[]).map(function(a){return Object.assign({},a)}),i)}

/* ---- sheet rows ---- */
function visRows(){return rows.filter(function(r){return !r.removed})}
function renderRows(){
 var box=$("alist");if(!box)return;
 var v=visRows();
 box.innerHTML=v.map(function(r,i){
  var a=r.a;
  var open=r.edit?'<div class="att">':'<button type="button" class="att" data-arv="'+i+'" aria-label="Preview '+esc(a.name)+'">',close=r.edit?'</div>':'</button>';
  return '<div class="arow'+(r.file?' new':'')+'">'+open+thHTML(a)+'<span class="at">'+(r.edit?'<input class="ren" data-arni="'+i+'" value="'+esc(a.name)+'" maxlength="120" aria-label="New file name">':'<span>'+esc(a.name)+'</span>')+'<small>'+szs(a.size)+(r.file?' · not saved yet':'')+'</small></span>'+close+
  '<div class="arb"><button type="button" class="ib" data-arn="'+i+'" aria-label="Rename '+esc(a.name)+'">'+ic("edit")+'</button><button type="button" class="ib" data-arm="'+i+'" aria-label="Remove '+esc(a.name)+'">'+ic("x")+'</button></div></div>'}).join("");
 hydrateAtts();
 var ed=box.querySelector(".ren");if(ed){ed.focus();ed.select()}}
function addFiles(list){
 if(!hasS()){err("att","File storage didn't load. Reload the page and try again.");return}
 err("att","");var warn=[],bad=[];
 [].slice.call(list||[]).forEach(function(f){
  if(!f||!f.size){bad.push((f&&f.name)||"file");return}
  var a=SFS.metaOf(f);if(f.size>ATT_WARN)warn.push(a.name+" ("+szs(f.size)+")");
  rows.push({a:a,file:f,removed:false,edit:false})});
 renderRows();
 var m=[];if(bad.length)m.push("Skipped empty or unreadable: "+bad.join(", ")+".");
 if(warn.length)m.push("Large file"+(warn.length>1?"s":"")+": "+warn.join(", ")+". This may be slow or fail on a low-memory phone.");
 if(m.length)err("att",m.join(" "))}
function saveAttFiles(wr){
 if(!wr.length)return Promise.resolve();
 var pg=$("aprog"),bar=$("aprogi"),tx=$("aprogt"),done=[],i=0;
 pg.hidden=false;
 function upd(){var p=Math.round(i/wr.length*100);bar.style.width=p+"%";pg.querySelector("[role=progressbar]").setAttribute("aria-valuenow",p);tx.textContent="Saving file "+Math.min(i+1,wr.length)+" of "+wr.length+"…"}
 upd();
 var chain=Promise.resolve();
 wr.forEach(function(r){chain=chain.then(function(){return SFS.putFile(r.a.id,r.file)}).then(function(){done.push(r.a.id);i++;upd()})});
 return chain.then(function(){pg.hidden=true;wr.forEach(function(r){r.file=null})},function(e){
  pg.hidden=true;return SFS.delFiles(done).catch(function(){}).then(function(){throw e})})}
/* tasks that are deleted keep their files until the undo window has closed */
function purgeList(){try{var a=JSON.parse(localStorage.getItem(KPURGE)||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function purgeAdd(ids){try{localStorage.setItem(KPURGE,JSON.stringify(purgeList().concat(ids)))}catch(e){}}
function purgeRun(){
 var ids=purgeList();if(!ids.length||!hasS())return;
 var used={};tasks.forEach(function(t){(t.atts||[]).forEach(function(a){used[a.id]=1})});
 var del=ids.filter(function(x){return !used[x]});
 SFS.delFiles(del).then(function(){try{localStorage.removeItem(KPURGE)}catch(e){}}).catch(function(){})}
function schedulePurge(ids){if(!ids.length)return;purgeAdd(ids);setTimeout(purgeRun,6500)}

$("a-files").onclick=function(){$("in-files").click()};
$("a-photo").onclick=function(){$("in-photo").click()};
$("a-video").onclick=function(){$("in-video").click()};
["in-files","in-photo","in-video"].forEach(function(i){$(i).onchange=function(){addFiles(this.files);this.value=""}});
$("alist").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;var d=b.dataset,v=visRows();
 if(d.arv!==undefined){if(e.target.closest(".ren"))return;var r=v[+d.arv];if(!r||r.edit)return;
  var items=v.map(function(x){return Object.assign({},x.a,x.file?{blob:x.file}:{})});SFV.open(items,+d.arv);return}
 if(d.arn!==undefined){var r2=v[+d.arn];if(!r2)return;v.forEach(function(x){x.edit=false});r2.edit=true;renderRows();return}
 if(d.arm!==undefined){var r3=v[+d.arm];if(!r3)return;r3.removed=true;r3.edit=false;renderRows();
  toast("Removed “"+r3.a.name+"”. It is deleted when you save.",function(){r3.removed=false;renderRows()})}});
function commitRename(inp){
 var r=visRows()[+inp.dataset.arni];if(!r)return;
 var n=SFS.safeName(inp.value);if(n)r.a.name=n;r.edit=false;renderRows()}
$("alist").addEventListener("keydown",function(e){
 var inp=e.target.closest(".ren");if(!inp)return;
 if(e.key==="Enter"){e.preventDefault();e.stopPropagation();commitRename(inp)}
 else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();var r=visRows()[+inp.dataset.arni];if(r)r.edit=false;renderRows()}
 else if(e.key===" "||e.key==="Spacebar")e.stopPropagation()});
$("alist").addEventListener("focusout",function(e){var inp=e.target.closest&&e.target.closest(".ren");if(inp&&inp.isConnected)setTimeout(function(){if(inp.isConnected&&document.activeElement!==inp)commitRename(inp)},0)});
(function(){
 var sh=$("sheet");
 sh.addEventListener("dragover",function(e){if(e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],"Files")>=0){e.preventDefault();sh.classList.add("dragover")}});
 sh.addEventListener("dragleave",function(e){if(e.target===sh)sh.classList.remove("dragover")});
 sh.addEventListener("drop",function(e){sh.classList.remove("dragover");if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){e.preventDefault();addFiles(e.dataTransfer.files)}});
 window.addEventListener("dragover",function(e){if(sh.hidden&&e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],"Files")>=0)e.preventDefault()});
 window.addEventListener("drop",function(e){if(sh.hidden)e.preventDefault()});
})();
document.addEventListener("click",function(e){var b=e.target.closest("[data-aopen]");if(!b)return;var t=find(b.dataset.aopen);if(t)openAtts(t,+b.dataset.ai)});

/* ---- settings: storage, backup, restore ---- */
function rStorage(){
 var u=$("stuse");if(!u)return;
 if(!hasS()){u.textContent="File storage didn't load.";return}
 SFS.estimate().then(function(e){
  if(e&&e.quota){var p=Math.min(100,e.usage/e.quota*100);u.textContent="Using "+szs(e.usage)+" of about "+szs(e.quota)+" available to StudyFlow.";$("stbar").hidden=false;$("stbari").style.width=Math.max(1,p)+"%"}
  else u.textContent="Storage details aren't available in this browser."});
 SFS.persisted().then(function(p){
  $("stpers").textContent=p?"Your data is protected from automatic clean-up.":(navigator.storage&&navigator.storage.persist?"Not protected yet. The browser may clear it if the device runs low on space.":"This browser can't protect storage. Make Full Backups regularly.");
  $("stpbtn").disabled=!!p||!(navigator.storage&&navigator.storage.persist);$("stpbtn").textContent=p?"Data protected":"Protect my data"})}
$("stpbtn").onclick=function(){SFS.persist().then(function(ok){rStorage();$("stpers").textContent=ok?"Your data is protected from automatic clean-up.":"The browser didn't grant protection (iPhone/iPad and some browsers decide on their own). Make Full Backups regularly."})};
function bm(t,cls){var m=$("bmsg");m.className="msg"+(cls?" "+cls:"");m.textContent=t}
function bp(p){var w=$("bprog");w.hidden=p==null;if(p!=null){var v=Math.round(p*100);$("bprogi").style.width=v+"%";w.setAttribute("aria-valuenow",v)}}
$("bkp").onclick=function(){
 if(!hasS())return bm("Backup tools didn't load. Reload the page and try again.","bad");
 var atts=[];tasks.forEach(function(t){(t.atts||[]).forEach(function(a){atts.push(a)})});
 var meta={app:"studyflow-backup",version:1,exported:today(),passing:passing,subjects:subjects,settings:S,tasks:tasks};
 bm("Preparing backup…");bp(0);$("bkp").disabled=true;
 SFS.backup(meta,atts,bp).then(function(r){
  var d=new Date();SFS.download(r.blob,"studyflow-backup-"+d.getFullYear()+"-"+SFS.pad(d.getMonth()+1)+"-"+SFS.pad(d.getDate())+".zip");
  bp(null);bm("Backup saved ("+szs(r.blob.size)+", "+tasks.length+" tasks, "+atts.length+" files)."+(r.missing.length?" Not included because the files weren't on this device: "+r.missing.join(", ")+".":""),r.missing.length?"bad":"good")
 }).catch(function(e){bp(null);bm((e&&e.message)||"The backup failed. Nothing was changed.","bad")}).then(function(){$("bkp").disabled=false})};
$("rst").onclick=function(){$("rstf").click()};
$("rstf").onchange=function(){
 var f=this.files[0],inp=this;if(!f)return;
 bm("Checking the backup…");bp(0);
 SFS.restoreRead(f,bp).then(function(r){
  bp(null);var j=r.data,n=j.tasks.length;
  bm("Backup is valid ("+n+" tasks, "+r.entries.length+" files). Confirm to restore, or choose another file.");
  askConfirm("Restore this backup? "+n+" tasks and "+r.entries.length+" files will be added. Tasks with the same ID are replaced. Everything else you have stays.","Restore",function(){
   bm("Restoring…");
   SFS.restoreWrite(r.entries).then(function(){
    if(Array.isArray(j.subjects))j.subjects.map(cleanSub).filter(Boolean).forEach(function(s){var i=subjects.findIndex(function(x){return x.id===s.id});if(i>=0)subjects[i]=s;else subjects.push(s)});
    if(typeof j.passing==="number"&&j.passing>=0&&j.passing<=100){passing=j.passing;try{localStorage.setItem(KP,String(passing))}catch(e){}$("pass").value=passing}
    if(j.settings&&typeof j.settings==="object"){if(j.settings.theme==="light"||j.settings.theme==="dark")S.theme=j.settings.theme;if(["aurora","ocean","orchid"].indexOf(j.settings.accent)>=0)S.accent=j.settings.accent;if(typeof j.settings.name==="string")S.name=j.settings.name.slice(0,30);S.calm=!!j.settings.calm;saveS()}
    var arr=j.tasks.map(norm).filter(Boolean);
    arr.forEach(function(t){var i=tasks.findIndex(function(x){return String(x.id)===String(t.id)});if(i>=0)tasks[i]=t;else tasks.push(t)});
    save();saveSubs();applyS();fillSubjects();renderManage();render(false);
    bm("Restored "+arr.length+(arr.length===1?" task":" tasks")+" and "+r.entries.length+(r.entries.length===1?" file":" files")+".","good")
   }).catch(function(e){bm(((e&&e.message)||"Restore failed")+" Nothing was changed.","bad")})})
 }).catch(function(e){bp(null);bm((e&&e.message)||"That file couldn't be restored. Nothing was changed.","bad")});
 inp.value=""};
if(hasS())purgeRun();

window.StudyFlowUploadBridge={
 aiMode:function(){return A.mode},
 extract:async function(contract,prompt){var out=await runAI([{role:"system",content:"You are a careful academic document extraction engine. Follow the JSON contract exactly. Do not guess deadlines. Return JSON only.\n"+contract},{role:"user",content:prompt}],null,A.mode==="offline"?900:5000);return out},
 addBatch:function(items){var batch="import_"+uid()+"_"+Math.random().toString(36).slice(2,8),before=tasks.slice(),beforeSubs=subjects.slice(),added=[];
  items.forEach(function(x){var sid="",course=String(x.course||"").trim();if(course){var match=subjects.filter(function(z){return z.name.toLowerCase()===course.toLowerCase()||(z.full||"").toLowerCase()===course.toLowerCase()})[0];if(match)sid=match.id;else{var hue=PRESET.filter(function(h){return !subjects.some(function(z){return z.hue===h})})[0];if(hue==null)hue=PRESET[subjects.length%PRESET.length];var ns={id:"c"+uid(),name:course.slice(0,40),hue:hue};subjects.push(ns);sid=ns.id}}
   var typ=ALLT.indexOf(x.type)>=0?x.type:"Homework",steps=(x.subtasks||[]).filter(function(z){return z&&typeof z==="object"&&z.title}).map(function(z){return{t:String(z.title).slice(0,80),d:false}});
   var effort=x.effort_range_hours&&x.effort_range_hours.max!=null?Math.round(+x.effort_range_hours.max*60):null;
   var notes=[x.original_title&&x.original_title!==x.title?"Original wording: "+x.original_title:"",x.source_ref&&x.source_ref.excerpt?"Source: "+x.source_ref.excerpt:"",x.source_ref&&x.source_ref.file_name?"Imported from: "+x.source_ref.file_name:"",x.raw_due_text?"Original deadline wording: "+x.raw_due_text:"",x.priority_reason?"Priority suggestion: "+x.priority_reason:""].filter(Boolean).join("\n");
   var t={id:uid(),title:String(x.title).slice(0,120),type:typ,sid:sid,due:x.due_date,priority:["High","Medium","Low"].indexOf(x.priority)>=0?x.priority:"Medium",repeat:"none",score:null,max:null,est:effort&&effort>0&&effort<=1440?effort:null,group:"",notes:notes,steps:steps,atts:[],done:false,spawned:false,doneAt:"",importBatch:batch,dueTime:x.due_time||"",sourceRef:x.source_ref||null};
   var n=norm(t);if(!n)throw new Error("A selected task could not be converted to the StudyFlow task format.");added.push(n)});
  try{tasks=before.concat(added);localStorage.setItem(KEY,JSON.stringify(tasks));localStorage.setItem(KS,JSON.stringify(subjects));renderManage();fillSubjects();render(false);return{batch:batch,count:added.length}}
  catch(e){tasks=before;subjects=beforeSubs;try{localStorage.setItem(KEY,JSON.stringify(before));localStorage.setItem(KS,JSON.stringify(beforeSubs))}catch(ignore){}throw new Error("Storage failed. No imported tasks were kept.")}},
 undoBatch:function(batch){var before=tasks.slice(),after=tasks.filter(function(t){return t.importBatch!==batch});try{localStorage.setItem(KEY,JSON.stringify(after));tasks=after;render(false)}catch(e){tasks=before;throw e}},
 toast:function(m,undo,k){toast(m,undo,k)}
};
var uploadBtn=$("upload-to-tasks");if(uploadBtn)uploadBtn.onclick=function(){if(window.StudyFlowUpload)window.StudyFlowUpload.open()};
document.querySelectorAll("[data-ic]").forEach(function(e){e.insertAdjacentHTML("afterbegin",ic(e.dataset.ic))});
document.querySelectorAll("#nav button").forEach(function(b,i){b.querySelector("svg").innerHTML='<path d="'+P[NAVI[i]]+'"/>'});
loadAll();loadA();selDay=today();applyS();
$("ftype").innerHTML='<option value="">All types</option>'+ALLT.map(function(t){return '<option>'+t+'</option>'}).join("");
$("pass").value=passing;fillSubjects();resetForm();go("dash");
})();
