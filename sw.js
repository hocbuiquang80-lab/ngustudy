const C='ngu-study-v2';
const FONT_CSS='https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap';
const isFont=u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
/* Tải sẵn phông chữ để mất mạng vẫn dùng đúng phông */
async function saveFonts(c){
 const r=await fetch(FONT_CSS,{mode:'cors'});if(!r.ok)return;
 await c.put(FONT_CSS,r.clone());
 const files=[...(await r.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);
 await Promise.all([...new Set(files)].map(u=>c.add(u).catch(()=>{})));
}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{
 await c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png']);
 await saveFonts(c).catch(()=>{})}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ngu-study-')&&k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 const save=r=>{if(r.ok||(r.type==='opaque'&&isFont(q.url))){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,k)))}return r};
 /* Phông: dùng bản đã lưu trước. Còn lại: có mạng lấy bản mới, mất mạng dùng bản đã lưu */
 if(isFont(q.url))e.respondWith(caches.match(q.url,{ignoreVary:true}).then(m=>m||fetch(q).then(save)));
 else e.respondWith(fetch(q).then(save).catch(()=>caches.match(q,{ignoreSearch:true})))});
