const $=id=>document.getElementById(id),app=$('app');let map,me=null,user='';
try{localStorage.removeItem('name')}catch(e){}
const nm=i=>STOPS[i][0],pos=i=>[STOPS[i][1],STOPS[i][2]];
function el(tag,cls,html,fn){const e=document.createElement(tag);e.className=cls;e.innerHTML=html;if(fn)e.onclick=fn;app.appendChild(e);return e}
const card=(tag,col,title,sub,fn,right='')=>el(fn?'button':'div','card',`<span class="tag" style="background:${col}">${tag}</span><span class="t"><b>${title}</b><small>${sub}</small></span><b>${right}</b>`,fn);
// every screen change goes into history, so the arrows and the phone's back button work
function go(s,a,replace){history[replace?'replaceState':'pushState']({s,a},'');render()}
function render(){const {s,a}=history.state||{s:user?'nearby':'welcome'};if(map){map.remove();map=null}app.innerHTML='';$('head').innerHTML='';$('nav').innerHTML='';screens[s](a);scrollTo(0,0)}
onpopstate=render;
function head(title,sub){$('head').innerHTML='<header><button onclick="history.back()" aria-label="Back">‹</button><button onclick="history.forward()" aria-label="Forward">›</button><h1></h1><p></p></header>';
 $('head').querySelector('h1').textContent=title;$('head').querySelector('p').textContent=sub}
function tabs(on){[['nearby','Nearby'],['search','Search'],['routes','Routes']].forEach(([s,l])=>{const b=document.createElement('button');b.textContent=l;if(s===on)b.className='on';b.onclick=()=>go(s);$('nav').appendChild(b)})}
function draw(ids,col){if(!window.L){$('map').textContent='Map needs internet.';return}map=L.map('map');
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
 const p=ids.map(pos);ids.forEach(i=>L.circleMarker(pos(i),{color:'#2E2A6B',fillColor:'#fff',fillOpacity:1}).bindPopup(nm(i)).addTo(map));
 if(col)L.polyline(p,{color:col,weight:6,className:'flow'}).addTo(map);
 if(me){L.circle(me,{radius:acc,color:'#185FA5',weight:1,fillOpacity:.08}).addTo(map);L.circleMarker(me,{color:'#185FA5',weight:4,fillColor:'#185FA5',fillOpacity:1,radius:8,className:'me'}).bindPopup('You are here').addTo(map)}
 map.fitBounds(me&&!col?p.concat([me]):p,{padding:[20,20],maxZoom:16})}
const away=i=>{const d=km(me,pos(i));return (d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km')+(d<=3?', about '+Math.max(1,Math.round(d*13))+' min walk':', take a ride')}
function km(a,b){const r=x=>x*Math.PI/180,h=Math.sin(r(b[0]-a[0])/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(r(b[1]-a[1])/2)**2;return 12742*Math.asin(Math.sqrt(h))}
document.head.insertAdjacentHTML('beforeend','<style>.me{animation:pulse 1.6s infinite}@keyframes pulse{50%{stroke-width:18;stroke-opacity:.2}}.note{padding:14px;border-radius:16px;background:#FBEBE4;color:#8A3410;margin:8px 0}</style>');
let acc=0,why='';
// keep listening for up to 20 seconds and use the most accurate reading
function locate(){const done=()=>go('nearby');if(!navigator.geolocation)return done();
 app.innerHTML='<p>Finding your exact position…</p>';let best=null,err=null,over=false,t;
 const finish=()=>{if(over)return;over=true;clearTimeout(t);navigator.geolocation.clearWatch(id);
 if(best){
  me=[best.latitude,best.longitude];
  acc=Math.round(best.accuracy);

  console.log("Latitude:", best.latitude);
  console.log("Longitude:", best.longitude);
  console.log("GPS accuracy:", best.accuracy, "metres");
}why=best?'':err&&err.code===1?'Location is blocked. Allow it in your phone and Chrome settings, then try again.':'We could not find you. Turn location on, go near a window and try again.';done()};
 const id=navigator.geolocation.watchPosition(p=>{if(!best||p.coords.accuracy<best.accuracy)best=p.coords;if(best.accuracy<=30)finish()},e=>{err=e;if(e.code===1)finish()},{enableHighAccuracy:true,maximumAge:0});
 t=setTimeout(finish,20000)}
const routeCard=(r,i,sub)=>card('R'+(i+1),r.color,r.name,sub||r.stops.length+' stops',()=>go('route',i),'from ₦'+Math.min(...Object.values(r.fares)));
const screens={
welcome(){el('div','center','<svg width="260" height="70" aria-hidden="true"><path class="flow" d="M15 55C80 55 70 15 130 15S190 55 245 25" fill="none" stroke="#534AB7" stroke-width="6"/></svg><h1>Find your way around Ibadan</h1><p>Routes, stops, fares and directions.</p>');
 const n=el('input','','');n.placeholder='What should we call you?';n.maxLength=30;n.value=user;
 el('button','btn','Continue',()=>{user=n.value.trim();if(!user)return n.focus();go('allow')})},
allow(){head('Hi '+user,'One quick step');el('div','center','<h2>Find stops near you</h2><p>Allow location so we can show where you are and the closest stops.</p>');
 el('button','btn','Allow location',locate);el('button','btn alt','Not now',()=>go('nearby'))},
nearby(){head('Hi '+user,me?'Your location, within about '+acc+' m':'All stops');el('div','','').id='map';let ids=Object.keys(STOPS);
 if(why)el('div','note',why);
 if(me){el('button','btn alt','Centre map on me',()=>map&&map.setView(me,16))}
 if(me)ids.sort((a,b)=>km(me,pos(a))-km(me,pos(b)));el('button','btn alt',me?'Update my location':'Use my location',locate);
 ids.forEach((i,n)=>card(n+1,'#185FA5',nm(i),me?away(i):'Tap to see routes',()=>go('stop',i)));tabs('nearby');draw(me?ids.slice(0,5):ids)},
search(){head('Where to?','Search for your destination');const q=el('input','','');q.placeholder='Type a place';
 const chips=el('div','','');['Jericho','Dugbe','Mokola','UI'].forEach(t=>{const b=document.createElement('button');b.className='chip';b.textContent=t;b.onclick=()=>{q.value=t;find()};chips.appendChild(b)});
 const out=el('div','','');function find(){out.innerHTML='';const t=q.value.trim().toLowerCase();if(!t)return;
  ROUTES.forEach((r,i)=>{const s=r.stops.find(x=>nm(x).toLowerCase().includes(t));if(s)out.appendChild(routeCard(r,i,'Goes through '+nm(s)))});
  if(!out.children.length)out.textContent='No route to that place yet. Try another.'}q.oninput=find;tabs('search')},
routes(){head('All routes','Tap a route to see fares and directions');ROUTES.forEach((r,i)=>routeCard(r,i));tabs('routes')},
stop(id){head(nm(id)+' stop','Routes that stop here');el('div','','').id='map';ROUTES.forEach((r,i)=>{if(r.stops.includes(id))routeCard(r,i)});draw([id])},
route(i){const r=ROUTES[i],s=r.stops,end=nm(s[s.length-1]);head(r.name,'Sample fares, may change');el('div','','').id='map';
 Object.entries(r.fares).forEach(([v,f])=>card(v.slice(0,3).toUpperCase(),r.color,v,'Estimate',null,'₦'+f));el('h2','','Directions');
 [['Walk to '+nm(s[0])+' stop','Start here'],['Board toward '+end,Object.keys(r.fares).join(', ')],['Ride past '+s.slice(1,-1).map(nm).join(', '),(s.length-2)+' on the way'],['Get off at '+end,'You have arrived']].forEach((d,n)=>card(n+1,'#2E2A6B',d[0],d[1]));draw(s,r.color)}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
history.replaceState({s:'welcome'},'');render();
