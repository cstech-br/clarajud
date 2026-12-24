// Só existe com mouse e sem "reduzir movimento". No celular, nada disto é criado.
// data-luz="ponto": luz que acompanha. data-luz="linha": encosta na linha ativa da tela do sistema. Sem data-luz: desligada.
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
