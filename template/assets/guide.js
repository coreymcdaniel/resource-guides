/*!
 * Shared guide script for guides built from template/ | coreymcdaniel.com
 * Author: Corey McDaniel | https://coreymcdaniel.com
 * Copyright (c) 2026 Corey McDaniel | See LICENSE
 */

const CFG=JSON.parse(document.getElementById("guide-config").textContent);
const CAT={"Food Pantries": "🥫", "Free Meals": "🍲", "Libraries (Warm & Cool Places)": "📚", "Senior Centers & Meals": "👵", "SNAP & Benefits Offices": "📝", "Day Centers & Showers": "🚿", "Youth Drop-In Centers": "🧑", "Health & Crisis": "🩺", "Jobs & Learning": "💼", "ID & Reentry Help": "🪪", "Legal Help": "⚖️", "Safety & Abuse": "🛡️", "Shelter & Outreach": "🛏️", "Pets": "🐾", "Families & Babies": "🍼", "New Jersey Food & Meals": "🗽", "Health & Food": "🩺", "Housing & Shelter": "🏠", "State & Other Assistance": "🏛️", "Free Classes & Certificates": "🎓", "Business, Funding & Credit": "📈", "Free Services & Apps": "🆓", "Low-Cost Deals": "💲", "Home Network Security": "🔒", "Local": "📍", "Learning": "🎓", "Entertainment": "🍿", "Assistance": "🤲", "Money": "💰", "Self-hosted": "🏠", "Business": "💼", "Food": "🍽️", "Community": "🏘️", "Productivity": "🗂️", "Design": "🎨", "Security": "🔒", "GitHub/Lists": "📜", "Web": "🌐", "AI": "🤖", "Automation": "⚙️", "Travel": "✈️", "Shopping": "🛒", "Bills": "🧾", "Health": "❤️", "Warm Up & Cool Off": "🌡️", "Benefits & Bills": "📝", "Showers, Laundry & Clothing": "🚿", "Jobs & Veterans": "💼", "Food & Day Services": "🍲", "Housing & Utilities": "🏠", "Health & Older Adults": "🩺", "Veterans & Families": "🎖️", "Jobs, Computers & Travel": "💼"}, NEEDL={"food": "Food today", "sleep": "A place to sleep", "temp": "Warm up or cool off", "clean": "Shower, laundry or clothes", "health": "See a doctor or dentist", "bills": "Help paying bills", "id": "Phone, ID or mail", "job": "Find a job", "safe": "I don't feel safe", "pets": "Food for my pet"}, FORM_URL="https://forms.coreymcdaniel.com/f/contact", TS_KEY="0x4AAAAAAGO8x-1GqA8GBaR8", GUIDE=CFG.guide, TZ=CFG.tz, HEAT=CFG.heat, MON=["", "Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
let T='help',C='',N='',O=false,LIM=40,CITY='';
const ALL=CFG.allTabs===true, TABS=['help','free','cheap','dir'].filter(k=>document.getElementById('sec-'+k));
const scope=()=>ALL?TABS.map(k=>document.getElementById('sec-'+k)):[document.getElementById('sec-'+T)].filter(Boolean);
const itemsIn=secs=>secs.flatMap(s=>[...s.querySelectorAll('.item')]);
const inCity=i=>!CITY||(i.dataset.cities||'').split(' ').some(c=>c=='state'||c==CITY);
const $=id=>document.getElementById(id);
/* ---- local time + open/closed labels ---- */
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function nowLocal(){const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23',month:'numeric',day:'numeric'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type==t).value;return {d:DN.indexOf(g('weekday')),m:(+g('hour'))*60+(+g('minute')),mo:+g('month')}}
const inHeat=n=>n.mo>=HEAT[0]&&n.mo<=HEAT[1], inWinter=n=>n.mo>=11||n.mo<=3;
function fmt(m){let h=Math.floor(m/60),mm=m%60,ap=h>=12?'p.m.':'a.m.';h=h%12||12;return h+(mm?':'+String(mm).padStart(2,'0'):'')+' '+ap}
function status(el,n){const oh=el.dataset.oh?JSON.parse(el.dataset.oh):null;
 if(el.dataset.season&&!inHeat(n))return {open:false,txt:'Closed for the season · reopens '+MON[HEAT[0]]+' 1'};
 if(el.dataset.wseason&&!inWinter(n))return {open:false,txt:'Closed for the season · reopens Nov. 1'};
 if(!oh)return null;
 if(oh.a)return {open:true,txt:el.dataset.ow||'Open 24 hours'};
 const now=oh.w.find(w=>w[0]==n.d&&n.m>=w[1]&&n.m<w[2]);
 if(now){const left=now[2]-n.m;return {open:true,txt:(el.dataset.ow||'Open now')+(left<=30?' · closes soon, '+fmt(now[2]):' · until '+fmt(now[2]))}}
 for(let k=0;k<8;k++){const d=(n.d+k)%7;const c=oh.w.filter(w=>w[0]==d&&(k>0||w[1]>n.m)).sort((a,b)=>a[1]-b[1])[0];
  if(c)return {open:false,txt:'Closed · opens '+(k==0?'today':k==1?'tomorrow':DN[d])+' '+fmt(c[1])}}
 return {open:false,txt:'Closed'}}
function tick(){const n=nowLocal();
 document.querySelectorAll(ALL?'.item':'#sec-help .item').forEach(el=>{const s=status(el,n),b=el.querySelector('.status');
  el.dataset.open=s&&s.open?'1':'0';if(!s){b.hidden=true;return}b.hidden=false;b.textContent=(s.open?'● ':'○ ')+s.txt;b.className='status '+(s.open?'is-open':'is-closed')});
 if($('winternote'))$('winternote').hidden=!inWinter(n);if($('heatnote'))$('heatnote').hidden=!inHeat(n);if(O)r()}
/* ---- tabs, categories, needs, search ---- */
function show(t,keep){if(!$('sec-'+t))t='help';T=t;C='';if(!keep){N='';O=false};$('q').value='';
 LIM=40;['help','free','cheap','dir'].forEach(k=>{if($('tab-'+k))$('tab-'+k).setAttribute('aria-selected',k==t);if($('sec-'+k))$('sec-'+k).hidden=k!=t});
 $('helptools').hidden=t!='help'&&!ALL;
 const n={},order=[];itemsIn(ALL?TABS.map(k=>$('sec-'+k)):[$('sec-'+t)]).forEach(i=>{if(!inCity(i))return;const c=i.dataset.cat;if(!(c in n))order.push(c);n[c]=(n[c]||0)+1});
 const cats=(t=='help'||t=='dir')?order:order.slice().sort();
 {const box=$('chips');box.textContent='';const mk=(c,label,on)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.dataset.c=c;b.textContent=label;box.appendChild(b)};
 mk('','⭐ All topics',true);cats.forEach(c=>mk(c,`${CAT[c]||'⭐'} ${c} (${n[c]})`,false))}
 $('chips').querySelectorAll('button').forEach(b=>b.onclick=()=>{C=b.dataset.c;$('chips').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));$('catname').textContent=C||'All';$('cats').open=false;r()});
 $('catname').textContent='All';
 r()}
function paintNeeds(){document.querySelectorAll('.need').forEach(b=>{const k=b.dataset.need;
 const n=[...document.querySelectorAll(ALL?'#list .item':'#sec-help .item')].filter(i=>inCity(i)&&(i.dataset.needs||'').split(' ').includes(k)).length;
 b.hidden=n==0;if(n==0&&N==k)N=''})}
const citySel=$('city');
if(citySel)citySel.addEventListener('change',()=>{CITY=citySel.value;C='';LIM=40;show(T,true)});
function r(){paintNeeds();const s=$('q').value.toLowerCase().trim();let k=0,v=0;
 // With allTabs, a search, a need button, a category or "Open now only" looks through every tab.
 const wide=ALL&&!!(s||N||C||O);
 const secs=wide?TABS.map(k=>$('sec-'+k)):[$('sec-'+T)];
 if(ALL){TABS.forEach(k=>{$('sec-'+k).hidden=!(wide||k==T)});
  ['help','free','cheap','dir'].forEach(k=>{if($('tab-'+k))$('tab-'+k).setAttribute('aria-selected',(!wide&&k==T)?'true':'false')})}
 const cap=T=='dir'&&!s&&!CFG.dirCards&&!wide;
 secs.forEach(sec=>{let shown=0;sec.querySelectorAll('.item').forEach(i=>{const ok=inCity(i)&&(!C||i.dataset.cat==C)&&(!N||(i.dataset.needs||'').split(' ').includes(N))&&(!O||i.dataset.open=='1')&&i.textContent.toLowerCase().includes(s);if(ok)k++;const vis=ok&&(!cap||k<=LIM);i.hidden=!vis;if(vis){v++;shown++}});
  if(wide)sec.hidden=shown==0});
 $('count').textContent=v<k?`Showing ${v} of ${k} places`:`Showing ${k} ${k==1?'item':'items'}`;$('empty').hidden=k>0;
 $('morebtn').hidden=!(v<k);if(v<k)$('morebtn').textContent=`Show ${Math.min(100,k-v)} more places`;
 document.querySelectorAll('.need').forEach(b=>b.setAttribute('aria-pressed',b.dataset.need==N));
 $('opennow').setAttribute('aria-pressed',O);
 $('needbar').hidden=!(N||O)||(T!='help'&&!ALL);$('needtxt').textContent=[N?'Showing help for: '+NEEDL[N]:'',O?'Open right now only':''].filter(Boolean).join(' · ')}
document.querySelectorAll('.need').forEach(b=>b.onclick=()=>{N=N==b.dataset.need?'':b.dataset.need;show(ALL?T:'help',true);
 $('count').scrollIntoView({behavior:'smooth',block:'start'})});
$('needclear').onclick=()=>{N='';O=false;r()};
$('opennow').onclick=()=>{O=!O;tick();r()};
const wl=$('warmlink');if(wl)wl.onclick=ev=>{ev.preventDefault();N='temp';show('help',true);$('count').scrollIntoView({behavior:'smooth'})};
$('printbtn').onclick=()=>window.print();
document.querySelectorAll('[role=tab]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.tab)));
$('q').addEventListener('input',()=>r());
$('morebtn').addEventListener('click',()=>{LIM+=100;r()});
/* ---- report a problem ---- */
document.addEventListener('click',ev=>{const a=ev.target.closest&&ev.target.closest('.reportlink');if(!a)return;const sel=$('rp-item');if(!sel)return;ev.preventDefault();const v=a.dataset.item;
 if(![...sel.options].some(o=>o.value==v)){const o=document.createElement('option');o.textContent=v;sel.appendChild(o)}sel.value=v;$('report').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('rp-item').focus({preventScroll:true}),600)});
(function(){const f=$('rpform');if(!f)return;const msg=$('rp-msg'),btn=$('rp-send'),t0=Date.now();let tsState=0,tsId=null,token='',waiters=[];
 const say=(t,ok)=>{msg.textContent=t;msg.className='rp-msg'+(ok?' ok':ok===false?' bad':'')};
 function loadTs(){if(tsState)return;tsState=1;window.__rpTs=()=>{try{tsId=window.turnstile.render('#rp-ts',{sitekey:TS_KEY,appearance:'interaction-only',theme:document.documentElement.dataset.theme=='light'?'light':'dark',action:'resource-report',
  callback:t=>{token=t;waiters.splice(0).forEach(w=>w(t))},'expired-callback':()=>{token=''},'error-callback':()=>{tsState=3;waiters.splice(0).forEach(w=>w(''))}});tsState=2}catch(e){tsState=3}};
  const sc=document.createElement('script');sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__rpTs';sc.async=true;sc.defer=true;sc.onerror=()=>{tsState=3;waiters.splice(0).forEach(w=>w(''))};document.head.appendChild(sc)}
 const getToken=()=>token?Promise.resolve(token):tsState==3?Promise.resolve(''):new Promise(res=>{waiters.push(res);setTimeout(()=>res(token),15000)});
 f.addEventListener('focusin',loadTs,{once:true});
 
 const ERR={rate_limited:'Too many messages in a short time. Please wait a few minutes and try again.',daily_cap:'The message box is full for today. Please try again tomorrow.',
  captcha_failed:'The security check did not finish. Please wait a moment and press SEND again.',too_fast:'That was very fast. Please wait a few seconds and press SEND again.',
  validation_failed:'Please add a few more details (and your email) and press SEND again.',origin_not_allowed:'Sending only works on coreymcdaniel.com.',
  form_not_found:'The message service is not available right now. Please try again later.',blocked:'This message could not be sent.'};
 f.addEventListener('submit',async ev=>{ev.preventDefault();if(btn.disabled)return;
  if($('rp-website').value||$('rp-gotcha').value)return;
  const item=$('rp-item').value,type=(f.querySelector('input[name=rp-type]:checked')||{}).value||'Something else',det=$('rp-details').value.trim().slice(0,1000),em=$('rp-email').value.trim().slice(0,200);
  if(!item&&!det){say('Please choose a listing or write a few details, then press SEND.',false);$('rp-item').focus();return}
  if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){say('Please check your email address, or leave it empty.',false);$('rp-email').focus();return}
  btn.disabled=true;btn.textContent='Sending…';say('');loadTs();
  const tk=await getToken();
  const message=['Resource guide report: '+GUIDE,'Listing: '+(item||'(not chosen)'),'Problem: '+type,'Details: '+(det||'(none)'),'Page: '+location.href.split('#')[0]].join('\n');
  const body={name:'Resource Guide Report',email:em,_replyto:em,_subject:GUIDE+' report: '+(item||type).slice(0,120),message,_mfm_t:String(t0),website:'',_gotcha:'','cf-turnstile-response':tk};
  try{const res=await fetch(FORM_URL,{method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});
   let d={};try{d=await res.json()}catch(e){}
   if(res.ok&&d.ok){say('Thank You, your message has been sent',true);f.reset();$('rp-item').value=''}
   else say(ERR[d.error]||'Sorry, your message could not be sent. Please try again in a few minutes.',false)}
  catch(e){say('Sorry, your message could not be sent. Please check your internet connection and try again.',false)}
  finally{btn.disabled=false;btn.textContent='SEND';token='';try{if(tsId!==null&&window.turnstile)window.turnstile.reset(tsId)}catch(e){}}});
})();
/* ---- text size (cycles 16 → 19 → 22 → 16), theme, menus, back to top ---- */
const SIZES=[16,19,22],SNAME=['Normal','Large','Extra large'];
function curFs(){return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--fs'))}
function paintFs(){let i=SIZES.indexOf(curFs());if(i<0)i=0;$('fslab').textContent=SNAME[i];
 $('fsbtn').setAttribute('aria-label','Text size: '+SNAME[i]+'. Tap to '+(i<2?'make text bigger':'go back to normal size'))}
$('fsbtn').onclick=()=>{let i=SIZES.indexOf(curFs());const v=SIZES[(i+1)%SIZES.length];
 document.documentElement.style.setProperty('--fs',v+'px');try{localStorage.setItem('fs2',v)}catch(e){}paintFs()};
paintFs();
function setTheme(t){document.documentElement.dataset.theme=t;$('themebtn').textContent=t=='light'?'🌙 Dark mode':'☀️ Light mode';
 $('themebtn').setAttribute('aria-label','Switch to '+(t=='light'?'dark':'light')+' mode');try{localStorage.setItem('theme',t)}catch(e){}}
$('themebtn').onclick=()=>setTheme(document.documentElement.dataset.theme=='light'?'dark':'light');
setTheme(document.documentElement.dataset.theme||'dark');
document.addEventListener('click',ev=>{if(!$('states').contains(ev.target))$('states').open=false});
document.addEventListener('keydown',ev=>{if(ev.key=='Escape')$('states').open=false});
$('totop').addEventListener('click',()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
window.addEventListener('scroll',()=>$('totop').classList.toggle('show',window.scrollY>600),{passive:true});
tick();setInterval(tick,60000);
const h=location.hash.slice(1);show(h=='more-places'?'dir':h.startsWith('cheap-')?'cheap':h.startsWith('free-')?'free':'help');
if(h&&$(h)&&h!='report'){$(h).open=true;$(h).scrollIntoView()}
