const prefix='wordpop-'+self.registration.scope+'-',cacheName=prefix+'v3'
const files=[...Array.from({length:188},(_,i)=>'./tw/'+i+'.mp3'),'./index.html','./style.css','./manifest.webmanifest','./vendor/three.js','./assets/icons.js','./assets/fredoka.woff2','./assets/title.woff2','./assets/icon-192.png','./assets/icon-512.png','./assets/maskable.png','./words.js','./park.js','./software.js','./app.js',...Array.from({length:178},(_,i)=>'./sounds/'+String(i).padStart(3,'0')+'.mp3')]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 for(let i=0;i<files.length;i+=12)await cache.addAll(files.slice(i,i+12).map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  const f=await c.match(new URL(req.url).pathname===new URL(self.registration.scope).pathname?'./index.html':req.url,{ignoreSearch:true})
  if(!f)return fetch(req)
  const range=req.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(!range)return f
  const buf=await f.arrayBuffer(),start=+range[1],end=Math.min(range[2]?+range[2]:buf.byteLength-1,buf.byteLength-1)
  if(start>end)return new Response(null,{status:416})
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':String(end-start+1),'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'}})
 })())
})

