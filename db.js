// SQLite on the phone (sql.js). Tables follow the database slide, plus FARE for bus, micra and keke.
// The database is rebuilt from data.js each time the app opens.
const SQLJS='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
async function loadDB(){
 const SQL=await initSqlJs({locateFile:f=>SQLJS+f}),db=new SQL.Database(),keys=Object.keys(STOPS);
 db.run(`CREATE TABLE ROUTE(route_id INTEGER PRIMARY KEY,name TEXT,color TEXT,base_fare INTEGER,per_stop_fare INTEGER,minutes_per_stop INTEGER,frequency_min INTEGER);
 CREATE TABLE STOP(stop_id INTEGER PRIMARY KEY,name TEXT,latitude REAL,longitude REAL);
 CREATE TABLE ROUTE_STOP(route_id INTEGER,stop_id INTEGER,stop_order INTEGER,PRIMARY KEY(route_id,stop_id));
 CREATE TABLE FARE(route_id INTEGER,vehicle TEXT,amount INTEGER,PRIMARY KEY(route_id,vehicle));
 CREATE TABLE DATA_VERSION(version TEXT PRIMARY KEY,updated_on TEXT);
 INSERT INTO DATA_VERSION VALUES('sample-1','2026-12-31');`);
 keys.forEach((k,i)=>db.run('INSERT INTO STOP VALUES(?,?,?,?)',[i+1,...STOPS[k]]));
 ROUTES.forEach((r,n)=>{db.run('INSERT INTO ROUTE VALUES(?,?,?,?,0,NULL,NULL)',[n+1,r.name,r.color,Math.min(...Object.values(r.fares))]);
  r.stops.forEach((k,o)=>db.run('INSERT INTO ROUTE_STOP VALUES(?,?,?)',[n+1,keys.indexOf(k)+1,o+1]));
  Object.entries(r.fares).forEach(([v,f])=>db.run('INSERT INTO FARE VALUES(?,?,?)',[n+1,v,f]))});
 // from here on the app uses what comes out of the database
 const rows=(q,p)=>{const s=db.prepare(q),out=[];s.bind(p);while(s.step())out.push(s.get());s.free();return out};
 rows('SELECT * FROM STOP').forEach(([id,...stop])=>STOPS[keys[id-1]]=stop);
 ROUTES.splice(0,ROUTES.length,...rows('SELECT route_id,name,color FROM ROUTE ORDER BY route_id').map(([id,name,color])=>({name,color,
  stops:rows('SELECT stop_id FROM ROUTE_STOP WHERE route_id=? ORDER BY stop_order',[id]).map(x=>keys[x[0]-1]),
  fares:Object.fromEntries(rows('SELECT vehicle,amount FROM FARE WHERE route_id=? ORDER BY rowid',[id]))})));
}
