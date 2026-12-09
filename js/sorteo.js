(function(root){
const gcd=(a,b)=>b?gcd(b,a%b):a,rnd=n=>Math.floor(Math.random()*n);
const norm=s=>String(s).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function pickW(n,counts,pw){let w=[],t=0;for(let i=0;i<n;i++){const x=1/Math.pow(1+(counts[i]||0),pw);w.push(x);t+=x}let r=Math.random()*t;for(let i=0;i<n;i++){r-=w[i];if(r<=0)return i}return n-1}
function byAmount(products,target){
const items=products.filter(p=>p.precio>0);if(!items.length||!(target>0))return null;
const cents=items.map(p=>Math.round(p.precio*100)),g=cents.reduce(gcd),units=cents.map(c=>c/g);
const T=Math.ceil(Math.round(target*100)/g),att=T>15000?3:12;let best=null;
for(let a=0;a<att;a++){
const n=items.length,k=Math.min(n,Math.max(1,4+rnd(Math.max(1,n-3))));
const pool=shuffle([...Array(n).keys()]).slice(0,k),pu=pool.map(i=>units[i]),mx=Math.max(...pu),lim=T+mx;
const reach=new Uint8Array(lim+1);reach[0]=1;
for(let s=1;s<=lim;s++){for(let j=0;j<pu.length;j++){if(s>=pu[j]&&reach[s-pu[j]]){reach[s]=1;break}}}
let S=-1;for(let s=T;s<=lim;s++){if(reach[s]){S=s;break}}
if(S<0)continue;const over=S-T;
if(!best||over<best.over||(over===best.over&&Math.random()<.4))best={over,S,pool,pu,reach};
if(over===0&&a>=1)break}
if(!best)return null;
let s=best.S;const cnt={};
while(s>0){const c=[];for(let j=0;j<best.pu.length;j++)if(best.pu[j]<=s&&best.reach[s-best.pu[j]])c.push(j);
const cc=c.map(j=>cnt[j]||0);const ch=c[pickW(c.length,cc,1)];cnt[ch]=(cnt[ch]||0)+1;s-=best.pu[ch]}
const lines=Object.keys(cnt).map(j=>({p:items[best.pool[j]],q:cnt[j]}));
lines.sort((x,y)=>x.p.nombre.localeCompare(y.p.nombre));
const total=lines.reduce((t,l)=>t+l.p.precio*l.q,0);
return{lines,total:Math.round(total*100)/100,over:Math.round(total*100)/100-target,exact:Math.abs(total-target)<1e-6}}
function byQuantity(products,req){
const lines=[],missing=[];
for(const key of Object.keys(req)){const n=req[key]|0;if(n<=0)continue;
const pool=products.filter(p=>norm(p.genero)===norm(key)&&p.precio>0);
if(!pool.length){missing.push(key);continue}
const cnt=new Array(pool.length).fill(0);
for(let u=0;u<n;u++)cnt[pickW(pool.length,cnt,2)]++;
pool.forEach((p,i)=>{if(cnt[i])lines.push({p,q:cnt[i]})})}
lines.sort((x,y)=>x.p.nombre.localeCompare(y.p.nombre));
const total=lines.reduce((t,l)=>t+l.p.precio*l.q,0);
return{lines,missing,total:Math.round(total*100)/100}}
root.Sorteo={byAmount,byQuantity};
if(typeof module!=="undefined")module.exports=root.Sorteo;
})(typeof window!=="undefined"?window:globalThis);