// Janelas: o botão de fechar e o clique fora valem para as duas (privacidade e cadastro)
$('#priv-bt').onclick = () => $('#priv').showModal();
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }));
