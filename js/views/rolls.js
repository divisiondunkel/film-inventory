/* ---------- Roll Log ---------- */
let RFOPEN=false,RF={name:"",lot:null,date:today(),loaded:400,exposed:0,srcType:"fresh",src:"",magId:"",cam:undefined,loader:undefined,pp:false,ppv:"+1",note:""};
function rollsV(){
 if(RF.cam===undefined||(RF.cam&&!camById(RF.cam)))RF.cam=CA[0]?CA[0].id:null;
 if(RF.magId&&!MG.find(m=>m.id==RF.magId&&m.camId==RF.cam))RF.magId="";
 if(!RF.name)RF.name=nextName((camById(RF.cam)||{}).idx);
 if(RF.loader===undefined||(RF.loader&&!P.loaders.includes(RF.loader)))RF.loader=P.loaders[0]||"";
 if(RMF&&!R.some(r=>r.magId==RMF))RMF="";
 const cmr=camById(RF.cam),cf=camFmt(cmr),L=S.filter(l=>!cf||l.format==cf);
 if(!L.find(l=>l.id==RF.lot)){const l=L[L.length-1];RF.lot=l?l.id:null;if(l)RF.loaded=l.laenge}
 let tx=0,tw=0,ts=0;R.forEach(r=>{tx+=n(r.exposed);const k=kind(r);if(k=="Waste")tw+=left(r);if(k=="Short End")ts+=left(r)});
 const pool=seAll().filter(s=>s.lot==RF.lot);
 if(RF.srcType=="se"&&!pool.length)RF.srcType="fresh";
 if(RF.srcType=="se"&&!pool.find(s=>s.id==RF.src)){RF.src=pool[0].id;RF.loaded=pool[0].len}
 const srcHtml=`<label>Source<select id="rst"><option value="fresh"${RF.srcType!="se"?" selected":""}>Fresh Roll</option><option value="se"${RF.srcType=="se"?" selected":""}>Short End${pool.length?" ("+pool.length+" on hand)":" (none)"}</option></select></label>`+(RF.srcType=="se"?`<label>Select Short End<select id="rse">${pool.map(s=>`<option value="${s.id}"${s.id==RF.src?" selected":""}>${U(s.len)} · ${s.manual?"manual":"from "+esc(s.from)}</option>`).join("")}</select></label>`:"");
 const used=MG.filter(m=>R.some(r=>r.magId==m.id));
 $("#rolls").innerHTML=`<div class="row"><span style="display:flex;align-items:center;gap:10px"><h2 style="margin:0">Camera Rolls</h2><button class="btn s plus" data-rplus aria-label="New camera roll">${RFOPEN?"–":"+"}</button></span>${used.length?`<label style="width:190px">Magazine<select id="rmf"><option value="">All</option>${used.map(m=>`<option value="${m.id}"${m.id==RMF?" selected":""}>${esc(camIx(m.camId))} · ${esc(m.name)}</option>`).join("")}</select></label>`:""}</div>
 <p class="mu" style="margin:6px 0 10px">${R.length} rolls · exposed ${U(tx)} · waste ${U(tw)} · short ends ${U(ts)}${RMF?` · ${R.filter(r=>r.magId==RMF).length} in this magazine`:""}</p>`+
 (!RFOPEN?"":S.length?`<div class="card"><h2>New Camera Roll</h2><div class="g">
 <label>Date<input type="date" id="rdt" value="${RF.date}"></label>
 <label>Camera<select id="rcm">${CA.length?CA.map(c=>`<option value="${c.id}"${c.id==RF.cam?" selected":""}>${esc(c.idx?c.idx+" · "+c.name:c.name)}</option>`).join(""):`<option value="">– none –</option>`}</select></label>
 <label>Roll Name<input id="rn" value="${esc(RF.name)}" placeholder="A001"></label>
 <label>Magazine<select id="rm">${magOpts(RF.cam,RF.magId)}</select></label>
 ${CA.length?"":`<p class="mu" style="grid-column:1/3;margin:0">Add a camera and its magazines in the project (Projects tab) to select them here.</p>`}
 <label style="grid-column:1/3">Inventory Line<select id="rs">${L.length?L.map(l=>`<option value="${l.id}"${l.id==RF.lot?" selected":""}>${esc(lotName(l))}${l.recan?"":" · "+U(l.laenge)} (${stat(l).rem} left)</option>`).join(""):`<option value="">– no matching inventory –</option>`}</select></label>
 ${(()=>{const m=MG.find(x=>x.id==RF.magId),l=S.find(x=>x.id==RF.lot);return m&&l&&RF.srcType!="se"&&l.laenge>m.size?`<p style="grid-column:1/3;margin:0;color:#c0392b;font-size:13px">⚠ Roll length (${U(l.laenge)}) is longer than the magazine (${U(m.size)})</p>`:""})()}
 <label>Loader<select id="rld">${ldOpts(RF.loader)}</select></label>${srcHtml}
 <label>Loaded (${unit})<input id="rl" type="number" inputmode="numeric" value="${fromFt(RF.loaded)}"></label>
 <label>Exposed (${unit})<input id="rx" type="number" inputmode="numeric" value="${fromFt(RF.exposed)}"></label>
 <div style="grid-column:1/3;display:flex;gap:10px;align-items:flex-end"><label class="sw" style="margin:0;flex:1"><input type="checkbox" id="rpp"${RF.pp?" checked":""}><span></span>Push / Pull</label><label style="width:110px">Stops<select id="rpv"${RF.pp?"":" disabled"}>${opt(PPV,RF.ppv||"+1")}</select></label></div>
 <label style="grid-column:1/3">Notes<textarea id="rnt" rows="2" placeholder="e.g. scratch on head, camera jam at end">${esc(RF.note)}</textarea></label></div>
 <p><button class="btn" id="radd">+ Add Roll</button></p></div>`:`<div class="card"><p class="mu" style="margin:0">Add inventory first. Rolls are deducted from the inventory line you select.</p></div>`)+
 (R.length?R.slice().reverse().filter(r=>!RMF||r.magId==RMF).map(rollCard).join(""):`<p class="mu">No rolls logged yet.</p>`);
 if(!S.length||!RFOPEN)return;
 const rd=()=>{RF.date=$("#rdt").value;RF.name=$("#rn").value;RF.lot=+$("#rs").value;RF.loaded=toFt(n($("#rl").value));RF.exposed=toFt(n($("#rx").value));RF.magId=$("#rm").value?+$("#rm").value:"";RF.cam=$("#rcm").value?+$("#rcm").value:null;RF.loader=$("#rld").value;RF.pp=$("#rpp").checked;RF.ppv=$("#rpv").value;RF.note=$("#rnt").value;RF.srcType=$("#rst").value;RF.src=$("#rse")?$("#rse").value:""};
 ["rdt","rn","rm","rld","rl","rx","rnt","rpv"].forEach(i=>$("#"+i).onchange=rd);$("#rpp").onchange=()=>{rd();render()};$("#rm").onchange=()=>{rd();render()};
 $("#rcm").onchange=()=>{rd();RF.magId="";RF.lot=null;RF.srcType="fresh";RF.src="";RF.name=nextName((camById(RF.cam)||{}).idx);render()};
 $("#rst").onchange=()=>{rd();if(RF.srcType=="fresh"){const l=S.find(x=>x.id==RF.lot);if(l)RF.loaded=l.laenge}render()};
 if($("#rse"))$("#rse").onchange=()=>{rd();const s=pool.find(x=>x.id==RF.src);if(s)RF.loaded=s.len;render()};
 $("#rs").onchange=()=>{rd();RF.srcType="fresh";RF.src="";const l=S.find(x=>x.id==RF.lot);if(l)RF.loaded=l.laenge;render()};
 $("#radd").onclick=()=>{rd();const l=S.find(x=>x.id==RF.lot);if(!l){toast("No inventory line matches this camera's format. Add inventory first.",true);return}if(!RF.name.trim()){toast("Enter a roll name first",true);return}if(RF.loaded<=0){toast("Loaded length must be greater than 0",true);return}
  const sp=RF.srcType=="se"?pool.find(x=>x.id==RF.src):null,m=MG.find(x=>x.id==RF.magId),err=loadErr(l,sp,RF.loaded)||(sp?srcDateErr(sp.id,RF.date):"");if(err){toast(err,true);return}
  R.push({id:newId(),name:RF.name.trim(),lot:l.id,stock:l.stock,loaded:RF.loaded,exposed:RF.exposed,date:RF.date,mag:m?m.name:"",magId:m?m.id:null,cam:RF.cam||null,loader:RF.loader||"",note:(RF.note||"").trim(),pp:!!RF.pp,ppv:RF.pp?(RF.ppv||"+1"):"",src:sp?sp.id:null,srcName:sp?sp.from:null});
  toast("Roll "+RF.name.trim()+" added"+(sp?" (from short end)":""));
  Object.assign(RF,{name:"",magId:"",exposed:0,srcType:"fresh",src:"",loaded:l.laenge,loader:undefined,note:"",pp:false,ppv:"+1"});RFOPEN=false;save();render()};
}
function rollCard(r){const i=R.indexOf(r),l=left(r),k=kind(r),lot=S.find(x=>x.id==r.lot),op=ROPEN.has(r.id),c=camOfRoll(r);
 return `<div class="card" style="border-left:5px solid ${camCol(c?(c.idx||c.name):r.name)}"><div class="row tog" data-rtog="${r.id}"><span class="ell">${lot?fb(lot.format):""}<b>${esc(r.name)}</b>&nbsp;<span class="rc">${esc(r.stock.replace("Kodak ",""))}${lot?"":" (unassigned)"}</span></span><span class="mu" style="flex:none">${op?"▴":"▾"}</span></div>
 <div class="sub">${lot?esc(lot.code||"–")+" · ":""}${c?"Cam "+esc(c.idx||c.name)+" · ":""}${fd(r.date)}${magName(r)?" · Magazine: "+esc(magName(r)):""}${r.loader?" · Loader: "+esc(ini(r.loader)):""}${r.pp?" · "+(String(r.ppv||"").startsWith("-")?"Pull ":"Push ")+esc(r.ppv):""}${r.lab?" · Sent to lab":""} · ${r.src?"Short end"+(r.srcName&&r.srcName!="manual"?" from "+esc(r.srcName):""):"Fresh roll"} · ${U(n(r.exposed))} exposed${k=="Waste"?" · waste "+U(l):k=="Short End"?" · short end "+U(l):""}</div>
 <div${op?"":" hidden"}><div class="g" style="margin-top:8px">
 <label>Date<input type="date" data-ri="${i}" data-rdt value="${esc(r.date)}"></label>
 <label>Loader<select data-ri="${i}" data-rld>${ldOpts(r.loader)}</select></label>
 <label>Loaded (${unit})<input type="number" inputmode="numeric" data-ri="${i}" data-rf="loaded" value="${fromFt(r.loaded)}"></label>
 <label>Exposed (${unit})<input type="number" inputmode="numeric" data-ri="${i}" data-rf="exposed" value="${fromFt(r.exposed)}"></label>
 <label style="grid-column:1/3">Magazine<select data-ri="${i}" data-rm>${magOpts((c||{}).id,r.magId)}</select></label>
 <div style="grid-column:1/3;display:flex;gap:10px;align-items:flex-end"><label class="sw" style="margin:0;flex:1"><input type="checkbox" data-ri="${i}" data-rpp${r.pp?" checked":""}><span></span>Push / Pull</label><label style="width:110px">Stops<select data-ri="${i}" data-rpv${r.pp?"":" disabled"}>${opt(PPV,r.ppv)}</select></label></div>
 <label style="grid-column:1/3">Notes<textarea rows="2" data-ri="${i}" data-rnt>${esc(r.note)}</textarea></label></div>
 <label class="sw"><input type="checkbox" data-rlab="${i}"${r.lab?" checked":""}><span></span>Sent to Lab</label>
 ${k=="Fresh"?`<p class="mu" style="margin:8px 0 0">Unexposed roll – not deducted from inventory</p>`:""}
 <p style="margin:10px 0 0"><button class="btn s" data-rdel="${i}">Delete roll</button></p></div></div>`}
