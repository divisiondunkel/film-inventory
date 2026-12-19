/* ---------- Stock logic ---------- */
const dlOf=l=>{const s=(l.dl||[]).reduce((a,x)=>a+n(x.qty),0);return l.dl&&s==n(l.geliefert)?l.dl:[{date:l.datum,qty:n(l.geliefert)}]};
const left=r=>Math.max(0,n(r.loaded)-n(r.exposed));
const kind=r=>{const l=left(r);if(l<=0)return "";if(n(r.exposed)<=0)return "Fresh";return l<ST.waste?"Waste":"Short End"};
const lotName=l=>`${l.stock.replace("Kodak ","")} · ${l.format} · ${l.code||"–"}${l.recan?" · Recan "+U(l.laenge):""}`;
const lotTitle=l=>`${fb(l.format)}${esc(l.stock.replace("Kodak ",""))}${l.recan?` <span class="rc">Recan ${U(l.laenge)}</span>`:""}`;
const seAll=()=>{const a=[];R.forEach(r=>{if(kind(r)=="Short End")a.push({id:"r"+r.id,lot:r.lot,len:left(r),from:r.name,manual:false,date:r.date})});SE.forEach(s=>a.push({id:"m"+s.id,lot:s.lot,len:n(s.len),from:"manual",manual:true,mid:s.id,date:s.date}));const used=new Set(R.filter(r=>r.src&&n(r.exposed)>0).map(r=>r.src));return a.filter(s=>!used.has(s.id))};
const seBefore=D=>{const a=[];R.forEach(r=>{if(r.date<D&&n(r.exposed)>0&&kind(r)=="Short End")a.push({id:"r"+r.id,len:left(r)})});SE.forEach(s=>{if((s.date||"0000")<D)a.push({id:"m"+s.id,len:n(s.len)})});const used=new Set(R.filter(r=>r.src&&n(r.exposed)>0&&r.date<D).map(r=>r.src));return a.filter(s=>!used.has(s.id))};
const stat=l=>{const o={av:n(l.geliefert),u:0,ur:0,lab:0,ft:0,wf:0};
 R.forEach(r=>{if(r.lot!=l.id)return;if(n(r.exposed)>0){if(r.lab)o.lab++;if(r.src)o.ur++;else o.u++}o.ft+=n(r.exposed);if(kind(r)=="Waste")o.wf+=left(r)});
 const p=seAll().filter(s=>s.lot==l.id);o.se=p.length;o.sef=p.reduce((a,s)=>a+s.len,0);o.rem=o.av-o.u;return o};
const dayStat=(l,d)=>{const dl=dlOf(l);const cin=dl.filter(x=>x.date<d).reduce((a,x)=>a+n(x.qty),0)-R.filter(r=>r.lot==l.id&&!r.src&&n(r.exposed)>0&&r.date<d).length;const del=dl.filter(x=>x.date==d).reduce((a,x)=>a+n(x.qty),0);const rs=R.filter(r=>r.lot==l.id&&r.date==d&&n(r.exposed)>0);return {cin,del,exp:rs.length,ft:rs.reduce((a,r)=>a+n(r.exposed),0),rem:cin+del-rs.filter(r=>!r.src).length}};
/* ---------- Cameras / magazines helpers ---------- */
const camById=id=>CA.find(c=>c.id==id);
const camIx=id=>{const c=camById(id);return c?(c.idx||c.name):"?"};
const camOfRoll=r=>r.cam?camById(r.cam):CA.find(c=>c.idx&&c.idx==String((r.name||"")[0]||"").toUpperCase());
const magName=r=>{const m=MG.find(x=>x.id==r.magId);return m?m.name:(r.mag||"")};
const magOpts=(camId,cur)=>{const ms=camId?MG.filter(m=>m.camId==camId):MG.slice();const x=cur&&!ms.find(m=>m.id==cur)?MG.find(m=>m.id==cur):null;if(x)ms.push(x);return `<option value="">– none –</option>`+ms.map(m=>`<option value="${m.id}"${m.id==cur?" selected":""}>${esc(m.name)} · ${U(m.size)}</option>`).join("")};
const ldOpts=cur=>`<option value="">– none –</option>`+P.loaders.map(nm=>`<option value="${esc(nm)}"${nm==cur?" selected":""}>${esc(ini(nm))}</option>`).join("")+(cur&&!P.loaders.includes(cur)?`<option value="${esc(cur)}" selected>${esc(ini(cur))}</option>`:"");
const nextName=idx=>{const ix=String(idx||"").toUpperCase();let l=null;if(ix){for(let i=R.length-1;i>=0;i--)if(String(R[i].name||"").toUpperCase().startsWith(ix)){l=R[i];break}if(!l)return ix+"001"}else l=R[R.length-1];if(!l)return "A001";const m=/^(.*?)(\d+)$/.exec(l.name||"");return m?m[1]+String(+m[2]+1).padStart(m[2].length,"0"):""};
/* ---------- Load limits (Roll Log) ---------- */
// A roll may not hold more film than the inventory provides: never longer than one roll of its
// inventory line (or than the short end it was loaded from), and never a fresh roll from a line with
// no rolls left. Lengths are compared in the display unit, so ft/m rounding never blocks a valid entry.
// Each check returns an error message, or "" when the entry is fine.
const over=(v,max)=>fromFt(v)>fromFt(max);
const seLen=id=>{const s=String(id||"");if(s[0]=="r"){const r=R.find(x=>"r"+x.id==s);return r?left(r):null}if(s[0]=="m"){const m=SE.find(x=>"m"+x.id==s);return m?n(m.len):null}return null};
const noRollsMsg=l=>`No rolls left on ${lotName(l)}. Add a delivery in the Inventory first.`;
const loadErr=(l,sp,loaded)=>{
 if(sp)return over(loaded,sp.len)?`Loaded length (${U(loaded)}) is more than this short end holds (${U(sp.len)}).`:"";
 if(stat(l).rem<=0)return noRollsMsg(l);
 return over(loaded,l.laenge)?`Loaded length (${U(loaded)}) is more than one roll on this inventory line (${U(l.laenge)}).`:""};
// Editing Loaded or Exposed on a logged roll.
const rollEditErr=(r,f,v)=>{const l=S.find(x=>x.id==r.lot);
 if(f=="loaded"){const max=r.src?seLen(r.src):l?n(l.laenge):null;if(max==null)return "";
  return over(v,max)?`Loaded length (${U(v)}) is more than ${r.src?"the short end it came from":"one roll on its inventory line"} (${U(max)}).`:""}
 if(f=="exposed"&&n(r.exposed)<=0&&v>0){ // an unexposed roll becomes exposed and is now deducted
  if(r.src){const o=R.find(x=>x!==r&&x.src==r.src&&n(x.exposed)>0);return o?`This short end was already used for roll ${o.name}.`:""}
  return l&&stat(l).rem<=0?noRollsMsg(l):""}
 return ""};
