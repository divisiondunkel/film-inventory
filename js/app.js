/* ---------- Render / navigation ---------- */
const VIEWS={inv:invV,rolls:rollsV,sum:sumV,calc:calcV,proj:projV,set:setV};
function lockUI(){if(!P.closed)return;document.querySelectorAll("#inv input,#inv select:not(#isort),#inv button,#rolls input,#rolls button,#rolls select:not(#rmf),#rolls textarea,#set input:not([data-ne]),#pcams input,#pcams select,#pcams button:not([data-camtog])").forEach(x=>x.disabled=true)}
function render(){refreshCodes();$("#pb").textContent=P.none?"📁 No project · tap to create":"📁 "+P.name+(P.closed?" · 🔒 Closed":"")+" ▾";VIEWS[CUR]();lockUI()}
function go(t){CUR=t;Object.keys(VIEWS).forEach(v=>$("#"+v).hidden=v!=t);document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.t==t));render()}
function resetUI(){Object.assign(RF,{lot:null,name:"",magId:"",cam:undefined,loader:undefined,exposed:0,srcType:"fresh",src:"",note:"",pp:false,ppv:"+1"});RMF="";DEL=null;EID=null;PMENU=null;CEDIT=MEDIT=GADD=null;IOPEN.clear();ROPEN.clear()}
function switchProject(id){save();bind(DB.projects.find(p=>p.id==id)||P);DB.cur=P.id;resetUI();save();render()}
function useNone(){bind(noProj());DB.cur=null;resetUI();save();render()}
function setUnit(u){unit=u;document.querySelectorAll("#gu button").forEach(b=>b.classList.toggle("on",b.dataset.u==u));render()}
/* ---------- Events ---------- */
document.addEventListener("input",e=>{const t=e.target,d=t.dataset||{};
 if(d.np)NP[d.np]=t.value;if(d.ne&&d.ne!="fmt")NE[d.ne]=t.value;if(d.ep)EF[d.ep]=t.value;if(d.nc)NC[d.nc]=t.value;
 if(d.mfs){const f=mfs(d.mfs),k=d.mfsf;f[k]=k=="size"?toFt(n(t.value)):t.value}});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset||{};
 if(d.f){if(setF(t))render();return}
 if(t.id=="rmf"){RMF=t.value?+t.value:"";render()}
 else if(d.col){DB.col=DB.col||{};DB.col[d.col]=DB.col[d.col]||{};DB.col[d.col][d.ck]=t.value;save();render()}
 else if(d.ne=="fmt"){NE.fmt=t.value}
 else if(d.ne=="code"){const c=t.value.trim();if(/^[57]/.test(c)){NE.fmt=c[0]=="5"?"35mm":"16mm";const f=$('[data-ne="fmt"]');if(f)f.value=NE.fmt}}
 else if(t.id=="dfs"){DB.df=t.value;save();render();toast("Date format updated")}
 else if(t.id=="isort"){ISORT=t.value;render()}
 else if(t.id=="rw"){ST.waste=toFt(n(t.value));toast("Waste threshold updated");save();render()}
 else if(t.id=="ncm"){if(t.value=="custom"){NC.custom=true;NC.name=""}else{NC.custom=false;NC.name=t.value;if(CAMFMT[t.value])NC.fmt=CAMFMT[t.value]}render()}
 else if(d.k){S[+d.i][d.k]=n(t.value);save();render()}
 else if(d.rf){const r=R[+d.ri],v=toFt(n(t.value)),err=rollEditErr(r,d.rf,v);if(err){toast(err,true);render();return}r[d.rf]=v;save();render()}
 else if(d.rm!==undefined){const r=R[+d.ri],m=MG.find(x=>x.id==t.value);r.magId=m?m.id:null;r.mag=m?m.name:"";if(m&&!r.cam)r.cam=m.camId;toast("Magazine saved");save();render()}
 else if(d.rdt!==undefined){const r=R[+d.ri],v=t.value,err=rollDateErr(r,v);if(err){toast(err,true);render();return}if(v!=r.date){r.date=v;toast("Roll "+r.name+" moved to "+fd(v));save()}render()}
 else if(d.rld!==undefined){R[+d.ri].loader=t.value;toast("Loader saved");save();render()}
 else if(d.rpp!==undefined){const r=R[+d.ri];r.pp=t.checked;r.ppv=r.pp?(r.ppv||"+1"):"";toast(r.pp?"Push/Pull set":"Push/Pull removed");save();render()}
 else if(d.rpv!==undefined){R[+d.ri].ppv=t.value;toast("Push/Pull saved");save();render()}
 else if(d.rnt!==undefined){R[+d.ri].note=t.value.trim();toast("Note saved");save()}
 else if(d.rlab!==undefined){const r=R[+d.rlab];r.lab=t.checked;toast("Roll "+r.name+(r.lab?" marked as sent to lab":" marked as not sent to lab"));save();render()}
 else if(d.cm!==undefined){const c=CA[+d.ci];if(t.value=="custom"){CCUS[c.id]=true}else{c.name=t.value;if(CAMFMT[t.value])c.fmt=CAMFMT[t.value];CCUS[c.id]=false;save();toast("Camera updated")}render()}
 else if(d.cf!==undefined){const c=CA[+d.ci],f=d.cf,v=t.value.trim();
  if(f=="name"&&!v){toast("Camera model must not be empty",true);render();return}
  if(f=="idx"&&v&&CA.some(x=>x!==c&&x.idx==v.toUpperCase())){toast("Index "+v.toUpperCase()+" is already used by another camera",true);render();return}
  c[f]=f=="idx"?v.toUpperCase():v;save();toast("Camera updated");render()}
 else if(d.mgf){const i=+d.mgi,m=MG[i],f=d.mgf,v=t.value;
  if(f=="name"){const nm=v.trim();if(!nm||MG.some((x,j)=>j!=i&&x.camId==m.camId&&x.name==nm)){toast("Name is empty or already used by another magazine of this camera",true);render();return}R.forEach(r=>{if(r.magId==m.id)r.mag=nm});m.name=nm}
  else if(f=="size")m.size=toFt(n(v));else m[f]=v.trim();
  save();toast("Magazine updated");render()}
});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&PMENU!=null){PMENU=null;render()}});
document.addEventListener("click",e=>{const b=e.target.closest?e.target.closest("button,[data-itog],[data-rtog],[data-copen],[data-camtog]"):null;if(PMENU!=null&&!e.target.closest(".pm")){PMENU=null;render();return}if(!b)return;const d=b.dataset,id=b.id;
 if(d.t){go(d.t);return}
 if(d.copen){COPEN=COPEN==d.copen?"":d.copen;render();return}
 if(d.qc){const q=d.qc.split("|");DB.col=DB.col||{};DB.col[q[0]]=DB.col[q[0]]||{};DB.col[q[0]][q[1]]=q[2];save();render();return}
 if(d.adv){ADV=!ADV;render();return}
 /* custom emulsions */
 if(d.eadd){addEmu();return}
 if(d.edel!==undefined){ask("e"+d.edel,()=>delEmu(+d.edel),b);return}
 /* backup */
 if(d.bkexp!==undefined){exportBackup();return}
 if(d.bkimp!==undefined){pickBackup();return}
 if(id=="bkno"){IMP=null;render();return}
 if(id=="bkgo"){applyBackup();return}
 if(d.colreset){DB.col=null;save();render();toast("Colors reset");return}
 if(d.u){if(d.u!=unit)setUnit(d.u);return}
 if(d.itog){const k=+d.itog;IOPEN.has(k)?IOPEN.delete(k):IOPEN.add(k);render();return}
 if(d.rtog){const k=+d.rtog;ROPEN.has(k)?ROPEN.delete(k):ROPEN.add(k);render();return}
 if(d.add=="inv"){sync("FS");const t=FS.type;
  if(FS.qty<1){toast("Quantity must be at least 1",true);return}if(FS.len<=0){toast("Enter a length first",true);return}
  if(t=="fresh"){const r=addLine(FS,FS.qty,false);toast((r.merged?"Added to existing line: ":"Inventory line added: ")+lotName(r.l))}
  else if(t=="recan"){const r=addLine(FS,FS.qty,true);toast((r.merged?"Added to existing recan line: ":"Recan added: ")+lotName(r.l))}
  else{const q=Math.min(FS.qty,50);let l=S.find(x=>x.stock==FS.stock&&x.format==FS.format&&x.code==FS.code&&!x.recan);if(!l){l=mkLine(FS,0,false);l.laenge=defLen(FS.format);S.push(l)}
   for(let i=0;i<q;i++)SE.push({id:newId(),lot:l.id,len:FS.len,date:FS.date});toast(q+" short end(s) added: "+lotName(l))}
  FS.qty=1;IFOPEN=false;save();render();return}
 if(d.del!==undefined){ask("i"+d.del,()=>{const l=S[+d.del];R.forEach(r=>{if(r.lot==l.id)r.lot=null});SE=SE.filter(s=>s.lot!=l.id);S.splice(+d.del,1);toast("Inventory line deleted");save();render()},b);return}
 if(d.sedel){ask("s"+d.sedel,()=>{SE=SE.filter(x=>x.id!=d.sedel);toast("Short end deleted");save();render()},b);return}
 if(d.rdel!==undefined){ask("r"+d.rdel,()=>{R.splice(+d.rdel,1);toast("Roll deleted");save();render()},b);return}
 /* cameras */
 if(d.cplus!==undefined){NCOPEN=!NCOPEN;if(NCOPEN)CAMSOPEN=true;render();return}
 if(d.camtog!==undefined){CAMSOPEN=!CAMSOPEN;render();return}
 if(d.iplus!==undefined){IFOPEN=!IFOPEN;render();return}
 if(d.rplus!==undefined){RFOPEN=!RFOPEN;render();return}
 if(id=="cadd"){const nm=NC.name.trim();if(!nm){toast("Enter a camera model first",true);return}const ix=NC.idx.trim().toUpperCase();if(ix&&CA.some(x=>x.idx==ix)){toast("Index "+ix+" is already used by another camera",true);return}CA.push({id:newId(),name:nm,idx:ix,serial:NC.serial.trim(),fmt:NC.fmt});NC={name:"",custom:false,idx:"",serial:"",fmt:"35mm"};NCOPEN=false;save();render();toast("Camera added: "+nm);return}
 if(d.cmenu!==undefined){const i=+d.cmenu;CEDIT=CEDIT===i?null:i;render();return}
 if(d.cdel!==undefined){const i=+d.cdel;ask("cd"+i,()=>{const c=CA[i],k=MG.filter(m=>m.camId==c.id).length;MG=MG.filter(m=>m.camId!=c.id);CA.splice(i,1);CEDIT=null;GADD=null;MEDIT=null;save();render();toast("Camera deleted: "+c.name+(k?" and "+k+" magazine(s)":""))},b);return}
 if(d.gplus!==undefined){const i=+d.gplus;GADD=GADD===i?null:i;render();return}
 if(d.gmenu!==undefined){const i=+d.gmenu;MEDIT=MEDIT===i?null:i;render();return}
 if(d.gdel!==undefined){const i=+d.gdel;ask("gd"+i,()=>{const nm=MG[i].name;MG.splice(i,1);MEDIT=null;save();render();toast("Magazine deleted: "+nm)},b);return}
 if(d.gadd){const c=camById(+d.gadd);if(!c)return;const f=mfs(c.id),nm=(f.name||"").trim();if(!nm){toast("Enter a magazine name first",true);return}if(MG.some(x=>x.camId==c.id&&x.name==nm)){toast("This camera already has a magazine with this name",true);return}if(!(f.size>0)){toast("Enter a magazine size first",true);return}MG.push({id:newId(),camId:c.id,name:nm,serial:(f.serial||"").trim(),size:f.size});MFS[c.id]={name:"",serial:"",size:f.size};GADD=null;save();render();toast("Magazine added: "+nm+" ("+c.name+")");return}
 /* projects */
 if(d.pmenu){PMENU=PMENU==+d.pmenu?null:+d.pmenu;render();return}
 if(b.closest(".pmenu"))PMENU=null;
 if(d.pplus!==undefined){NPOPEN=!NPOPEN;render();return}
 if(d.popen){switchProject(+d.popen);toast("Opened project: "+P.name);return}
 if(d.pclose){const p=DB.projects.find(x=>x.id==+d.pclose);p.closed=!p.closed;save();render();toast(p.closed?"Project closed and locked: "+p.name:"Project reopened: "+p.name);return}
 if(d.pdel){DEL=+d.pdel;render();return}
 if(id=="pdno"){DEL=null;render();return}
 if(id=="pdgo"){const p=DB.projects.find(x=>x.id==DEL);if(!p)return;DB.projects=DB.projects.filter(x=>x.id!=p.id);const was=P.id==p.id;DEL=null;if(was){if(DB.projects.length)switchProject(DB.projects[DB.projects.length-1].id);else useNone()}else{save();render()}toast("Project deleted: "+p.name);return}
 if(d.pedit){const p=DB.projects.find(x=>x.id==+d.pedit);EID=p.id;EF={name:p.name,dp:p.dp||"",dir:p.dir||"",co:p.co||"",from:p.from||"",to:p.to||"",loaders:p.loaders.slice(),ln:""};DEL=null;render();return}
 if(id=="pecancel"){EID=null;render();return}
 if(id=="pesave"){const p=DB.projects.find(x=>x.id==EID);if(!p)return;if(!norm(EF.name)){toast("Enter a production title first",true);return}if(EF.from&&EF.to&&EF.to<EF.from){toast("Shoot end must not be before shoot start",true);return}Object.assign(p,{name:EF.name.trim(),dp:EF.dp.trim(),dir:EF.dir.trim(),co:EF.co.trim(),from:EF.from,to:EF.to,loaders:ldsOf(EF)});EID=null;save();render();toast("Project details saved");return}
 if(id=="pnadd"){const nm=NP.name.trim();if(!nm){toast("Enter a production title first",true);return}if(NP.from&&NP.to&&NP.to<NP.from){toast("Shoot end must not be before shoot start",true);return}
  const np={id:newId(),name:nm,dp:NP.dp.trim(),dir:NP.dir.trim(),co:NP.co.trim(),from:NP.from,to:NP.to,loaders:ldsOf(NP),closed:false,created:today(),S:[],R:[],SE:[],MG:[],CA:[],ST:{waste:ST.waste}};DB.projects.push(np);NP={name:"",dp:"",dir:"",co:"",from:"",to:"",loaders:[],ln:""};NPOPEN=false;switchProject(np.id);toast("Project created: "+nm);return}
 if(d.ladd){const o=d.ladd=="np"?NP:EF,nm=norm(o.ln);if(!nm){toast("Enter the loader's first and last name first",true);return}if((o.loaders||[]).some(x=>x.toLowerCase()==nm.toLowerCase())){toast("This loader is already in the list",true);return}o.loaders=[...(o.loaders||[]),nm];o.ln="";render();toast("Loader added: "+nm);return}
 if(d.ldel){const a=d.ldel.split(":"),o=a[0]=="np"?NP:EF;o.loaders.splice(+a[1],1);render()}});
render();
