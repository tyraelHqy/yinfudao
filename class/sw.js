const version='island-gh-a79a6f98c4ca6614'
const urls=["art/academy.webp","art/boat.webp","art/bridge.webp","art/castle.webp","art/cat.webp","art/chest.webp","art/drum.webp","art/forest.webp","art/light.webp","art/sea.webp","assets/baloo-2-latin-800-normal-BNSnghNZ.woff2","assets/bravura-CBWYXOFh.woff2","assets/browser-CqDbEFy1.js","assets/index-BM708Y7E.css","assets/index-iI1upQhl.js","body.woff2","bold.woff2","display.woff2","icon-192.png","icon-512.png","index.html","island.webmanifest"].map(file=>new URL(file,self.registration.scope).href)
const known=new Set(urls)
const home=new URL('index.html',self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith('island-gh-')&&k!==version).map(k=>caches.delete(k)))
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  const url=new URL(e.request.url)
  url.search='';url.hash=''
  const key=url.href===self.registration.scope?home:url.href
  if(!known.has(key))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    return (await cache.match(key))||fetch(e.request)
  })())
})
