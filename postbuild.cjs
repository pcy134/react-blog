// 对生产构建生成离线清单，包含按需加载的编辑器和统计页。
const fs = require('fs');
// GitHub Pages 的项目站点没有服务端 rewrite，预生成可直接刷新的页面入口。
if (process.env.PAGES_BUILD === '1') {
  // 在浏览器预读样式和脚本前指定项目根目录，保证嵌套页面的资源路径正确。
  const html = fs.readFileSync('build/index.html', 'utf8');
  const result = html.replace(/<base href="\/"\s*\/?>/, '<base href="/react-blog/">');
  if (!result.includes('<base href="/react-blog/">')) throw Error('缺少站点根目录');
  fs.writeFileSync('build/index.html', result);
  fs.copyFileSync('build/index.html', 'build/404.html');
  fs.writeFileSync('build/.nojekyll', '');
  for (const path of [
    'about',
    'me',
    'archive',
    'auth',
    'write',
    'browse',
    ...JSON.parse(process.env.POST_IDS || '[51,52,53,54,55,56,57,58,59]').map((id) => 'post/' + id),
  ]) {
    if (!/^[\w-]+(\/[\w-]+)?$/.test(path)) throw Error('Invalid page path');
    fs.mkdirSync('build/' + path, { recursive: true });
    fs.copyFileSync('build/index.html', 'build/' + path + '/index.html');
  }
}
const files = fs
  .readdirSync('build', { recursive: true })
  .filter(
    (f) =>
      fs.statSync('build/' + f).isFile() &&
      !/^(?:\.nojekyll|_redirects|404.html)$/.test(f) &&
      !/\.map$|\.txt$|^sw\.js$/.test(f),
  )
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
