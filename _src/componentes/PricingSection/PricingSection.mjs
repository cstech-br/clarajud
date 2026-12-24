// Planos: preços, itens e tabela vêm de _src/dados/planos.json
const certo = '<svg width="18" height="18" aria-hidden="true"><use href="#i-certo"/></svg>';
const reais = (v) => v.toFixed(2).replace(".", ",");

export default ({ planos }) => {
  const { lista, comparar, adicionais, pagamento, descontoPix } = planos;
  const celula = (v) => (v === true ? `${certo}<span class="so-leitor">Sim</span>` : v === false ? '<span aria-hidden="true" class="nao"></span><span class="so-leitor">Não</span>' : v);
  const mais = '<svg width="20" height="20" aria-hidden="true"><use href="#i-mais"/></svg>';
  return `
<section class="planos grade sec" id="planos">
  <div class="cab rv">
    <h2>Um plano para cada momento</h2>
    <div class="planos-alt"><div class="seg" role="group" aria-label="Forma de contratação"><button type="button" data-an="0" aria-pressed="true">Mensal</button><button type="button" data-an="1" aria-pressed="false">Anual</button></div></div>
  </div>
  <div class="pl-g rv" style="--i:1">
    ${lista.map((p) => `<article class="pl${p.destaque ? " escuro" : ""}">
      <h3>${p.nome}</h3>
      <p class="pl-p">${p.para}</p>
      <p class="pl-v"><span>R$</span><b data-m="${p.mensal}" data-a="${p.anual}">${p.mensal}</b><span>/mês</span></p>
      <p class="pl-x aux" data-m="R$ ${reais(p.mensal * (1 - descontoPix / 100))} no Pix recorrente" data-a="No plano anual. No mensal, R$ ${p.mensal}">R$ ${reais(p.mensal * (1 - descontoPix / 100))} no Pix recorrente</p>
      <a class="bt${p.destaque ? "" : " sec-bt"}" href="#cadastro" data-plano="${p.nome}">Quero o ${p.nome}</a>
      <p class="pl-u">${p.limite}</p>
      <ul>${p.itens.map((i) => `<li>${certo}${i}</li>`).join("")}</ul>
    </article>`).join("")}
  </div>
  <p class="pl-todos">Todos os planos têm login em duas etapas, histórico que ninguém apaga, várias áreas do Direito e cronômetro na tarefa.</p>
  <div class="ac-g">
    <details class="ac"><summary>Comparar recurso por recurso${mais}</summary><div class="ac-c">
      <div class="rola" role="region" aria-label="Comparação dos planos" tabindex="0"><table class="comp"><thead><tr><th scope="col"><span class="so-leitor">Recurso</span></th>${lista.map((p) => `<th scope="col">${p.nome}</th>`).join("")}</tr></thead><tbody>${comparar.map((l) => `<tr><th scope="row">${l[0]}</th>${l.slice(1).map((v) => `<td>${celula(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    </div></details>
    <details class="ac"><summary>Formas de pagamento${mais}</summary><div class="ac-c"><dl class="ac-l">${pagamento.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></details>
    <details class="ac"><summary>Adicionais e implantação${mais}</summary><div class="ac-c"><dl class="ac-l val">${adicionais.map(([a, b, c]) => `<div><dt>${a}<small>${b}</small></dt><dd class="num">${c}</dd></div>`).join("")}</dl></div></details>
  </div>
</section>
`;
};
