const version='island-gh-4e868b221dd0f304'
const absolute=file=>new URL(file,self.registration.scope).href
const urls=["apple-icon.png","art/academy.webp","art/boat.webp","art/bridge.webp","art/castle.webp","art/cat.webp","art/chest.webp","art/drum.webp","art/forest.webp","art/landing-academy.webp","art/landing-cat.webp","art/landing-island.webp","art/landing-sea.webp","art/light.webp","art/sea.webp","assets/Book-Bvx8IhDm.css","assets/Book-CTOyA9lf.js","assets/IslandNotes-BPG-FSzP.woff2","assets/Map-CQtUaD2c.js","assets/Records-BIViXaka.js","assets/Records-HFFpQum7.css","assets/TeacherReview-BtAyWs6R.js","assets/TeacherReview-aEyDDqET.css","assets/Teaching-D5oQcECz.js","assets/Workspace-CiqGSmdn.js","assets/Workspace-Do0XXhWS.css","assets/_commonjsHelpers-CqkleIqs.js","assets/baloo-2-latin-800-normal-BNSnghNZ.woff2","assets/book-open-Nkzfbijf.js","assets/bravura-CBWYXOFh.woff2","assets/browser-CujOq0-h.js","assets/index-BLTk8D0u.js","assets/index-wKR7qlux.css","assets/notation-29Tc12yQ.css","assets/notation-gFwuIM-0.js","assets/review-packet-BxuQ_KO3.js","assets/review-portal-2z09pHPa.js","assets/scan-BFJ836tA.js","assets/summary-BbNRLHsT.js","assets/teacher-BkbvdlLe.js","assets/teacher-CRnhh6Yg.css","body.woff2","bold.woff2","display.woff2","favicon.png","icon-192.png","icon-512.png","index.html","island.webmanifest","score.html","teacher.html"].map(absolute)
const first=["art/landing-cat.webp","art/landing-island.webp","art/landing-sea.webp","assets/book-open-Nkzfbijf.js","assets/index-BLTk8D0u.js","assets/index-wKR7qlux.css","assets/summary-BbNRLHsT.js","index.html"].map(absolute)
const known=new Set(urls)
const home=absolute('index.html')
const entry=absolute('start.html')
const pages=new Set([home,absolute('score.html'),absolute('teacher.html')])

async function warm(files){
  const cache=await caches.open(version)
  const missing=[]
  for(const url of files)if(!await cache.match(url))missing.push(url)
  if(missing.length)await cache.addAll(missing.map(url=>new Request(url,{cache:pages.has(url)?'no-cache':'default'})))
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
  const files=e.data==='offline'?urls:urls.filter(url=>/\/(score\.html|teacher\.html|favicon\.png)$|\/assets\/(Workspace-|browser-|_commonjsHelpers-|play-example-|review-packet-|TeacherReview-|teacher-|notation-|IslandNotes-|baloo-)|\/art\/(landing-academy|chest|cat|boat|sea)\.webp$/.test(url))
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
    if(pages.has(key)){
      // Never put a new HTML entry into the previous worker's offline bundle.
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
