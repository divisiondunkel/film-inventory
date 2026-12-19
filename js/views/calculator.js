/* ---------- Calculator ---------- */
const CS={f:"35mm 4-Perf",fps:24,ft:400};
function calcV(){
 $("#calc").innerHTML=`<div class="card"><h2>Film Calculator</h2><div class="g"><label>Format<select id="cf">${opt(Object.keys(CALC),CS.f)}</select></label><label>Frame Rate (fps)<input id="cp" type="number" inputmode="decimal" value="${CS.fps}"></label><label style="grid-column:1/3">Footage (${unit})<input id="cl" type="number" inputmode="decimal" value="${fromFt(CS.ft)}"></label></div>
 <div class="res"><div>Running Time<b id="r1"></b></div><div>Frames<b id="r2"></b></div><div>Consumption<b id="r3"></b></div></div><p class="mu" id="r4"></p></div>`;
 const go=()=>{CS.f=$("#cf").value;CS.fps=n($("#cp").value)||24;CS.ft=toFt(n($("#cl").value));const fpf=CALC[CS.f],fr=CS.ft*fpf,tot=Math.round(fr/CS.fps),fpm=CS.fps/fpf*60;
  $("#r1").textContent=Math.floor(tot/60)+"′ "+String(tot%60).padStart(2,"0")+"″";$("#r2").textContent=Math.round(fr);
  $("#r3").textContent=unit=="ft"?Math.round(fpm)+" ft/min":(fpm*.3048).toFixed(1)+" m/min";
  $("#r4").textContent=`≈ ${unit=="ft"?(fpm*.3048).toFixed(1)+" m/min":Math.round(fpm)+" ft/min"} · ${unit=="ft"?fpf.toFixed(2)+" frames/ft":(fpf/.3048).toFixed(1)+" frames/m"}`};
 ["cf","cp","cl"].forEach(i=>$("#"+i).oninput=go);go()}
