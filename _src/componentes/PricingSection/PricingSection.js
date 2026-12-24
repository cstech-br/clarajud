// Mensal ou anual: os dois textos já estão no HTML, só troca qual aparece
$$('[data-an]').forEach((b, _, todos) => {
  b.onclick = () => {
    const anual = b.dataset.an === '1';
    todos.forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('.pl [data-m]').forEach((e) => { delete e.dataset.fim; e.textContent = anual ? e.dataset.a : e.dataset.m; if (e.tagName === 'B') contar(e, 380); });
  };
});
