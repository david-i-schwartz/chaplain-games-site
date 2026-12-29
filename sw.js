/* Chaplain Games' offline helper: saves the front page, the category pages, Show Me How, and every game, so one Home Screen
   icon plays everything without a connection. Made by offline/build.js: change offline/sw.template.js, not sw.js.
   Each game's own sw.js still looks after its folder once that game has been opened online; this one covers the rest.
   Online, a page comes from the network, so it's the newest. With no answer after WAIT ms, or no connection, it comes from the saved copy.
   Requests for anything not in FILES, and requests to other sites, are never touched. */
const CACHE='chg-offline-2ddb6c2f4c',WAIT=3000,GAMES=["sitting-still","robin-franklin","tldr-chaplain","listeners-challenge","four-chaplains","chaplain-layer","need-to-know","naming-the-weight","one-way"];
/* each file's address, and a mark made from its contents so a download is never an older copy kept along the way */
const FILES={
 "./apple-touch-icon.png": "d4e8df7bb3",
 "./icon-192.png": "1ea5f6a73d",
 "./icon-512.png": "c976155d44",
 "./": "bc12dddb19",
 "./manifest.webmanifest": "615bcd49ea",
 "./install/": "67e435bd8c",
 "./listening-presence/": "2415dc13a2",
 "./loss-grief/": "d9f97d7218",
 "./military-chaplains/": "94d8a4c722",
 "./moral-weight/": "1a78559ff0",
 "./sitting-still/apple-touch-icon.png": "611b8dd7e3",
 "./sitting-still/icon-192.png": "2970f7ae42",
 "./sitting-still/icon-512.png": "fb2febac4d",
 "./sitting-still/": "dd105da27a",
 "./sitting-still/manifest.webmanifest": "3f8b79892b",
 "./robin-franklin/apple-touch-icon.png": "e1095592f8",
 "./robin-franklin/icon-192.png": "07d263f284",
 "./robin-franklin/icon-512.png": "9680f02ebb",
 "./robin-franklin/": "84193f8362",
 "./robin-franklin/manifest.webmanifest": "461d68e390",
 "./tldr-chaplain/apple-touch-icon.png": "1918b8da12",
 "./tldr-chaplain/icon-192.png": "19ecd224a5",
 "./tldr-chaplain/icon-512.png": "3abe571f11",
 "./tldr-chaplain/": "57fb7d9cb1",
 "./tldr-chaplain/manifest.webmanifest": "bf813cc35f",
 "./listeners-challenge/apple-touch-icon.png": "fde7974c3e",
 "./listeners-challenge/icon-192.png": "5fc5131131",
 "./listeners-challenge/icon-512.png": "63762b8d61",
 "./listeners-challenge/": "3b74fb3087",
 "./listeners-challenge/manifest.webmanifest": "b2478e7e14",
 "./four-chaplains/apple-touch-icon.png": "433bf81b4b",
 "./four-chaplains/icon-192.png": "c44f365405",
 "./four-chaplains/icon-512.png": "6a6e809980",
 "./four-chaplains/": "eef5fc677a",
 "./four-chaplains/manifest.webmanifest": "7a39958970",
 "./chaplain-layer/apple-touch-icon.png": "f875e46aac",
 "./chaplain-layer/icon-192.png": "2b95a08ab4",
 "./chaplain-layer/icon-512.png": "941cf473e9",
 "./chaplain-layer/": "3a54dc06fa",
 "./chaplain-layer/manifest.webmanifest": "3340a06f5e",
 "./need-to-know/apple-touch-icon.png": "6ba1d71fbb",
 "./need-to-know/icon-192.png": "a5ecb70105",
 "./need-to-know/icon-512.png": "e8152f8a77",
 "./need-to-know/": "f39a664114",
 "./need-to-know/manifest.webmanifest": "b62c6e7061",
 "./naming-the-weight/apple-touch-icon.png": "52884a7719",
 "./naming-the-weight/icon-192.png": "74b31f2659",
 "./naming-the-weight/icon-512.png": "6880023426",
 "./naming-the-weight/": "ff6f889866",
 "./naming-the-weight/manifest.webmanifest": "34c48f0f0f",
 "./one-way/apple-touch-icon.png": "6dbfd0cdaa",
 "./one-way/icon-192.png": "14cf8bf949",
 "./one-way/icon-512.png": "2c52e67631",
 "./one-way/": "db62afa252",
 "./one-way/manifest.webmanifest": "fb1cd42b10"
};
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
