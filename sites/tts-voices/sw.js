/* Offline shell for Eve/Ani voices. Voice audio itself is cached by the page in ship-tts-voices-v1. */
const CACHE="ship-tts-shell-v3";
const ASSETS=["./","./index.html","../../eve-voice.js","../../gate.js","./dreamscape-data.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim());});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;}).catch(()=>caches.match(e.request)));});
