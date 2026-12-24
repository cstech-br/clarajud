// CADASTRO: grava no Supabase (tabela cadastros). Se o banco não responder, a mensagem sai pronta para o WhatsApp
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
