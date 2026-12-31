// Aplikacja działa z pamięci telefonu, więc nowa wersja wchodzi dopiero po zgodzie użytkownika.
const C='sprzet-__WERSJA__',F=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',...['lg','box','salon','proj','marantz','cdr','amp','cd','cdback'].map(n=>`./img/${n}.webp`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data=='aktualizuj')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sprzet-')&&x!=C&&x!='sprzet-sciezki').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||!u.href.startsWith(self.registration.scope))return;
 // Lista wersji i własne ścieżki zawsze z sieci (ścieżki bez internetu: ostatnio pobrane).
 if(u.pathname.endsWith('/wersja.json'))return;
 if(u.pathname.endsWith('/sciezki.json'))return e.respondWith(fetch(u.href,{cache:'no-store'}).then(async r=>{const c=await caches.open('sprzet-sciezki');if(r.ok)await c.put(u.href,r.clone());else if(r.status==404)await c.delete(u.href);return r}).catch(()=>caches.open('sprzet-sciezki').then(c=>c.match(u.href)).then(r=>r||Response.error())));
 const key=e.request.mode=='navigate'?'./index.html':e.request;
 e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
