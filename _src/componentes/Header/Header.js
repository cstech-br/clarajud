const topo = $('#topo'), menu = $('#menu'), bt = $('#menu-bt');
// a linha de baixo do cabeçalho aparece quando a página sai do topo, sem escutar o scroll
const marca = document.createElement('i');
marca.style.cssText = 'position:absolute;top:0;height:24px;width:1px;pointer-events:none';
document.body.prepend(marca);
new IntersectionObserver((x) => topo.classList.toggle('rolou', !x[x.length - 1].isIntersecting)).observe(marca);

const abrir = (v) => { bt.setAttribute('aria-expanded', v); menu.classList.toggle('aberto', v); };
bt.onclick = () => abrir(bt.getAttribute('aria-expanded') !== 'true');
menu.onclick = (e) => { if (e.target.closest('a')) abrir(false); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); bt.focus(); } });
// tocar fora fecha o menu, sem acionar o que está embaixo
document.addEventListener('click', (e) => { if (menu.classList.contains('aberto') && !topo.contains(e.target)) { e.preventDefault(); e.stopPropagation(); abrir(false); } }, true);
matchMedia('(min-width:1024px)').addEventListener('change', () => abrir(false));

new IntersectionObserver((x) => { const e = x[x.length - 1]; topo.classList.toggle('mostra-bt', !e.isIntersecting && e.boundingClientRect.top < 200); }).observe($('.hero-acoes'));
