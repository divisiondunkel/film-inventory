/* ---------- Backup: JSON export / import ---------- */
// A backup file holds the whole database (all projects plus display settings),
// wrapped with a few lines of metadata so it can be recognised on import.
let IMP=null; // backup waiting for confirmation: {db, name, exported}
const BK_APP="film-inventory",BK_VER=1;
function exportBackup(){save();
 const data={app:BK_APP,version:BK_VER,exported:new Date().toISOString(),data:DB};
 const blob=new Blob([JSON.stringify(data,null,1)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="film-inventory-backup-"+today()+".json";
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 toast("Backup exported: "+DB.projects.length+" project(s)")}
// Accepts our own backup format, or a bare database object (as stored in the browser).
function readBackup(text){let o;try{o=JSON.parse(text)}catch(e){return null}
 const db=o&&o.app==BK_APP&&o.data?o.data:o;
 if(!db||!Array.isArray(db.projects)||!db.projects.every(p=>p&&typeof p=="object"&&p.id!=null&&typeof p.name=="string"))return null;
 if(o.app==BK_APP&&o.version>BK_VER)return null;
 return {db,exported:o.app==BK_APP?o.exported:""}}
function pickBackup(){const i=document.createElement("input");i.type="file";i.accept=".json,application/json";
 i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{const b=readBackup(r.result);if(!b){IMP=null;render();toast("This file is not a valid Film Inventory backup",true);return}IMP={...b,name:f.name};render()};
  r.onerror=()=>toast("Could not read the file",true);r.readAsText(f)};
 i.click()}
function applyBackup(){if(!IMP)return;const db=IMP.db;IMP=null;fixDB(db);DB=db;
 bind(DB.projects.find(p=>p.id==DB.cur)||DB.projects[DB.projects.length-1]||noProj());DB.cur=P.none?null:P.id;
 resetUI();save();render();toast("Backup restored: "+DB.projects.length+" project(s)")}
const backupCard=()=>{const ts=IMP&&IMP.exported?new Date(IMP.exported):null,loc=ts&&!isNaN(ts)?new Date(ts-ts.getTimezoneOffset()*6e4).toISOString():"",when=loc?fd(loc.slice(0,10))+" "+loc.slice(11,16):"";
 return `<div class="card"><h2>Backup</h2><p class="mu" style="margin-top:0">All data is stored only in this browser. Export a backup file regularly, and use it to move your data to another device.</p><p style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:0"><button class="btn" data-bkexp>Export Backup</button><button class="btn s" data-bkimp>Import Backup</button></p>`+
 (IMP?`<div style="margin-top:12px;border-top:1px solid var(--bd);padding-top:10px"><p style="margin:0 0 4px"><b class="ell">${esc(IMP.name)}</b></p><p class="mu" style="margin:0 0 6px">${when?"Exported "+esc(when)+" · ":""}${IMP.db.projects.length} project(s): ${esc(IMP.db.projects.map(p=>p.name).join(", "))}</p><p style="margin:0 0 6px;color:#c0392b">Importing replaces ALL projects and settings on this device with the contents of this file. Export a backup of the current data first if you may need it.</p><p style="margin-bottom:0"><button class="btn" style="background:#a93226" id="bkgo">Replace all data</button> <button class="btn s" id="bkno">Cancel</button></p></div>`:"")+`</div>`};
