const C='ain-v30',X='ain-ext-1',F=['./','index.html','manifest.json','emblem.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
/* موارد خارجية ثابتة (نسخ محددة) تُحفظ لتعمل الشاشات بلا إنترنت: وحدات Firebase، خط IBM Plex، مكتبتا QR وExcel */
const EXT=u=>/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/|cdnjs\.cloudflare\.com\/ajax\/libs\/)/.test(u);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!=X).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!='GET')return;
  const same=new URL(q.url).origin==location.origin;
  if(!same){
    if(!EXT(q.url))return; /* Firestore / Auth وغيرها: مباشرة للشبكة دون تدخل */
    /* الخط (css) يُحدَّث بالخلفية؛ البقية نسخ ثابتة: من الكاش أولاً */
    const css=q.url.startsWith('https://fonts.googleapis.com/');
    e.respondWith(caches.open(X).then(c=>c.match(q).then(h=>{
      const net=()=>fetch(q).then(r=>{if(r&&(r.ok||r.type=='opaque'))c.put(q,r.clone());return r});
      if(h){if(css)net().catch(()=>{});return h}
      return net()
    })));return}
  /* نفس النطاق: الشبكة أولاً مع إعادة تحقق (GitHub Pages يضع max-age=600)، وإن تأخرت أكثر من 4 ثوانٍ نعرض المحفوظ */
  const cached=()=>caches.match(q,{ignoreSearch:true});
  const net=fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r});
  e.respondWith(new Promise(res=>{let d=false;
    const t=setTimeout(()=>cached().then(c=>{if(c&&!d){d=true;res(c)}}),4000);
    net.then(r=>{if(!d){d=true;clearTimeout(t);res(r)}}).catch(()=>{clearTimeout(t);if(!d){d=true;cached().then(c=>res(c||caches.match('index.html')))}})}))});
