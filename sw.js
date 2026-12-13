const C='lulu-v4',X='lulu-ext-v1';
const F=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
const EXT=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net','staticimgly.com'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(u=>c.add(u)))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==X).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // التطبيق نفسه: الشبكة أولاً ثم النسخة المخزّنة عند انقطاع الإنترنت
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r)));
  }else if(EXT.some(h=>u.hostname===h||u.hostname.endsWith('.'+h))){
    // الخطوط ونموذج إزالة الخلفية: المخزّن أولاً حتى يعمل التطبيق بدون إنترنت بعد أول استخدام
    e.respondWith(caches.open(X).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res}))));
  }
});
