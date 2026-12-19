/* ---------- Form state (Inventory) ---------- */
const mkF=x=>Object.assign({date:today(),stock:STOCKS[3],format:"35mm",code:"5219",batch:"",len:400,custom:false,qty:1},x);
const FS=mkF({type:"fresh",slen:100}),FO={FS};
let CUR="inv",RMF="",ISORT="date",IFOPEN=false;
const IOPEN=new Set(),ROPEN=new Set();
const lenSel=(k,o)=>`<label>Roll Length (${unit})<select data-f="${k}.len">${LEN[o.format].map(v=>`<option value="${v}"${!o.custom&&v==o.len?" selected":""}>${fromFt(v)}</option>`).join("")}<option value="custom"${o.custom?" selected":""}>Custom…</option></select></label>${o.custom?`<label>Custom Length (${unit})<input type="number" inputmode="numeric" data-f="${k}.lenc" value="${fromFt(o.len)}"></label>`:""}`;
// A custom stock may exist in only one format: then the code stays empty and the dropdown shows "–".
const codeOpts=o=>(o.code?"":`<option value="" selected>–</option>`)+opt(CODES.map(c=>c[0]),o.code);
const stockFlds=(k,o)=>`<label>Film Stock<select data-f="${k}.stock">${opt(STOCKS,o.stock)}</select></label><label>Format<select data-f="${k}.format">${opt(FK,o.format)}</select></label><label>Emulsion Code<select data-f="${k}.code">${codeOpts(o)}</select></label>`;
function setF(el){const [k,f]=el.dataset.f.split("."),o=FO[k],v=el.value;
 if(f=="stock"){o.stock=v;o.code=codeFor(v,o.format);return 1}
 if(f=="format"){if(o.format!=v){o.format=v;o.code=codeFor(o.stock,v);o.custom=false;o.len=defLen(v)}return 1}
 if(f=="code"){if(o.code!=v){const c=CODES.find(x=>x[0]==v);if(!c)return 1;o.stock=c[1];o.code=v;if(!c[2].includes(o.format)){o.format=c[2][0];o.custom=false;o.len=defLen(o.format)}}return 1}
 if(f=="len"){if(v=="custom")o.custom=true;else{o.custom=false;o.len=+v}return 1}
 if(f=="type"){if(o.type!=v){o.custom=false;o.len=v=="se"?100:defLen(o.format)}o.type=v;return 1}
 if(f=="slenc"){o.slen=toFt(n(v));return 0}
 if(f=="lenc"){o.len=toFt(n(v));return 0}
 if(f=="qty")o[f]=n(v);else o[f]=v;return 0}
const sync=k=>document.querySelectorAll(`[data-f^="${k}."]`).forEach(setF);
const mkLine=(o,del,recan)=>{const d=o.date||today(),l={id:newId(),datum:d,stock:o.stock,format:o.format,code:o.code,laenge:o.len,geliefert:del,dl:[{date:d,qty:del}]};if(recan)l.recan=true;return l};
const findLine=(o,len,recan,date)=>S.find(l=>l.stock==o.stock&&l.format==o.format&&l.code==o.code&&n(l.laenge)==len&&!!l.recan==!!recan&&(date==null||l.datum==date));
const addLine=(o,del,recan)=>{const ex=findLine(o,o.len,recan,o.date);if(!ex){const l=mkLine(o,del,recan);S.push(l);return {l,merged:false}}
 const dl=dlOf(ex).map(x=>({date:x.date,qty:n(x.qty)})),e=dl.find(x=>x.date==o.date);if(e)e.qty+=del;else dl.push({date:o.date,qty:del});ex.dl=dl;ex.geliefert=n(ex.geliefert)+del;return {l:ex,merged:true}};
/* ---------- Inventory view ---------- */
function invForm(){
 return `<div class="g"><label>Type<select data-f="FS.type">${[["fresh","Fresh Roll"],["se","Short End"],["recan","Recan"]].map(x=>`<option value="${x[0]}"${FS.type==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></label><label>Date<input type="date" data-f="FS.date" value="${FS.date}"></label><label>Film Stock<select data-f="FS.stock">${opt(STOCKS,FS.stock)}</select></label><label>Format<select data-f="FS.format">${opt(FK,FS.format)}</select></label><label>Emulsion Code<select data-f="FS.code">${codeOpts(FS)}</select></label>${FS.type=="se"?`<label>Roll Length (${unit})<input type="number" inputmode="numeric" data-f="FS.lenc" value="${fromFt(FS.len)}" placeholder="e.g. 150"></label>`:lenSel("FS",FS)}<label>Quantity<input type="number" inputmode="numeric" data-f="FS.qty" value="${FS.qty}"></label></div><p><button class="btn" data-add="inv">+ Add</button></p>`}
const lotCard=l=>{const i=S.indexOf(l),a=stat(l),op=IOPEN.has(l.id);
 return `<div class="card"><div class="row tog" data-itog="${l.id}"><span class="ell"><b>${lotTitle(l)}</b></span><span class="mu" style="flex:none"><b style="color:var(--tx)">${a.rem}</b> left ${op?"▴":"▾"}</span></div>
 <div class="sub">${esc(l.code||"–")} · ${U(l.laenge)}/roll · delivered ${fd(l.datum)}</div><div class="sub">${a.av} available · ${a.u+a.ur} exposed${a.se?` · ${a.se} short end${a.se>1?"s":""}`:""}${a.wf?` · waste ${U(a.wf)}`:""}</div>
 ${a.rem<0?`<p style="color:#c0392b;margin:6px 0 0">⚠ More rolls exposed than available</p>`:""}
 <div${op?"":" hidden"}><div class="g" style="margin-top:8px"><label>Rolls Delivered<input type="number" inputmode="numeric" data-i="${i}" data-k="geliefert" value="${n(l.geliefert)}"></label></div>
 <p class="mu" style="margin:8px 0 0">Footage exposed: ${U(a.ft)} · Fresh rolls used: ${a.u} · Short ends reloaded: ${a.ur} · Sent to lab: ${a.lab}</p>
 <p style="margin:10px 0 0"><button class="btn s" data-del="${i}">Delete inventory line</button></p></div></div>`};
const srt=(arr,get)=>arr.slice().sort((a,b)=>{const x=get(a),y=get(b),d=x.date<y.date?1:x.date>y.date?-1:0;if(ISORT=="format"){const f=FK.indexOf(x.format)-FK.indexOf(y.format);return f||(x.stock<y.stock?-1:x.stock>y.stock?1:d)}return d||S.indexOf(y.l||y)-S.indexOf(x.l||x)});
function invV(){
 const fresh=srt(S.filter(l=>!l.recan),l=>({date:l.datum,format:l.format,stock:l.stock,l})),rec=srt(S.filter(l=>l.recan),l=>({date:l.datum,format:l.format,stock:l.stock,l}));
 const se=seAll().map(x=>({x,l:S.find(l=>l.id==x.lot)})).filter(o=>o.l);
 const ses=se.slice().sort((p,q)=>{const a={date:p.x.date||"",format:p.l.format,stock:p.l.stock},b={date:q.x.date||"",format:q.l.format,stock:q.l.stock},d=a.date<b.date?1:a.date>b.date?-1:0;if(ISORT=="format"){const f=FK.indexOf(a.format)-FK.indexOf(b.format);return f||(a.stock<b.stock?-1:a.stock>b.stock?1:d)}return d});
 const left2=a=>a.reduce((x,o)=>x+stat(o).rem,0),sec=(t,c,txt,body)=>c?`<h2 style="margin:12px 0 8px">${t} · ${txt}</h2>`+body:"";
 $("#inv").innerHTML=`<div class="row" style="margin-bottom:8px"><span style="display:flex;align-items:center;gap:10px"><h2 style="margin:0">Current Stock</h2><button class="btn s plus" data-iplus aria-label="New inventory entry">${IFOPEN?"–":"+"}</button></span><label class="btn s plus isel" title="Sort by ${ISORT=="format"?"Format":"Delivery Date"}">⇅<select id="isort" aria-label="Sort by"><option value="date"${ISORT=="date"?" selected":""}>Delivery Date</option><option value="format"${ISORT=="format"?" selected":""}>Format</option></select></label></div>`+(IFOPEN?`<div class="card">${invForm()}</div>`:"")+
 (S.length||se.length?sec("Fresh Rolls",fresh.length,left2(fresh)+" rolls left",fresh.map(lotCard).join(""))+sec("Recans",rec.length,left2(rec)+" rolls left",rec.map(lotCard).join(""))+sec("Short Ends",ses.length,ses.length+" · "+U(ses.reduce((a,o)=>a+o.x.len,0)),`<div class="card">`+ses.map((o,i)=>`<div${i?` style="border-top:1px solid var(--bd);margin-top:8px;padding-top:8px"`:""}><div class="row"><span class="ell">${fb(o.l.format)}<b>${esc(o.l.stock.replace("Kodak ",""))}</b>&nbsp;<span class="rc">${esc(o.l.code||"–")}</span></span><span style="display:flex;gap:6px;align-items:center;flex:none"><b>${U(o.x.len)}</b>${o.x.manual?`<button class="btn s sm" data-sedel="${o.x.mid}" aria-label="Delete short end">✕</button>`:""}</span></div><div class="sub">${o.x.manual?"Added manually":"From roll "+esc(o.x.from)}${o.x.date?" · "+fd(o.x.date):""}</div></div>`).join("")+`</div>`):`<p class="mu">No inventory yet. Tap + to add a delivery.</p>`)}
