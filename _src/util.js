// Ferramentas que os componentes dividem. O site.js inteiro roda dentro de uma função: nada vaza para a página.
const CFG = window.CLARAJUD || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const esc = (s) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const zap = (t) => `https://wa.me/${CFG.WHATS}?text=${encodeURIComponent(t)}`;
const medir = (nome, p) => { if (window.medir) window.medir(nome, p); };
// chama fn uma vez, quando o elemento aparece na tela
const aoVer = (el, fn, corte = 0.35) => {
  if (!el) return;
  new IntersectionObserver((x, o) => { if (x.some((e) => e.isIntersecting)) { o.disconnect(); fn(el); } }, { threshold: corte }).observe(el);
};
// conta de zero até o valor escrito no elemento, sem mudar o texto final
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
