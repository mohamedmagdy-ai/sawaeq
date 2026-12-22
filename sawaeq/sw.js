/* المكاتب الفنية — بيخلي البرنامج يفتح من الموبايل حتى لو النت قاطع.
   البرنامج نفسه (index.html): من النت الأول عشان أي نسخة جديدة ترفعها تظهر على طول، ولو مفيش نت من النسخة المحفوظة.
   المكتبات والخطوط (إكسل، PDF، الخطوط): من المحفوظ الأول وبتتحدّث في الخلفية.
   البيانات نفسها مش هنا: على الجهاز + المزامنة الأونلاين زي الكمبيوتر بالظبط. */
const CACHE = 'sawaeq-v13';   // v3 (20 Dec): the new name «المكاتب الفنية»
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  const req = e.request; if(req.method!=='GET') return;
  const u = new URL(req.url);
  // the online sync (Firebase / Google) always goes to the net, never from the cache
  if(/^(firestore|identitytoolkit|securetoken|firebaseinstallations|www)\.googleapis\.com$/.test(u.host)) return;
  const isPage = req.mode==='navigate' || (u.origin===location.origin && /(\/|index\.html)$/.test(u.pathname));
  if(isPage){
    e.respondWith(fetch(req).then(r=>{ const cp = r.clone(); caches.open(CACHE).then(c=>c.put('./index.html', cp)); return r; })
      .catch(()=>caches.match('./index.html').then(r=>r || caches.match('./'))));
    return;
  }
  // the program's libraries and fonts (from the CDN) and its own files: the saved copy first, refreshed behind
  if(u.origin===location.origin || /cdnjs|jsdelivr|unpkg|fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs/.test(u.host+u.pathname)){
    e.respondWith(caches.open(CACHE).then(c=>c.match(req).then(hit=>{
      const net = fetch(req).then(r=>{ if(r && (r.ok || r.type==='opaque')) c.put(req, r.clone()); return r; }).catch(()=>hit);
      return hit || net;
    })));
  }
});
