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
