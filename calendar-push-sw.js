// Network-only service worker: supports Web Push, never caches CRM/customer data.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 try{for(const key of await caches.keys())if(key.includes('solncanet'))await caches.delete(key);}catch(_){}
 await self.clients.claim();
})()));
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch(_){}
 const title=String(data.title||'СОЛНЦАНЕТ');
 const body=String(data.body||'В календаре появилась новая запись.');
 const id=/^[a-f0-9-]{36}$/i.test(data.id||'')?data.id:'';
 event.waitUntil(self.registration.showNotification(title,{body,icon:'/assets/icons/icon-192.png',badge:'/assets/icons/icon-192.png',tag:id?'calendar-'+id:undefined,data:{id,branch:data.branch==='tyumen'?'tyumen':'ekb'},renotify:false}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const id=event.notification.data?.id,branch=event.notification.data?.branch==='tyumen'?'tyumen':'ekb';
 const url=new URL('/admin.html',self.location.origin);
 if(id)url.searchParams.set('open',id);url.searchParams.set('branch',branch);
 url.hash='calendar';
 event.waitUntil((async()=>{
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
   if(new URL(client.url).pathname==='/admin.html'){
    // Avoid navigating an existing form. An already-open CRM can be focused.
    try{client.postMessage({type:'crm-calendar-push',id,branch});await client.focus();return;}catch(_){}
   }
  }
  await self.clients.openWindow(url.href);
 })());
});
