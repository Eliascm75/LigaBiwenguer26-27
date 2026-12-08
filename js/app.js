const $ = id => document.getElementById(id);
const eur = v => (Math.round(v*100)/100).toLocaleString("es-ES") + " €";
const COL = ["#ffd23f","#a46bff","#ff6b7a","#4cc9f0","#7bd88f","#ff9f43","#f15bb5","#c7f464","#9b8cff","#e0e0e0"];

/* ===== CÁLCULOS ===== */
const J = Object.keys(RAW).filter(k => RAW[k]).map(k => ({
  n: +k,
  rows: RAW[k].split(";").map((s,i) => {
    const [name,e,p] = s.split(",");
    const pagada = +e === 0 || !(MULTAS_SIN_PAGAR[k] || []).includes(name);
    return {name, e:+e, p:+p, pos:i+1, pagada};
  })
}));
const S = {};
TODOS.forEach(n => S[n] = {name:n, pts:0, mult:0, multPag:0, w:0, seg:0, ter:0, top5:0, last:0,
  best:{p:-1}, worst:{p:1e9}, cur:0, streak:0, cum:[],
  cuotasDebe:MESES.length*CUOTA,
  cuotasPag:MESES.filter(m => !m[1].includes(n)).length*CUOTA});
J.forEach(j => j.rows.forEach(r => {
  const s = S[r.name];
  s.pts += r.p; s.mult += r.e; if (r.pagada) s.multPag += r.e;
  if (r.pos==1) s.w++; if (r.pos==2) s.seg++; if (r.pos==3) s.ter++;
  if (r.pos<=5) s.top5++; if (r.pos==10) s.last++;
  if (r.p > s.best.p) s.best = {p:r.p, n:j.n};
  if (r.p < s.worst.p) s.worst = {p:r.p, n:j.n};
  s.cur = r.e==0 ? s.cur+1 : 0; s.streak = Math.max(s.streak, s.cur);
  s.cum.push(s.pts);
}));
const P = Object.values(S);
P.forEach(s => { s.debe = s.mult + s.cuotasDebe; s.pag = s.multPag + s.cuotasPag; s.pend = s.debe - s.pag; });
const pj = J.length, ult = J[J.length-1];
const byPts = [...P].sort((a,b) => b.pts-a.pts);
const DEBIDO = P.reduce((a,s) => a+s.debe, 0);
const RECAUDADO = P.reduce((a,s) => a+s.pag, 0);

/* ===== INICIO ===== */
$("sub").textContent = `Jornada ${ult.n} jugada · ${pj} de ${JORNADAS_LIGA} completadas`;
$("rec").textContent = eur(RECAUDADO);
$("deb").textContent = eur(DEBIDO);
$("atr").textContent = eur(DEBIDO - RECAUDADO);
$("temp").style.width = (pj/JORNADAS_LIGA*100) + "%";
$("tempTxt").textContent = `Temporada: ${Math.round(pj/JORNADAS_LIGA*100)}% (${pj}/${JORNADAS_LIGA} jornadas)`;
setTimeout(() => $("fg").style.strokeDashoffset = 327*(1-RECAUDADO/TOTAL), 150);
const t0 = performance.now();
(function anim(t){
  const p = Math.min((t-t0)/1600,1), e = 1-Math.pow(1-p,3);
  $("n").textContent = Math.round(RECAUDADO*e);
  $("p").textContent = Math.round(RECAUDADO/TOTAL*100*e);
  if (p<1) requestAnimationFrame(anim);
})(t0);

/* ===== PAGOS ===== */
const byPend = [...P].sort((a,b) => b.pend-a.pend || b.debe-a.debe);
$("estado").innerHTML = byPend.map((s,i) => `<div class="row"><div class="pos">${i+1}</div>
  <div><div class="nm">${s.name}</div><div class="bar"><i style="width:${s.pag/s.debe*100}%"></i><i class="red" style="width:${s.pend/s.debe*100}%"></i></div></div>
  <div class="val">${s.pend>0 ? `<span class="bad">debe ${eur(s.pend)}</span>` : "al día ✔"}<small>pagado ${eur(s.pag)} de ${eur(s.debe)}</small></div></div>`).join("");
const names = byPend.map(s => s.name);
$("tMeses").innerHTML = `<table><tr><th>Jugador</th>${MESES.map(m=>`<th>${m[0].slice(0,3)}</th>`).join("")}</tr>` +
  names.map(n => `<tr><td>${n}</td>${MESES.map(m => m[1].includes(n) ? `<td class="no">✘</td>` : `<td class="ok">✔</td>`).join("")}</tr>`).join("") + "</table>";
$("tJornadas").innerHTML = `<table><tr><th>Jugador</th>${J.map(j=>`<th>J${j.n}</th>`).join("")}<th>Total</th></tr>` +
  names.map(n => `<tr><td>${n}</td>${J.map(j => {
    const r = j.rows.find(x => x.name==n);
    return r.e==0 ? `<td>·</td>` : `<td class="${r.pagada?"ok":"no"}">${String(r.e).replace(".",",")}</td>`;
  }).join("")}<td class="hi">${eur(S[n].mult)}</td></tr>`).join("") + "</table>";

/* ===== CLASIFICACIÓN ===== */
$("clasif").className = "top3";
$("clasif").innerHTML = byPts.map((s,i) => `<div class="row"><div class="pos">${i+1}</div><div><div class="nm">${s.name}</div><div class="bar"><i style="width:${s.pts/byPts[0].pts*100}%"></i></div></div><div class="val">${s.pts}<small>media ${(s.pts/pj).toFixed(1)}</small></div></div>`).join("");

/* ===== ESTADÍSTICAS ===== */
$("tStats").innerHTML = `<table><tr><th>Jugador</th><th>🥇</th><th>🥈</th><th>🥉</th><th>Top 5</th><th>Último</th><th>Media</th></tr>` +
  [...P].sort((a,b) => b.w-a.w || b.seg-a.seg || b.pts-a.pts).map(s => `<tr><td>${s.name}</td><td class="hi">${s.w}</td><td>${s.seg}</td><td>${s.ter}</td><td>${s.top5}</td><td>${s.last}</td><td>${(s.pts/pj).toFixed(1)}</td></tr>`).join("") + "</table>";
const maxBy = (f) => P.reduce((a,b) => f(b)>f(a) ? b : a);
const mb = maxBy(s=>s.best.p), mw = maxBy(s=>-s.worst.p), mwin = maxBy(s=>s.w), mlast = maxBy(s=>s.last),
      st = maxBy(s=>s.streak), mm = maxBy(s=>s.mult), ml = maxBy(s=>-s.mult);
const R = (t,v,w,s) => `<div class="card"><small>${t}</small><b>${v}</b><div class="who">${w}</div><small>${s}</small></div>`;
$("records").innerHTML =
  R("Mejor jornada", mb.best.p+" pts", mb.name, "Jornada "+mb.best.n) +
  R("Peor jornada", mw.worst.p+" pts", mw.name, "Jornada "+mw.worst.n) +
  R("Más victorias", mwin.w, mwin.name, "jornadas en el 1º puesto") +
  R("Más veces último", mlast.last, mlast.name, "jornadas en el 10º puesto") +
  R("Racha sin pagar", st.streak, st.name, "jornadas seguidas") +
  R("Más multas", eur(mm.mult), mm.name, "en multas de jornada") +
  R("Menos multas", eur(ml.mult), ml.name, "en multas de jornada");

/* ===== GRÁFICA ===== */
(function(){
  const W=640,H=330,pl=44,pr=14,pt=14,pb=28,maxY=Math.ceil(byPts[0].pts/200)*200;
  const x = i => pl+(pj==1?0:i*(W-pl-pr)/(pj-1)), y = v => H-pb-v/maxY*(H-pt-pb);
  let g="";
  for (let v=0; v<=maxY; v+=200) g += `<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--track)"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}</text>`;
  J.forEach((j,i) => g += `<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${j.n}</text>`);
  byPts.forEach((s,i) => g += `<path data-n="${s.name}" stroke="${COL[i]}" d="${s.cum.map((v,k)=>(k?"L":"M")+x(k).toFixed(1)+" "+y(v).toFixed(1)).join("")}"/>`);
  $("grafica").innerHTML = `<svg viewBox="0 0 ${W} ${H}">${g}</svg>`;
  $("legend").innerHTML = byPts.map((s,i) => `<button style="border-color:${COL[i]}" data-n="${s.name}">${s.name}</button>`).join("");
  $("legend").onclick = e => { const b = e.target.closest("button"); if (!b) return;
    b.classList.toggle("off");
    document.querySelector(`path[data-n="${b.dataset.n}"]`).classList.toggle("dim", b.classList.contains("off")); };
})();


/* ===== CONSULTAS ===== */
const lista = (arr, vacio) => arr.length ? arr.join(" · ") : vacio;
const multasPend = s => J.flatMap(j => j.rows.filter(r => r.name==s.name && !r.pagada).map(r => `J${j.n} (${eur(r.e)})`));
const mesesPend = s => MESES.filter(m => m[1].includes(s.name)).map(m => m[0]);
const QS = [
 ["Resumen de todo", s => ({table:[
   ["Puntos", s.pts+" pts"],["Posición", (byPts.indexOf(s)+1)+"º"],
   ["Debo en total", eur(s.debe)],["He pagado", eur(s.pag)],["Me falta", eur(s.pend)]]})],
 ["¿Cuántos puntos tengo?", s => ({big:s.pts+" pts", txt:`En ${pj} jornadas. Media de ${(s.pts/pj).toFixed(1)} por jornada.`})],
 ["¿En qué posición voy?", s => { const i = byPts.indexOf(s)+1;
   return {big:i+"º", txt: i==1 ? "Vas de líder." : `A ${byPts[0].pts-s.pts} puntos del líder (${byPts[0].name}).`}; }],
 ["¿Cuánto tengo que pagar en total?", s => ({big:eur(s.debe), txt:`Multas: ${eur(s.mult)} · Cuotas: ${eur(s.cuotasDebe)} (hasta ahora).`})],
 ["¿Cuánto he pagado?", s => ({big:eur(s.pag), txt:`Multas: ${eur(s.multPag)} · Cuotas: ${eur(s.cuotasPag)}.`})],
 ["¿Cuánto me falta por pagar?", s => ({big:eur(s.pend), txt: s.pend>0 ? `Multas: ${eur(s.mult-s.multPag)} · Cuotas: ${eur(s.cuotasDebe-s.cuotasPag)}.` : "Estás al día. 🎉"})],
 ["¿Qué multas de jornada tengo pendientes?", s => { const l = multasPend(s); return {big:l.length+(l.length==1?" multa":" multas"), txt:lista(l,"No tienes ninguna pendiente. 🎉")}; }],
 ["¿Qué meses me faltan por pagar?", s => { const l = mesesPend(s); return {big:l.length+(l.length==1?" mes":" meses"), txt:lista(l,"Estás al día con las cuotas. 🎉")}; }],
 ["¿Cuántas veces he quedado primero?", s => ({big:s.w, txt:`Segundo: ${s.seg} · Tercero: ${s.ter} · En el top 5: ${s.top5}.`})],
 ["¿Cuántas veces he quedado último?", s => ({big:s.last, txt:`En ${pj} jornadas jugadas.`})],
 ["¿Cuál ha sido mi mejor jornada?", s => ({big:s.best.p+" pts", txt:`Fue la jornada ${s.best.n}.`})],
 ["¿Cuál ha sido mi peor jornada?", s => ({big:s.worst.p+" pts", txt:`Fue la jornada ${s.worst.n}.`})],
 ["¿Cuánto he pagado en multas de jornada?", s => ({big:eur(s.mult), txt:`De los cuales ya has pagado ${eur(s.multPag)}.`})]
];
$("qNom").innerHTML = [...TODOS].sort((a,b) => a.localeCompare(b,"es")).map(n => `<option>${n}</option>`).join("");
$("qPre").innerHTML = QS.map((q,i) => `<option value="${i}">${q[0]}</option>`).join("");
try { const g = localStorage.getItem("qNom"); if (g && S[g]) $("qNom").value = g; } catch(e) {}
function consulta(){
  const s = S[$("qNom").value]; if (!s) return;
  try { localStorage.setItem("qNom", s.name); } catch(e) {}
  const r = QS[+$("qPre").value][1](s);
  $("qRes").innerHTML = r.table
    ? `<table>${r.table.map(f => `<tr><td>${f[0]}</td><td class="hi">${f[1]}</td></tr>`).join("")}</table>`
    : `<div class="big">${r.big}</div><p>${r.txt}</p>`;
}
$("qNom").onchange = $("qPre").onchange = consulta;
consulta();

/* ===== NAVEGACIÓN ===== */
$("tabs").onclick = e => { const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("section,#tabs button").forEach(x => x.classList.remove("on"));
  b.classList.add("on"); $(b.dataset.t).classList.add("on"); scrollTo(0,0); };
