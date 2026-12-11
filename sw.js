/* Krypto Terminal: Offline-Speicher und schneller Start */
const CACHE='tt-v1';
const CORE=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===self.location.origin){
    /* eigene Dateien: immer zuerst die neueste Version holen, offline aus dem Speicher */
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok&&!u.search.includes('chk=')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(u.pathname,cp))}return res})
      .catch(()=>caches.match(u.pathname).then(m=>m||caches.match('./'))));return}
  if(/(^|\.)cdn\.jsdelivr\.net$|^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    /* Chart-Bibliothek und Schriften: aus dem Speicher, einmal laden */
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))}
});
