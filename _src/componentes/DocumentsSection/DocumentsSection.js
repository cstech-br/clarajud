// Abas do documento
const dts = $$('#docs-abas [role=tab]');
const abrirDoc = (a, foco) => {
  dts.forEach((b) => {
    const sim = b === a, t = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-selected', sim); b.tabIndex = sim ? 0 : -1; t.hidden = !sim;
    if (sim && !calmo) { t.classList.remove('troca'); void t.offsetWidth; t.classList.add('troca'); }
  });
  if (foco) a.focus();
};
dts.forEach((a, i) => {
  a.onclick = () => abrirDoc(a);
  a.onkeydown = (e) => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key]; if (k !== undefined) { e.preventDefault(); abrirDoc(dts[(k + 3) % 3], true); } };
});

// Assinatura: desenhar à mão ou pedir para a Clara. As consequências aparecem uma a uma
const pad = $('#pad'), cv = $('#cv'), cx = cv.getContext('2d'), li = $$('#out li'), auto = $('#auto'), rub = $('#pad-a'), out = $('#out');
let dr = 0, len = 0, lp, fired = 0, rt;
function fit() {
  const d = devicePixelRatio || 1; cv.width = pad.clientWidth * d; cv.height = pad.clientHeight * d;
  cx.scale(d, d); cx.lineWidth = 2.6; cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = '#24231F';
}
fit(); let pw = pad.clientWidth;
addEventListener('resize', () => { if (pad.clientWidth && pad.clientWidth !== pw && !fired) { pw = pad.clientWidth; fit(); } });
const pt = (e) => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
pad.onpointerdown = (e) => { if (fired) return; clearTimeout(rt); dr = 1; lp = pt(e); pad.setPointerCapture(e.pointerId); pad.classList.add('on'); };
pad.onpointermove = (e) => { if (!dr) return; const p = pt(e); cx.beginPath(); cx.moveTo(...lp); cx.lineTo(...p); cx.stroke(); len += Math.hypot(p[0] - lp[0], p[1] - lp[1]); lp = p; };
pad.onpointerup = pad.onpointercancel = () => { if (!dr) return; dr = 0; if (len > 50) rt = setTimeout(assinou, 700); };
async function assinou() {
  if (fired) return; fired = 1;
  auto.firstElementChild.textContent = 'Assinar de novo';
  const s = $('#jan-s'); s.textContent = 'Assinado'; s.className = 'sel';
  medir('assinar_exemplo');
  for (let i = 0; i < li.length; i++) {
    out.style.setProperty('--p', i / (li.length - 1));
    await espera(calmo ? 0 : 420); if (!fired) return; li[i].classList.add('on');
  }
  $('#fim').textContent = 'O Marcos assinou. Você não digitou nada.';
}
auto.onclick = async () => {
  if (fired) {
    fired = 0; len = 0; clearTimeout(rt); fit(); pad.classList.remove('on'); rub.setAttribute('hidden', ''); rub.classList.remove('vai');
    li.forEach((x) => x.classList.remove('on')); out.style.setProperty('--p', 0); $('#fim').textContent = '';
    const s = $('#jan-s'); s.textContent = 'Falta assinar'; s.className = 'sel o'; auto.firstElementChild.textContent = 'Assinar por mim'; return;
  }
  clearTimeout(rt); fit(); pad.classList.add('on'); rub.removeAttribute('hidden'); rub.classList.add('vai');
  await espera(calmo ? 0 : 1000); assinou();
};
$('#tom').onclick = (e) => {
  $('#ml-1').textContent = 'Prezado Sr. Marcos Andrade, confirmamos o recebimento do contrato assinado. Solicitamos o envio de documento de identificação e comprovante de endereço para o início dos trabalhos.';
  $('#ml-2').textContent = 'Permanecemos à disposição. Atenciosamente, Beatriz Moura.';
  e.target.textContent = 'Data venia, feito'; e.target.disabled = true; e.target.classList.add('feito');
};
