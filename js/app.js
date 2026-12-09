(()=>{
const C=window.CONFIG,$=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
let P=[],cart=JSON.parse(localStorage.getItem("cart_navidad")||"{}"),gen="Todos",pMin=null,pMax=null,lastRes=null;
const PH="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff8e1"/><text x="50" y="62" font-size="44" text-anchor="middle">🧸</text></svg>');
const money=n=>(Math.round(n*100)/100).toString();
const norm=s=>s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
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
P=toProducts(t);buildBands();render()}
const qtyTmp={};
function blurBg(img){try{const cv=img.parentNode.querySelector("canvas"),w=img.naturalWidth,h=img.naturalHeight;if(!cv||!w)return;
const x=cv.getContext("2d"),m=Math.min(w,h);x.drawImage(img,(w-m)/2,(h-m)/2,m,m,0,0,cv.width,cv.height)}catch(e){}}
function inPrice(p){return(pMin===null||p.precio>=pMin)&&(pMax===null||p.precio<=pMax)}
function buildBands(){const pr=P.map(p=>p.precio).filter(x=>x>0).sort((a,b)=>a-b);if(pr.length<3){$("#bands").innerHTML="";return}
const q1=pr[Math.floor(pr.length/3)],q2=pr[Math.floor(pr.length*2/3)];
const B=[["Hasta S/ "+money(q1),null,q1],["S/ "+money(q1)+" a "+money(q2),q1+0.001,q2],["Más de S/ "+money(q2),q2+0.001,null]];
$("#bands").innerHTML=B.map((b,i)=>`<button class="chip" data-i="${i}">${b[0]}</button>`).join("");
$("#bands").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;const x=B[b.dataset.i];pMin=x[1];pMax=x[2];$("#pMin").value=x[1]===null?"":money(Math.ceil(x[1]*2)/2);$("#pMax").value=x[2]===null?"":money(x[2]);syncPrice();render()}}
function syncPrice(){const on=pMin!==null||pMax!==null;$("#btnPrecio").classList.toggle("on",on);
$$("#bands .chip").forEach(c=>c.classList.remove("active"))}
function render(){const g=$("#grid"),list=P.filter(p=>(gen==="Todos"||norm(p.genero)===norm(gen))&&inPrice(p));
$("#msg").hidden=list.length>0;if(!list.length)$("#msg").textContent="No hay juguetes con esos filtros.";
$("#count").textContent=list.length?`${list.length} juguete${list.length>1?"s":""}`:"";
g.innerHTML=list.map((p,i)=>{const s=imgSrc(p.imagen);
return`<article class="card" data-id="${esc(p.id)}">
<button class="ph-img ${p.ajuste==="cover"?"cover":""}" data-a="zoom" aria-label="Ver foto completa de ${esc(p.nombre)}"><canvas width="10" height="10"></canvas>
<img ${i<4?"":'loading="lazy"'} decoding="async" src="${s}" alt="${esc(p.nombre)}"><span class="tag t-${p.genero}">${esc(p.genero)}</span><span class="pbadge">${C.MONEDA} ${money(p.precio)}</span></button>
<div class="name">${esc(p.nombre)}</div>
<div class="qty"><button data-a="m" aria-label="Menos">−</button><span>${qtyTmp[p.id]||1}</span><button data-a="p" aria-label="Más">+</button></div>
<button class="btn add" data-a="add">Agregar</button></article>`}).join("");
g.querySelectorAll(".ph-img img").forEach(im=>{im.onerror=()=>{im.onerror=null;im.src=PH;const c=im.parentNode.querySelector("canvas");if(c)c.remove()};
if(im.complete&&im.naturalWidth)blurBg(im);else im.onload=()=>blurBg(im)})}
function save(){localStorage.setItem("cart_navidad",JSON.stringify(cart));upd()}
function totals(){let n=0,t=0;for(const id in cart){const p=P.find(x=>String(x.id)===id);if(p){n+=cart[id];t+=cart[id]*p.precio}}return{n,t}}
function upd(){const{n,t}=totals();$("#cartbar").hidden=n===0;$("#cCount").textContent=n;$("#cTotal").textContent=money(t);$("#sTotal").textContent=money(t);
$("#items").innerHTML=Object.keys(cart).map(id=>{const p=P.find(x=>String(x.id)===id);if(!p)return"";
return`<li data-id="${esc(id)}"><span class="i-n">${esc(p.nombre)}<br><small>${C.MONEDA} ${money(p.precio)} c/u</small></span><button data-a="im">−</button><b>${cart[id]}</b><button data-a="ip">+</button><span class="i-s">${money(cart[id]*p.precio)}</span></li>`}).join("")}
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,2200)}
function openLB(id){const p=P.find(x=>String(x.id)===id);if(!p)return;const im=$("#lbImg");im.src=imgSrc(p.imagen);im.alt=p.nombre;$("#lbName").textContent=`${p.nombre} · ${C.MONEDA} ${money(p.precio)}`;$("#lbAdd").dataset.id=id;$("#lb").hidden=false}
$("#grid").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const c=b.closest(".card"),id=c.dataset.id;let q=qtyTmp[id]||1;
if(b.dataset.a==="zoom"){openLB(id);return}
if(b.dataset.a==="m")q=Math.max(1,q-1);if(b.dataset.a==="p")q=Math.min(99,q+1);
if(b.dataset.a==="add"){cart[id]=(cart[id]||0)+q;qtyTmp[id]=1;save();b.textContent="✓ Agregado";b.classList.add("ok");setTimeout(()=>{b.textContent="Agregar";b.classList.remove("ok")},1100);c.querySelector(".qty span").textContent=1;return}
qtyTmp[id]=q;c.querySelector(".qty span").textContent=q});
$("#lb").addEventListener("click",e=>{if(e.target.id==="lb"||e.target.closest("#lbClose")||e.target.tagName==="IMG")$("#lb").hidden=true});
$("#lbAdd").onclick=e=>{const id=e.currentTarget.dataset.id;cart[id]=(cart[id]||0)+1;save();$("#lb").hidden=true;toast("Agregado al pedido")};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("#lb").hidden=true;$("#sheet").hidden=true;$("#assist").hidden=true}});
$("#filtros").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b||!b.dataset.g)return;$$("#filtros .row:first-child .chip[data-g]").forEach(x=>x.classList.remove("active"));b.classList.add("active");gen=b.dataset.g;render()});
$("#btnPrecio").onclick=()=>{const pp=$("#pricePanel");pp.hidden=!pp.hidden;$("#btnPrecio").setAttribute("aria-expanded",String(!pp.hidden))};
function readMinMax(){const a=parseFloat($("#pMin").value.replace(",",".")),b=parseFloat($("#pMax").value.replace(",","."));pMin=isNaN(a)?null:a;pMax=isNaN(b)?null:b;syncPrice();render()}
$("#pMin").oninput=readMinMax;$("#pMax").oninput=readMinMax;
$("#pClear").onclick=()=>{pMin=pMax=null;$("#pMin").value="";$("#pMax").value="";syncPrice();render()};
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
/* Asistente */
let aTab="monto",aGen="Todos";const cnt={"Niña":0,"Niño":0,"Unisex":0};
function openAssist(t){setTab(t);$("#aRes").hidden=true;$("#assist").hidden=false}
function setTab(t){aTab=t;$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.t===t));$("#tMonto").hidden=t!=="monto";$("#tCant").hidden=t!=="cant";$("#aRes").hidden=true}
$("#toolMonto").onclick=()=>openAssist("monto");$("#toolCant").onclick=()=>openAssist("cant");
$("#closeAssist").onclick=()=>$("#assist").hidden=true;$("#assist").addEventListener("click",e=>{if(e.target.id==="assist")e.target.hidden=true});
$$(".tab").forEach(b=>b.onclick=()=>setTab(b.dataset.t));
$("#aGen").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;$$("#aGen .chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");aGen=b.dataset.g});
$("#tCant").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;cnt[k]=Math.max(0,Math.min(999,cnt[k]+(+b.dataset.d)));document.getElementById("c"+k).textContent=cnt[k]});
$("#aGo").onclick=()=>{if(!P.length){toast("El catálogo aún está cargando");return}let r;
if(aTab==="monto"){const m=parseFloat($("#aMonto").value.replace(",","."));if(!(m>0)){toast("Escribe el monto con el que cuentas");return}
const pool=P.filter(p=>aGen==="Todos"||norm(p.genero)===norm(aGen));r=Sorteo.byAmount(pool,m);if(!r){toast("No hay juguetes disponibles para esa opción");return}r.target=m;r.mode="monto"}
else{if(cnt["Niña"]+cnt["Niño"]+cnt["Unisex"]===0){toast("Indica cuántos juguetes necesitas");return}r=Sorteo.byQuantity(P,cnt);r.mode="cant";if(!r.lines.length){toast("No hay juguetes para esa selección");return}}
lastRes=r;showRes(r)};
function showRes(r){const n=r.lines.reduce((a,l)=>a+l.q,0);let note="";
if(r.mode==="monto")note=r.exact?`¡Llegamos justo a tu monto de ${C.MONEDA} ${money(r.target)}!`:`No hay combinación exacta para ${C.MONEDA} ${money(r.target)}. El monto superior más cercano es ${C.MONEDA} ${money(r.total)} (+${C.MONEDA} ${money(r.over)}).`;
else if(r.missing&&r.missing.length)note="Sin juguetes disponibles para: "+r.missing.join(", ")+".";
else note="Selección aleatoria según las cantidades que indicaste.";
const el=$("#aRes");el.hidden=false;
el.innerHTML=`<h3>Tu selección · ${n} juguete${n>1?"s":""}</h3><p class="note">${esc(note)}</p><ul>${r.lines.map(l=>`<li><span>${l.q} × ${esc(l.p.nombre)} <small>(${esc(l.p.genero)})</small></span><b>${C.MONEDA} ${money(l.q*l.p.precio)}</b></li>`).join("")}</ul><div class="tot"><span>Total</span><span>${C.MONEDA} ${money(r.total)}</span></div>
<div class="acts"><button class="btn btn-ghost" id="rAgain">🎲 Otra opción</button><button class="btn btn-wa" id="rAdd">Agregar al pedido</button></div>`;
$("#rAgain").onclick=()=>$("#aGo").click();
$("#rAdd").onclick=()=>{r.lines.forEach(l=>{const id=String(l.p.id);cart[id]=(cart[id]||0)+l.q});save();$("#assist").hidden=true;$("#sheet").hidden=false;toast("Selección agregada a tu pedido")};
el.scrollIntoView({behavior:"smooth",block:"nearest"})}
load().then(upd);
})();