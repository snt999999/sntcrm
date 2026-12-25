'use strict';
(() => {
 const $=id=>document.getElementById(id);
 let branch=new URLSearchParams(location.search).get('branch')==='tyumen'?'tyumen':'ekb';
 const params=new URLSearchParams(location.search);
 let chosen=['ekb','tyumen'].includes(params.get('branch'))||params.has('manage');
 if(!chosen){document.querySelector('.booking-heading h1').textContent='Онлайн-запись';document.querySelector('.booking-heading p').textContent='Выберите филиал для онлайн-записи.';document.querySelector('.booking-eyebrow').textContent='СОЛНЦАНЕТ';}
 $('bookingApp').hidden=!chosen;
 document.querySelectorAll('[data-city]').forEach(a=>a.setAttribute('aria-current',chosen&&a.dataset.city===branch?'true':'false'));
 if(branch==='tyumen'){for(const [id,tel,label] of [['helpPhone1','+73452613244','+7 (345) 261-32-44'],['helpPhone2','+79223962244','+7 (922) 396-22-44']]){const a=$(id);a.href='tel:'+tel;a.textContent=label;}}
 let city=branch==='tyumen'?'Тюмень':'Екатеринбург';
 const branchUrl=url=>branch==='tyumen'?url+(url.includes('?')?'&':'?')+'branch=tyumen':url;
 if(branch==='tyumen'){document.body.dataset.branch='tyumen';document.querySelector('[data-direction="Авто"]').hidden=true;const addr=$('bookingAddress');if(addr)addr.placeholder='Тюмень, улица, дом';}
 const cityLabel=$('bookingBranchName');if(cityLabel)cityLabel.textContent=chosen?'Город записи':'Выберите город';
 document.querySelector('.booking-eyebrow').textContent=chosen?'СОЛНЦАНЕТ · '+city.toUpperCase():'СОЛНЦАНЕТ';
 document.querySelector('.booking-branch-nav').classList.toggle('is-chosen',chosen);
 if(params.has('manage')){document.querySelector('.booking-branch-nav').hidden=true;document.querySelector('.booking-heading h1').textContent='Управление записью';document.querySelector('.booking-heading p').textContent='Информация о заявке и запрос на перенос или отмену.';}
 function syncHomeLinks(){document.querySelectorAll('a[href^="/index.html"]').forEach(a=>a.href='/index.html'+(chosen?'?branch='+branch:''));}syncHomeLinks();
 if(branch==='tyumen'){document.querySelector('meta[name=description]').content='Онлайн-запись на архитектурное тонирование СОЛНЦАНЕТ в Тюмени. Заявка на бесплатный замер.';}
 const state={step:1,direction:'',kind:'',serviceId:'',date:'',time:'',month:'',services:[],turnstileToken:'',turnstileId:null,started:Date.now(),requestKey:crypto.randomUUID(),submitted:null,files:[],busy:false,uploading:false,abortRequested:false,activeXhr:null,activeSession:null,uploaded:new Set(),slots:[],ready:false,uploadAvailable:false,maxFileSizeBytes:10*1024*1024,siteKey:null};
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ekbDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const dateUTC=s=>new Date(s+'T12:00:00Z');
 const plusDays=(s,n)=>{const d=dateUTC(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const monthFirst=s=>s.slice(0,7)+'-01';
 const nextMonth=(s,delta)=>{const d=dateUTC(s);d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+delta);return d.toISOString().slice(0,10)};
 const money=(v,s)=>v===null||v===undefined?'Цена уточняется':Number(v)===0?'Бесплатно':'от '+Number(v).toLocaleString('ru-RU')+' ₽'+(s?.direction==='Архитектура'&&s?.kind==='Монтаж'?'/м²':s?.name==='Бронирование порогов'?'/шт.':'');
 const alert=(message,good=false)=>{const e=$('bookingAlert');e.textContent=message;e.classList.toggle('good',good);e.hidden=!message;};
 const api=async (url,init={})=>{const r=await fetch(branchUrl(url),{cache:'no-store',...init});const raw=await r.text();let d;try{d=JSON.parse(raw)}catch{throw new Error('Не удалось получить ответ. Повторите попытку позже.');}if(!r.ok||!d.ok){const message=String(d.error||'');const internal=/supabase|postgres|cloudflare|\br2\b|booking_|stack|rpc|column|schema|relation|function|database|SQL|миграц|секрет|ключ доступа|syntax error/i.test(message);throw new Error(r.status>=500||internal?'Не удалось выполнить запрос. Повторите попытку позже.':message||'Ошибка соединения');}return d;};
 const service=()=>state.services.find(s=>s.id===state.serviceId);
 function step(n){state.step=n;saveDraft();alert('');const measure=state.kind==='Замер'&&state.direction==='Архитектура';$('bookingProgress').classList.toggle('is-measure',measure);const contactProgress=$('bookingProgress').querySelector('span:nth-child(3)');if(contactProgress)contactProgress.innerHTML=(measure?'2':'3')+' <b>Контакты</b>';document.querySelectorAll('.booking-step').forEach(x=>x.hidden=Number(x.dataset.step)!==n);document.querySelectorAll('#bookingProgress span').forEach((x,i)=>{x.classList.toggle('current',i+1===n);x.classList.toggle('done',i+1<n)});$('bookingBack').hidden=n===1;$('bookingNext').hidden=n===3;$('bookingNavigation').hidden=n===3;validate();if(n===2)renderCalendar();if(n===3){summary();renderTurnstile();}window.scrollTo({top:0,behavior:'smooth'});}
 function validate(){saveDraft();const allowed=state.step===1?Boolean(state.serviceId):state.step===2?Boolean(state.date&&state.time):true;$('bookingNext').disabled=!allowed;}
 function clearScheduleSelection(){
   state.date='';state.time='';state.slots=[];
   $('bookingSlots').innerHTML='<span class="booking-hint">Выберите дату в календаре</span>';
 }
 function selectDirection(direction){
   if(state.direction===direction)return; // Re-selecting the same direction must not erase a previous choice.
   state.direction=direction;state.kind=direction==='Авто'?'Авто':'';state.serviceId='';clearScheduleSelection();
   document.querySelectorAll('[data-direction]').forEach(x=>{x.classList.toggle('selected',x.dataset.direction===direction);x.setAttribute('aria-pressed',String(x.dataset.direction===direction));});
   $('bookingKinds').hidden=direction!=='Архитектура';$('bookingServiceBox').hidden=direction==='Архитектура';
   document.querySelectorAll('[data-kind]').forEach(x=>x.classList.remove('selected'));
   updateServices();
 }
 function selectKind(kind){
   if(state.kind===kind){if(kind==='Замер')step(3);return;}
   state.kind=kind;state.serviceId='';clearScheduleSelection();
   document.querySelectorAll('[data-kind]').forEach(x=>{x.classList.toggle('selected',x.dataset.kind===kind);x.setAttribute('aria-pressed',String(x.dataset.kind===kind));});
   if(kind==='Замер'){
     // Measurement is a callback request, not a timed service reservation.
     $('bookingServiceBox').hidden=true;
     const leadService=state.services.find(s=>s.direction==='Архитектура'&&s.kind==='Замер'&&s.name==='Замер / консультация') || state.services.find(s=>s.direction==='Архитектура'&&s.kind==='Замер');
     if(!leadService){alert('Замер временно недоступен. Позвоните нам.');return;}
     state.serviceId=leadService.id;step(3);return;
   }
   $('bookingServiceBox').hidden=false;updateServices();
 }
 function updateServices(){const options=state.services.filter(s=>s.direction===state.direction&&s.kind===state.kind);
   $('bookingServiceCards').innerHTML=options.map(s=>`<button type="button" class="choice" data-service="${esc(s.id)}"><b>${esc(s.name)}</b><small>${esc(money(s.price_from,s))} · ${esc(s.duration_minutes)} мин.</small></button>`).join('');$('bookingServiceCards').querySelectorAll('button').forEach(b=>b.onclick=()=>pickService(b.dataset.service));$('bookingService').innerHTML='<option value="">Выберите услугу</option>'+options.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
   $('bookingServiceHint').textContent=options.length?'':'Для записи на эту услугу позвоните нам.';
   validate();}
 function pickService(id){
   if(id!==state.serviceId){state.serviceId=id;clearScheduleSelection();}
   $('bookingService').value=id;$('bookingServiceCards').querySelectorAll('button').forEach(b=>{b.classList.toggle('selected',b.dataset.service===id);b.setAttribute('aria-pressed',String(b.dataset.service===id));});const s=service();$('bookingServiceHint').textContent=s?`${money(s.price_from,s)} · ${s.duration_minutes} мин.`:'';
   validate();
 }
 function isDateAllowed(day){const today=ekbDay(),last=plusDays(today,30),dow=dateUTC(day).getUTCDay();return day>today&&day<=last&&dow!==0&&dow!==6;}
 function renderCalendar(){const d=dateUTC(state.month);$('bookingMonthTitle').textContent=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).format(d);
   const y=d.getUTCFullYear(),m=d.getUTCMonth(),firstDay=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7,days=new Date(Date.UTC(y,m+1,0)).getUTCDate();let html=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>`<span class="booking-weekday">${x}</span>`).join('');
   for(let i=0;i<firstDay;i++)html+='<span class="booking-day--empty"></span>';
   for(let i=1;i<=days;i++){const v=y+'-'+String(m+1).padStart(2,'0')+'-'+String(i).padStart(2,'0');html+=`<button type="button" class="booking-day ${v===state.date?'selected':''}" data-booking-day="${v}" ${!isDateAllowed(v)?'disabled':''}>${i}</button>`;}
   $('bookingCalendar').innerHTML=html;
   document.querySelectorAll('[data-booking-day]').forEach(b=>b.onclick=()=>pickDay(b.dataset.bookingDay));
   $('bookingPrevMonth').disabled=monthFirst(state.month)<=monthFirst(ekbDay());$('bookingNextMonth').disabled=monthFirst(state.month)>=monthFirst(plusDays(ekbDay(),30));
 }
 async function pickDay(day,restoreTime=''){const requestedService=state.serviceId,requestedBranch=branch;state.date=day;state.time='';renderCalendar();validate();$('bookingSlots').textContent='Проверяем свободное время…';try{const r=await api('/booking-public?mode=slots&service='+encodeURIComponent(state.serviceId)+'&date='+encodeURIComponent(day));if(day!==state.date||requestedService!==state.serviceId||requestedBranch!==branch)return;state.slots=r.slots;$('bookingSlots').innerHTML=r.slots.length?r.slots.map(t=>`<button class="booking-slot" type="button" data-slot="${esc(t)}">${esc(t)}</button>`).join(''):'<span class="booking-hint">На эту дату свободных мест нет. Выберите другой день.</span>';document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{state.time=b.dataset.slot;document.querySelectorAll('[data-slot]').forEach(x=>x.classList.toggle('selected',x===b));validate();});if(r.slots.includes(restoreTime)){state.time=restoreTime;document.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('selected',b.dataset.slot===restoreTime));validate();}}catch(e){if(requestedBranch===branch&&requestedService===state.serviceId&&day===state.date)$('bookingSlots').textContent=e.message;}}
 function summary(){
   const measure=state.kind==='Замер'&&state.direction==='Архитектура';
   const s=service();
   $('bookingSummary').innerHTML=measure
     ?'<b>Бесплатный замер</b><div>Оставьте имя и телефон. Сотрудник позвонит и согласует удобную дату.</div>'
     :`<b>${esc(state.kind)} · ${esc(s?.name||'')}</b><div>${esc(state.date.split('-').reverse().join('.'))} в ${esc(state.time)} · ${city}</div><div>${esc(money(s?.price_from,s))}</div>`;
   $('bookingAddressBox').hidden=measure||state.direction!=='Архитектура';
   $('bookingCarBox').hidden=state.direction!=='Авто';
 }
 function renderTurnstile(){if(!state.siteKey||state.turnstileId!==null||!state.ready)return;if(!window.turnstile){setTimeout(renderTurnstile,250);return;}state.turnstileId=window.turnstile.render('#bookingTurnstile',{sitekey:state.siteKey,theme:'dark',size:'flexible',callback:v=>state.turnstileToken=v,'expired-callback':()=>state.turnstileToken='','error-callback':()=>state.turnstileToken='' });}
 const normalizePhone=v=>{let d=v.replace(/\D/g,'');if(d.startsWith('8'))d='7'+d.slice(1);if(d.length===10&&d.startsWith('9'))d='7'+d;return d};
 async function submit(e){e.preventDefault();if(state.busy)return;if(state.submitted){showSuccess();return;}
   const name=$('bookingName').value.trim(),phone=normalizePhone($('bookingPhone').value);
   if(name.length<2){alert('Введите имя клиента');return;}
   if(!/^7\d{10}$/.test(phone)){alert('Введите телефон в формате +7');return;}
   if(state.direction==='Архитектура'&&state.kind!=='Замер'&&$('bookingAddress').value.trim().length<5){alert('Введите адрес объекта');return;}
   if(state.direction==='Авто'&&$('bookingCar').value.trim().length<2){alert('Укажите марку и модель автомобиля');return;}
   if(!$('bookingConsent').checked){alert('Подтвердите согласие на обработку персональных данных');return;}
   if(state.siteKey&&!state.turnstileToken){alert('Пройдите проверку защиты от спама');return;}
   const files=state.uploadAvailable?Array.from($('bookingAttachments').files||[]):[];if(files.length>15){alert('Можно приложить не более 15 файлов');return;}
   if(files.some(f=>f.size>state.maxFileSizeBytes)){alert('Файл превышает допустимый размер 10 МБ');return;}
   state.busy=true;const button=$('bookingSubmit');button.disabled=true;button.textContent='Отправляем заявку…';alert('');
   try{const r=await api('/booking-public',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requestKey:state.requestKey,leadKind:state.kind==='Замер'&&state.direction==='Архитектура'?'Замер':null,serviceId:state.serviceId,date:state.date,time:state.time,name,phone:'+'+phone,address:$('bookingAddress').value,car:$('bookingCar').value,comment:$('bookingComment').value,consent:true,formStartedAt:state.started,website:$('bookingWebsite').value,turnstileToken:state.turnstileToken})});state.submitted=r;state.successDetails={city,service:service()?.name||state.kind,date:state.date,time:state.time};clearDraft();state.files=files;saveSession();
     if(files.length){
       $('bookingUploadPanel').hidden=false;
       renderUploadList();
       const complete=await uploadAll();
       if(complete){showSuccess();}
       else{alert('Заявка отправлена, но не все файлы прикрепились. Повторите загрузку или нажмите «Завершить без файлов».');}
     }else{showSuccess();}}catch(error){alert(error.message);if(window.turnstile&&state.turnstileId!==null)window.turnstile.reset(state.turnstileId);state.turnstileToken='';}finally{state.busy=false;button.disabled=false;button.textContent=state.submitted?'Завершить без файлов':'Отправить заявку';}
 }
 let bookingSessionKey='solncanet_public_booking_drive_v2'+(branch==='tyumen'?':tyumen':'');
 function savedUploadKey(file){return `solncanet_upload_${state.submitted.bookingId}_${encodeURIComponent(file.name)}_${file.size}_${file.lastModified}`;}
 function saveSession(){try{sessionStorage.setItem(bookingSessionKey,JSON.stringify({response:state.submitted,details:state.successDetails,savedAt:Date.now()}));}catch{}}
 function showSuccess(){
   saveSession();const d=state.successDetails||{city};$('bookingSuccessDetails').textContent=[d.city,d.service,d.date&&d.time?d.date.split('-').reverse().join('.')+' в '+d.time:'', 'Ожидает подтверждения'].filter(Boolean).join(' · ');$('bookingCalendarDownload').hidden=!(d.date&&d.time&&!state.submitted.measureLead);$('bookingApp').hidden=true;$('bookingSuccess').hidden=false;document.querySelector('.booking-heading').hidden=true;
   $('bookingReference').textContent=state.submitted.reference||'';const measure=Boolean(state.submitted.measureLead);$('bookingSuccessMessage').textContent=measure?'Мы свяжемся с вами для согласования бесплатного замера.':'Мы свяжемся с вами для подтверждения записи.';$('bookingManageLinkBox').hidden=measure;
   $('bookingManageLink').value=location.origin+branchUrl('/zapis.html?manage='+encodeURIComponent(state.submitted.manageToken));
   window.scrollTo({top:0,behavior:'smooth'});
 }
 function renderUploadList(){
   const el=$('bookingUploads');
   el.innerHTML=state.files.map((f,i)=>`<div class="booking-upload-item" id="upload-${i}"><div class="booking-upload-head"><span><b>${esc(f.name)}</b><br><small>${(f.size/1048576).toFixed(1)} МБ</small></span><b id="upload-percent-${i}">0%</b></div><div class="booking-progress-track"><div class="booking-progress-bar" id="upload-bar-${i}"></div></div><div class="booking-upload-status" id="upload-status-${i}">Ожидает загрузки</div></div>`).join('');
   for(let i=0;i<state.files.length;i++)if(state.uploaded.has(savedUploadKey(state.files[i])))uploadProgress(i,state.files[i].size,state.files[i].size,'Файл прикреплён к заявке');
   $('bookingUploadStart').hidden=state.uploading;
   $('bookingUploadStart').textContent=state.files.length?'Загрузить / повторить неудачные':'Выберите фотографии или документы выше';
   $('bookingUploadStart').disabled=!state.files.length;
 }
 function uploadProgress(i,done,size,subtext){
   const pct=size>0?Math.min(100,Math.round(done*100/size)):0;
   const pc=$('upload-percent-'+i),bar=$('upload-bar-'+i),status=$('upload-status-'+i);
   if(pc)pc.textContent=pct+'%';if(bar)bar.style.width=pct+'%';if(status)status.textContent=subtext;
 }
 // Google Apps Script receives one file per request; the indicator shows browser
 // transfer and becomes 100% only after Drive AND Supabase acknowledge success.
 function singleFileXHR(file,token,onProgress){return new Promise((resolve,reject)=>{
   const xhr=new XMLHttpRequest();state.activeXhr=xhr;
   xhr.open('POST',branchUrl('/booking-upload'));xhr.setRequestHeader('Authorization','Bearer '+token);
   xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(95,Math.round(e.loaded*95/e.total)))};
   xhr.upload.onload=()=>onProgress(96,'Сохраняем файл…');
   xhr.onload=()=>{state.activeXhr=null;let data;try{data=JSON.parse(xhr.responseText)}catch{reject(new Error('Сервер загрузки вернул некорректный ответ'));return;}
     if(xhr.status<200||xhr.status>=300||!data.ok)reject(new Error('Не удалось сохранить файл. Попробуйте ещё раз'));else resolve(data);
   };
   xhr.onerror=()=>{state.activeXhr=null;reject(new Error('Соединение прервалось, повторите загрузку'))};
   xhr.onabort=()=>{state.activeXhr=null;reject(new Error('Загрузка отменена'))};
   const form=new FormData();form.append('file',file,file.name);xhr.send(form);
 });}
 async function uploadOne(f,i){
   if(f.size>state.maxFileSizeBytes)throw new Error('Максимум 10 МБ на файл');
   if(state.abortRequested)throw new Error('Загрузка отменена');
   for(let attempt=0;attempt<2;attempt++){
     try{
       const r=await singleFileXHR(f,state.submitted.uploadToken,(pct,text)=>{
         uploadProgress(i,f.size*pct/100,f.size,text||`Загружаем файл: ${pct}%`);
       });
       state.uploaded.add(savedUploadKey(f));
       uploadProgress(i,f.size,f.size,'Файл прикреплён к заявке');
       return r;
     }catch(e){if(state.abortRequested||attempt===1)throw e;await new Promise(resolve=>setTimeout(resolve,1000));}
   }
 }
 async function cancelUpload(){
   if(!state.uploading)return;
   state.abortRequested=true;
   if(state.activeXhr)state.activeXhr.abort();
 }
 async function uploadAll(){
   if(state.uploading||!state.files.length||!state.submitted||!state.uploadAvailable)return false;
   state.uploading=true;state.abortRequested=false;
   const button=$('bookingUploadStart');button.hidden=true;
   const cancel=$('bookingUploadCancel');cancel.hidden=false;
   let errors=0;
   for(let i=0;i<state.files.length;i++){
     if(state.abortRequested)break;
     if(state.uploaded.has(savedUploadKey(state.files[i])))continue;
     try{await uploadOne(state.files[i],i)}catch(e){errors++;uploadProgress(i,0,state.files[i].size,'Ошибка: '+e.message+'. Можно повторить загрузку.');}
   }
   state.uploading=false;cancel.hidden=true;button.hidden=false;
   button.textContent=state.abortRequested?'Повторить незагруженные файлы':errors?'Повторить неудачные загрузки':state.files.every(f=>state.uploaded.has(savedUploadKey(f)))?'Все файлы прикреплены':'Загрузить выбранные файлы';
   button.disabled=!errors&&!state.abortRequested&&state.files.every(f=>state.uploaded.has(savedUploadKey(f)));
   return !state.abortRequested && state.files.every(f=>state.uploaded.has(savedUploadKey(f)));
 }
 async function manageInit(raw){$('bookingApp').hidden=true;$('bookingManagePane').hidden=false;
   try{const d=await api('/booking-manage?token='+encodeURIComponent(raw));const b=d.booking;const statuses={pending:'Ожидает подтверждения',confirmed:'Подтверждена',change_requested:'Запрошен перенос',cancel_requested:'Запрошена отмена',cancelled:'Отменена',rejected:'Отклонена',expired:'Срок брони истёк',completed:'Выполнена'};const date=b.startAt?new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(b.startAt)):'дата и время уточняются';$('bookingManageInfo').textContent=`Заявка № ${b.reference} · ${b.kind}: ${b.service} · ${date} (${city}). Статус: ${statuses[b.status]||'Уточняется'}`;
     $('bookingManageForm').hidden=!['confirmed','change_requested','cancel_requested'].includes(b.status);}
   catch(e){$('bookingManageInfo').textContent=e.message;}
   let action='';document.querySelectorAll('[data-manage]').forEach(b=>b.onclick=()=>{action=b.dataset.manage;document.querySelectorAll('[data-manage]').forEach(x=>x.classList.toggle('selected',x===b));$('bookingManageChange').hidden=action!=='change';});
   $('bookingManageForm').onsubmit=async e=>{e.preventDefault();const out=$('bookingManageAlert');if(!action){out.textContent='Выберите перенос или отмену';out.hidden=false;return;}const b=$('bookingManageForm').querySelector('button[type=submit]');b.disabled=true;
     try{const r=await api('/booking-manage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:raw,action,date:$('bookingManageDate').value,time:$('bookingManageTime').value,comment:$('bookingManageComment').value})});out.textContent=r.message;out.classList.add('good');out.hidden=false;$('bookingManageForm').hidden=true;}catch(err){out.textContent=err.message;out.hidden=false;}finally{b.disabled=false;}};
 }
 async function init(restore=null){const initBranch=branch;const manage=new URLSearchParams(location.search).get('manage');if(manage){await manageInit(manage);return;}try{
   const r=await api('/booking-public?mode=config');if(initBranch!==branch)return;$('bookingLoading').hidden=true;state.services=(r.services||[]).filter(s=>branch!=='tyumen'||s.direction==='Архитектура');state.ready=r.ready;state.siteKey=r.turnstileSiteKey||null;state.uploadAvailable=!!r.uploadAvailable;state.maxFileSizeBytes=r.maxFileSizeBytes||10*1024*1024;state.month=monthFirst(ekbDay());
   if(!r.ready){$('bookingLoading').hidden=false;$('bookingLoading').textContent='Онлайн-запись временно недоступна. Пожалуйста, свяжитесь с нами по телефону.';return;}
   if(!state.services.length){$('bookingLoading').hidden=false;$('bookingLoading').textContent='Сейчас нет доступных услуг для записи. Позвоните нам для уточнения.';return;}
   if(r.privacyUrl){$('bookingPrivacyLink').href=r.privacyUrl;}
   else{$('bookingPrivacyLink').removeAttribute('href');}
   $('bookingAttachments').disabled=!state.uploadAvailable;$('bookingAttachments').closest('.booking-field').hidden=!state.uploadAvailable;if(!state.uploadAvailable){
     $('bookingAttachments').disabled=true;
     $('bookingAttachments').closest('.booking-field').hidden=true;
   }
   $('bookingWizard').hidden=false;step(1);$('bookingDirections').hidden=branch==='tyumen';
   document.querySelectorAll('[data-direction]').forEach(x=>x.onclick=()=>selectDirection(x.dataset.direction));if(branch==='tyumen')selectDirection('Архитектура');
   document.querySelectorAll('[data-kind]').forEach(x=>x.onclick=()=>selectKind(x.dataset.kind));
   $('bookingService').onchange=e=>pickService(e.target.value);
   $('bookingPrevMonth').onclick=()=>{state.month=nextMonth(state.month,-1);renderCalendar()};
   $('bookingNextMonth').onclick=()=>{state.month=nextMonth(state.month,1);renderCalendar()};
   document.querySelectorAll('[data-booking-back]').forEach(b=>b.onclick=()=>step(state.step===3&&state.kind==='Замер'?1:Math.max(1,state.step-1)));$('bookingNext').onclick=()=>step(Math.min(3,state.step+1));
   $('bookingSubmitForm').onsubmit=submit;
   $('bookingCopyLink').onclick=()=>navigator.clipboard.writeText($('bookingManageLink').value).then(()=>{$('bookingCopyLink').textContent='Скопировано';}).catch(()=>{$('bookingManageLink').select();});
   $('bookingUploadStart').onclick=async()=>{const complete=await uploadAll();if(complete)showSuccess();};
   $('bookingUploadCancel').onclick=cancelUpload;
   if(restore&&(!params.has('measure')||(restore.branch===branch&&restore.kind==='Замер')))await restoreDraft(restore);if(params.has('measure')&&state.kind!=='Замер'){selectDirection('Архитектура');selectKind('Замер');}if(params.has('measure')&&state.kind==='Замер'&&state.serviceId){params.delete('measure');const url=new URL(location.href);url.searchParams.delete('measure');history.replaceState(null,'',url);}const pending=sessionStorage.getItem(bookingSessionKey);let saved=null;try{saved=JSON.parse(pending||'null')}catch{}
   if(saved?.response?.bookingId&&saved?.response?.manageToken&&saved?.response?.uploadToken && Date.now()-saved.savedAt<48*3600_000 && !new URLSearchParams(location.search).has('new')){state.submitted=saved.response;state.successDetails=saved.details;showSuccess();}
 }catch(e){if(initBranch===branch){$('bookingLoading').hidden=false;$('bookingLoading').textContent='Онлайн-запись временно недоступна. Пожалуйста, позвоните нам.';}}}
 const draftKey='solncanet_booking_draft_v4';
 let restoring=false;
 const fields=['bookingName','bookingPhone','bookingAddress','bookingCar','bookingComment'];
 function readDraft(){try{const d=JSON.parse(sessionStorage.getItem(draftKey)||'null');return d&&Date.now()-d.savedAt<86400000?d:null;}catch{return null;}}
 function clearDraft(){try{sessionStorage.removeItem(draftKey);}catch{}}
 function saveDraft(){if(restoring||!chosen||state.submitted||!state.ready)return;try{sessionStorage.setItem(draftKey,JSON.stringify({branch,step:state.step,direction:state.direction,kind:state.kind,serviceId:state.serviceId,date:state.date,time:state.time,fields:Object.fromEntries(fields.map(id=>[id,$(id).value])),savedAt:Date.now()}));}catch{}}
 async function restoreDraft(d){if(!d)return;restoring=true;try{for(const id of fields)if(typeof d.fields?.[id]==='string')$(id).value=d.fields[id];if(d.branch!==branch)return;if(d.direction&&(branch!=='tyumen'||d.direction==='Архитектура'))selectDirection(d.direction);if(d.kind&&d.direction==='Архитектура')selectKind(d.kind);if(state.services.some(s=>s.id===d.serviceId&&s.direction===state.direction&&s.kind===state.kind)){pickService(d.serviceId);if(state.kind==='Замер'){step(d.step===1?1:3);}else if(d.step>=2){step(2);if(d.date&&isDateAllowed(d.date)){state.month=monthFirst(d.date);await pickDay(d.date,d.time);if(state.time&&d.step===3)step(3);}}}}finally{restoring=false;saveDraft();}}
 function formatPhone(){let d=$('bookingPhone').value.replace(/\D/g,'');if(!d){$('bookingPhone').value='';return;}if(d[0]==='8')d='7'+d.slice(1);else if(d[0]!=='7')d='7'+d;d=d.slice(1,11);$('bookingPhone').value='+7'+(d.length?' ('+d.slice(0,3):'')+(d.length>=3?')':'')+(d.length>3?' '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8,10):'');$('bookingPhone').setCustomValidity(d.length===10?'':'Введите номер полностью');}
 fields.forEach(id=>$(id).addEventListener('input',()=>{if(id==='bookingPhone')formatPhone();saveDraft();}));
 $('bookingCalendarDownload').onclick=()=>{const d=state.successDetails;if(!d?.date||!d.time)return;const start=d.date.replace(/-/g,'')+'T'+d.time.replace(':','')+'00';const safe=v=>String(v||'').replace(/[\r\n,;\\]/g,' ');const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SOLNCANET//Booking//RU','BEGIN:VEVENT','UID:'+safe(state.submitted.bookingId)+'@solncanet.ru','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;TZID=Asia/Yekaterinburg:'+start,'SUMMARY:'+safe('СОЛНЦАНЕТ — '+d.service),'LOCATION:'+safe(d.city),'STATUS:TENTATIVE','DESCRIPTION:Ожидает подтверждения','END:VEVENT','END:VCALENDAR'].join('\r\n');const u=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='solncanet.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 async function switchCity(next){if(state.busy||state.uploading||params.has('manage')||(chosen&&next===branch))return;const d={branch,fields:Object.fromEntries(fields.map(id=>[id,$(id).value]))};restoring=true;chosen=true;branch=next;city=branch==='tyumen'?'Тюмень':'Екатеринбург';history.replaceState(null,'','/zapis.html?branch='+branch+'&new=1'+(params.has('measure')?'&measure=1':''));syncHomeLinks();document.querySelector('.booking-branch-nav').classList.add('is-chosen');document.body.dataset.branch=branch;bookingSessionKey='solncanet_public_booking_drive_v2'+(branch==='tyumen'?':tyumen':'');state.ready=false;state.submitted=null;state.successDetails=null;state.direction='';state.kind='';state.serviceId='';state.requestKey=crypto.randomUUID();state.started=Date.now();state.turnstileToken='';if(window.turnstile&&state.turnstileId!==null)window.turnstile.remove(state.turnstileId);state.turnstileId=null;clearScheduleSelection();$('bookingConsent').checked=false;$('bookingApp').hidden=false;$('bookingSuccess').hidden=true;document.querySelector('.booking-heading').hidden=false;$('bookingWizard').hidden=true;$('bookingLoading').hidden=false;$('bookingLoading').textContent='Загружаем доступные услуги…';$('bookingDirections').hidden=branch==='tyumen';document.querySelector('[data-direction="Авто"]').hidden=branch==='tyumen';document.querySelectorAll('[data-direction],[data-kind]').forEach(b=>b.classList.remove('selected'));$('bookingKinds').hidden=true;$('bookingServiceBox').hidden=true;document.querySelectorAll('[data-city]').forEach(a=>a.setAttribute('aria-current',String(a.dataset.city===branch)));$('bookingBranchName').textContent='Город записи';document.querySelector('.booking-heading h1').textContent='Запись на услугу';document.querySelector('.booking-heading p').textContent='Выберите услугу и удобное время или оставьте заявку на бесплатный замер.';document.querySelector('.booking-eyebrow').textContent='СОЛНЦАНЕТ · '+city.toUpperCase();$('bookingAddress').placeholder=city+', улица, дом';document.querySelector('meta[name=description]').content=branch==='tyumen'?'Онлайн-запись на архитектурное тонирование СОЛНЦАНЕТ в Тюмени. Заявка на бесплатный замер.':'Онлайн-запись на автомобильные и архитектурные услуги СОЛНЦАНЕТ в Екатеринбурге. Заявка на бесплатный замер.';for(const [id,tel,label] of (branch==='tyumen'?[['helpPhone1','+73452613244','+7 (345) 261-32-44'],['helpPhone2','+79223962244','+7 (922) 396-22-44']]:[['helpPhone1','+73433612244','+7 (343) 361-22-44'],['helpPhone2','+79221812244','+7 (922) 181-22-44']])){$(id).href='tel:'+tel;$(id).textContent=label;}await init(d);restoring=false;saveDraft();}
 document.querySelectorAll('[data-city]').forEach(a=>a.addEventListener('click',e=>{if(params.has('manage'))return;e.preventDefault();switchCity(a.dataset.city);}));
 const initialDraft=readDraft();if(chosen){restoring=true;init(initialDraft).finally(()=>{restoring=false;saveDraft();});}
})();
