const id='shici-offline-v3';
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(id);await c.addAll(['./','./guide.html','./icon.png','./manifest.webmanifest']);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await caches.delete('shici-offline-v1');await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 let url=new URL(e.request.url);url.search='';url.hash='';
 if(url.pathname.endsWith('/index.html'))url.pathname=url.pathname.slice(0,-10);
 e.respondWith((async()=>{const c=await caches.open(id);const k=url.href;
 try{const r=await fetch(e.request);if(r.ok)await c.put(k,r.clone());return r.ok?r:(await c.match(k)||r)}catch{return await c.match(k)||Response.error()}})())
});