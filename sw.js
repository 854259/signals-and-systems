const scope=self.registration.scope;
const cacheName='signals-and-systems:'+scope;
const index=scope+'index.html';
const files=[index,scope+'manifest.webmanifest',scope+'icon-192.png',scope+'icon-512.png',scope+'apple-touch-icon.png'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.headers.has('range'))return;
 const url=new URL(request.url);
 url.search=url.hash='';
 // 根路径和 index.html 共用同一份最新课程，章节与复习路由由页面处理。
 const key=url.href===scope?index:url.href;
 if(!files.includes(key))return;
 event.respondWith((async()=>{
  let response;
  try{
   response=await fetch(request,{cache:'no-cache'});
  }catch{/* 离线时使用最近一次成功的响应 */}
  if(response?.status===200&&!response.redirected){
   try{
    const cache=await caches.open(cacheName);
    await cache.put(key,response.clone());
   }catch{/* 缓存空间不足时仍可在线学习 */}
   return response;
  }
  return await caches.match(key,{cacheName})||response||Response.error();
 })());
});
