(()=>{
'use strict';
const CFG = window.CLARAJUD || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const esc = (s) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const zap = (t) => `https://wa.me/${CFG.WHATS}?text=${encodeURIComponent(t)}`;
const medir = (nome, p) => { if (window.medir) window.medir(nome, p); };
const aoVer = (el, fn, corte = 0.35) => {
if (!el) return;
new IntersectionObserver((x, o) => { if (x.some((e) => e.isIntersecting)) { o.disconnect(); fn(el); } }, { threshold: corte }).observe(el);
};
const contar = (el, ms = 700) => {
const fim = el.dataset.fim || (el.dataset.fim = el.textContent);
const m = fim.match(/[\d.]+(,\d+)?/);
if (calmo || !m) return;
const alvo = parseFloat(m[0].replace(/\./g, '').replace(',', '.')), casas = m[1] ? m[1].length - 1 : 0, t0 = performance.now();
const passo = (t) => {
const k = Math.min(1, (t - t0) / ms), v = alvo * (1 - Math.pow(1 - k, 3));
el.textContent = k < 1 ? fim.replace(m[0], v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })) : fim;
if (k < 1) requestAnimationFrame(passo);
};
requestAnimationFrame(passo);
};
{
/* MÉTRICA DE VISITAS (Google Analytics 4)
O Analytics só carrega depois que o visitante clica em Aceitar no aviso de cookies (LGPD).
Os nomes dos eventos são os mesmos de antes: os relatórios continuam valendo. */
const ID = CFG.ANALYTICS, K = 'cookies', w = window, d = document, usar = { '#calculadora': 'usar_calculadora', '.mini-c': 'usar_calculadora' };
let on = false, carregou = false, barra = null, volta = null, usou = false;
w.dataLayer = w.dataLayer || [];
function gtag() { w.dataLayer.push(arguments); }
w.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
const lerEscolha = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
const guardar = (v) => { try { localStorage.setItem(K, v); } catch (e) { /* navegação privada */ } };
function ligar() {
if (!ID) return;
on = true; w['ga-disable-' + ID] = false;
gtag('consent', 'update', { analytics_storage: 'granted' });
if (carregou) return; carregou = true;
const s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; d.head.appendChild(s);
gtag('js', new Date());
gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
}
function desligar() {
on = false;
if (carregou) { gtag('consent', 'update', { analytics_storage: 'denied' }); w['ga-disable-' + ID] = true; }
const h = location.hostname.split('.');
d.cookie.split(';').forEach((c) => {
const n = c.split('=')[0].trim(); if (n.indexOf('_ga') !== 0) return;
d.cookie = n + '=;max-age=0;path=/';
for (let i = 0; i < h.length - 1; i++) d.cookie = n + '=;max-age=0;path=/;domain=.' + h.slice(i).join('.');
});
}
w.medir = (nome, p) => { if (on) gtag('event', nome, p || {}); };
function decidir(v) {
guardar(v); barra.hidden = true;
if (v === 'y') ligar(); else desligar();
if (volta) { volta.focus(); volta = null; }
}
function aviso(de) {
if (!barra) {
barra = d.createElement('div'); barra.className = 'ck'; barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Aviso de cookies');
barra.innerHTML = '<p>Usamos cookies do Google Analytics só para contar as visitas, nunca para anúncios. Dá para mudar depois, no rodapé.</p><div><button type="button" class="bt sec-bt p" data-v="n">Recusar</button><button type="button" class="bt p" data-v="y">Aceitar</button></div>';
barra.addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) decidir(b.getAttribute('data-v')); });
d.body.append(barra);
}
barra.hidden = false;
if (de) { volta = de; barra.querySelector('button').focus(); }
}
const escolha = lerEscolha(); if (escolha === 'y') ligar();
$$('[data-ck]').forEach((el) => { el.hidden = false; const b = el.matches('button') ? el : $('button', el); if (b) b.addEventListener('click', () => aviso(b)); });
if (escolha !== 'y' && escolha !== 'n') aviso();
d.addEventListener('click', (e) => {
if (!on || !e.target.closest) return;
const a = e.target.closest('a[href]'); if (!a) return;
const h = a.getAttribute('href'), c = /wa\.me|whatsapp\.com/i.test(h) ? 'whatsapp' : /^mailto:/i.test(h) ? 'email' : /instagram\.com/i.test(h) ? 'instagram' : /linkedin\.com/i.test(h) ? 'linkedin' : '';
const s = a.closest('section[id],dialog[id]'), l = a.closest('footer') ? 'rodape' : a.closest('header') ? 'menu' : s ? s.id : 'pagina';
if (c) w.medir('contato_' + c, { local: l });
else if (/calendar\.google\.com|calendar\.app\.google/i.test(h)) w.medir('agendar_reuniao', { local: l });
}, true);
d.addEventListener('input', (e) => {
if (!on || usou || !e.target.closest) return;
for (const q in usar) if (e.target.closest(q)) { usou = true; w.medir(usar[q], { local: q === '.mini-c' ? 'inicio' : 'calculadora' }); break; }
}, true);
}
{
const topo = $('#topo'), menu = $('#menu'), bt = $('#menu-bt');
const marca = document.createElement('i');
marca.style.cssText = 'position:absolute;top:0;height:24px;width:1px;pointer-events:none';
document.body.prepend(marca);
new IntersectionObserver((x) => topo.classList.toggle('rolou', !x[x.length - 1].isIntersecting)).observe(marca);
const abrir = (v) => { bt.setAttribute('aria-expanded', v); menu.classList.toggle('aberto', v); };
bt.onclick = () => abrir(bt.getAttribute('aria-expanded') !== 'true');
menu.onclick = (e) => { if (e.target.closest('a')) abrir(false); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); bt.focus(); } });
document.addEventListener('click', (e) => { if (menu.classList.contains('aberto') && !topo.contains(e.target)) { e.preventDefault(); e.stopPropagation(); abrir(false); } }, true);
matchMedia('(min-width:1024px)').addEventListener('change', () => abrir(false));
new IntersectionObserver((x) => { const e = x[x.length - 1]; topo.classList.toggle('mostra-bt', !e.isIntersecting && e.boundingClientRect.top < 200); }).observe($('.hero-acoes'));
}
{
document.addEventListener('click', (e) => {
const b = e.target.closest('[data-ok]');
if (b && !b.disabled) { b.textContent = b.dataset.ok; b.disabled = true; b.classList.add('feito'); }
});
}
{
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
}
{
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
}
{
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
}
{
$$('[data-an]').forEach((b, _, todos) => {
b.onclick = () => {
const anual = b.dataset.an === '1';
todos.forEach((x) => x.setAttribute('aria-pressed', x === b));
$$('.pl [data-m]').forEach((e) => { delete e.dataset.fim; e.textContent = anual ? e.dataset.a : e.dataset.m; if (e.tagName === 'B') contar(e, 380); });
};
});
}
{
const agb = $('#agb'), agf = $('#agf'), u = (CFG.AGENDA_URL || '').trim();
if (u) {
agb.href = u;
if (/^https:\/\/calendar\.google\.com\//.test(u)) agb.addEventListener('click', (e) => {
if (e.ctrlKey || e.metaKey || e.shiftKey) return;
e.preventDefault();
if (agf.hidden) {
const f = document.createElement('iframe');
f.title = 'Escolha o horário da reunião';
f.src = u + (u.includes('?') ? '&' : '?') + 'gv=true';
agf.append(f); agf.hidden = false;
agb.textContent = 'Abrir em outra aba';
agf.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
} else window.open(u, '_blank', 'noopener');
});
} else agb.href = zap('Olá! Quero agendar uma reunião de 15 minutos sobre o ClaraJud. Posso na terça ou na quinta, entre 11h e 14h. Qual horário está livre?');
}
{
$('#priv-bt').onclick = () => $('#priv').showModal();
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }));
}
{
const dlg = $('#dlg'), fc = $('#fc'), rs = $('#rs'), mail = (v) => /^\S+@\S+\.\S+$/.test(v);
function abrir(plano) {
fc.hidden = false; rs.hidden = true; $('#ec').textContent = '';
$('#ft').textContent = plano ? `Contratar o ${plano}` : 'Solicitar demonstração';
if (plano) $('#cp').value = plano;
if (!dlg.open) { dlg.showModal(); medir('abrir_cadastro', plano ? { plano } : {}); }
$('#cn').focus();
}
const rota = () => { if (location.hash === '#cadastro') abrir(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#cadastro"]'); if (a) { e.preventDefault(); abrir(a.dataset.plano); } });
addEventListener('hashchange', rota);
fc.addEventListener('input', (e) => { $('#ec').textContent = ''; e.target.removeAttribute('aria-invalid'); });
const res = (h) => { fc.hidden = true; rs.innerHTML = h; rs.hidden = false; rs.focus(); };
rs.addEventListener('click', (e) => { if (e.target.closest('a[href="#agenda"]')) dlg.close(); });
async function gravar(d) {
const url = CFG.BANCO_URL, chave = CFG.BANCO_CHAVE;
if (!url || !chave) return false;
if (chave.startsWith('sb_secret_')) { console.error('Chave errada: use a sb_publishable_, nunca a sb_secret_.'); return false; }
const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
try {
const h = { apikey: chave, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
const r = await fetch(new URL('/rest/v1/cadastros', url.trim()), { method: 'POST', headers: h, body: JSON.stringify(d), signal: c.signal });
if (!r.ok) console.error('O banco recusou o cadastro:', r.status, await r.text());
return r.ok;
} catch (e) { console.error('O banco não respondeu:', e); return false; } finally { clearTimeout(t); }
}
fc.onsubmit = async (e) => {
e.preventDefault();
const g = (i) => $('#' + i).value.trim(), n = g('cn'), m = g('ce'); let w = g('cw').replace(/\D/g, '').replace(/^0+/, '');
if (w.length > 11 && w.startsWith('55')) w = w.slice(2);
const er = (t, i) => { $('#ec').textContent = t; $('#' + i).setAttribute('aria-invalid', 'true'); $('#' + i).focus(); };
if (n.length < 2) return er('Digite o seu nome.', 'cn');
if (!mail(m)) return er('Digite um e-mail completo, como voce@escritorio.adv.br.', 'ce');
if (!/^\d{10,11}$/.test(w)) return er('Digite o WhatsApp com DDD, como (12) 99999-9999.', 'cw');
$('#ec').textContent = ''; const b = $('#cb'), a = esc(n.split(' ')[0]);
const d = { nome: n.slice(0, 120), email: m.slice(0, 160), whatsapp: w, escritorio: g('cs').slice(0, 160) || null, pessoas: g('ct'), dor: g('cd'), plano: g('cp') };
b.disabled = true; b.textContent = 'Enviando...';
const ok = g('site') ? true : await gravar(d); // campo invisível preenchido = robô de spam
b.disabled = false; b.textContent = 'Enviar';
const t = `Olá! Quero cadastrar meu escritório no ClaraJud.\nNome: ${n}\nE-mail: ${m}\nWhatsApp: ${w}\n${d.escritorio ? 'Escritório: ' + d.escritorio + '\n' : ''}Pessoas: ${d.pessoas}\nO que mais toma tempo: ${d.dor}\nPlano: ${d.plano}`;
if (ok) {
if (!g('site')) medir('cadastro_enviado', { plano: d.plano, pessoas: d.pessoas });
fc.reset();
res(`<h3>Cadastro recebido, ${a}</h3><p>A nossa equipe vai chamar você no WhatsApp para combinar a primeira conversa.</p><p>Se preferir, já escolha um horário de 15 minutos.</p><a class="bt" href="#agenda">Escolher um horário</a><a class="bt sec-bt" target="_blank" rel="noopener" href="${esc(zap('Olá! Acabei de cadastrar meu escritório no site do ClaraJud. Meu nome é ' + n + '.'))}">Chamar no WhatsApp</a>`);
} else res(`<h3>Falta só enviar, ${a}</h3><p>A Clara já preencheu a mensagem. Envie pelo WhatsApp e a nossa equipe responde para combinar a primeira conversa.</p><blockquote>${esc(t)}</blockquote><a class="bt" target="_blank" rel="noopener" href="${esc(zap(t))}">Enviar no WhatsApp</a><p class="aux">Vai para (12) 99669-3368.</p>`);
};
rota();
}
{
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calmo) {
const luz = document.createElement('div');
luz.className = 'luz'; luz.setAttribute('aria-hidden', 'true');
luz.innerHTML = '<i class="pt"></i><i class="fio"></i>';
document.body.append(luz);
let x = 0, y = 0, ax = 0, ay = 0, quadro = 0, antes = 0, ligada = false, presa = null;
const passo = (t) => {
const k = 1 - Math.pow(1 - 0.14, Math.min(50, t - antes) / 16.7); // suavização 0,14, igual em telas de 60 ou 120 Hz
antes = t;
x += (ax - x) * k; y += (ay - y) * k;
luz.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
quadro = ligada && (Math.abs(ax - x) > 0.1 || Math.abs(ay - y) > 0.1) ? requestAnimationFrame(passo) : 0; // parou, para de gastar
};
const andar = () => { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
const ligar = (v) => { if (v === ligada) return; ligada = v; luz.classList.toggle('on', v); if (v) { x = ax; y = ay; andar(); } };
document.addEventListener('pointerover', (e) => {
if (e.pointerType !== 'mouse') return;
const zona = e.target.closest('[data-luz]'), clicavel = e.target.closest('a,button,input,select,label,summary,canvas');
const linha = zona && zona.dataset.luz === 'linha' ? e.target.closest('[data-linha]') : null;
presa = linha;
luz.classList.toggle('linha', !!linha);
luz.classList.toggle('sobre', !!e.target.closest('mark,.lt li,.mini-c'));
if (linha) { // mede uma vez, ao entrar na linha
const r = linha.getBoundingClientRect();
ax = r.left - 1; ay = r.top + r.height / 2;
luz.style.setProperty('--h', (r.height - 14) / 100);
if (!ligada) { x = ax; y = ay; }
ligar(true); andar();
} else ligar(!!zona && zona.dataset.luz === 'ponto' && !clicavel);
}, { passive: true });
document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || presa) return; ax = e.clientX; ay = e.clientY; if (ligada) andar(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { presa = null; ligar(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(quadro); quadro = 0; ligar(false); } });
addEventListener('scroll', () => { if (presa) { presa = null; ligar(false); } }, { passive: true });
}
}
{
const olho = new IntersectionObserver((x) => {
for (const e of x) if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
const cabe = $$('.rv').map((e) => [e, e.getBoundingClientRect().top < innerHeight]);
cabe.forEach(([e, sim]) => (sim ? e.classList.add('visto') : olho.observe(e)));
let mexeu = false;
for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { mexeu = true; }, { once: true, passive: true });
const alvo = () => {
const a = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (a && !mexeu && a.offsetParent !== null) a.scrollIntoView({ block: 'start', behavior: 'instant' });
};
Promise.all([document.fonts ? document.fonts.ready : 0, new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok)))])
.then(() => { alvo(); setTimeout(() => { alvo(); document.documentElement.classList.add('pronto'); }, 350); });
}
})();
