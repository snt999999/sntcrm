(function(){
 'use strict';
 const btn=document.getElementById('crmPushEnable'),test=document.getElementById('crmPushTest'),status=document.getElementById('crmPushStatus');
 if(!btn)return;
 const supported=()=>('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&window.isSecureContext);
 const pass=()=>typeof pwd==='function'?pwd():'';
 let busy=false;
 function msg(s){status.textContent=s;}
 function decode(x){return Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-x.length%4)%4)),c=>c.charCodeAt(0));}
 async function api(action,subscription,password=pass()){
  const r=await crmFetch('/crm-push?action='+action,{method:subscription?'POST':'GET',headers:{'x-admin-password':password,'content-type':'application/json'},cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined,body:subscription?JSON.stringify(subscription):undefined});
  const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'Ошибка сервера уведомлений');return d;
 }
 async function registration(){
  const reg=await navigator.serviceWorker.register('/calendar-push-sw.js',{scope:'/'});
  for(let i=0;i<80;i++){
   if(reg.active?.scriptURL.endsWith('/calendar-push-sw.js')&&reg.active.state==='activated')return reg;
   await new Promise(resolve=>setTimeout(resolve,150));
  }
  throw Error('Не удалось запустить службу уведомлений. Закройте и снова откройте приложение.');
 }
 async function refresh(sync=false){
  if(!pass())return;
  if(!supported()){btn.disabled=true;test.hidden=true;msg('Для уведомлений на iPhone откройте приложение с экрана «Домой» (iOS 16.4+).');return;}
  try{
   const r=await navigator.serviceWorker.getRegistration('/calendar-push-sw.js');
   const s=r&&r.active?.scriptURL.endsWith('/calendar-push-sw.js')?await r.pushManager.getSubscription():null;
   if(s&&Notification.permission==='granted'){
    if(sync)await api('subscribe',s);
    btn.textContent='Отключить уведомления';btn.dataset.enabled='1';test.hidden=false;msg('Уведомления включены на этом устройстве.');
   }else{btn.textContent='Включить уведомления';btn.dataset.enabled='0';test.hidden=true;msg('Разрешите уведомления о новых записях.');}
  }catch(e){msg('Уведомления: '+e.message);btn.dataset.enabled='0';btn.textContent='Включить уведомления';test.hidden=true;}
 }
 async function disconnect(password=pass()){
  if(!supported())return;
  const r=await navigator.serviceWorker.getRegistration('/calendar-push-sw.js');
  const sub=r&&r.active?.scriptURL.endsWith('/calendar-push-sw.js')?await r.pushManager.getSubscription():null;
  if(sub){try{if(password)await api('unsubscribe',sub,password);}finally{await sub.unsubscribe();}}
 }
 window.crmPushLogout=async password=>{try{await disconnect(password);}catch(_){}};
 window.crmPushLogin=()=>refresh(true);
 btn.addEventListener('click',async()=>{
  if(busy||!pass())return;busy=true;btn.disabled=true;
  try{
   if(btn.dataset.enabled==='1'){await disconnect();await refresh();return;}
   if(!supported())throw Error('Браузер не поддерживает push-уведомления');
   // Request on a direct user gesture, before any network call (required on iOS).
   if(await Notification.requestPermission()!=='granted')throw Error('Разрешите уведомления в настройках браузера или телефона.');
   msg('Подключаю уведомления…');
   const {publicKey}=await api('key'),r=await registration(),key=decode(publicKey);
   let s=await r.pushManager.getSubscription();
   if(s&&s.options.applicationServerKey&&decode(publicKey).some((b,i)=>b!==new Uint8Array(s.options.applicationServerKey)[i])){
    await s.unsubscribe();s=null;
   }
   if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
   await api('subscribe',s);await refresh();
  }catch(e){msg('Не удалось подключить: '+e.message);}
  finally{busy=false;btn.disabled=false;}
 });
 test.addEventListener('click',async()=>{
  test.disabled=true;
  try{const r=await registration(),s=await r.pushManager.getSubscription();if(!s)throw Error('Сначала включите уведомления');await api('test',s);msg('Тест отправлен. Проверьте уведомления телефона.');}
  catch(e){msg('Проверка уведомлений: '+e.message);}finally{test.disabled=false;}
 });
 if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',event=>{
  if(event.data?.type!=='crm-calendar-push'||!pass())return;
  if(document.querySelector('dialog[open]'))return;
  if(event.data.branch&&event.data.branch!==crmActiveBranch){if(currentUser?.role==='owner')switchCrmBranch(event.data.branch,event.data.id);return;}
  if(typeof setSection==='function')setSection('calendar');
  if(typeof load==='function')load({silent:true}).then(()=>{if(event.data.id&&typeof openRequest==='function')openRequest(event.data.id);});
 });
 if(document.body.classList.contains('logged-in'))refresh(true);
})();
