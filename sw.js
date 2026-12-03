const C='ain-v22',F=['./','index.html','manifest.json','emblem.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!='GET')return;
  const same=new URL(q.url).origin==location.origin;
  /* نفس النطاق: دائماً نسأل الخادم أولاً مع إعادة التحقق (no-cache) كي لا تُعرض نسخة قديمة من ذاكرة المتصفح (GitHub Pages يضع max-age=600) */
  e.respondWith((same?fetch(q.url,{cache:'no-cache'}):fetch(q)).then(r=>{if(r.ok&&same){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
