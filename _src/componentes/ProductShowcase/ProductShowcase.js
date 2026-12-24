const abas = $$('#abas [role=tab]'), app = $('#app'), leg = $('#mostra-leg');

/* ---------- troca de abas ---------- */
let tocarDia = () => {}, pararDia = () => {}, ligarCrono = () => {};
function abrirAba(a, foco) {
  if (a.getAttribute('aria-selected') === 'true') return;
  for (const b of abas) {
    const sim = b === a, t = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-selected', sim);
    b.tabIndex = sim ? 0 : -1;
    t.hidden = !sim;
    t.classList.toggle('entra', sim && !calmo);
    if (sim) $$('[data-conta]', t).forEach((e) => contar(e));
  }
  const nome = a.id.slice(3);
  $$('[data-lat]', app).forEach((l) => l.classList.toggle('on', l.dataset.lat === nome));
  leg.firstChild.textContent = a.dataset.leg;
  leg.lastChild.textContent = a.dataset.plano;
  a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' });
  if (foco) a.focus();
  if (nome === 'dia') tocarDia(); else pararDia();
  ligarCrono(nome === 'tarefas');
  medir('ver_tela', { tela: nome });
}
abas.forEach((a, i) => {
  a.onclick = () => abrirAba(a);
  a.onkeydown = (e) => {
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (k !== undefined) { e.preventDefault(); abrirAba(abas[(k + abas.length) % abas.length], true); }
  };
});

/* ---------- aba Visualização: um dia que roda sozinho ---------- */
const palco = $('#palco'), lt = $$('#dia-lt li'), cenas = $$('.cena', palco), pont = $('#ponteiro'), toc = $('#toc');
const DUR = [6200, 6200, 5200, 6000, 6800];
let atual = 0, rodando = false, visivel = false, mao = false, vez = 0, resta = 0, desde = 0, relogio;
$$('.cena').forEach((c) => {
  $$('.an', c).forEach((e, k) => e.style.setProperty('--k', k));
  $$('mark', c).forEach((e, k) => e.style.setProperty('--g', k));
});
// leva o ponteiro até um ponto do elemento (0 a 1 na largura e na altura)
const ir = (el, x = 0.5, y = 0.6, ms = 700) => {
  const r = el.getBoundingClientRect(), b = palco.getBoundingClientRect();
  if (!r.width) return;
  pont.style.transitionDuration = `${ms}ms, 320ms`;
  pont.style.setProperty('--px', `${r.left - b.left + r.width * x - 9}px`);
  pont.style.setProperty('--py', `${r.top - b.top + r.height * y - 8}px`);
};
const toque = (b) => {
  pont.classList.add('toca');
  setTimeout(() => pont.classList.remove('toca'), 280);
  if (b) { b.textContent = 'Enviado'; b.disabled = true; b.classList.add('feito'); }
};
// o que o ponteiro faz em cada cena: [espera em ms, ação]
const ROTEIRO = [
  (c) => { const m = $$('mark', c); return [[200, () => ir(m[0], 0, 0.6)], [1100, () => ir(m[0], 1, 0.6, 420)], [1540, () => ir(m[1], 1, 0.6, 420)], [1980, () => ir(m[2], 1, 0.6, 420)], [3300, () => ir($('.sel', c), 0.5, 0.7)]]; },
  (c) => [[200, () => ir($('.cn-ass', c), 0, 0.6)], [900, () => ir($('.cn-ass', c), 1, 0.6, 1000)], [2500, () => ir($$('.cn-p li', c)[4], 0.6, 0.7, 900)], [4000, () => ir($$('.cn-t li', c)[2], 0.3, 0.6)]],
  (c) => [[300, () => ir($('.cn-msg', c), 0.7, 0.7)], [1900, () => ir($$('.sel', c)[0], 0.6, 0.7)], [2700, () => ir($$('.sel', c)[2], 0.6, 0.7, 900)]],
  (c) => { const m = $$('mark', c); return [[200, () => ir(m[0], 0, 0.6)], [1100, () => ir(m[1], 1, 0.6, 500)], [2000, () => ir(m[3], 1, 0.6)], [3000, () => ir(m[5], 1, 0.6)], [4300, () => ir($('.cn-f .sel', c), 0.5, 0.7)]]; },
  (c) => { const b = $$('.bt', c); return [[500, () => ir($('li', c), 0.3, 0.6)], [2200, () => ir(b[0], 0.6, 0.7)], [3100, () => toque(b[0])], [4000, () => ir(b[1], 0.6, 0.7)], [4900, () => toque(b[1])]]; },
];
let prazos = [];
function mostrarCena(i, viva) {
  atual = i;
  cenas.forEach((c, k) => { c.hidden = k !== i; c.classList.remove('viva', 'pausa'); });
  lt.forEach((l, k) => {
    l.classList.toggle('foi', k < i); l.classList.toggle('agora-e', k === i); l.classList.remove('corre', 'pausa');
    l.style.setProperty('--dur', DUR[k] + 'ms');
    if (k === i) l.firstElementChild.setAttribute('aria-current', 'step'); else l.firstElementChild.removeAttribute('aria-current');
  });
  $$('[data-cn=ok]', cenas[i]).forEach((b) => { b.textContent = 'Aprovar'; b.disabled = false; b.classList.remove('feito'); });
  void palco.offsetWidth; // reinicia as animações da cena
  if (viva) cenas[i].classList.add('viva');
}
function botao(modo) { toc.classList.toggle('parado', modo !== 'Pausar'); toc.lastElementChild.textContent = modo; }
function correr(i) {
  const v = ++vez;
  prazos.forEach(clearTimeout); prazos = [];
  mostrarCena(i, true);
  rodando = true; botao('Pausar');
  lt[i].classList.add('corre');
  pont.classList.add('on');
  ROTEIRO[i](cenas[i]).forEach(([t, f]) => prazos.push(setTimeout(() => { if (v === vez) f(); }, t)));
  resta = DUR[i]; desde = performance.now();
  relogio = setTimeout(() => proxima(v), resta); prazos.push(relogio);
}
function proxima(v) {
  if (v !== vez) return;
  if (atual < cenas.length - 1) correr(atual + 1);
  else { rodando = false; lt[atual].classList.remove('corre'); lt[atual].classList.add('foi'); pont.classList.remove('on'); botao('Ver de novo'); }
}
function pausar(texto = 'Continuar') {
  if (!rodando) return;
  rodando = false; vez++; prazos.forEach(clearTimeout); prazos = [];
  resta = Math.max(600, resta - (performance.now() - desde));
  cenas[atual].classList.add('pausa'); lt[atual].classList.add('pausa'); pont.classList.remove('on');
  botao(texto);
}
function continuar() {
  const v = ++vez;
  cenas[atual].classList.remove('pausa'); lt[atual].classList.remove('pausa');
  rodando = true; desde = performance.now(); botao('Pausar');
  prazos.push(setTimeout(() => proxima(v), resta));
}
toc.onclick = () => {
  const m = toc.lastElementChild.textContent;
  mao = m === 'Pausar';
  if (m === 'Pausar') pausar(); else if (m === 'Continuar') continuar(); else correr(m === 'Assistir' ? atual : 0);
};
lt.forEach((l, i) => { l.firstElementChild.onclick = () => { mao = false; if (calmo) mostrarCena(i, false); else correr(i); medir('ver_cena', { cena: i + 1 }); }; });
tocarDia = () => { if (!calmo && !mao && visivel) { if (toc.lastElementChild.textContent === 'Continuar') continuar(); else if (!rodando) correr(0); } };
pararDia = () => pausar();
palco.addEventListener('click', (e) => { const b = e.target.closest('[data-cn=ok]'); if (b) { b.textContent = 'Enviado'; b.disabled = true; b.classList.add('feito'); } });
if (calmo) { toc.hidden = true; lt[0].classList.add('foi'); } else {
  botao('Assistir');
  let ja = false;
  new IntersectionObserver((x) => {
    visivel = x[x.length - 1].isIntersecting;
    if ($('#tl-dia').hidden) return;
    if (visivel && !ja) { ja = true; correr(0); } else if (!visivel) pausar(); else if (!mao && toc.lastElementChild.textContent === 'Continuar') continuar();
  }, { threshold: 0.35 }).observe(palco);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); else if (visivel && !mao && toc.lastElementChild.textContent === 'Continuar') continuar(); });
}

/* ---------- Processos ---------- */
const ficha = $('#ficha');
const CASOS = [
  ['Souza & Lima', 'Cível, 4ª Vara Cível', 'Beatriz Moura', 'Ana', '24 de março', ['3 mar', 'Intimação para contrarrazões', '12 fev', 'Apelação da outra parte', '22 jan', 'Sentença favorável']],
  ['Maria Helena Costa', 'Previdenciário, TRF3', 'Beatriz Moura', 'Ana', '17 de março, perícia', ['3 mar', 'Perícia designada', '10 fev', 'Quesitos apresentados', '25 jan', 'Contestação do INSS']],
  ['Roberto Almeida', 'Família, 2ª Vara da Família', 'Beatriz Moura', 'Pedro', '4 de março, audiência', ['2 mar', 'Conciliação confirmada', '18 fev', 'Citação cumprida', '1 fev', 'Inicial distribuída']],
  ['Grupo Norte Ltda.', 'Internacional, consultivo', 'Beatriz Moura', 'Clara', '12 de março', ['26 fev', 'Minuta em revisão', '15 fev', 'Contrato em euro recebido', '3 fev', 'Proposta aceita']],
  ['Fernanda Rocha', 'Previdenciário, INSS', 'Beatriz Moura', 'Ana', '10 de março', ['25 fev', 'Documentos pedidos', '19 fev', 'Procuração assinada', '18 fev', 'Contrato assinado']],
  ['Carlos Martins', 'Cível, 7ª Vara Cível', 'Beatriz Moura', 'Pedro', '24 de março', ['3 mar', 'Prazo para réplica aberto', '24 fev', 'Contestação juntada', '29 jan', 'Citação cumprida']],
];
const anima = (el) => { if (calmo) return; el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca'); };
$('#tb-proc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-caso]'); if (!b) return;
  const [n, a, adv, r, p, h] = CASOS[+b.dataset.caso];
  $$('#tb-proc tbody tr').forEach((t) => t.classList.toggle('on', t.contains(b)));
  ficha.innerHTML = `<p class="ficha-t">${esc(n)}</p><p class="aux">${a}</p><dl><div><dt>Advogada</dt><dd>${adv}</dd></div><div><dt>Responsável</dt><dd>${r}</dd></div><div><dt>Próximo prazo</dt><dd>${p}</dd></div></dl><ol class="ficha-lt">${[0, 2, 4].map((i) => `<li><b class="num">${h[i]}</b>${h[i + 1]}</li>`).join('')}</ol>`;
  anima(ficha);
});
$$('[data-area]', app).filter((b) => b.tagName === 'BUTTON').forEach((b, _, todos) => {
  b.onclick = () => {
    todos.forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('#tb-proc tbody tr').forEach((t) => { t.hidden = !!b.dataset.area && t.dataset.area !== b.dataset.area; });
  };
});

/* ---------- Tarefas e cronômetro ---------- */
const tar = $('#tar'), crono = $('#crono'), cbt = $('#crono-bt');
const contaTar = () => { const c = $$('input', tar); $('#tar-n').textContent = `${c.filter((x) => x.checked).length} de ${c.length} concluídas`; };
tar.onchange = contaTar;
let seg = 42 * 60 + 18, anda = true, tique;
const hora = (s) => [s / 3600, (s % 3600) / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
ligarCrono = (v) => { clearInterval(tique); if (v && anda) tique = setInterval(() => { if (!document.hidden) crono.textContent = hora(++seg); }, 1000); };
cbt.onclick = () => { anda = !anda; cbt.textContent = anda ? 'Pausar' : 'Continuar'; ligarCrono(true); };

/* ---------- Publicações ---------- */
const DIARIO = [
  ['Souza & Lima', 'TJSP, 4ª Vara Cível. Publicada em 3 de março', '[...] Intime-se a parte apelada para apresentar <mark>contrarrazões</mark> no prazo de <mark>15 dias úteis</mark> [...]', ['Ato', 'Contrarrazões', 'Vencimento sugerido', '24 de março']],
  ['Maria Helena Costa', 'TRF3. Publicada em 3 de março', '[...] Designo perícia médica para o dia <mark>17 de março, às 14h</mark>. A parte autora deverá apresentar <mark>documento com foto e laudos originais</mark> [...]', ['Ato', 'Perícia designada', 'Data', '17 de março, 14h']],
  ['Roberto Almeida', 'TJSP, 2ª Vara da Família. Publicada em 2 de março', '[...] Fica confirmada a <mark>audiência de conciliação</mark> do dia <mark>4 de março, às 9h</mark> [...]', ['Ato', 'Audiência confirmada', 'Data', '4 de março, 9h']],
  ['Editora Alfa', 'TJSP, 12ª Vara Cível. Publicada em 3 de março', '[...] Emende a parte autora a inicial, no prazo de <mark>15 dias úteis</mark>, juntando <mark>o contrato social</mark> [...]', ['Ato', 'Emenda da inicial', 'Vencimento sugerido', '24 de março']],
];
$('#pub').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pub]'); if (!b) return;
  const [n, o, t, d] = DIARIO[+b.dataset.pub], l = $('#leitura');
  $$('#pub li').forEach((x) => { const sim = x.contains(b); x.classList.toggle('on', sim); if (sim) b.setAttribute('aria-current', 'true'); else $('button', x).removeAttribute('aria-current'); });
  l.innerHTML = `<p class="ficha-t">${esc(n)}</p><p class="aux">${o}</p><blockquote>${t}</blockquote><dl><div><dt>${d[0]}</dt><dd>${d[1]}</dd></div><div><dt>${d[2]}</dt><dd>${d[3]}</dd></div></dl><div class="ficha-b"><button class="bt p" type="button" data-ok="Tarefa criada">Criar tarefa</button><button class="bt sec-bt p" type="button" data-ok="Lida">Marcar como lida</button></div>`;
  anima(l);
});

/* ---------- Financeiro: régua de cobrança ---------- */
const REGUA = [
  ['Roberto Almeida', 'parcela 3 de 5', 1, ['Olá, Roberto. A parcela 3 de 5 vence amanhã. O link para pagamento está abaixo.', 'Lembrete com o mesmo link.', 'Aviso de atraso, se ainda não pagou.']],
  ['Souza & Lima', 'mensalidade', 1, ['Lembrete enviado em 9 de fevereiro.', 'Pago no vencimento, 10 de fevereiro.', 'Não foi preciso.']],
  ['Editora Alfa', 'consultoria', 3, ['Lembrete enviado em 24 de fevereiro.', 'Lembrete com o link de pagamento.', 'Aviso de atraso pronto. Espera o seu ok para sair.']],
];
$('#tb-fin').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cob]'); if (!b) return;
  const [n, o, ate, t] = REGUA[+b.dataset.cob], r = $('#regua');
  $$('#tb-fin tbody tr').forEach((x) => x.classList.toggle('on', x.contains(b)));
  r.innerHTML = `<p class="ficha-t">${esc(n)}</p><p class="aux">Régua de cobrança, ${o}</p><ol class="ficha-lt regua">${['Um dia antes', 'No dia', 'Depois'].map((q, i) => `<li${i < ate ? ' class="ja"' : ''}><b>${q}</b>${t[i]}</li>`).join('')}</ol>`;
  anima(r);
});
