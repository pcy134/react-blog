// 对生产构建生成离线清单，包含按需加载的编辑器和统计页。
const fs = require('fs');
const files = fs
  .readdirSync('build', { recursive: true })
  .filter((f) => fs.statSync('build/' + f).isFile() && !/\.map$|\.txt$|^sw\.js$/.test(f))
  .map((f) => './' + f.replaceAll('\\', '/'));
fs.writeFileSync(
  'build/sw.js',
  `
const prefix='letters-'+self.registration.scope+'-';
const cacheName=prefix+'${Date.now()}';
const files=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(f,{cache:'reload'}))))
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request.mode==='navigate'?'./index.html':event.request)).then(hit=>hit||fetch(event.request)));
});`,
);
