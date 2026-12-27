const id='shici-offline-v1';
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(id);await c.addAll(['./','./icon.png','./manifest.webmanifest']);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
e.respondWith((async()=>{const c=await caches.open(id);const k=e.request.mode==='navigate'?'./':e.request;
try{const r=await fetch(e.request);if(r.ok)await c.put(k,r.clone());return r.ok?r:(await c.match(k)||r)}catch{return await c.match(k)||Response.error()}})())});