
const prefix='letters-'+self.registration.scope+'-';
const cacheName=prefix+'1798339030592';
const files=["./asset-manifest.json","./city.webp","./dusk.webp","./favicon.ico","./hill.webp","./icon192.png","./icon512.png","./index.html","./lake.webp","./logo192.png","./logo512.png","./manifest.json","./mountain.svg","./night.webp","./sea.webp","./snow.webp","./about/index.html","./archive/index.html","./auth/index.html","./browse/index.html","./me/index.html","./write/index.html","./post/51/index.html","./post/52/index.html","./post/53/index.html","./post/54/index.html","./post/55/index.html","./post/56/index.html","./post/57/index.html","./post/58/index.html","./post/59/index.html","./static/css/main.cb1b30f7.css","./static/js/206.87b717d4.chunk.js","./static/js/298.c95709d5.chunk.js","./static/js/384.0e49fbe9.chunk.js","./static/js/391.0baf5eab.chunk.js","./static/js/697.ca8b29c7.chunk.js","./static/js/main.baedb1e1.js"];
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