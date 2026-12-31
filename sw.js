/* Ưu tiên tải bản mới từ mạng, chỉ dùng bản lưu khi mất mạng */
const CACHE='toan-2026-12-31';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);
  await self.clients.claim();
  for(const c of await self.clients.matchAll({type:'window'})) c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==location.origin) return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(q,{cache:'no-cache'});
      if(r.ok&&r.status!==206) c.put(q,r.clone()).catch(()=>{});
      return r;
    }catch(err){
      const hit=await c.match(q);
      if(hit) return hit;
      throw err;
    }
  })());
});
