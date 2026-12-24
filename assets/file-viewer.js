/* Private-file preview. File bytes stay in the CRM origin and browser.
   OOXML/ODF/ZIP are inspected locally with bounded decompression; no HTML from files is injected. */
(function(){
'use strict';
const M=1024*1024;
const formats={
 jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',avif:'image/avif',bmp:'image/bmp',tif:'image/tiff',tiff:'image/tiff',svg:'image/svg+xml',ico:'image/x-icon',
 pdf:'application/pdf',
 mp4:'video/mp4',m4v:'video/mp4',mov:'video/quicktime',webm:'video/webm',avi:'video/x-msvideo',mkv:'video/x-matroska',mpg:'video/mpeg',mpeg:'video/mpeg',ogv:'video/ogg','3gp':'video/3gpp',wmv:'video/x-ms-wmv',ts:'video/mp2t',mts:'video/mp2t',m2ts:'video/mp2t',
 mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',wma:'audio/x-ms-wma',aif:'audio/aiff',aiff:'audio/aiff',
 doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',docm:'application/vnd.ms-word.document.macroEnabled.12',dotx:'application/vnd.openxmlformats-officedocument.wordprocessingml.template',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xlsm:'application/vnd.ms-excel.sheet.macroEnabled.12',xlsb:'application/vnd.ms-excel.sheet.binary.macroEnabled.12',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',ppsx:'application/vnd.openxmlformats-officedocument.presentationml.slideshow',pptm:'application/vnd.ms-powerpoint.presentation.macroEnabled.12',
 odt:'application/vnd.oasis.opendocument.text',ods:'application/vnd.oasis.opendocument.spreadsheet',odp:'application/vnd.oasis.opendocument.presentation',rtf:'application/rtf',txt:'text/plain',csv:'text/csv',tsv:'text/tab-separated-values',md:'text/markdown',log:'text/plain',json:'application/json',xml:'application/xml',html:'text/html',htm:'text/html',ini:'text/plain',yaml:'text/plain',yml:'text/plain',ics:'text/calendar',
 zip:'application/zip',rar:'application/vnd.rar','7z':'application/x-7z-compressed',gz:'application/gzip',tar:'application/x-tar',psd:'image/vnd.adobe.photoshop',dwg:'application/acad',dxf:'application/dxf',ai:'application/postscript',eps:'application/postscript',pages:'application/octet-stream',numbers:'application/octet-stream',key:'application/octet-stream'
};
const ext=n=>String(n||'').toLowerCase().split('.').pop();
const node=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=String(text);if(cls)a.className=cls;return a;};
const child=(a,n)=>Array.from(a?.children||[]).filter(x=>x.localName===n);
const descendants=(a,n)=>Array.from(a?.getElementsByTagNameNS('*',n)||[]);
const first=(a,n)=>descendants(a,n)[0];
const attr=(a,n)=>Array.from(a?.attributes||[]).find(x=>x.localName===n)?.value||'';
const decode=(bytes)=>{if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(bytes);if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be').decode(bytes);try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{return new TextDecoder('windows-1251').decode(bytes);}};
const xml=s=>{if(/<!DOCTYPE|<!ENTITY/i.test(s))throw Error('XML с внешними сущностями не поддерживается');const x=new DOMParser().parseFromString(s,'application/xml');if(x.getElementsByTagName('parsererror').length)throw Error('Повреждён XML документа');return x;};
const pathJoin=(base,target)=>{
 if(/^[a-z]+:|^\/\//i.test(target))return '';
 let parts=target.startsWith('/')?[]:base.split('/').slice(0,-1);
 for(const p of target.split('/')){if(!p||p==='.')continue;if(p==='..'){if(!parts.length)return '';parts.pop();}else parts.push(p);}
 return parts.join('/');
};
class Zip{
 constructor(bytes){
  this.bytes=bytes;this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);this.entries=new Map();this.total=0;const v=this.view;
  let end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){end=i;break;}
  if(end<0||v.getUint16(end+4,true)||v.getUint16(end+6,true))throw Error('Архив повреждён или состоит из нескольких частей');
  let n=v.getUint16(end+10,true),start=v.getUint32(end+16,true),size=v.getUint32(end+12,true);
  if(n>5000||start+size>end)throw Error('Слишком большой или нестандартный архив для предпросмотра');
  let p=start;
  for(let i=0;i<n;i++){
   if(p+46>start+size||v.getUint32(p,true)!==0x02014b50)throw Error('Повреждён каталог ZIP');
   const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),compressed=v.getUint32(p+20,true),length=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),offset=v.getUint32(p+42,true);
   if(p+46+nl+xl+cl>start+size)throw Error('Повреждён каталог ZIP');
   const name=flags&2048?new TextDecoder().decode(bytes.subarray(p+46,p+46+nl)):decode(bytes.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
   if(this.entries.has(name))throw Error('Архив содержит неоднозначные имена');
   this.entries.set(name,{name,flags,method,compressed,length,offset});
  }
 }
 async read(name,limit=12*M){
  const f=this.entries.get(name);if(!f)throw Error('Не найдена часть документа: '+name);
  if(f.flags&1)throw Error('Документ защищён паролем');
  if(f.length>limit||this.total+f.length>48*M)throw Error('Документ слишком большой для безопасного просмотра');
  const v=this.view,p=f.offset;if(p+30>this.bytes.length||v.getUint32(p,true)!==0x04034b50)throw Error('Повреждён файл ZIP');
  const start=p+30+v.getUint16(p+26,true)+v.getUint16(p+28,true);if(start+f.compressed>this.bytes.length)throw Error('Повреждён файл ZIP');
  const raw=this.bytes.subarray(start,start+f.compressed);this.total+=f.length;
  if(f.method===0){if(raw.length!==f.length)throw Error('Повреждён размер файла');return raw;}
  if(f.method!==8)throw Error('Метод сжатия не поддерживается');
  let stream;try{stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));}catch{const {inflateBounded}=await import('/assets/file-viewer/inflate.js');return inflateBounded(raw,f.length);}
  const reader=stream.getReader(),out=new Uint8Array(f.length);let at=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;if(at+value.length>out.length){await reader.cancel();throw Error('Неверный размер распакованного файла');}out.set(value,at);at+=value.length;}}finally{reader.releaseLock();}
  if(at!==out.length)throw Error('Файл распакован не полностью');return out;
 }
 async text(name){return decode(await this.read(name));}
 async xml(name){return xml(await this.text(name));}
 async rels(name){const path=name.split('/');const filename=path.pop();const rel=[...path,'_rels',filename+'.rels'].join('/');const m=new Map();if(this.entries.has(rel))for(const r of descendants(await this.xml(rel),'Relationship'))if(attr(r,'TargetMode')!=='External')m.set(attr(r,'Id'),pathJoin(name,attr(r,'Target')));return m;}
}
function sheetTable(rows){
 const table=node('table',null,'fv-table'),head=node('thead'),tr=node('tr');tr.append(node('th','№'));
 let width=Math.min(60,Math.max(1,...rows.map(r=>Math.min(60,r.cells.length))));
 for(let i=0;i<width;i++){let s='',n=i+1;while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}tr.append(node('th',s));}head.append(tr);table.append(head);
 const body=node('tbody');for(const r of rows.slice(0,500)){const tr=node('tr');tr.append(node('th',r.index));for(let i=0;i<width;i++)tr.append(node('td',String(r.cells[i]??'').slice(0,2000)));body.append(tr);}table.append(body);return table;
}
function docNotice(text){return node('div',text,'fv-note');}
function errorBox(host,message){host.replaceChildren(node('div',message,'fv-error'));}
function mediaError(el,host,message){el.addEventListener('error',()=>{if(el.isConnected)errorBox(host,message);},{once:true});}
function bytesText(bytes){return decode(bytes.subarray(0,Math.min(bytes.length,2*M)));}
function textView(host,bytes,n){host.append(docNotice(bytes.length>2*M?'Показаны первые 2 МиБ текста. Полный файл доступен для скачивания.':'Текстовый просмотр · содержимое не выполняется'));const pre=node('pre',bytesText(bytes),'fv-text');host.append(pre);}
function csvRows(text,sep){
 const rows=[];let row=[],s='',quoted=false,clipped=false;
 const cell=()=>{if(row.length<60)row.push(s);else clipped=true;s='';};
 const line=()=>{cell();rows.push({index:rows.length+1,cells:row});row=[];};
 for(let i=0;i<text.length&&rows.length<500;i++){const c=text[i];if(c==='"'&&(quoted||s==='')){if(quoted&&text[i+1]==='"'){s+='"';i++;}else quoted=!quoted;}else if(!quoted&&c===sep)cell();else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;line();}else if(s.length<2000)s+=c;else clipped=true;}
 if(rows.length<500&&(s||row.length))line();return rows;
}
function columnIndex(ref){let n=0;for(const c of (ref.match(/^[A-Z]+/i)||[''])[0].toUpperCase())n=n*26+c.charCodeAt(0)-64;return n-1;}
function selector(host,items,render,notice){
 host.append(docNotice(notice));const tools=node('div',null,'fv-tools'),select=node('select');select.setAttribute('aria-label','Выберите лист или слайд');for(let i=0;i<items.length;i++){const o=node('option',items[i].label);o.value=String(i);select.append(o);}const prev=node('button','‹'),next=node('button','›');prev.type=next.type='button';prev.setAttribute('aria-label','Предыдущий');next.setAttribute('aria-label','Следующий');tools.append(prev,select,next);host.append(tools);const panel=node('div',null,'fv-sheet-scroll');host.append(panel);let generation=0;
 async function change(){const k=++generation,i=Number(select.value);prev.disabled=i===0;next.disabled=i===items.length-1;panel.textContent='Подготовка…';const temp=node('div');try{await render(items[i],temp);if(k===generation&&panel.isConnected)panel.replaceChildren(...temp.childNodes);}catch(e){if(k===generation&&panel.isConnected)errorBox(panel,e.message);}}
 prev.onclick=()=>{select.selectedIndex--;change();};next.onclick=()=>{select.selectedIndex++;change();};select.onchange=change;return change();
}
async function xlsx(zip,host){
 const wb=await zip.xml('xl/workbook.xml'),rels=await zip.rels('xl/workbook.xml'),ss=zip.entries.has('xl/sharedStrings.xml')?descendants(await zip.xml('xl/sharedStrings.xml'),'si').map(x=>descendants(x,'t').map(t=>t.textContent).join('')):[];
 const sheets=descendants(wb,'sheet').slice(0,100).map(s=>({label:attr(s,'name')||'Лист',path:rels.get(attr(s,'id'))})).filter(s=>s.path);
 if(!sheets.length)throw Error('Листы не найдены');
 const cache=new Map();
 return selector(host,sheets,async(s,body)=>{
  let rows=cache.get(s.path);
  if(!rows){const x=await zip.xml(s.path);rows=descendants(x,'row').slice(0,500).map((r,i)=>{
   let cells=[],pos=0;for(const c of child(r,'c')){const ref=attr(c,'r');const col=ref?columnIndex(ref):pos;pos=col+1;if(col<0||col>=60)continue;
    const t=attr(c,'t'),v=first(c,'v')?.textContent??'',f=first(c,'f')?.textContent;
    let value=t==='s'?(ss[Number(v)]??''):t==='inlineStr'?descendants(c,'t').map(x=>x.textContent).join(''):t==='b'?(v==='1'?'TRUE':'FALSE'):v;
    if(f&&!v)value='='+f;cells[col]=value;}return {index:attr(r,'r')||i+1,cells};
  });cache.set(s.path,rows);}
  body.append(sheetTable(rows));
 },'Табличный предпросмотр · до 500 строк и 60 столбцов листа. Показаны сохранённые значения; формулы не пересчитываются, оформление и числовые форматы могут отличаться.');
}
function appendRuns(p,src){
 const runs=descendants(src,'r');
 if(!runs.length){p.textContent=descendants(src,'t').map(t=>t.textContent).join('');return;}
 for(const r of runs){const span=node('span');const pr=child(r,'rPr')[0];if(pr&&first(pr,'b')&&attr(first(pr,'b'),'val')!=='0')span.style.fontWeight='bold';if(pr&&first(pr,'i')&&attr(first(pr,'i'),'val')!=='0')span.style.fontStyle='italic';
 for(const c of r.children){if(c.localName==='t')span.append(document.createTextNode(c.textContent));else if(c.localName==='tab')span.append(document.createTextNode('    '));else if(c.localName==='br')span.append(node('br'));}
 p.append(span);}
}
async function embeddedImage(zip,path,ctx){
 if(!path||!zip.entries.has(path)||!/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(path))return null;
 const b=await zip.read(path,8*M),u=ctx.url(new Blob([b],{type:formats[ext(path)]})),img=node('img');img.src=u;img.alt='Изображение из документа';img.className='fv-embedded-image';return img;
}
async function wordBody(src,body,zip,rels,ctx,budget){
 for(const el of src?.children||[]){if(--budget.n<0)return;
  if(el.localName==='p'){
   const style=attr(first(el,'pStyle'),'val'),p=node(/^heading|^title/i.test(style)?'h3':'p');appendRuns(p,el);
   for(const im of descendants(el,'blip').slice(0,10)){try{const image=await embeddedImage(zip,rels.get(attr(im,'embed')),ctx);if(image)p.append(image);}catch{}}
   if(!p.textContent&&!p.children.length)p.append(node('br'));body.append(p);
  }else if(el.localName==='tbl'){
   const t=node('table',null,'fv-doc-table');for(const r of child(el,'tr').slice(0,150)){const tr=node('tr');for(const c of child(r,'tc').slice(0,30)){const td=node('td');await wordBody(c,td,zip,rels,ctx,budget);tr.append(td);}t.append(tr);}body.append(t);
  }else if(el.localName==='sdt'){await wordBody(first(el,'sdtContent'),body,zip,rels,ctx,budget);}
 }
}
async function docx(zip,host,ctx){
 const name='word/document.xml',x=await zip.xml(name),rels=await zip.rels(name);
 host.append(docNotice('Чтение документа · текст, таблицы и встроенные изображения. Пагинация и сложное оформление могут отличаться от Word.'));
 const body=node('article',null,'fv-document');host.append(body);await wordBody(first(x,'body'),body,zip,rels,ctx,{n:2500});
 if(!body.children.length)body.append(node('p','В документе нет доступного текста.'));
}
async function pptx(zip,host,ctx){
 const pres='ppt/presentation.xml',x=await zip.xml(pres),rels=await zip.rels(pres);
 let slides=descendants(x,'sldId').slice(0,150).map((s,i)=>({label:'Слайд '+(i+1),path:rels.get(Array.from(s.attributes).find(a=>a.localName==='id'&&a.namespaceURI?.includes('relationships'))?.value)})).filter(s=>s.path);
 if(!slides.length)slides=Array.from(zip.entries.keys()).filter(p=>/^ppt\/slides\/slide\d+\.xml$/.test(p)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).slice(0,150).map((path,i)=>({label:'Слайд '+(i+1),path}));
 if(!slides.length)throw Error('Слайды не найдены');
 const cache=new Map();
 return selector(host,slides,async(s,body)=>{
  if(cache.has(s.path)){for(const n of cache.get(s.path))body.append(n.cloneNode(true));return;}
  const d=await zip.xml(s.path),r=await zip.rels(s.path),slide=node('article',null,'fv-slide');
  for(const p of descendants(d,'p').slice(0,300)){const t=descendants(p,'t').map(x=>x.textContent).join('');if(t)slide.append(node('p',t));}
  for(const im of descendants(d,'blip').slice(0,12)){try{const image=await embeddedImage(zip,r.get(attr(im,'embed')),ctx);if(image)slide.append(image);}catch{}}
  if(!slide.children.length)slide.append(node('p','Нет доступного текста или изображений'));cache.set(s.path,[slide.cloneNode(true)]);body.append(slide);
 },'Содержимое презентации · текст и изображения по слайдам. Расположение, анимация и диаграммы могут отличаться от оригинала.');
}
function odfText(a){let s='';for(const n of a.childNodes){if(n.nodeType===3)s+=n.textContent;else if(n.nodeType===1){if(n.localName==='s')s+=' '.repeat(Math.min(100,Number(attr(n,'c'))||1));else if(n.localName==='tab')s+='    ';else if(n.localName==='line-break')s+='\n';else s+=odfText(n);}}return s;}
function odfRows(t){
 const rows=[];for(const r of descendants(t,'table-row')){const cells=[];for(const c of Array.from(r.children).filter(x=>['table-cell','covered-table-cell'].includes(x.localName))){const value=descendants(c,'p').map(odfText).join('\n')||attr(c,'string-value')||attr(c,'value')||attr(c,'date-value')||'';const rep=Math.min(60,Number(attr(c,'number-columns-repeated'))||1);for(let i=0;i<rep&&cells.length<60;i++)cells.push(value);if(cells.length>=60)break;}const rep=Math.min(500,Number(attr(r,'number-rows-repeated'))||1);for(let i=0;i<rep&&rows.length<500;i++)rows.push({index:rows.length+1,cells});if(rows.length>=500)break;}return rows;
}
async function odf(zip,host,kind,ctx){
 const x=await zip.xml('content.xml');
 if(kind==='ods'){const sheets=descendants(x,'table').slice(0,100).map((t,i)=>({label:attr(t,'name')||'Лист '+(i+1),t}));if(!sheets.length)throw Error('Листы не найдены');return selector(host,sheets,async(s,b)=>b.append(sheetTable(odfRows(s.t))),'Табличный предпросмотр · до 500 строк и 60 столбцов листа.');}
 if(kind==='odp'){const slides=descendants(x,'page').slice(0,150).map((t,i)=>({label:attr(t,'name')||'Слайд '+(i+1),t}));if(!slides.length)throw Error('Слайды не найдены');return selector(host,slides,async(s,b)=>{const page=node('article',null,'fv-slide');for(const p of descendants(s.t,'p').slice(0,300))page.append(node('p',odfText(p)));for(const im of descendants(s.t,'image').slice(0,12)){try{const i=await embeddedImage(zip,pathJoin('content.xml',attr(im,'href')),ctx);if(i)page.append(i);}catch{}}b.append(page);},'Текст и изображения слайдов · сложное оформление не воспроизводится.');}
 host.append(docNotice('Чтение OpenDocument · текст, таблицы и встроенные изображения, без точной пагинации.'));
 const body=node('article',null,'fv-document');host.append(body);const source=first(first(x,'body'),'text');let left=2500;
 async function walk(src,dst){for(const e of src?.children||[]){if(--left<0)return;if(e.localName==='p'||e.localName==='h'){const p=node(e.localName==='h'?'h3':'p',odfText(e));for(const im of descendants(e,'image').slice(0,5)){try{const i=await embeddedImage(zip,pathJoin('content.xml',attr(im,'href')),ctx);if(i)p.append(i);}catch{}}dst.append(p);}else if(e.localName==='table')dst.append(sheetTable(odfRows(e)));else if(['section','list','list-item'].includes(e.localName))await walk(e,dst);}}
 await walk(source,body);
}
/* Bounded Compound File Binary / Word 97, BIFF8 and PowerPoint text readers.
   These extract only stored content; no macros, linked objects or formulas run. */
class Ole{
 constructor(bytes){
  this.bytes=bytes;const v=this.v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);if(bytes.length<512||v.getUint32(0,true)!==0xe011cfd0||v.getUint32(4,true)!==0xe11ab1a1||v.getUint16(28,true)!==0xfffe)throw Error('Это не поддерживаемый бинарный документ Microsoft Office');
  const shift=v.getUint16(30,true);if(![9,12].includes(shift)||v.getUint16(32,true)!==6)throw Error('Формат контейнера Office не поддерживается');
  this.sector=1<<shift;this.max=Math.floor(bytes.length/this.sector)-1;this.fat=[];this.miniFat=[];this.entries=new Map();
  const fatCount=v.getUint32(44,true),difCount=v.getUint32(72,true);if(fatCount>this.max||difCount>this.max)throw Error('Повреждён заголовок Office');
  const dif=[];for(let i=0;i<109;i++){let id=v.getUint32(76+4*i,true);if(id!==0xffffffff)dif.push(id);}
  let next=v.getUint32(68,true);const visited=new Set();
  for(let i=0;i<difCount;i++){if(visited.has(next))throw Error('Циклический каталог Office');visited.add(next);const b=this.part(next),d=new DataView(b.buffer,b.byteOffset,b.byteLength);for(let j=0;j<this.sector-4;j+=4){const x=d.getUint32(j,true);if(x!==0xffffffff)dif.push(x);}next=d.getUint32(this.sector-4,true);}
  if(dif.length<fatCount)throw Error('Повреждён каталог Office');
  for(const id of dif.slice(0,fatCount)){const b=this.part(id),d=new DataView(b.buffer,b.byteOffset,b.byteLength);for(let j=0;j<b.length;j+=4)this.fat.push(d.getUint32(j,true));}
  const directory=this.chain(v.getUint32(48,true),this.fat,null);const dd=new DataView(directory.buffer,directory.byteOffset,directory.byteLength);let rootEntry=null;
  for(let i=0;i+128<=directory.length;i+=128){const type=directory[i+66],nl=dd.getUint16(i+64,true);if(!type||nl<2||nl>64||nl%2)continue;const name=new TextDecoder('utf-16le').decode(directory.subarray(i,i+nl-2));const size=dd.getUint32(i+120,true);if(shift===12&&dd.getUint32(i+124,true)!==0)continue;const entry={start:dd.getUint32(i+116,true),size};if(type===5)rootEntry=entry;if(type===2&&!this.entries.has(name))this.entries.set(name,entry);}
  this.cutoff=v.getUint32(56,true);if(this.cutoff!==4096)throw Error('Нестандартный контейнер Office');
  const mCount=v.getUint32(64,true);if(mCount>this.max)throw Error('Повреждён каталог Office');if(mCount){const m=this.chain(v.getUint32(60,true),this.fat,mCount*this.sector),d=new DataView(m.buffer,m.byteOffset,m.byteLength);for(let i=0;i+4<=m.length;i+=4)this.miniFat.push(d.getUint32(i,true));}
  this.mini=rootEntry?.size?this.chain(rootEntry.start,this.fat,rootEntry.size):new Uint8Array();
 }
 part(id){if(id>=this.max)throw Error('Повреждён сектор Office');const p=(id+1)*this.sector;return this.bytes.subarray(p,p+this.sector);}
 chain(start,table,size,mini=false){
  if(size===0)return new Uint8Array();if(size!=null&&size>25*M)throw Error('Слишком большой поток Office');
  const chunks=[],seen=new Set();let id=start,used=0;
  while(id!==0xfffffffe){
   if(id>=table.length||seen.has(id)||seen.size>this.max*64)throw Error('Повреждена цепочка Office');seen.add(id);
   const b=mini?this.mini.subarray(id*64,id*64+64):this.part(id);if(b.length!==(mini?64:this.sector))throw Error('Повреждён поток Office');
   const n=size==null?b.length:Math.min(b.length,size-used);chunks.push(b.subarray(0,n));used+=n;if(used>25*M)throw Error('Слишком большой поток Office');if(size!=null&&used>=size)break;id=table[id];
  }
  if(size!=null&&size!==used)throw Error('Поток Office неполный');const result=new Uint8Array(used);let p=0;for(const b of chunks){result.set(b,p);p+=b.length;}return result;
 }
 read(name){const e=this.entries.get(name);if(!e)throw Error('Не найдена часть Office: '+name);return e.size<this.cutoff?this.chain(e.start,this.miniFat,e.size,true):this.chain(e.start,this.fat,e.size);}
}
const viewOf=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
function legacyDoc(ole,host){
 const word=ole.read('WordDocument'),v=viewOf(word);if(v.getUint16(0,true)!==0xa5ec||v.getUint16(2,true)<0xc1)throw Error('Поддерживается Word 97–2003; более ранний формат нужно конвертировать');
 const flags=v.getUint16(10,true);if(flags&0x0100||flags&0x8000)throw Error('Документ защищён паролем');
 const table=ole.read(flags&0x0200?'1Table':'0Table'),tv=viewOf(table);
 let p=32;const csw=v.getUint16(p,true);p+=2+csw*2;const cslw=v.getUint16(p,true);p+=2+cslw*4;const count=v.getUint16(p,true);p+=2;if(count<=33)throw Error('Версия DOC не поддерживается');
 const off=v.getUint32(p+33*8,true),length=v.getUint32(p+33*8+4,true);if(off+length>table.length||!length)throw Error('В документе отсутствует таблица текста');
 let q=off;while(q<off+length&&table[q]===1){q+=3+tv.getUint16(q+1,true);}if(q+5>off+length||table[q]!==2)throw Error('Не найдена таблица текста Word');
 const len=tv.getUint32(q+1,true);q+=5;if(len<4||(len-4)%12||q+len>off+length)throw Error('Повреждена таблица текста Word');const n=(len-4)/12;let text='';
 for(let i=0;i<n&&text.length<500000;i++){
  const chars=tv.getInt32(q+4*(i+1),true)-tv.getInt32(q+4*i,true),fc=tv.getUint32(q+4*(n+1)+8*i+2,true),compressed=!!(fc&0x40000000),start=(fc&0x3fffffff)/(compressed?2:1),size=chars*(compressed?1:2);
  if(chars<0||start+size>word.length||!Number.isInteger(start))throw Error('Повреждён текст Word');
  const data=word.subarray(start,start+Math.min(size,1000000));text+=new TextDecoder(compressed?'windows-1252':'utf-16le').decode(data);
 }
 // Embedded control codes are structural (fields, object markers), not displayed.
 text=text.replace(/\r/g,'\n').replace(/\x07/g,'\t').replace(/[\x00-\x08\x0b-\x1f]/g,'').trim();
 host.append(docNotice('Текст Word 97–2003 · частичный просмотр без исходного оформления, рисунков и полей.'),node('pre',text||'Нет доступного текста','fv-text'));
}
function legacyPpt(ole,host){
 const b=ole.read('PowerPoint Document'),v=viewOf(b),texts=[];let records=0,chars=0;
 function scan(start,end,depth){if(depth>32)return;for(let p=start;p+8<=end&&records++<100000&&chars<500000;){const ver=v.getUint16(p,true)&15,type=v.getUint16(p+2,true),len=v.getUint32(p+4,true),a=p+8,z=a+len;if(z>end)break;
  if(ver===15)scan(a,z,depth+1);
  else if(type===4000||type===4008){const text=new TextDecoder(type===4000?'utf-16le':'windows-1252').decode(b.subarray(a,Math.min(z,a+200000))).replace(/\r/g,'\n').replace(/[\x00-\x08\x0b-\x1f]/g,'').trim();if(text&&texts.at(-1)!==text){texts.push(text);chars+=text.length;}}
  p=z;
 }}
 scan(0,b.length,0);if(!texts.length)throw Error('В презентации нет доступного текста');
 host.append(docNotice('PowerPoint 97–2003 · извлечённый текст, без расположения, графики и точного порядка слайдов.'),node('pre',texts.join('\n\n'),'fv-text'));
}
function legacyXls(ole,host){
 const b=ole.read(ole.entries.has('Workbook')?'Workbook':'Book'),v=viewOf(b);
 if(b.length<8||v.getUint16(0,true)!==0x0809||v.getUint16(4,true)!==0x0600)throw Error('Поддерживается Excel 97–2003 (BIFF8)');
 function rec(p){if(p+4>b.length)return null;const t=v.getUint16(p,true),len=v.getUint16(p+2,true),a=p+4,z=a+len;if(z>b.length)throw Error('Повреждён поток Excel');return {t,a,z,len};}
 const sheets=[],shared=[];let p=0;
 function parseSst(parts){
  let j=0,o=8;const count=viewOf(parts[0]).getUint32(4,true);if(count>100000)throw Error('Слишком много строковых значений');
  const advance=()=>{j++;o=0;if(j>=parts.length)throw Error('Повреждена таблица строк Excel');};
  const u8=()=>{if(o>=parts[j].length)advance();return parts[j][o++];};
  const u16=()=>u8()+256*u8(),u32=()=>u16()+65536*u16();
  let total=0;
  for(let i=0;i<count;i++){
   const n=u16(),flags=u8(),rich=flags&8?u16():0,extra=flags&4?u32():0;let wide=flags&1,text='';total+=n;if(total>4*M||extra>12*M)throw Error('Слишком большая таблица строк Excel');
   for(let k=0;k<n;k++){if(o>=parts[j].length){advance();wide=u8()&1;}if(wide&&o+2>parts[j].length)throw Error('Неполный символ Excel');const c=wide?u16():u8();text+=String.fromCharCode(c);}
   shared.push(text);for(let k=0;k<rich*4+extra;k++)u8();
  }
 }
 while(p<b.length){const r=rec(p);if(!r)break;const {t,a,z,len}=r;
  if(t===0x2f)throw Error('Таблица защищена паролем');
  if(t===0x85&&len>=8&&b[a+5]===0){const n=b[a+6],wide=b[a+7]&1,name=new TextDecoder(wide?'utf-16le':'windows-1252').decode(b.subarray(a+8,Math.min(z,a+8+n*(wide?2:1))));sheets.push({label:name||'Лист',offset:v.getUint32(a,true)});}
  if(t===0xfc){if(len<8)throw Error('Повреждена таблица строк Excel');const parts=[b.subarray(a,z)];let q=z;while(q<b.length){const c=rec(q);if(!c||c.t!==0x3c)break;parts.push(b.subarray(c.a,c.z));q=c.z;}parseSst(parts);p=q;continue;}
  p=z;if(t===0x0a)break;
 }
 if(!sheets.length)throw Error('В книге нет доступных листов');
 const rk=x=>{let num;if(x&2)num=x>>2;else{const buf=new ArrayBuffer(8),d=new DataView(buf);d.setUint32(4,x&0xfffffffc,true);num=d.getFloat64(0,true);}return x&1?num/100:num;};
 const cache=new Map();
 function readSheet(s){
  if(cache.has(s.offset))return cache.get(s.offset);
  const rows=new Map();let q=s.offset,index=0;const set=(r,c,value)=>{if(r>=65536||c>=60)return;if(!rows.has(r)){if(rows.size>=500)return;rows.set(r,[]);}rows.get(r)[c]=String(value??'');};
  while(q<b.length&&index++<200000){const r=rec(q);if(!r)break;const {t,a,z,len}=r;q=z;if(t===0x0a)break;if(len<6)continue;const row=v.getUint16(a,true),col=v.getUint16(a+2,true);
   if(t===0xfd&&len>=10)set(row,col,shared[v.getUint32(a+6,true)]??'');
   else if(t===0x203&&len>=14)set(row,col,v.getFloat64(a+6,true));
   else if(t===0x27e&&len>=10)set(row,col,rk(v.getUint32(a+6,true)));
   else if(t===0xbd&&len>=12){for(let j=a+4,c=col;j+6<=z-2;j+=6,c++)set(row,c,rk(v.getUint32(j+2,true)));}
   else if(t===0x205&&len>=8)set(row,col,b[a+7]?'#ERROR':b[a+6]?'TRUE':'FALSE');
   else if(t===6&&len>=14){if(v.getUint16(a+12,true)!==0xffff)set(row,col,v.getFloat64(a+6,true));else if(b[a+6]===1)set(row,col,b[a+8]?'TRUE':'FALSE');else if(b[a+6]===2)set(row,col,'#ERROR');}
   else if(t===0x204&&len>=9){const n=v.getUint16(a+6,true),wide=b[a+8]&1;set(row,col,new TextDecoder(wide?'utf-16le':'windows-1252').decode(b.subarray(a+9,Math.min(z,a+9+n*(wide?2:1)))));}
  }
  const result=Array.from(rows,([r,cells])=>({index:r+1,cells})).sort((a,b)=>a.index-b.index);cache.set(s.offset,result);return result;
 }
 return selector(host,sheets.slice(0,100),async(s,body)=>body.append(sheetTable(readSheet(s))),'Excel 97–2003 · частичный табличный просмотр (до 500 строк и 60 столбцов). Стили, даты, диаграммы и некоторые формулы могут отображаться иначе.');
}
function rtfText(s){
 // Read visible character data, skip groups holding metadata, binary pictures, fonts and objects.
 let out='',states=[{skip:false,uc:1,cp:'windows-1251'}],i=0,skipChars=0;
 const ignore=new Set(['fonttbl','colortbl','stylesheet','info','pict','object','filetbl','listtable','listoverridetable','header','footer','headerl','headerr','footerl','footerr','generator','datastore','themedata']);
 const emit=t=>{if(!states.at(-1).skip){if(skipChars)skipChars--;else out+=t;}};
 for(;i<s.length&&out.length<500000;i++){
  const c=s[i],st=states.at(-1);
  if(c==='{'){if(states.length>256)throw Error('Слишком сложный RTF');states.push({...st});continue;}if(c==='}'){if(states.length>1)states.pop();continue;}
  if(c==='\r'||c==='\n')continue;if(c!=='\\'){emit(c);continue;}
  const n=s[++i];if(['\\','{','}'].includes(n)){emit(n);continue;}if(n==='*'){st.skip=true;continue;}
  if(n==="'"){const h=s.slice(i+1,i+3);i+=2;if(/^[0-9a-f]{2}$/i.test(h))emit(new TextDecoder(st.cp).decode(Uint8Array.of(parseInt(h,16))));continue;}
  const match=s.slice(i).match(/^([a-z]+)(-?\d+)? ?/i);
  if(!match){if(n==='~')emit(' ');if(n==='_')emit('-');continue;}
  const word=match[1],num=Number(match[2]);i+=match[0].length-1;
  if(ignore.has(word)){st.skip=true;continue;}if(word==='bin'){i+=Math.max(0,num||0);continue;}if(word==='ansicpg'){st.cp=num===1251?'windows-1251':num===1252?'windows-1252':st.cp;continue;}if(word==='uc'){st.uc=Math.min(8,Math.max(0,num||0));continue;}
  if(word==='u'&&!st.skip){skipChars=0;emit(String.fromCharCode((num+65536)%65536));skipChars=st.uc;}else if(word==='par'||word==='line')emit('\n');else if(word==='tab')emit('\t');else if(word==='emdash')emit('—');else if(word==='endash')emit('–');else if(word==='bullet')emit('•');
 }
 return out;
}
// Keep PDF.js CMaps intact in one bundled resource so a GitHub web upload
// can deploy the entire CRM without exceeding its 100-file selection limit.
let pdfCMapBundlePromise;
class SolncanetPdfBinaryFactory {
 constructor({cMapUrl,standardFontDataUrl,wasmUrl}){Object.assign(this,{cMapUrl,standardFontDataUrl,wasmUrl});}
 async fetch({kind,filename}){
  if(kind==='cMapUrl'){
   if(!pdfCMapBundlePromise)pdfCMapBundlePromise=fetch(this.cMapUrl+'../cmaps.bundle.json').then(r=>{if(!r.ok)throw Error('CMap bundle');return r.json();}).catch(e=>{pdfCMapBundlePromise=null;throw e;});
   const maps=await pdfCMapBundlePromise,encoded=Object.hasOwn(maps,filename)?maps[filename]:null;
   if(!encoded)throw Error('Не найдена таблица символов PDF: '+filename);
   return Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
  }
  if(kind!=='standardFontDataUrl'&&kind!=='wasmUrl')throw Error('Неизвестный ресурс PDF');
  const response=await fetch(this[kind]+filename);if(!response.ok)throw Error('Не удалось загрузить ресурс PDF');
  return new Uint8Array(await response.arrayBuffer());
 }
}
async function pdf(blob,host,ctx){
 const lib=await import('/assets/file-viewer/pdf/pdf.min.mjs');if(!ctx.active())return;
 lib.GlobalWorkerOptions.workerSrc='/assets/file-viewer/pdf/pdf.worker.min.mjs';
 const root='/assets/file-viewer/pdf/';
 const task=lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),cMapUrl:root+'cmaps/',cMapPacked:true,BinaryDataFactory:SolncanetPdfBinaryFactory,useWorkerFetch:false,standardFontDataUrl:root+'standard_fonts/',wasmUrl:root+'wasm/',iccUrl:root+'iccs/',isEvalSupported:false,enableXfa:false,maxImageSize:16_000_000,disableAutoFetch:true});
 ctx.cleanup(()=>{task.destroy().catch(()=>{});});
 const doc=await task.promise;if(!ctx.active())return;
 const tools=node('div',null,'fv-tools'),prev=node('button','‹'),next=node('button','›'),zoomOut=node('button','−'),zoomIn=node('button','+'),label=node('span',''),canvas=node('canvas',null,'fv-pdf-canvas'),wrap=node('div',null,'fv-pdf-scroll');
 for(const b of [prev,next,zoomOut,zoomIn])b.type='button';prev.setAttribute('aria-label','Предыдущая страница');next.setAttribute('aria-label','Следующая страница');zoomOut.setAttribute('aria-label','Уменьшить');zoomIn.setAttribute('aria-label','Увеличить');tools.append(prev,label,next,zoomOut,zoomIn);host.append(tools,wrap);wrap.append(canvas);
 let page=1,zoom=1,renderTask=null,seq=0;
 async function paint(){const id=++seq;if(renderTask){renderTask.cancel();try{await renderTask.promise;}catch{}}
  try{const p=await doc.getPage(page);if(id!==seq||!ctx.active())return;const base=p.getViewport({scale:1}),fit=Math.min(2,Math.max(.15,(wrap.clientWidth-24)/base.width)),scale=fit*zoom,view=p.getViewport({scale});const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(10_000_000/(view.width*view.height)));canvas.width=Math.max(1,Math.floor(view.width*dpr));canvas.height=Math.max(1,Math.floor(view.height*dpr));canvas.style.width=view.width+'px';canvas.style.height=view.height+'px';label.textContent=page+' / '+doc.numPages;prev.disabled=page<=1;next.disabled=page>=doc.numPages;zoomOut.disabled=zoom<=.5;zoomIn.disabled=zoom>=3;
   renderTask=p.render({canvasContext:canvas.getContext('2d'),viewport:view,transform:[dpr,0,0,dpr,0,0]});await renderTask.promise;
  }catch(e){if(e.name!=='RenderingCancelledException'&&id===seq&&ctx.active())errorBox(host,'Не удалось отобразить PDF: '+e.message);}}
 prev.onclick=()=>{if(page>1){page--;paint();}};next.onclick=()=>{if(page<doc.numPages){page++;paint();}};zoomOut.onclick=()=>{zoom=Math.max(.5,zoom-.25);paint();};zoomIn.onclick=()=>{zoom=Math.min(3,zoom+.25);paint();};
 ctx.cleanup(()=>renderTask?.cancel());await paint();
}
async function render(blob,name,host,ctx){
 const k=ext(name),mime=formats[k]||'application/octet-stream';host.replaceChildren();
 if(k==='pdf')return pdf(blob,host,ctx);
 if(['doc','xls','ppt'].includes(k)){
  const bytes=new Uint8Array(await blob.arrayBuffer());if(!ctx.active())return;
  if(k==='doc'&&decode(bytes.subarray(0,8)).startsWith('{\\rtf'))return render(blob,'document.rtf',host,ctx);
  const ole=new Ole(bytes);if(k==='doc')return legacyDoc(ole,host);if(k==='xls')return legacyXls(ole,host);return legacyPpt(ole,host);
 }
 if(k==='psd')return errorBox(host,'PSD можно скачать и открыть в графическом редакторе.');
 if(mime.startsWith('image/')){
  const img=node('img');img.alt=name;img.src=ctx.url(new Blob([blob],{type:mime}));img.className='fv-image';mediaError(img,host,'Эта фотография не декодируется в вашем браузере. Для HEIC/HEIF или TIFF может потребоваться другой браузер или конвертация. Оригинал можно скачать.');host.append(img);return;
 }
 if(mime.startsWith('video/')||mime.startsWith('audio/')){
  const video=mime.startsWith('video/'),media=node(video?'video':'audio');media.controls=true;media.preload='metadata';if(video)media.playsInline=true;media.src=ctx.url(new Blob([blob],{type:mime}));media.className=video?'file-preview-video':'fv-audio';mediaError(media,host,'Браузер не поддерживает кодек этого файла. Скачайте оригинал или конвертируйте видео в MP4 (H.264/AAC).');host.append(media);ctx.cleanup(()=>{media.pause();media.removeAttribute('src');media.load();});return;
 }
 if(['docx','docm','dotx','xlsx','xlsm','pptx','ppsx','pptm','odt','ods','odp','zip','pages','numbers','key'].includes(k)){
  const z=new Zip(new Uint8Array(await blob.arrayBuffer()));if(!ctx.active())return;
  if(['docx','docm','dotx'].includes(k))return docx(z,host,ctx);
  if(['xlsx','xlsm'].includes(k))return xlsx(z,host);
  if(['pptx','ppsx','pptm'].includes(k))return pptx(z,host,ctx);
  if(['odt','ods','odp'].includes(k))return odf(z,host,k,ctx);
  const preview=Array.from(z.entries.keys()).find(n=>/^preview\.(pdf|jpg|jpeg|png)$/i.test(n));
  if(k!=='zip'&&preview){const data=await z.read(preview);return render(new Blob([data]),preview,host,ctx);}
  host.append(docNotice(k==='zip'?'Содержимое ZIP · без извлечения файлов':'Состав файла Apple iWork · полноценное оформление доступно в приложении Apple'));
  const ul=node('ul',null,'fv-zip-list');for(const f of Array.from(z.entries.values()).slice(0,500))ul.append(node('li',f.name+' · '+Math.round(f.length/1024)+' КиБ'+(f.flags&1?' · защищён':'')));host.append(ul);return;
 }
 if(['csv','tsv','rtf','txt','md','log','json','xml','html','htm','ini','yaml','yml','ics','dxf','eps'].includes(k)){
  const bytes=new Uint8Array(await blob.arrayBuffer());if(!ctx.active())return;
  if(k==='csv'||k==='tsv'){const t=bytesText(bytes),first=t.split(/\r?\n/,1)[0],sep=k==='tsv'?'\t':first.split(';').length>first.split(',').length?';':',';host.append(docNotice('Табличный просмотр · до 500 строк и 60 столбцов.'),sheetTable(csvRows(t,sep)));return;}
  if(k==='rtf'){host.append(docNotice('Текст RTF · без исходной пагинации и изображений.'),node('pre',rtfText(new TextDecoder('windows-1251').decode(bytes.subarray(0,2*M))),'fv-text'));return;}
  return textView(host,bytes,name);
 }
 errorBox(host,'Формат '+k.toUpperCase()+' нельзя полноценно показать в браузере без конвертации. Скачайте исходный файл и откройте в подходящей программе.');
}
window.CRMFileViewer={formats,ext,render};
})();
