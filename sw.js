const root = self.registration.scope
const prefix = 'dusk-' + root + '-'
const version = prefix + '2'
const paths = ['./','index.html','manifest.webmanifest','180.png','192.png','512.png']
const urls = paths.map(p => new URL(p, root).href)
self.oninstall = e => e.waitUntil((async()=>{
  const cache = await caches.open(version)
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})())
self.onactivate = e => e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix) && key!==version) await caches.delete(key)
  await self.clients.claim()
})())
self.onfetch = e => {
  if(e.request.method!=='GET')return
  const url=new URL(e.request.url)
  url.search=''
  if(!urls.includes(url.href))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    return await cache.match(url.href) || fetch(e.request)
  })())
}
