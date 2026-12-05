(()=>{
const C=window.CONFIG,$=s=>document.querySelector(s);
let P=[],cart=JSON.parse(localStorage.getItem("cart_navidad")||"{}"),gen="Todos";
const PH="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff8e1"/><text x="50" y="62" font-size="44" text-anchor="middle">🧸</text></svg>');
const money=n=>(Math.round(n*100)/100).toString();
const norm=s=>s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function parseCSV(t){const r=[];let row=[],c="",q=false;t=t.replace(/^\uFEFF/,"");
for(let i=0;i<t.length;i++){const ch=t[i];
if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}
else if(ch=='"')q=true;else if(ch==","){row.push(c);c=""}
else if(ch=="\n"||ch=="\r"){if(ch=="\r"&&t[i+1]=="\n")i++;row.push(c);r.push(row);row=[];c=""}
else c+=ch}
if(c!==""||row.length){row.push(c);r.push(row)}return r.filter(x=>x.some(v=>v.trim()))}
function toProducts(txt){const rows=parseCSV(txt),h=rows.shift().map(norm);
return rows.map(r=>{const o={};h.forEach((k,i)=>o[k]=(r[i]||"").trim());return o})
.filter(o=>o.nombre&&norm(o.activo||"si")!=="no")
.map(o=>({id:o.id||o.nombre,nombre:o.nombre,genero:o.genero||"Unisex",precio:parseFloat((o.precio||"0").replace(",","."))||0,imagen:o.imagen,ajuste:norm(o.ajuste||"")}))}
function imgSrc(v){if(!v)return PH;if(/^https?:/.test(v))return v;if(/\.\w{3,4}$/.test(v))return C.IMG_DIR+v;return C.IMG_DIR+"imagen-"+v+C.IMG_EXT}
async function load(){let t=null;
if(C.SHEET_CSV_URL){try{const u=C.SHEET_CSV_URL+(C.SHEET_CSV_URL.includes("?")?"&":"?")+"t="+Date.now();const r=await fetch(u,{cache:"no-store"});if(r.ok)t=await r.text()}catch(e){}}
if(!t){try{const r=await fetch(C.CSV_RESPALDO+"?t="+Date.now());t=await r.text()}catch(e){}}
if(!t){$("#msg").textContent="No se pudo cargar el catálogo. Intenta de nuevo.";return}
P=toProducts(t);render()}
const qtyTmp={};
function render(){const g=$("#grid"),list=P.filter(p=>gen==="Todos"||norm(p.genero)===norm(gen)||norm(p.genero)==="unisex"&&false);
$("#msg").hidden=list.length>0;if(!list.length)$("#msg").textContent="No hay juguetes en esta categoría.";
g.innerHTML=list.map(p=>`<article class="card" data-id="${p.id}">
<div class="ph-img"><img loading="lazy" decoding="async" class="${p.ajuste==="cover"?"cover":""}" src="${imgSrc(p.imagen)}" alt="${p.nombre.replace(/"/g,"")}" onerror="this.onerror=null;this.src='${PH}'"></div>
<span class="tag t-${p.genero}">${p.genero}</span><div class="name">${p.nombre}</div>
<div class="price">${C.MONEDA} ${money(p.precio)}</div>
<div class="qty"><button data-a="m" aria-label="Menos">−</button><span>${qtyTmp[p.id]||1}</span><button data-a="p" aria-label="Más">+</button></div>
<button class="btn add" data-a="add">Agregar</button></article>`).join("")}
function save(){localStorage.setItem("cart_navidad",JSON.stringify(cart));upd()}
function totals(){let n=0,t=0;for(const id in cart){const p=P.find(x=>String(x.id)===id);if(p){n+=cart[id];t+=cart[id]*p.precio}}return{n,t}}
function upd(){const{n,t}=totals();$("#cartbar").hidden=n===0;$("#cCount").textContent=n;$("#cTotal").textContent=money(t);$("#sTotal").textContent=money(t);
$("#items").innerHTML=Object.keys(cart).map(id=>{const p=P.find(x=>String(x.id)===id);if(!p)return"";
return`<li data-id="${id}"><span class="i-n">${p.nombre}<br><small>${C.MONEDA} ${money(p.precio)} c/u</small></span><button data-a="im">−</button><b>${cart[id]}</b><button data-a="ip">+</button><span class="i-s">${money(cart[id]*p.precio)}</span></li>`}).join("")}
$("#grid").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const c=b.closest(".card"),id=c.dataset.id;let q=qtyTmp[id]||1;
if(b.dataset.a==="m")q=Math.max(1,q-1);if(b.dataset.a==="p")q=Math.min(99,q+1);
if(b.dataset.a==="add"){cart[id]=(cart[id]||0)+q;qtyTmp[id]=1;save();b.textContent="✓ Agregado";b.classList.add("ok");setTimeout(()=>{b.textContent="Agregar";b.classList.remove("ok")},1100);c.querySelector(".qty span").textContent=1;return}
qtyTmp[id]=q;c.querySelector(".qty span").textContent=q});
$("#filtros").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");gen=b.dataset.g;render();window.scrollTo({top:$("#catalogo").offsetTop-60,behavior:"smooth"})});
$("#items").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const id=b.closest("li").dataset.id;
if(b.dataset.a==="ip")cart[id]++;if(b.dataset.a==="im"){cart[id]--;if(cart[id]<=0)delete cart[id]}save();if(!Object.keys(cart).length)$("#sheet").hidden=true});
$("#openCart").onclick=()=>$("#sheet").hidden=false;$("#closeCart").onclick=()=>$("#sheet").hidden=true;
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")e.target.hidden=true});
$("#clear").onclick=()=>{cart={};save();$("#sheet").hidden=true};
$("#send").onclick=()=>{const{n,t}=totals();if(!n)return;let i=0,L=[`Hola ${C.TIENDA}, quiero hacer un pedido navideño 🎄:`,""];
for(const id in cart){const p=P.find(x=>String(x.id)===id);if(!p)continue;i++;L.push(`${i}. ${p.nombre} (${p.genero}) – ${cart[id]} x ${C.MONEDA} ${money(p.precio)} = ${C.MONEDA} ${money(cart[id]*p.precio)}`)}
L.push("",`*Total: ${C.MONEDA} ${money(t)}*`);const nm=$("#nombre").value.trim(),en=$("#entrega").value.trim(),co=$("#coment").value.trim();
if(nm)L.push("Nombre: "+nm);if(en)L.push("Entrega/Referencia: "+en);if(co)L.push("Comentario: "+co);
window.open("https://wa.me/"+C.WHATSAPP+"?text="+encodeURIComponent(L.join("\n")),"_blank")};
load().then(upd);
})();