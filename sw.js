/* Card2Phone service worker v10 — shell + chunks cache-first, .mp3 bypass */
var CACHE='card2phone-v10';
var SHELL=['./','index.html','chunks/chunk-00.js','assets/icon-hd-512.png','assets/icon-hd-180.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return k===CACHE?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(/\.mp3$/i.test(url.pathname))return; /* sons via blob do chunk; mp3 nunca cacheado */
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('index.html',cp)});return r}).catch(function(){return caches.match('index.html')}));
    return;}
  /* chunks e icones: cache-first (lazy, guarda o que baixar) */
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit)return hit;
    return fetch(e.request).then(function(r){
      if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)})}
      return r;});}));});
