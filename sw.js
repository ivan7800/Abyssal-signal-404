const PREFIX='abyssal-signal-404:'+self.registration.scope+':';
const CACHE=PREFIX+'release-1.0.0-rc.18';
const FILES=['./','./index.html','./style.css','./src/main.js','./src/engine/platform.js','./src/engine/core.js','./src/engine/render.js','./src/engine/audio.js','./src/engine/rail.js','./src/abyss/campaign.js','./src/abyss/descent.js','./src/abyss/transmission.js','./src/abyss/leviathan.js','./src/abyss/madness.js','./src/abyss/game.js','./src/abyss/symphony.js','./src/abyss/art.js','./src/abyss/polish.js','./src/abyss/tactical.js','./src/abyss/unknown.js','./src/abyss/rogue.js','./src/abyss/chronicles.js','./src/abyss/cinematic.js','./src/abyss/endgame.js','./JUGAR.html','./STUDIO.html','./studio.html','./studio.css','./src/studio/model.js','./src/studio/ui.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const urls=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);url.search='';url.hash='';
  const key=url.href;if(!urls.has(key))return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(key))||fetch(e.request)));
});
