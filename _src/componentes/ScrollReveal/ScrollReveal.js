// Entrada das seções: marca o elemento quando ele aparece. O movimento está no CSS (.rv)
const olho = new IntersectionObserver((x) => {
  for (const e of x) if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
// o que já cabe na primeira tela entra na hora: nenhuma faixa fica vazia esperando o scroll
const cabe = $$('.rv').map((e) => [e, e.getBoundingClientRect().top < innerHeight]);
cabe.forEach(([e, sim]) => (sim ? e.classList.add('visto') : olho.observe(e)));

// Ao abrir por um link com #seção, a posição só é certa depois que as fontes chegam
let mexeu = false;
for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { mexeu = true; }, { once: true, passive: true });
const alvo = () => {
  const a = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (a && !mexeu && a.offsetParent !== null) a.scrollIntoView({ block: 'start', behavior: 'instant' });
};
Promise.all([document.fonts ? document.fonts.ready : 0, new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok)))])
  .then(() => { alvo(); setTimeout(() => { alvo(); document.documentElement.classList.add('pronto'); }, 350); });
