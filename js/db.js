const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n===''||n==null||isNaN(n)?'—':new Intl.NumberFormat('ru-RU').format(n)+' сом';
const norm=s=>String(s??'').trim().toLowerCase().replace(/\.(jpe?g|png|webp|gif|bmp)$/i,'');
/* Слой данных. Сейчас — IndexedDB. Для сервера: заменить методы DB.* на fetch() к API, остальной код не меняется. */
const DB={_d:null,
open(){return this._d||(this._d=new Promise((ok,no)=>{const r=indexedDB.open('trade-catalog',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('products',{keyPath:'id'});d.createObjectStore('photos',{keyPath:'key'});d.createObjectStore('meta',{keyPath:'k'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
async run(s,m,fn){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction(s,m);const o=fn(t.objectStore(s));t.oncomplete=()=>ok(o&&o.result);t.onerror=()=>no(t.error)})},
all(s){return this.run(s,'readonly',o=>o.getAll())},keys(s){return this.run(s,'readonly',o=>o.getAllKeys())},
get(s,k){return this.run(s,'readonly',o=>o.get(k))},put(s,v){return this.run(s,'readwrite',o=>o.put(v))},
putMany(s,a){return this.run(s,'readwrite',o=>{a.forEach(v=>o.put(v))})},del(s,k){return this.run(s,'readwrite',o=>o.delete(k))},
delMany(s,a){return this.run(s,'readwrite',o=>{a.forEach(k=>o.delete(k))})},clear(s){return this.run(s,'readwrite',o=>o.clear())},
async getMeta(k,d){const r=await this.get('meta',k);return r?r.v:d},setMeta(k,v){return this.put('meta',{k,v})},
/* Первый запуск / новая публикация: берём данные из js/seed.js, если на устройстве нет локальных правок админа */
async init(){const S=window.SEED||{version:0,products:[],cats:[]};if(!(await this.getMeta('dirty',false))&&S.version>(await this.getMeta('sv',0))){await this.clear('products');await this.putMany('products',S.products);await this.setMeta('cats',S.cats);await this.setMeta('sv',S.version)}}};
const PMAP=new Map(),_u=new Map();
async function keyURL(k){if(_u.has(k))return _u.get(k);const r=await DB.get('photos',k);if(!r)return null;const u=URL.createObjectURL(r.blob);_u.set(k,u);return u}
function dropCache(k){if(_u.has(k)){URL.revokeObjectURL(_u.get(k));_u.delete(k)}}
async function photoSrc(p){for(const k of [norm(p.photo),norm(p.id),norm(p.sku)]){if(!k)continue;const u=await keyURL(k);if(u)return u}return p.img||null}
const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const d=e.target.dataset;const u=d.key?await keyURL(d.key):await photoSrc(PMAP.get(d.id)||{});if(u){const i=new Image();i.alt='';i.decoding='async';i.src=u;e.target.replaceChildren(i)}}),{rootMargin:'300px'});
const lazy=r=>$$('.ph[data-id],.ph[data-key]',r).forEach(el=>io.observe(el));
async function shrink(blob,max=900){try{const b=await createImageBitmap(blob),s=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}catch(e){return blob}}
