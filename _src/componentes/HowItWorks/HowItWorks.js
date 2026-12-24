// Botões de aprovar das telas de exemplo: valem para a página toda
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ok]');
  if (b && !b.disabled) { b.textContent = b.dataset.ok; b.disabled = true; b.classList.add('feito'); }
});
