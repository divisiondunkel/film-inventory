/* ---------- Storage / projects ---------- */
function seed(){const d=today(),a=newId(),b=newId(),ca=newId(),cb=newId(),m1=newId(),m2=newId(),m3=newId();
 const S=[{id:a,datum:d,stock:"Kodak Vision3 500T",format:"35mm",code:"5219",laenge:400,geliefert:20,dl:[{date:d,qty:20}]},{id:b,datum:d,stock:"Kodak Vision3 250D",format:"35mm",code:"5207",laenge:1000,geliefert:4,dl:[{date:d,qty:4}]}];
 const CA=[{id:ca,name:"ARRICAM LT",idx:"A",serial:"1234"},{id:cb,name:"ARRICAM ST",idx:"B",serial:"5678"}];
 const MG=[{id:m1,camId:ca,name:"II",serial:"",size:400},{id:m2,camId:ca,name:"IV",serial:"",size:400},{id:m3,camId:cb,name:"II",serial:"",size:400}];
 const R=[{id:newId(),name:"A001",lot:a,stock:S[0].stock,loaded:400,exposed:380,date:d,mag:"II",magId:m1,cam:ca,loader:"Anna Berger",note:"",pp:false,ppv:""},
  {id:newId(),name:"A002",lot:a,stock:S[0].stock,loaded:400,exposed:395,date:d,mag:"IV",magId:m2,cam:ca,loader:"Anna Berger",note:"Scratch on head",pp:false,ppv:""},
  {id:newId(),name:"B001",lot:a,stock:S[0].stock,loaded:400,exposed:180,date:d,mag:"II",magId:m3,cam:cb,loader:"Anna Berger",note:"",pp:true,ppv:"+1"}];
 const p={id:newId(),name:"Demo Project",dp:"",dir:"",co:"",from:"",to:"",loaders:["Anna Berger"],closed:false,created:d,S,R,SE:[],MG,CA,ST:{waste:30}};
 return {cur:p.id,projects:[p]}}
let DB=null;try{DB=JSON.parse(localStorage.getItem("fp")||"null")}catch(e){}
if(!DB||!DB.projects)DB=seed();
const fixDB=db=>db.projects.forEach(p=>{["S","R","SE","MG","CA"].forEach(k=>p[k]=p[k]||[]);p.ST=p.ST||{waste:30};p.loaders=p.loaders||[];p.S.forEach(l=>{l.format=String(l.format).replace(/^(35|65)mm .*$/,"$1mm")})});
fixDB(DB);
const noProj=()=>({id:0,name:"No project",closed:true,none:true,created:today(),S:[],R:[],SE:[],MG:[],CA:[],ST:{waste:30},loaders:[]});
let P,S,R,SE,MG,CA,ST;
const bind=p=>{P=p;S=p.S;R=p.R;SE=p.SE;MG=p.MG;CA=p.CA;ST=p.ST};
bind(DB.projects.find(p=>p.id==DB.cur)||DB.projects[0]||noProj());
const save=()=>{try{P.S=S;P.R=R;P.SE=SE;P.MG=MG;P.CA=CA;P.ST=ST;localStorage.setItem("fp",JSON.stringify(DB))}catch(e){}};
const DFM=["DD.MM.YYYY","DD/MM/YYYY","MM/DD/YYYY","YYYY-MM-DD","DD MMM YYYY"],MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fd=iso=>{if(!/^\d{4}-\d\d-\d\d$/.test(iso||""))return iso||"";const [y,m,d]=iso.split("-");switch(DB.df){case "DD/MM/YYYY":return d+"/"+m+"/"+y;case "MM/DD/YYYY":return m+"/"+d+"/"+y;case "YYYY-MM-DD":return iso;case "DD MMM YYYY":return +d+" "+MON[+m-1]+" "+y;default:return d+"."+m+"."+y}};
