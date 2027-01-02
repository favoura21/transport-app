const $=id=>document.getElementById(id),app=$('app');let map,me=null,user='';
try{localStorage.removeItem('name')}catch(e){}
const nm=i=>STOPS[i][0],pos=i=>[STOPS[i][1],STOPS[i][2]];
function el(tag,cls,html,fn){const e=document.createElement(tag);e.className=cls;e.innerHTML=html;if(fn)e.onclick=fn;app.appendChild(e);return e}
const card=(tag,col,title,sub,fn,right='')=>el(fn?'button':'div','card',`<span class="tag" style="background:${col}">${tag}</span><span class="t"><b>${title}</b><small>${sub}</small></span><b>${right}</b>`,fn);
// every screen change goes into history, so the arrows and the phone's back button work
function go(s,a,replace){history[replace?'replaceState':'pushState']({s,a},'');render()}
function render(){let {s,a}=history.state||{s:'welcome'};if(!user)s='welcome';if(map){map.remove();map=null}app.innerHTML='';$('head').innerHTML='';$('nav').innerHTML='';try{screens[s](a)}catch(e){history.replaceState({s:'routes'},'');app.innerHTML='';$('head').innerHTML='';$('nav').innerHTML='';screens.routes()}scrollTo(0,0)}
onpopstate=render;
function head(title,sub){$('head').innerHTML='<header><button onclick="history.back()" aria-label="Back">‹</button><button onclick="history.forward()" aria-label="Forward">›</button><h1></h1><p></p></header>';
 if(user){const b=document.createElement('button');b.textContent='Log out';b.style.cssText='float:right;width:auto;padding:0 16px;font:700 14px system-ui;margin:0';b.onclick=()=>pop.ask('Log out of Ibadan Transit?',logout);$('head').firstChild.prepend(b)}
 $('head').querySelector('h1').textContent=title;$('head').querySelector('p').textContent=sub}
function logout(){user='';me=null;why='';trip={from:'',to:''};saveSession();go('welcome',null,true)}
function tabs(on){[['nearby','Nearby'],['search','Search'],['routes','Routes']].forEach(([s,l])=>{const b=document.createElement('button');b.textContent=l;if(s===on)b.className='on';b.onclick=()=>go(s);$('nav').appendChild(b)})}
function draw(ids,col){if(!window.L){$('map').textContent='Map needs internet.';return}map=L.map('map');
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
 const p=ids.map(pos);ids.forEach(i=>{const label=document.createElement('b');label.textContent=nm(i);
  L.circleMarker(pos(i),{color:'#2E2A6B',weight:4,fillColor:'#fff',fillOpacity:1,radius:8}).bindTooltip(label,{permanent:ids.length<=8,direction:'top',offset:[0,-8]}).addTo(map)});
 if(col)L.polyline(p,{color:col,weight:6,className:'flow'}).addTo(map);
 if(me){L.circle(me,{radius:acc,color:'#185FA5',weight:1,fillOpacity:.08}).addTo(map);L.circleMarker(me,{color:'#185FA5',weight:4,fillColor:'#185FA5',fillOpacity:1,radius:8,className:'me'}).bindPopup('You are here').addTo(map)}
 map.fitBounds(me&&!col?p.concat([me]):p,{padding:[20,20],maxZoom:16})}
const away=i=>{const d=km(me,pos(i));return (d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km')+(d<=3?', about '+Math.max(1,Math.round(d*13))+' min walk':', take a ride')}
function km(a,b){const r=x=>x*Math.PI/180,h=Math.sin(r(b[0]-a[0])/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(r(b[1]-a[1])/2)**2;return 12742*Math.asin(Math.sqrt(h))}
document.head.insertAdjacentHTML('beforeend','<style>.me{animation:pulse 1.6s infinite}@keyframes pulse{50%{stroke-width:18;stroke-opacity:.2}}.note{padding:14px;border-radius:16px;background:#FBEBE4;color:#8A3410;margin:8px 0}</style>');
let acc=0,why='';
// keep listening for up to 8 seconds and use the most accurate reading
function locate(){const done=()=>go('nearby');if(!navigator.geolocation)return done();
 app.innerHTML='<div class="dots"><i></i><i></i><i></i><p>Finding your position…</p></div>';let best=null,err=null,over=false,t;
 const finish=()=>{if(over)return;over=true;clearTimeout(t);navigator.geolocation.clearWatch(id);
  if(best){me=[best.latitude,best.longitude];acc=Math.round(best.accuracy)}why=best?'':err&&err.code===1?'Location is blocked. Allow it in your phone and Chrome settings, then try again.':'We could not find you. Turn location on, go near a window and try again.';done()};
 const id=navigator.geolocation.watchPosition(p=>{if(!best||p.coords.accuracy<best.accuracy)best=p.coords;if(best.accuracy<=150)finish()},e=>{err=e;if(e.code===1)finish()},{enableHighAccuracy:true,maximumAge:0});
 t=setTimeout(finish,8000);
 // Skip stops the search and shows the stops straight away
 el('button','btn alt','Skip',()=>{err={code:3,message:'Skipped'};finish()})}
const routeCard=(r,i,sub)=>card('R'+(i+1),r.color,r.name,sub||r.stops.length+' stops',()=>go('route',i),'from ₦'+Math.min(...Object.values(r.fares)));
let trip={from:'',to:''};
document.head.insertAdjacentHTML('beforeend','<style>.dots{text-align:center;padding:24px}.dots i{display:inline-block;width:14px;height:14px;margin:0 5px;border-radius:50%;background:#2E2A6B;animation:hop .9s infinite}.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}@keyframes hop{30%{transform:translateY(-14px)}}</style>');
const cheap=r=>Object.entries(r.fares).sort((a,b)=>a[1]-b[1])[0];
// fewest vehicles, however many changes it takes
function longTrip(from,to){const seen={[from]:[]},queue=[from];
 while(queue.length){const at=queue.shift();for(const r of ROUTES){const i=r.stops.indexOf(at);if(i<0)continue;
  r.stops.forEach((x,j)=>{if(seen[x])return;seen[x]=seen[at].concat({r,path:i<j?r.stops.slice(i,j+1):r.stops.slice(j,i+1).reverse()});queue.push(x)})}
  if(seen[to]){const legs=seen[to];return{legs,fare:legs.reduce((t,l)=>t+cheap(l.r)[1],0),stops:legs.reduce((t,l)=>t+l.path.length,0)}}}}
// every trip of up to 3 vehicles, using only the listed routes
function plan(from,to){const found=[];(function walk(at,legs,seen){ROUTES.forEach(r=>{const i=r.stops.indexOf(at);if(i<0||legs.some(l=>l.r===r))return;
  r.stops.forEach((x,j)=>{if(seen.includes(x))return;const path=i<j?r.stops.slice(i,j+1):r.stops.slice(j,i+1).reverse();
   if(path.slice(1).some(y=>seen.includes(y)))return;const next=legs.concat({r,path});
   if(x===to)found.push({legs:next,fare:next.reduce((t,l)=>t+cheap(l.r)[1],0),stops:next.reduce((t,l)=>t+l.path.length,0)});
   else if(next.length<3)walk(x,next,seen.concat(path.slice(1)))})})})(from,[],[from]);
 if(!found.length){const p=longTrip(from,to);if(p)found.push(p)}
 return found.sort((a,b)=>a.legs.length-b.legs.length||a.fare-b.fare||a.stops-b.stops).slice(0,3)}
const DB_URL='https://drrnldedjnslkohxnkso.supabase.co',DB_KEY='sb_publishable_Fm-4VKpRB6OJm3YjZAMxwQ_jg5WJBg9';
// reports that cannot be sent now are kept on the phone and sent later
const waiting=()=>{try{return JSON.parse(localStorage.getItem('pending'))||[]}catch(e){return[]}};
const keep=l=>{try{localStorage.setItem('pending',JSON.stringify(l))}catch(e){}};
const post=r=>fetch(DB_URL+'/rest/v1/reports',{method:'POST',headers:{apikey:DB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(r)}).then(x=>{if(!x.ok)throw Error('Error '+x.status)});
async function flush(){const l=waiting();if(!l.length)return;keep([]);for(const r of l)try{await post(r)}catch(e){keep(waiting().concat(r))}}
addEventListener('online',flush);flush();
const reportBtn=place=>el('button','btn alt','Report wrong info',()=>go('report',place));
const screens={
report(place){head('Report wrong info',place);const t=el('input','','');t.placeholder='What is wrong?';t.maxLength=500;
 const b=el('button','btn','Send report',async()=>{const message=t.value.trim();if(!message)return t.focus();b.disabled=true;const r={place,message};pop.wait('Sending your report…');
  try{await post(r);t.value='';await pop.done('Your report has been sent. Thank you!')}
  catch(e){if(navigator.onLine)await pop.fail('Could not send ('+e.message+'). Please try again.');else{keep(waiting().concat(r));await pop.done('You are offline. It will be sent when you reconnect.')}}
  b.disabled=false})},
welcome(){el('div','center','<svg width="260" height="70" aria-hidden="true"><path class="flow" d="M15 55C80 55 70 15 130 15S190 55 245 25" fill="none" stroke="#534AB7" stroke-width="6"/></svg><h1>Find your way around Ibadan</h1><p>Routes, stops, fares and directions.</p>');
 const n=el('input','','');n.placeholder='What should we call you?';n.maxLength=30;n.value=user;
 el('button','btn','Continue',()=>{user=n.value.trim();if(!user)return n.focus();n.blur();me=null;why='';trip={from:'',to:''};go('allow')})},
allow(){head('Hi '+user,'One quick step');
 const box=el('div','','<h2>Allow location?</h2><p>Ibadan Transit uses it to show where you are and the closest stops.</p>');
 box.style.cssText='margin-top:30px;padding:22px;background:#fff;border-radius:24px;border:2px solid #2E2A6B;box-shadow:0 12px 30px #2E2A6B33;text-align:center';
 const shown=Date.now(); // ignores a double tap carried over from Continue
 [['Allow location','btn',locate],['Not now','btn alt',()=>go('nearby')]].forEach(([l,c,fn])=>box.appendChild(el('button',c,l,()=>{if(Date.now()-shown>600)fn()})))},
nearby(){head('Hi '+user,me?'Your location, within about '+acc+' m':'All stops');el('div','','').id='map';let ids=Object.keys(STOPS);
 if(why)el('div','note',why);
 if(me){el('button','btn alt','Centre map on me',()=>map&&map.setView(me,16))}
 if(me)ids.sort((a,b)=>km(me,pos(a))-km(me,pos(b)));el('button','btn alt',me?'Update my location':'Use my location',locate);
 ids.forEach((i,n)=>card(n+1,'#185FA5',nm(i),me?away(i):'Tap to see routes',()=>go('stop',i)));tabs('nearby');draw(me?ids.slice(0,5):ids)},
search(){head('Where to?','Choose your start and destination');
 const pick=(label,val)=>{el('b','',label);const x=el('select','','');Object.keys(STOPS).sort((p,q)=>nm(p).localeCompare(nm(q))).forEach(i=>x.add(new Option(nm(i),i)));x.add(new Option('Choose a place',''),0);x.value=val;return x};
 const f=pick('From',trip.from),t1=pick('To',trip.to);let out;
 el('button','btn','Find my way',()=>{if(!f.value||!t1.value){out.textContent='Choose where you are and where you are going.';return}
  trip={from:f.value,to:t1.value,set:true};out.innerHTML='<div class="dots" role="status" aria-label="Finding your way"><i></i><i></i><i></i></div>';const box=out;setTimeout(()=>{if(box.isConnected)show()},1200)});out=el('div','','');
 function show(){out.innerHTML='';if(trip.from===trip.to){out.textContent='Pick two different places.';return}
  const list=plan(trip.from,trip.to);if(!list.length){const d=km(pos(trip.from),pos(trip.to));out.innerHTML='<div class="note">No listed vehicle reaches this place yet. It is about '+d.toFixed(1)+' km in a straight line. Ask at the nearest park, or report it so we can add it.</div>';
   const b=document.createElement('button');b.className='btn alt';b.textContent='Report missing route';b.onclick=()=>go('report',nm(trip.from)+' to '+nm(trip.to));out.appendChild(b);return}
  list.forEach((p,n)=>{const c=card(n+1,'#534AB7',p.legs.length===1?'Direct':(p.legs.length-1)+' change'+(p.legs.length>2?'s':''),'via '+p.legs.map(l=>l.r.name).join(', then '),()=>go('trip',p.legs.map(l=>[ROUTES.indexOf(l.r),l.path])),'₦'+p.fare);out.appendChild(c)})}
 el('b','','Or find any street or place');const sq=el('input','','');sq.placeholder='e.g. Awolowo Avenue';let found;
 // searches only when the button is tapped, as OpenStreetMap's free search requires
 el('button','btn alt','Search streets',async()=>{const text=sq.value.trim();if(!text)return sq.focus();found.textContent='Searching…';
  try{const x=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&bounded=1&viewbox=3.75,7.55,4.05,7.25&q='+encodeURIComponent(text));if(!x.ok)throw 0;const list=await x.json();
   found.textContent=list.length?'':'Nothing found. Try another spelling.';
   list.forEach(p=>{const at=[+p.lat,+p.lon],near=Object.keys(STOPS).filter(k=>ROUTES.some(r=>r.stops.includes(k))).sort((i,j)=>km(at,pos(i))-km(at,pos(j)))[0],d=km(at,pos(near));
    const b=document.createElement('button');b.className='card';const t=document.createElement('span'),n=document.createElement('b'),m=document.createElement('small');
    n.textContent=p.display_name.split(',').slice(0,2).join(',');m.textContent='Nearest stop: '+nm(near)+', '+d.toFixed(1)+' km away. '+(d<=1.5?'Walk from there.':'Take a keke or drop from there.');
    t.append(n,m);b.appendChild(t);b.onclick=()=>{if(!f.value){out.textContent='Choose where you are starting from first.';out.scrollIntoView();return}t1.value=near;trip={from:f.value,to:near,set:true};show();out.scrollIntoView()};found.appendChild(b)})}
  catch(e){found.textContent='Street search needs internet. Please try again.'}});
 found=el('div','','');el('small','','Street search © OpenStreetMap contributors');
 if(trip.set)show();tabs('search')},
trip(legs){head(nm(legs[0][1][0])+' to '+nm(legs[legs.length-1][1].slice(-1)[0]),'Sample routes and fares, please confirm');el('div','','').id='map';
 let n=0;legs.forEach(([ri,path])=>{const r=ROUTES[ri],v=cheap(r),end=nm(path[path.length-1]),mid=path.slice(1,-1).map(nm);
  card(++n,r.color,'Board '+v[0]+' at '+nm(path[0]),r.name+' route',null,'₦'+v[1]);
  card(++n,r.color,'Get down at '+end,mid.length?'After passing '+mid.join(', '):'Next stop')});
 reportBtn(nm(legs[0][1][0])+' to '+nm(legs[legs.length-1][1].slice(-1)[0]));draw(legs.flatMap(([,p],i)=>i?p.slice(1):p),'#534AB7')},
routes(){head('All routes','Tap a route to see fares and directions');ROUTES.forEach((r,i)=>routeCard(r,i));tabs('routes')},
stop(id){head(nm(id)+' stop','Routes that stop here');el('div','','').id='map';ROUTES.forEach((r,i)=>{if(r.stops.includes(id))routeCard(r,i)});reportBtn(nm(id)+' stop');draw([id])},
route(i){const r=ROUTES[i],s=r.stops,end=nm(s[s.length-1]);head(r.name,'Sample fares, may change');el('div','','').id='map';
 Object.entries(r.fares).forEach(([v,f])=>card(v.slice(0,3).toUpperCase(),r.color,v,'Estimate',null,'₦'+f));el('h2','','Directions');
 [['Walk to '+nm(s[0])+' stop','Start here'],['Board toward '+end,Object.keys(r.fares).join(', ')],[s.length>2?'Ride past '+s.slice(1,-1).map(nm).join(', '):'Ride to the next stop',(s.length-2)+' on the way'],['Get off at '+end,'You have arrived']].forEach((d,n)=>card(n+1,'#2E2A6B',d[0],d[1]));reportBtn(r.name);draw(s,r.color)}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
// open the database first; if it cannot load, data.js is used directly
// newest data published from the admin page, or the last copy saved on this phone
async function sync(){let d;const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);
 try{const x=await fetch(DB_URL+'/rest/v1/network?id=eq.1&select=data',{headers:{apikey:DB_KEY},signal:c.signal,cache:'no-store'});d=(await x.json())[0].data;localStorage.setItem('network',JSON.stringify(d))}
 catch(e){try{d=JSON.parse(localStorage.getItem('network'))}catch(_){}}finally{clearTimeout(t)}
 if(d&&d.stops&&d.routes){for(const k in STOPS)delete STOPS[k];Object.assign(STOPS,d.stops);ROUTES.splice(0,ROUTES.length,...d.routes)}
 if(!STOPS[trip.from]||!STOPS[trip.to])trip={from:'',to:''}}
const saveSession=()=>{try{sessionStorage.setItem('s',JSON.stringify({user,me,acc}))}catch(e){}};
try{const v=JSON.parse(sessionStorage.getItem('s'));if(v){user=v.user;me=v.me;acc=v.acc}}catch(e){}
if(!user||!history.state)history.replaceState({s:'welcome'},'');
addEventListener('pagehide',saveSession);
const update=()=>sync().then(loadDB).catch(e=>console.warn(e)).finally(render);
update();
// coming back to the app fetches new prices without leaving the page (not while typing)
document.addEventListener('visibilitychange',()=>{saveSession();if(!document.hidden&&!['welcome','report'].includes((history.state||{}).s))update()});
