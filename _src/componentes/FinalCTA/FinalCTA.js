// Agenda do Google: o calendário só carrega quando a pessoa pede. A página fica leve e nada do Google entra antes do clique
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
