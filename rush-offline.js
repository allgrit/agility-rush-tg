// 97e8b35d547ff4bb
// Только статическая страница игры без параметров запуска. API, данные
// Telegram и ключи не входят в кеш. Обновления всегда берём сначала из сети.
const root=new URL(self.registration.scope)
const cacheName='agility-rush:'+root.pathname
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    const res=await fetch(root.href,{cache:'no-cache',credentials:'omit',redirect:'error'})
    if(!res.ok||!res.headers.get('Content-Type')?.includes('text/html'))throw Error('offline')
    await cache.put(root.href,res)
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  const {request}=event,url=new URL(request.url)
  if(request.mode!=='navigate'||request.method!=='GET'||url.origin!==root.origin||
    ![root.pathname,root.pathname+'index.html'].includes(url.pathname))return
  event.respondWith((async()=>{
    try{
      const res=await fetch(request)
      if(res.status<500)return res
    }catch{}
    return (await caches.open(cacheName)).match(root.href)
  })())
})
