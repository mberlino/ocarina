const CACHE='ocarina-v7';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>
    fetch(new Request(f,{cache:'reload'})).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url),same=url.origin===location.origin;
  const page=req.mode==='navigate'||(same&&(url.pathname.endsWith('/')||url.pathname.endsWith('.html')));
  if(page){
    // pagina: prima la rete (sempre aggiornata), la copia salvata solo offline
    e.respondWith(fetch(url.origin+url.pathname,{cache:'no-cache'}).then(r=>{
      if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp))}return r;
    }).catch(()=>caches.match('index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{
    if(r.ok&&(same||url.hostname.includes('fonts.g'))){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r;
  })));
});
