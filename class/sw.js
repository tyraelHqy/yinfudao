const version='island-gh-ff908096eee2659b'
const absolute=file=>new URL(file,self.registration.scope).href
const urls=["apple-icon.png","art/academy.webp","art/boat.webp","art/bridge.webp","art/castle.webp","art/cat.webp","art/chest.webp","art/drum.webp","art/forest.webp","art/landing-academy.webp","art/landing-cat.webp","art/landing-island.webp","art/landing-sea.webp","art/light.webp","art/sea.webp","assets/Book-BLtlDv53.js","assets/Book-Bvx8IhDm.css","assets/Map-mOgfpYOF.js","assets/Records-Ca6Rb7Uw.js","assets/Records-HFFpQum7.css","assets/Teaching-CZKOKW84.js","assets/Workspace-46EaN1oW.js","assets/Workspace-Cvcul-YH.css","assets/baloo-2-latin-800-normal-BNSnghNZ.woff2","assets/bravura-CBWYXOFh.woff2","assets/browser-CqDbEFy1.js","assets/index-DPaihhO0.js","assets/index-wKR7qlux.css","body.woff2","bold.woff2","display.woff2","favicon.png","icon-192.png","icon-512.png","index.html","island.webmanifest","score.html"].map(absolute)
const first=["art/landing-cat.webp","art/landing-island.webp","art/landing-sea.webp","assets/index-DPaihhO0.js","assets/index-wKR7qlux.css","index.html"].map(absolute)
const known=new Set(urls)
const home=absolute('index.html')
const entry=absolute('start.html')

async function warm(files){
  const cache=await caches.open(version)
  const missing=[]
  for(const url of files)if(!await cache.match(url))missing.push(url)
  if(missing.length)await cache.addAll(missing.map(url=>new Request(url,{cache:url===home?'no-cache':'default'})))
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  await warm(first)
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith('island-gh-')&&k!==version).map(k=>caches.delete(k)))
  await self.clients.claim()
})()))
// Do not download the whole atlas on the first visit. Visitors explicitly
// requesting offline use can still cache all illustrations and every activity.
self.addEventListener('message',e=>{
  if(e.data!=='offline'&&e.data!=='study')return
  const files=e.data==='offline'?urls:urls.filter(url=>/\/(score\.html|favicon\.png)$|\/assets\/(Workspace-|browser-|bravura-|baloo-)|\/art\/(landing-academy|chest|cat|boat|sea)\.webp$/.test(url))
  e.waitUntil(warm(files).then(()=>e.ports[0]?.postMessage(true),()=>e.ports[0]?.postMessage(false)))
})
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  const url=new URL(e.request.url)
  url.search='';url.hash=''
  const key=url.href===self.registration.scope||url.href===entry?home:url.href
  if(!known.has(key))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    if(key===home){
      // Never put a new index.html into the previous worker's offline bundle.
      try{
        const response=await fetch(e.request,{cache:'no-cache'})
        if(response.ok)return response
      }catch{/* offline */}
    }
    const found=await cache.match(key)
    if(found)return found
    const response=await fetch(e.request)
    if(response.ok)try{await cache.put(key,response.clone())}catch{/* optional cache */}
    return response
  })())
})
