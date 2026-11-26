(async()=>{
await DB.init();
const P=await DB.all('products'),cats=await DB.getMeta('cats',[]),pages=(window.SEED&&SEED.pages)||[];
P.forEach(p=>{p._s=[p.name,p.sku,p.id,p.cat,p.desc].join(' ').toLowerCase();PMAP.set(p.id,p)});
let q='',cat='',sort='name',n=48,t;
const card=p=>`<article class="card" data-id="${esc(p.id)}"><div class="ph" data-id="${esc(p.id)}"><span>📦</span></div><div class="cb"><span class="tag">${esc(p.cat||'Без категории')}</span><h3>${esc(p.name)}</h3><div class="sku">Арт. ${esc(p.sku||'—')}</div><div class="price">${money(p.price)}</div></div></article>`;
const S={name:(a,b)=>a.name.localeCompare(b.name,'ru'),asc:(a,b)=>(a.price||0)-(b.price||0),desc:(a,b)=>(b.price||0)-(a.price||0)};
function render(){
 const a=P.filter(p=>(!cat||p.cat===cat)&&(!q||p._s.includes(q))).sort(S[sort]),pop=P.filter(p=>p.pop).slice(0,12);
 $('#stat').textContent=`${P.length} товаров доступно`+(a.length!==P.length?` · найдено ${a.length}`:'');
 const ch=(c,l)=>`<button class="${cat===c?'on':''}" data-c="${esc(c)}">${esc(l)}<small>${c?P.filter(p=>p.cat===c).length:P.length}</small></button>`;
 $('#cats').innerHTML=ch('','Все')+cats.map(c=>ch(c,c)).join('');
 $('#popS').hidden=!(pop.length&&!q&&!cat);$('#pop').innerHTML=pop.map(card).join('');
 $('#grid').innerHTML=a.slice(0,n).map(card).join('');$('#more').hidden=a.length<=n;
 $('#empty').hidden=!!a.length;$('#empty').textContent=P.length?'Ничего не найдено':'Каталог пока пуст. Добавьте товары в админ-панели или откройте «Листы каталога».';
 lazy(document)}
$('#q').oninput=e=>{clearTimeout(t);t=setTimeout(()=>{q=e.target.value.trim().toLowerCase();n=48;render()},180)};
$('#sort').onchange=e=>{sort=e.target.value;render()};
$('#more').onclick=()=>{n+=48;render()};
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;n=48;render()}};
const dlg=$('#dlg');dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
document.onclick=async e=>{const c=e.target.closest('.card');if(!c)return;const p=PMAP.get(c.dataset.id);
 dlg.innerHTML=`<div class="md"><div class="ph" id="mp"><span>📦</span></div><div class="in"><span class="tag" style="justify-self:start">${esc(p.cat||'Без категории')}</span><h3>${esc(p.name)}</h3><div class="sku">Артикул: ${esc(p.sku||'—')} · ID ${esc(p.id)}</div><div class="price">${money(p.price)}</div><p>${esc(p.desc||'')}</p><div class="bt">${p.page&&pages[p.page-1]?`<button id="pgo" class="btn">Лист каталога</button>`:''}<button class="btn pri" onclick="dlg.close()">Закрыть</button></div></div></div>`;
 dlg.showModal();const u=await photoSrc(p);if(u){const i=new Image();i.src=u;$('#mp').replaceChildren(i)}
 if($('#pgo'))$('#pgo').onclick=()=>{dlg.close();view(p.page-1)}};
const V=$('#viewer');let vi=0;
function view(i){vi=(i+pages.length)%pages.length;$('#vi').src=pages[vi];$('#vn').textContent=`Лист ${vi+1} из ${pages.length}`;if(!V.open)V.showModal()}
if(pages.length){$('#pg').hidden=false;$('#pg').onclick=()=>view(vi)}
$('#vx').onclick=()=>V.close();$('#vp').onclick=()=>view(vi-1);$('#vnx').onclick=()=>view(vi+1);
V.onkeydown=e=>{if(e.key==='ArrowLeft')view(vi-1);if(e.key==='ArrowRight')view(vi+1)};
render()})();
