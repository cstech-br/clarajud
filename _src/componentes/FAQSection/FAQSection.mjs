// Dúvidas: perguntas e respostas em _src/dados/duvidas.json. Abre uma por vez (mesmo name)
export default ({ duvidas }) => `
<section class="faq grade sec" id="duvidas">
  <h2 class="rv">Pergunte antes de assinar</h2>
  <div class="ac-g rv" style="--i:1">
    ${duvidas.map((d) => `<details class="ac" name="duvidas"><summary>${d.p}<svg width="20" height="20" aria-hidden="true"><use href="#i-mais"/></svg></summary><div class="ac-c"><p>${d.r}</p></div></details>`).join("\n    ")}
  </div>
</section>
`;
