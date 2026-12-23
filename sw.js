const C='ww-3',F=["./", "index.html", "app.js", "style.css", "manifest.webmanifest", "edits.json", "icon-192.png", "icon-512.png", "fonts/vazir.woff2", "fonts/nasta.ttf", "img/hafez.webp", "img/rose.webp", "img/garden.webp", "img/frontis.webp", "img/rudabeh.webp", "img/rostam.webp", "img/zahhak.webp", "img/bijan.webp", "img/simorgh.webp", "img/farhad.webp", "img/leyli.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ww-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// نمایش فوری از حافظه و به‌روزرسانی در پس‌زمینه
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(e.request.method!=='GET'||!u.startsWith(self.registration.scope)||u.endsWith('.mp3'))return;
  const net=fetch(u,{cache:'no-cache'}).then(async r=>{if(r.status===200){const c=await caches.open(C);await c.put(e.request,r.clone())}return r});
  const res=caches.match(e.request,{ignoreSearch:true}).then(r=>r||net.then(x=>x.clone()));
  e.respondWith(res); e.waitUntil(net.then(()=>res).catch(()=>{}));
});
