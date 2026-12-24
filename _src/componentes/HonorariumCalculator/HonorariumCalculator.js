// CALCULADORA DE HONORÁRIOS. As regras são as mesmas da versão anterior do site: não mexer sem conferir com o contador.
const CBS = CFG.CBS, IBS = CFG.IBS;
const brl = (c, s = '') => s + 'R$\u00a0' + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // recebe centavos
const men = (c) => brl(c, c ? '−\u00a0' : '');
const br = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const pc = (v) => v.toFixed(1).replace('.', ',').replace('-', '−') + '%';
const din = (t) => { // dinheiro como se digita aqui: 9800, 9.800, 9.800,50 ou 9800.50
  t = t.replace(/[^\d.,]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.').replace(/,/g, '');
  else if (!/^\d*\.\d{0,2}$/.test(t)) t = t.replace(/\./g, ''); // ponto só é decimal quando vem um, com até 2 casas depois
  return Math.min(parseFloat(t) || 0, 999999999);
};
const hrs = (t) => Math.min(din(t), 9999), por = (t) => Math.min(parseFloat(t.replace(/[^\d.,]/g, '').replace(',', '.')) || 0, 100);
const val = (i) => $('#' + i).value, put = (i, t) => { const e = $('#' + i); if (e.textContent !== t) e.textContent = t; };
const DIN = ['vc', 'r1', 'r2', 'r3'], PAR = [['n1', 'h1', hrs], ['n2', 'h2', hrs], ['n3', 'h3', hrs], ['n4', 'h4', por]];
let tx = 1; // 1: CBS e IBS dentro do preço. 2: somados à cobrança do cliente. 0: escritório no Simples

// a conta em si, sem tela: a calculadora completa e a da abertura usam esta mesma função
function fazerConta(V, h, r, o, modo) {
  const t = h[0] + h[1] + h[2], base = modo === 1 ? V / (1 + (CBS + IBS) / 100) : V, // CBS e IBS não entram na própria base (LC 214/2025, art. 12, § 2º, I)
    cbs = modo ? Math.round(base * CBS / 100) : 0, ibs = modo ? Math.round(base * IBS / 100) : 0, out = Math.round(V * o / 100), hor = Math.round(h.reduce((s, x, i) => s + x * r[i], 0) * 100),
    paga = V + (modo === 2 ? cbs + ibs : 0), fica = paga - cbs - ibs - out - hor, p = V ? Math.round(fica / V * 1000) / 10 : 0;
  return { t, cbs, ibs, out, hor, paga, fica, p, g: !V ? '?%' : p < -999 ? '−999%' : pc(p), sob: brl(fica, fica < 0 ? '−' : '') };
}
const encher = (b) => b.style.setProperty('--v', `${(b.value - b.min) / (b.max - b.min) * 100}%`);

function conta() {
  const V = Math.round(din(val('vc')) * 100), h = [1, 2, 3].map((i) => hrs(val('n' + i))), r = [1, 2, 3].map((i) => din(val('r' + i))), o = por(val('n4'));
  const { t, cbs, ibs, out, hor, paga, fica, p, g, sob } = fazerConta(V, h, r, o, tx);
  const imp = out + (tx === 1 ? cbs + ibs : 0), tot = Math.max(V, hor + imp) || 1;
  put('mp', g); $('#mp').className = 'pc num' + (g.length > 6 ? ' l' : g.length > 5 || p < -999 ? ' m' : '');
  const w = [hor / tot * 100, imp / tot * 100, Math.max(0, fica) / tot * 100], b = $('#mb');
  [...b.children].forEach((e, i) => { e.style.width = w[i] + '%'; });
  b.setAttribute('aria-label', `Horas ${pc(w[0])}, impostos ${pc(w[1])}, o que sobra ${pc(w[2])}`);
  put('kp', brl(paga)); put('kc', tx ? men(cbs + ibs) : 'No DAS'); put('kd', tx ? `CBS ${brl(cbs)} e IBS ${brl(ibs)}` : 'Já vão dentro da guia');
  put('kt', (tx ? 'Outros impostos' : 'DAS') + (o ? ` (${br(o)}%)` : '')); put('ko', men(out));
  put('kl', t ? `Custo de ${br(t)} ${t === 1 ? 'hora' : 'horas'}` : 'Custo das horas'); put('kh', men(hor));
  put('ms', sob); put('kn', sob); put('kq', g); put('mh', t && V ? brl(Math.round(V / t)) : 'Sem horas');
  put('mv', !V ? 'Digite o valor do contrato para fazer a conta.' : !t ? 'Ninguém trabalhou ainda. Bom demais para ser verdade.' : p >= 60 ? 'Vale. Pode comemorar com moderação.' : p >= 30 ? 'Ainda compensa. Mas fique de olho no relógio.' : p >= 0 ? 'No limite. Hora de rever o próximo contrato.' : 'Você está pagando para trabalhar.');
  put('te', tx === 1 ? 'O contrato não fala do imposto. Ele sai do seu valor.' : tx === 2 ? 'O contrato permite somar os tributos. O cliente paga a mais.' : 'CBS e IBS vão dentro do DAS. Coloque abaixo a alíquota efetiva do seu.');
  put('ta', tx ? br(CBS + IBS) + '%' : 'no DAS'); put('ol', tx ? 'Outros impostos' : 'Alíquota do seu DAS'); put('os', tx ? 'ISS, IR, CSLL e INSS' : 'A efetiva, não a da tabela');
  put('mn', !V ? '' : tx === 1 ? `Se o contrato permitisse somar os tributos, o cliente pagaria ${brl(Math.round(V * CBS / 100) + Math.round(V * IBS / 100) + V)} e a CBS não sairia do seu valor.` : tx === 2 ? 'Só vale quando o contrato permite somar os tributos aos honorários. Sem essa cláusula, use “Já no preço”.' : 'Optou por pagar CBS e IBS fora do DAS? Então use uma das outras duas opções e coloque o DAS em “Outros impostos”.');
  PAR.forEach(([, b]) => encher($('#' + b)));
}
const modo = (v) => { tx = v; $$('[data-tx]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.tx === v)); };
const horas = (a) => a.forEach((v, i) => { $('#n' + (i + 1)).value = $('#h' + (i + 1)).value = v; });
const arrumar = (e) => { const v = din(e.value); e.value = v % 1 ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v.toLocaleString('pt-BR'); };
$$('[data-al]').forEach((e) => { e.textContent = br({ c: CBS, i: IBS }[e.dataset.al]) + '%'; });
DIN.forEach((i) => { const e = $('#' + i); e.oninput = conta; e.onblur = () => { arrumar(e); conta(); }; });
PAR.forEach(([n, h, le]) => {
  const e = $('#' + n), b = $('#' + h);
  b.oninput = () => { e.value = br(+b.value); conta(); };
  e.oninput = () => { b.value = le(e.value); conta(); };
  e.onblur = () => { e.value = le(e.value).toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false }); conta(); };
});
// tocar no campo seleciona o número todo: é só digitar por cima
$$('.cx input, .campo input').forEach((e) => {
  let novo = false; const sel = () => e.setSelectionRange(0, e.value.length);
  e.onfocus = () => { novo = true; sel(); };
  e.onclick = () => { // o Safari desfaz a seleção logo depois do clique: refaz, a não ser que a pessoa tenha marcado só um pedaço ou já esteja digitando
    const v = e.value, m = e.selectionEnd - e.selectionStart; if (!novo || (m && m < v.length)) return; novo = false;
    for (const t of [0, 80]) setTimeout(() => { if (document.activeElement === e && e.value === v) sel(); }, t);
  };
  e.onkeydown = (k) => { novo = false; if (k.key === 'Enter') e.blur(); };
});
$$('[data-tx]').forEach((b) => { b.onclick = () => { modo(+b.dataset.tx); conta(); }; });
$$('[data-h]').forEach((b) => { b.onclick = () => { horas(b.dataset.h.split(',').map(Number)); conta(); }; });
$('#kz').onclick = () => { DIN.forEach((i) => { $('#' + i).value = $('#' + i).defaultValue; }); horas([10, 6, 8]); $('#n4').value = $('#h4').value = 0; modo(1); conta(); curta($('#vc').value); };

// calculadora da abertura: mesma conta, com as horas do exemplo. O valor digitado lá já chega preenchido aqui
const hv = $('#hv');
const curta = (v) => { if (v !== undefined) hv.value = v; const r = fazerConta(Math.round(din(hv.value) * 100), [10, 6, 8], [25, 60, 150], 0, 1); put('hm', r.g); put('hs', r.sob); };
hv.oninput = () => { curta(); $('#vc').value = hv.value; conta(); };
hv.onblur = () => { arrumar(hv); $('#vc').value = hv.value; curta(); conta(); };
$('#vc').addEventListener('input', () => curta($('#vc').value));
conta(); curta();
addEventListener('pageshow', () => { PAR.forEach(([n, h, le]) => { $('#' + h).value = le(val(n)); }); conta(); curta(); }); // ao voltar para a página, barra e número não se desencontram

let den = false, vis = false; const mini = () => $('#mini').classList.toggle('off', !den || vis); // no celular, o resultado acompanha quem mexe nos campos e some quando o painel aparece
new IntersectionObserver((x) => { den = x[x.length - 1].isIntersecting; mini(); }, { rootMargin: '0px 0px -150px 0px' }).observe($('.ctl'));
new IntersectionObserver((x) => { const y = x[x.length - 1]; vis = y.intersectionRatio >= 0.7 || y.boundingClientRect.top < 0; mini(); }, { threshold: [0, 0.7] }).observe($('#mp'));
