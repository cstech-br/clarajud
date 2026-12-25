// Janelas: o botão de fechar e o clique fora valem para as duas (privacidade e cadastro)
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }));
