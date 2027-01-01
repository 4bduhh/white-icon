const C="wi-v4";
const LIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(async c=>{
    await c.addAll(FILES);
    await c.put(LIB,await fetch(LIB,{mode:"no-cors"}));
  }));
});
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// network first: always the latest app; the cache is used only when offline
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  const ok=u.origin===location.origin||["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname);
  if(r.method!=="GET"||!ok)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:r.mode==="navigate"})));
});