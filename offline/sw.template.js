/* Chaplain Games' offline helper: saves the front page, the category pages, Show Me How, and every game, so one Home Screen
   icon plays everything without a connection. Made by offline/build.js: change offline/sw.template.js, not sw.js.
   Each game's own sw.js still looks after its folder once that game has been opened online; this one covers the rest.
   Online, a page comes from the network, so it's the newest. With no answer after WAIT ms, or no connection, it comes from the saved copy.
   Requests for anything not in FILES, and requests to other sites, are never touched. */
const CACHE='__CACHE__',WAIT=3000,GAMES=__GAMES__;
/* each file's address, and a mark made from its contents so a download is never an older copy kept along the way */
const FILES=__FILES__;
const at=f=>new URL(f,self.registration.scope).href,OWN=new Set(Object.keys(FILES).map(f=>new URL(at(f)).pathname));
const load=async(c,f)=>{
  if(await c.match(at(f)))return;
  const r=await fetch(at(f)+'?v='+FILES[f],{cache:'no-store'});
  if(!r.ok)throw new Error(f+': '+r.status);
  /* kept as a plain copy under its own address, without the mark */
  await c.put(at(f),new Response(await r.blob(),{headers:{'Content-Type':r.headers.get('Content-Type')||''}}));
};
/* files saved before a dropped connection are kept, so the next try carries on from there */
const saveAll=async()=>{const c=await caches.open(CACHE),r=await Promise.allSettled(Object.keys(FILES).map(f=>load(c,f))),bad=r.find(x=>x.status==='rejected');if(bad)throw bad.reason};
self.addEventListener('install',e=>{e.waitUntil(saveAll().then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.startsWith('chg-offline-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* the front page asks what is saved; anything missing is fetched again first */
self.addEventListener('message',e=>{
  if(!e.data||e.data.ask!=='offline'||!e.ports[0])return;
  e.waitUntil((async()=>{
    await saveAll().catch(()=>{});
    const c=await caches.open(CACHE),has=async f=>!!await c.match(at(f)),files=await Promise.all(Object.keys(FILES).map(has)),games=await Promise.all(GAMES.map(g=>has('./'+g+'/')));
    e.ports[0].postMessage({all:files.every(Boolean),games:GAMES.length,saved:games.filter(Boolean).length});
  })());
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),path=u.pathname.replace(/\/index\.html$/,'/');
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'&&!OWN.has(path)&&OWN.has(path+'/')){e.respondWith(Response.redirect(path+'/'+u.search));return}
  if(!OWN.has(path))return;
  const saved=()=>caches.open(CACHE).then(c=>c.match(u.origin+path));
  if(e.request.mode!=='navigate'||!navigator.onLine){e.respondWith(saved().then(r=>r||fetch(e.request)));return}
  e.respondWith(new Promise(done=>{
    let sent=false;const send=r=>{if(!sent&&r){sent=true;clearTimeout(t);done(r)}};
    const t=setTimeout(()=>saved().then(send,()=>{}),WAIT);
    fetch(e.request).then(r=>r.status<500?send(r):saved().then(s=>send(s||r)),()=>saved().then(s=>send(s||Response.error()),()=>send(Response.error())));
  }));
});
