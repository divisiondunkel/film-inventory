/* ---------- Helpers ---------- */
let unit="ft";
const toFt=v=>unit=="m"?v/.3048:v,fromFt=v=>unit=="m"?Math.round(v*.3048):Math.round(v),U=v=>fromFt(v)+" "+unit;
const $=s=>document.querySelector(s),n=v=>+v||0;
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
let _id=Date.now();const newId=()=>++_id;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const opt=(a,v)=>a.map(x=>`<option${x==v?" selected":""}>${esc(x)}</option>`).join("");
const camCol=nm=>{const L=((nm||"").trim()[0]||"").toUpperCase();return colOf("cam",L,DEFCAM[L]||"Grey")};
const stockCol=s=>colOf("st",s,defSt(s));
const FB={"Super 8":["S8","f8"],"16mm":["16",""],"35mm":["35","f35"],"65mm":["65","f65"]};
const fb=f=>FB[f]?`<span class="fb ${FB[f][1]}" title="${esc(f)}">${FB[f][0]}</span>`:"";
const chip=s=>"";
const barCol=stockCol;
const norm=s=>String(s||"").split(" ").filter(Boolean).join(" ");
const ini=nm=>{const w=norm(nm).split(" ");return !w[0]?"":w.length==1?w[0].slice(0,2).toUpperCase():(w[0][0]+w[w.length-1][0]).toUpperCase()};
function toast(m,err){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.onclick=()=>t.classList.remove("on");document.body.appendChild(t)}t.textContent=(err?"⚠ ":"✓ ")+m;t.style.background=err?"#a93226":"";t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),3000)}
let pend=null;
const ask=(key,fn,btn)=>{if(pend==key){pend=null;fn()}else{pend=key;btn.textContent="Delete?";btn.style.background="#c0392b";btn.style.color="#fff";setTimeout(()=>{if(pend==key){pend=null;render()}},3000)}};
