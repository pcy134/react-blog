
const prefix='letters-'+self.registration.scope+'-';
const cacheName=prefix+'1798303267252';
const files=["./asset-manifest.json","./city.webp","./dusk.webp","./favicon.ico","./hill.webp","./icon192.png","./icon512.png","./index.html","./lake.webp","./logo192.png","./logo512.png","./manifest.json","./mountain.svg","./night.webp","./sea.webp","./snow.webp","./static/css/main.d6a8c070.css","./static/js/206.87b717d4.chunk.js","./static/js/298.04144241.chunk.js","./static/js/384.f2963bae.chunk.js","./static/js/391.0baf5eab.chunk.js","./static/js/697.12f3b127.chunk.js","./static/js/main.b5a9d8e8.js"];
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(f,{cache:'reload'}))))
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request.mode==='navigate'?'./index.html':event.request)).then(hit=>hit||fetch(event.request)));
});