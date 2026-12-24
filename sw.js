const F=['./','index.html','style.css','config.js','chung.js','https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open('kt-v3').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.search||(u.origin!==location.origin&&u.host!=='cdn.jsdelivr.net'))return;
  e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
});
