/* Guarda la página en el teléfono: la segunda vez abre al instante y se puede hojear sin internet.
   Los productos los guarda Firebase por su cuenta. */
const C='regina-1',CDN=/^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.gstatic\.com|fonts\.googleapis\.com)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add('./').catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* La página: primero la guardada y por detrás se busca una nueva. Si cambió, se le avisa */
const pagina=async e=>{const c=await caches.open(C),vieja=await c.match('./'),red=(async()=>{const r=await fetch('./',{cache:'no-cache'});if(r.ok){const nueva=await r.clone().text();if(vieja){const antes=await vieja.clone().text();if(antes!==nueva){await c.put('./',r.clone());for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage('nueva')}}else await c.put('./',r.clone())}return r})();
 if(!vieja)return red;e.waitUntil(red.catch(()=>{}));return vieja.clone()};
const guardado=async e=>{const c=await caches.open(C),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(r.mode==='navigate'&&u.origin===location.origin)return e.respondWith(pagina(e));
 if(CDN.test(r.url)||(u.origin===location.origin&&/\.(png|jpg)$/.test(u.pathname)))e.respondWith(guardado(e))});
