(()=>{
const sha=async s=>{s='tc|'+s;if(window.crypto&&crypto.subtle)return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return'x'+h};
const app=$('#app'),dlg=$('#dlg'),pw=()=>localStorage.getItem('tc_pw');
let P=[],cats=[],keys=new Set(),tab='prod',pq='',pc='',pnp=false,pp=0,sel=new Set(),ph='all',pgi=0;
const touch=()=>DB.setMeta('dirty',true);
const pk=p=>[norm(p.photo),norm(p.id),norm(p.sku)].filter(Boolean);
const hasPhoto=p=>pk(p).some(k=>keys.has(k))||!!p.img;
const load=async()=>{P=await DB.all('products');cats=await DB.getMeta('cats',[]);keys=new Set(await DB.keys('photos'));PMAP.clear();P.forEach(p=>PMAP.set(p.id,p))};
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
const pick=(accept,cb)=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()};
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};

function login(){app.innerHTML=`<div class="login"><h1 style="margin:0">TRADE CATALOG · Админ</h1><p>${pw()?'Введите пароль':'Первый запуск: придумайте пароль (минимум 6 символов)'}</p><input id="pw" type="password" autofocus><button class="btn pri" id="go">Войти</button><p id="er" class="err"></p></div>`;
 const go=async()=>{const v=$('#pw').value;if(!pw()){if(v.length<6)return $('#er').textContent='Минимум 6 символов';localStorage.setItem('tc_pw',await sha(v))}else if(await sha(v)!==pw())return $('#er').textContent='Неверный пароль';sessionStorage.tc_adm='1';start()};
 $('#go').onclick=go;$('#pw').onkeydown=e=>e.key==='Enter'&&go()}

async function start(){await DB.init();await load();
 app.innerHTML=`<header class="top"><div class="wrap bar"><b class="logo"><i>TC</i>Админ</b><nav class="tabs">${[['prod','Товары'],['cat','Категории'],['imp','Импорт'],['img','Фото'],['exp','Экспорт']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</nav><a href="index.html" class="btn ghost sm">Каталог</a><button class="sm" id="out">Выйти</button></div></header><main class="wrap" id="tab"></main>`;
 $('.tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};$('#out').onclick=()=>{sessionStorage.removeItem('tc_adm');location.reload()};show('prod')}
const show=t=>{tab=t;$$('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));({prod:tProd,cat:tCat,imp:tImp,img:tImg,exp:tExp})[t]()};
const refresh=async()=>{await load();show(tab)};

/* ТОВАРЫ */
function tProd(){$('#tab').innerHTML=`<div class="tb"><input id="s" placeholder="Поиск: название / артикул / ID" value="${esc(pq)}"><select id="c"><option value="">Все категории</option>${cats.map(c=>`<option ${c===pc?'selected':''}>${esc(c)}</option>`).join('')}</select><label><input type="checkbox" id="np" ${pnp?'checked':''}>Без фото</label><button class="pri" id="add">+ Товар</button><button class="danger" id="bd"></button></div><div id="ls"></div><div class="pg" id="pgr"></div>`;
 $('#s').oninput=e=>{pq=e.target.value.trim().toLowerCase();pp=0;lst()};$('#c').onchange=e=>{pc=e.target.value;pp=0;lst()};$('#np').onchange=e=>{pnp=e.target.checked;pp=0;lst()};
 $('#add').onclick=()=>edit();$('#bd').onclick=async()=>{if(!sel.size)return;if(confirm(`Удалить выбранные товары: ${sel.size} шт.? Это нельзя отменить.`)){await DB.delMany('products',[...sel]);await touch();sel.clear();await refresh()}};
 $('#ls').onchange=async e=>{const t=e.target,id=t.dataset.id;if(t.classList.contains('ck'))t.checked?sel.add(id):sel.delete(id),bd();if(t.classList.contains('pr')){const p=PMAP.get(id);p.price=t.value===''?'':+t.value;await DB.put('products',p);await touch()}};
 $('#ls').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;if(b.dataset.a==='e')edit(id);if(b.dataset.a==='d'&&confirm(`Удалить «${PMAP.get(id).name}»?`)){await DB.del('products',id);await touch();sel.delete(id);await refresh()}};
 lst()}
const bd=()=>{const b=$('#bd');if(b)b.textContent=sel.size?`Удалить выбранные (${sel.size})`:'Удалить выбранные';b.disabled=!sel.size};
function lst(){const a=P.filter(p=>(!pc||p.cat===pc)&&(!pq||[p.name,p.sku,p.id].join(' ').toLowerCase().includes(pq))&&(!pnp||!hasPhoto(p))),N=Math.max(1,Math.ceil(a.length/50));pp=Math.min(pp,N-1);
 $('#ls').innerHTML=a.slice(pp*50,pp*50+50).map(p=>`<div class="r"><input type="checkbox" class="ck" data-id="${esc(p.id)}" ${sel.has(p.id)?'checked':''}><div class="ph s" data-id="${esc(p.id)}"><span>📦</span></div><div class="ri"><b>${esc(p.name)}</b><small>ID ${esc(p.id)} · ${esc(p.sku||'без артикула')} · ${esc(p.cat||'без категории')}</small></div><input class="pr" type="number" step="any" data-id="${esc(p.id)}" value="${esc(p.price)}" title="Цена"><button data-a="e" data-id="${esc(p.id)}">✎</button><button class="danger" data-a="d" data-id="${esc(p.id)}">🗑</button></div>`).join('')||'<p class="empty">Нет товаров</p>';
 $('#pgr').innerHTML=`<button id="pv" ${pp?'':'disabled'}>‹</button><span>${a.length} шт. · стр. ${pp+1}/${N}</span><button id="nx" ${pp<N-1?'':'disabled'}>›</button>`;
 $('#pv').onclick=()=>{pp--;lst()};$('#nx').onclick=()=>{pp++;lst()};bd();lazy($('#ls'))}
function edit(id){const p=id?PMAP.get(id):{id:'',name:'',sku:'',price:'',cat:'',photo:'',desc:'',pop:false};
 dlg.innerHTML=`<form class="fm"><h3>${id?'Редактирование':'Новый товар'}</h3><label>ID<input name="id" value="${esc(p.id)}" ${id?'readonly':''} placeholder="пусто = автоматически"></label><label>Название*<input name="name" required value="${esc(p.name)}"></label><label>Артикул<input name="sku" value="${esc(p.sku)}"></label><label>Цена<input name="price" type="number" step="any" value="${esc(p.price)}"></label><label>Категория<select name="cat"><option value="">—</option>${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><label>Имя файла фото (необязательно)<input name="photo" value="${esc(p.photo)}" placeholder="coca_cola.jpg"></label><label>Загрузить / заменить фото<input name="file" type="file" accept="image/*"></label><label>Описание<textarea name="desc" rows="3">${esc(p.desc)}</textarea></label><label class="cb2"><input type="checkbox" name="pop" ${p.pop?'checked':''}>Популярный товар</label><div class="bt"><button type="button" id="cx">Отмена</button><button class="pri">Сохранить</button></div></form>`;
 const f=dlg.querySelector('form'),E=f.elements;E.cat.value=p.cat;$('#cx').onclick=()=>dlg.close();
 f.onsubmit=async e=>{e.preventDefault();const o={...p,name:E.name.value.trim(),sku:E.sku.value.trim(),price:E.price.value===''?'':+E.price.value,cat:E.cat.value,photo:E.photo.value.trim(),desc:E.desc.value.trim(),pop:E.pop.checked};delete o._s;
  if(!id){o.id=E.id.value.trim()||String(Math.max(0,...P.map(x=>+x.id||0))+1);if(PMAP.has(o.id))return alert('Такой ID уже есть')}
  const file=E.file.files[0];if(file){if(!o.photo)o.photo=o.id;const k=norm(o.photo);await DB.put('photos',{key:k,blob:await shrink(file)});dropCache(k)}
  await DB.put('products',o);await touch();dlg.close();await refresh()};
 dlg.showModal()}

/* КАТЕГОРИИ */
function tCat(){$('#tab').innerHTML=`<div class="tb"><input id="nc" placeholder="Новая категория"><button class="pri" id="ac">Добавить</button></div>`+(cats.map(c=>`<div class="r"><div class="ri"><b>${esc(c)}</b><small>${P.filter(p=>p.cat===c).length} товаров</small></div><button class="danger" data-c="${esc(c)}">Удалить</button></div>`).join('')||'<p class="empty">Категорий нет</p>');
 $('#ac').onclick=async()=>{const v=$('#nc').value.trim();if(!v||cats.includes(v))return;await DB.setMeta('cats',[...cats,v]);await touch();await refresh()};
 $('#tab').onclick=async e=>{const c=e.target.dataset.c;if(c==null||!confirm(`Удалить категорию «${c}»? Товары останутся, но без категории.`))return;const aff=P.filter(p=>p.cat===c).map(p=>({...p,cat:''}));await DB.putMany('products',aff);await DB.setMeta('cats',cats.filter(x=>x!==c));await touch();await refresh()}}

/* ИМПОРТ */
const AL={id:['id','ид','код'],name:['название товара','название','наименование','name'],sku:['артикул','sku'],price:['цена','price'],cat:['категория','category'],photo:['название фотографии','фото','photo'],desc:['описание','description']};
async function importXlsx(f){const out=$('#r1');out.textContent='Читаю…';let rows;
 try{const wb=/\.csv$/i.test(f.name)?XLSX.read(await f.text(),{type:'string'}):XLSX.read(await f.arrayBuffer(),{type:'array'});rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''})}catch(e){return out.innerHTML=`<span class="err">Не удалось прочитать файл: ${esc(e.message)}</span>`}
 const g=(r,k)=>{for(const h in r)if(AL[k].includes(h.trim().toLowerCase()))return String(r[h]).trim();return''};
 const bySku=new Map(P.filter(p=>p.sku).map(p=>[p.sku,p])),by=new Map(P.map(p=>[p.id,p])),newC=new Set(cats),err=[],put=[];let add=0,upd=0,next=Math.max(0,...P.map(x=>+x.id||0));
 rows.forEach((r,i)=>{const L=i+2,id=g(r,'id'),name=g(r,'name'),ps=g(r,'price').replace(/\s/g,'').replace(',','.'),price=ps===''?'':+ps;
  if(!name&&!id&&!g(r,'sku'))return;if(!name&&!by.has(id))return err.push(`Строка ${L}: нет названия`);if(ps!==''&&isNaN(price))return err.push(`Строка ${L}: цена «${g(r,'price')}» — не число`);
  let o=id?by.get(id):bySku.get(g(r,'sku'));const isNew=!o;
  if(isNew)o={id:id||String(++next),name:'',sku:'',price:'',cat:'',photo:'',desc:'',pop:false};
  const v={name,sku:g(r,'sku'),price,cat:g(r,'cat'),photo:g(r,'photo'),desc:g(r,'desc')};for(const k in v)if(v[k]!=='')o[k]=v[k];
  if(o.cat)newC.add(o.cat);by.set(o.id,o);if(o.sku)bySku.set(o.sku,o);put.push(o);isNew?add++:upd++});
 await DB.putMany('products',put);await DB.setMeta('cats',[...newC]);await touch();await load();
 out.innerHTML=`<p class="ok">Добавлено: <b>${add}</b> · Обновлено: <b>${upd}</b> · Ошибок: <b>${err.length}</b></p><div class="log">${err.slice(0,200).map(esc).join('<br>')}</div>`}
async function importZip(f){const out=$('#r2');out.textContent='Распаковываю…';let z;try{z=await JSZip.loadAsync(f)}catch(e){return out.innerHTML='<span class="err">Не ZIP-архив</span>'}
 const en=Object.values(z.files).filter(e=>!e.dir&&!/__MACOSX|\/\./.test(e.name)&&/\.(jpe?g|png|webp|gif|bmp)$/i.test(e.name));let i=0;
 for(const e of en){const k=norm(e.name.split('/').pop());await DB.put('photos',{key:k,blob:await shrink(await e.async('blob'))});dropCache(k);if(++i%20===0)out.textContent=`Загружено ${i} из ${en.length}…`}
 await touch();await load();const L=new Set(P.flatMap(pk)),m=en.filter(e=>L.has(norm(e.name.split('/').pop()))).length;
 out.innerHTML=`<p class="ok">Загружено фото: <b>${en.length}</b> · привязано к товарам: <b>${m}</b> · без привязки: <b>${en.length-m}</b></p><p>Товаров без фото: <b>${P.filter(p=>!hasPhoto(p)).length}</b>. Смотри вкладку «Фото».</p>`}
function tImp(){$('#tab').innerHTML=`<div class="card2"><h3>1. Товары из Excel / CSV</h3><p>Столбцы: ID, Название товара, Артикул, Цена, Категория, Название фотографии, Описание. Товар с существующим ID обновляется, иначе создаётся новый.</p><div class="bt" style="justify-content:flex-start"><button id="tpl">Скачать шаблон</button><button class="pri" id="bx">Выбрать .xlsx / .csv</button></div><div id="r1"></div></div><div class="card2"><h3>2. Фото из ZIP</h3><p>Файлы в архиве сопоставляются по имени (без расширения) с «Название фотографии», ID или артикулом. Фото сжимаются до 900 px.</p><button class="pri" id="bz" style="justify-self:start">Выбрать .zip</button><div id="r2"></div></div>`;
 $('#bx').onclick=()=>pick('.xlsx,.xls,.csv',importXlsx);$('#bz').onclick=()=>pick('.zip',importZip);
 $('#tpl').onclick=()=>{const ws=XLSX.utils.aoa_to_sheet([['ID','Название товара','Артикул','Цена','Категория','Название фотографии','Описание'],['1','Coca-Cola 1л','CC-1000',120,'Напитки','coca_cola.jpg','Газированный напиток']]),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Товары');XLSX.writeFile(wb,'import_template.xlsx')}}

/* ФОТО */
function tImg(){const L=new Set(P.flatMap(pk)),own=new Map();P.forEach(p=>pk(p).forEach(k=>own.has(k)||own.set(k,p)));
 const head=`<div class="tb"><select id="f"><option value="all">Все фотографии (${keys.size})</option><option value="unl">Без привязки к товарам</option><option value="nop">Товары без фотографий</option></select></div>`;
 $('#tab').innerHTML=head+'<div id="gx"></div><div class="pg" id="pgr"></div>';$('#f').value=ph;$('#f').onchange=e=>{ph=e.target.value;pgi=0;tImg()};
 const gx=$('#gx');
 if(ph==='nop'){const a=P.filter(p=>!hasPhoto(p));gx.innerHTML=a.slice(0,300).map(p=>`<div class="r"><div class="ri"><b>${esc(p.name)}</b><small>ID ${esc(p.id)} · ${esc(p.sku||'—')}</small></div><button data-up="${esc(p.id)}">Загрузить фото</button></div>`).join('')+(a.length>300?`<p class="empty">Показаны первые 300 из ${a.length}</p>`:'')||'<p class="empty ok">У всех товаров есть фото 🎉</p>';
  gx.onclick=e=>{const id=e.target.dataset.up;if(!id)return;const p=PMAP.get(id);pick('image/*',async f=>{if(!p.photo)p.photo=p.id;const k=norm(p.photo);await DB.put('photos',{key:k,blob:await shrink(f)});dropCache(k);await DB.put('products',p);await touch();await refresh()})}}
 else{const a=[...keys].sort().filter(k=>ph==='all'||!L.has(k)),N=Math.max(1,Math.ceil(a.length/60));pgi=Math.min(pgi,N-1);
  gx.innerHTML='<div class="tiles">'+a.slice(pgi*60,pgi*60+60).map(k=>`<div class="tile"><div class="ph" data-key="${esc(k)}"><span>🖼</span></div><b title="${esc(k)}" style="overflow:hidden;text-overflow:ellipsis">${esc(k)}</b><small>${own.has(k)?esc(own.get(k).name):'не привязано'}</small><button data-rp="${esc(k)}">Заменить</button><button class="danger" data-dp="${esc(k)}">Удалить</button></div>`).join('')+'</div>'+(a.length?'':'<p class="empty">Пусто</p>');
  $('#pgr').innerHTML=`<button id="pv" ${pgi?'':'disabled'}>‹</button><span>${a.length} шт. · стр. ${pgi+1}/${N}</span><button id="nx" ${pgi<N-1?'':'disabled'}>›</button>`;$('#pv').onclick=()=>{pgi--;tImg()};$('#nx').onclick=()=>{pgi++;tImg()};
  gx.onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.rp,d=b.dataset.dp;
   if(r)pick('image/*',async f=>{await DB.put('photos',{key:r,blob:await shrink(f)});dropCache(r);await touch();await refresh()});
   if(d&&confirm(`Удалить фото «${d}»?`))DB.del('photos',d).then(touch).then(()=>{dropCache(d);return refresh()})};lazy(gx)}}

/* ЭКСПОРТ / ПУБЛИКАЦИЯ */
const clean=p=>{const q={...p};delete q._s;return q};
const safe=s=>String(s).replace(/[^A-Za-z0-9_-]/g,'_');
function tExp(){$('#tab').innerHTML=`<div class="card2"><h3>Экспорт каталога</h3><div class="bt" style="justify-content:flex-start;flex-wrap:wrap"><button id="ex">Excel (.xlsx)</button><button id="ej">JSON</button><button id="ez">Все фото (.zip)</button></div></div>
<div class="card2"><h3>Публикация для торговых агентов</h3><p>Данные админки лежат только в этом браузере. Чтобы агенты увидели изменения: скачай пакет, распакуй поверх папки проекта (заменятся <code>js/seed.js</code> и <code>images/products/</code>) и перезалей на хостинг.</p><button class="pri" id="pb" style="justify-self:start">Скачать пакет публикации</button><div id="rp"></div></div>
<div class="card2"><h3>Безопасность и сброс</h3><div class="bt" style="justify-content:flex-start;flex-wrap:wrap"><button id="cp">Сменить пароль</button><button class="danger" id="rs">Сбросить к опубликованной версии</button></div></div>`;
 $('#ex').onclick=()=>{const ws=XLSX.utils.json_to_sheet(P.map(p=>({'ID':p.id,'Название товара':p.name,'Артикул':p.sku,'Цена':p.price,'Категория':p.cat,'Название фотографии':p.photo,'Описание':p.desc}))),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Товары');XLSX.writeFile(wb,'catalog.xlsx')};
 $('#ej').onclick=()=>dl(new Blob([JSON.stringify({cats,products:P.map(clean)},null,1)],{type:'application/json'}),'catalog.json');
 $('#ez').onclick=async()=>{const z=new JSZip();for(const k of keys)z.file(k+'.jpg',(await DB.get('photos',k)).blob);dl(await z.generateAsync({type:'blob'}),'photos.zip')};
 $('#pb').onclick=async()=>{$('#rp').textContent='Собираю…';const z=new JSZip(),pr=[];let i=0;for(const p of P){const q=clean(p),k=pk(p).find(k=>keys.has(k));if(k){const n=`images/products/${++i}_${safe(p.id)}.jpg`;z.file(n,(await DB.get('photos',k)).blob);q.img=n}pr.push(q)}
  z.file('js/seed.js','window.SEED='+JSON.stringify({version:Date.now(),cats,pages:(window.SEED&&SEED.pages)||[],products:pr})+';');dl(await z.generateAsync({type:'blob'}),'publish.zip');$('#rp').innerHTML=`<p class="ok">Готово: ${pr.length} товаров, ${i} фото.</p>`};
 $('#cp').onclick=async()=>{const o=prompt('Старый пароль');if(o==null)return;if(await sha(o)!==pw())return alert('Неверный пароль');const n=prompt('Новый пароль (мин. 6 символов)');if(!n||n.length<6)return alert('Слишком короткий');localStorage.setItem('tc_pw',await sha(n));alert('Пароль изменён')};
 $('#rs').onclick=async()=>{if(!confirm('Удалить ВСЕ локальные правки и фото на этом устройстве и вернуть опубликованную версию?'))return;for(const s of['products','photos','meta'])await DB.clear(s);location.reload()}}

if(sessionStorage.tc_adm)start();else login();
})();
