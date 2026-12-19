/* ---------- Data ---------- */
const FMT={"Super 8":72,"16mm":40,"35mm":16,"65mm":12.8},FK=Object.keys(FMT);
const CALC={"Super 8":72,"16mm":40,"35mm 4-Perf":16,"35mm 3-Perf":64/3,"35mm 2-Perf":32,"65mm":12.8};
const LEN={"Super 8":[50],"16mm":[100,400,1000],"35mm":[200,400,1000],"65mm":[400,500,1000]};
const BASE_CODES=[["5203","Kodak Vision3 50D"],["5207","Kodak Vision3 250D"],["5213","Kodak Vision3 200T"],["5219","Kodak Vision3 500T"],["5222","Kodak Double-X (B&W)"],["7203","Kodak Vision3 50D"],["7207","Kodak Vision3 250D"],["7213","Kodak Vision3 200T"],["7219","Kodak Vision3 500T"],["7222","Kodak Double-X (B&W)"]];
const large=f=>/^(35|65)/.test(f);
// Emulsion list = built-in Kodak codes + custom emulsions from Settings (DB.emu).
// Each entry: [code, stock name, formats]. Built-in 52xx codes cover 35mm/65mm, 72xx codes 16mm/Super 8;
// a custom emulsion has exactly one format.
let CODES=[],STOCKS=[];
const emuFmt=e=>FMT[e.fmt]?e.fmt:e.large?"35mm":"16mm"; // "large" = entries saved before the single-format choice
const refreshCodes=()=>{CODES=BASE_CODES.map(c=>[c[0],c[1],c[0][0]=="5"?["35mm","65mm"]:["16mm","Super 8"]]).concat(((typeof DB!="undefined"&&DB&&DB.emu)||[]).filter(e=>e&&typeof e.code=="string"&&typeof e.stock=="string").map(e=>[e.code,e.stock,[emuFmt(e)]]));STOCKS=[...new Set(CODES.map(c=>c[1]))]};
refreshCodes();
const codeFor=(s,f)=>(CODES.find(c=>c[1]==s&&c[2].includes(f))||[""])[0];
const defLen=f=>LEN[f].includes(400)?400:LEN[f][0];
const CAMS=["ARRICAM ST","ARRICAM LT","ARRIFLEX 435","ARRIFLEX 235","ARRIFLEX 416","ARRIFLEX 16SR3"];
const CAMFMT={"ARRICAM ST":"35mm","ARRICAM LT":"35mm","ARRIFLEX 435":"35mm","ARRIFLEX 235":"35mm","ARRIFLEX 416":"16mm","ARRIFLEX 16SR3":"16mm"};
const camFmt=c=>c?(c.fmt||CAMFMT[c.name]||""):"";
const PPV=["-3","-2","-1","+1","+2","+3"];
const PAL={Red:"#d64545",Blue:"#3b82f6",Yellow:"#e0b000",Green:"#3aa655",Orange:"#e8814d",Purple:"#8b5cf6",Teal:"#14a3a3",White:"#ffffff",Grey:"#8a8a85"};
const DEFCAM={A:"Red",B:"Blue",C:"Yellow",D:"Green",E:"Grey",F:"Grey"};
const defSt=s=>/Double-X/.test(s)?"Grey":/250D/.test(s)?"Blue":/200T/.test(s)?"Yellow":/500T/.test(s)?"Red":/50D/.test(s)?"White":"Grey";
const hexOf=v=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():PAL[v]||null;
const colOf=(kind,k,def)=>{const m=(DB.col||{})[kind]||{};return hexOf(m[k])||hexOf(def)||PAL.Grey};
let ADV=false;
