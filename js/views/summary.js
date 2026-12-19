/* ---------- Summary ---------- */
function pinfo(p){return [p.dp?"DP: "+esc(p.dp):"",p.dir?"Director: "+esc(p.dir):"",p.co?esc(p.co):"",(p.from||p.to)?(fd(p.from)||"?")+" – "+(fd(p.to)||"?"):"",p.loaders&&p.loaders.length?"Loader: "+p.loaders.map(esc).join(", "):""].filter(Boolean).join(" · ")}
function sumV(){
 const T={del:0,delf:0,ex:0,exf:0,rem:0,remf:0,w:0,se:0,lab:0},per={};
 S.forEach(l=>{const a=stat(l),len=n(l.laenge),dl=dlOf(l).reduce((x,y)=>x+n(y.qty),0);
  T.del+=dl;T.delf+=dl*len;T.ex+=a.u+a.ur;T.exf+=a.ft;T.rem+=a.rem;T.remf+=a.rem*len;T.w+=a.wf;T.se+=a.sef;T.lab+=a.lab;
  [l.format+"|"+l.stock+(l.recan?"|R":""),l.format].forEach(k=>{const p=per[k]=per[k]||{inn:0,ex:0,exf:0,w:0,se:0,sef:0,rem:0,remf:0};p.inn+=dl;p.ex+=a.u+a.ur;p.exf+=a.ft;p.w+=a.wf;p.se+=a.se;p.sef+=a.sef;p.rem+=a.rem;p.remf+=a.rem*len})});
 const ds=new Set();R.forEach(r=>{if(r.date)ds.add(r.date)});
 const days=[...ds].sort();
 const prow=(lab,p,b)=>`<tr><td${b?` class="sc" style="--sc:${barCol(b)}"`:""}>${lab}</td><td>${p.inn}</td><td>${p.ex}<br><span class="mu">${U(p.exf)}</span></td><td>${fromFt(p.w)}</td><td>${p.se}<br><span class="mu">${U(p.sef)}</span></td><td><b>${p.rem}</b><br><span class="mu">${U(p.remf)}</span></td></tr>`;
 const rows=FK.filter(f=>per[f]).map(f=>prow(`<b>${esc(f)}</b>`,per[f])+Object.keys(per).filter(k=>k.startsWith(f+"|")).sort().map(k=>{const q=k.split("|"),st=q[1];return prow(`${esc(st.replace("Kodak ",""))}${q[2]?" (Recan)":""}`,per[k],st)}).join("")).join("");
 let h=`<div class="card"><h2>Project Overview</h2>${pinfo(P)?`<p class="mu" style="margin:0 0 8px">${pinfo(P)}</p>`:""}<div class="res c4"><div>Shoot Days<b>${days.length}</b></div><div>Total In<b>${T.del}</b>${U(T.delf)}</div><div>Exposed<b>${T.ex}</b>${U(T.exf)}</div><div>Remaining<b>${T.rem}</b>${U(T.remf)}</div></div>
 <div class="res"><div>Waste<b>${U(T.w)}</b></div><div>Short Ends<b>${U(T.se)}</b></div><div>To Lab<b>${T.lab}</b></div></div>`+
 (rows?`<div class="tw" style="margin-top:10px"><table><tr><th>Format /<br>Stock</th><th>Total<br>In</th><th>Exposed</th><th>Waste<br>(${unit})</th><th>Short<br>Ends</th><th>Remaining</th></tr>${rows}</table></div>`:"")+`</div><h2>Shoot Days</h2>`;
 if(!days.length)h+=`<p class="mu">No shoot days yet. A shoot day appears once a roll is logged for that date.</p>`;
 h+=days.map((D,idx)=>({D,idx})).reverse().map(({D,idx})=>{
  const T2={cin:0,cinf:0,del:0,delf:0,ex:0,exf:0,rem:0,remf:0};let rws="";
  S.forEach(l=>{const d=dayStat(l,D);if(!d.cin&&!d.del&&!d.exp)return;const len=n(l.laenge),ses=R.filter(r=>r.lot==l.id&&r.date==D&&kind(r)=="Short End"),sef=ses.reduce((a,r)=>a+left(r),0);T2.cin+=d.cin;T2.cinf+=d.cin*len;T2.del+=d.del;T2.delf+=d.del*len;T2.ex+=d.exp;T2.exf+=d.ft;T2.rem+=d.rem;T2.remf+=d.rem*len;
   rws+=`<tr><td class="sc" style="--sc:${barCol(l.stock)}">${fb(l.format)}${esc(l.stock.replace("Kodak ",""))}<br><span class="mu">${esc(l.code||"–")}</span></td><td>${d.cin}</td><td>${d.del}</td><td>${d.exp}<br><span class="mu">${U(d.ft)}</span></td><td>${ses.length}<br><span class="mu">${U(sef)}</span></td><td><b>${d.rem}</b></td></tr>`});
  const rs=R.filter(r=>r.date==D&&n(r.exposed)>0),sb=seBefore(D),w=rs.filter(r=>kind(r)=="Waste").reduce((a,r)=>a+left(r),0),se=rs.filter(r=>kind(r)=="Short End").reduce((a,r)=>a+left(r),0);
  return `<div class="card"><b>Shoot Day ${idx+1} · ${fd(D)}</b>
  <div class="res c4"><div>Carried In<b>${T2.cin}</b>${U(T2.cinf)}</div><div>Delivered<b>${T2.del}</b>${U(T2.delf)}</div><div>Exposed<b>${T2.ex}</b>${U(T2.exf)}</div><div>Remaining<b>${T2.rem}</b>${U(T2.remf)}</div></div>
  <p class="mu" style="margin:8px 0 0">Waste ${U(w)} · Short ends shot ${U(se)} · Short ends carried in: ${sb.length} (${U(sb.reduce((a,s)=>a+s.len,0))}) · Sent to lab: ${rs.filter(r=>r.lab).length} of ${rs.length}</p>
  <details style="margin-top:6px"><summary class="mu">By stock</summary><div class="tw"><table><tr><th>Stock</th><th>Carried<br>In</th><th>Delivered</th><th>Exposed</th><th>Short Ends<br>Shot</th><th>Remaining</th></tr>${rws}</table></div></details></div>`}).join("");
 $("#sum").innerHTML=h+`<p class="mu">Remaining = Rolls Delivered − fresh rolls exposed. Footage = rolls × roll length. Short Ends in the project overview = short ends on hand (shot or added manually, not yet re-loaded); per shoot day = short ends shot that day.</p>`}
