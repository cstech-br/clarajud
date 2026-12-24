// Demonstração do produto: a aba Visualização roda sozinha, as outras quatro são telas para mexer.
const ic = (id, n = 18) => `<svg width="${n}" height="${n}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

const ABAS = [
  ["dia", "Visualização", "Um dia de escritório, do primeiro café à agenda de amanhã.", "Rotina de exemplo no plano Escala"],
  ["processos", "Processos", "A fase de cada caso numa linha só, sem perguntar no grupo.", "Em todos os planos"],
  ["tarefas", "Tarefas", "Cada andamento vira tarefa com dono, data e cronômetro.", "Em todos os planos"],
  ["publicacoes", "Publicações", "A intimação chega lida, com prazo sugerido e um botão para virar tarefa.", "No plano Escala, ou como adicional no Gestão"],
  ["financeiro", "Financeiro", "O que entrou, o que falta entrar e quanto de CBS vai em cada honorário.", "Nos planos Gestão e Escala"],
];
const LATERAL = [["inicio", "Início", "dia"], ["processos", "Processos", "processos"], ["clientes", "Clientes", ""], ["tarefas", "Tarefas", "tarefas"], ["publicacoes", "Publicações", "publicacoes"], ["financeiro", "Financeiro", "financeiro"], ["relatorios", "Relatórios", ""]];

const CENAS = [
  ["8h30", "Publicações lidas", "Café. O primeiro.", "Li as 14 publicações do dia e separei as 4 que têm prazo.", `
    <p class="cn-dj an">[...] Intime-se a parte apelada, na pessoa de sua advogada, <mark>Beatriz Moura</mark>, para apresentar <mark>contrarrazões</mark> no prazo de <mark>15 dias úteis</mark> [...]</p>
    <ul class="cn-l">
      <li class="an"><b>Souza &amp; Lima</b>Contrarrazões<span class="sel f">24 de março</span></li>
      <li class="an"><b>Carlos Martins</b>Réplica<span class="sel o">24 de março</span></li>
      <li class="an"><b>Fernanda Rocha</b>Manifestação<span class="sel o">10 de março</span></li>
      <li class="an"><b>Editora Alfa</b>Emenda da inicial<span class="sel o">24 de março</span></li>
    </ul>`],
  ["10h00", "Contrato assinado", "Audiência de conciliação.", "O Marcos assinou. Lancei os honorários e abri as tarefas do caso.", `
    <div class="cn-2">
      <div class="cn-doc an"><p>Contrato de honorários</p><i class="tr"></i><i class="tr" style="width:82%"></i><i class="tr" style="width:64%"></i><svg class="cn-ass" viewBox="-4 -6 620 110"><use href="#assinatura"/></svg><small>Marcos Andrade</small></div>
      <div>
        <p class="cn-r an">5 parcelas de R$ 800</p>
        <ol class="cn-p"><li class="an">mar</li><li class="an">abr</li><li class="an">mai</li><li class="an">jun</li><li class="an">jul</li></ol>
        <p class="cn-r an">Tarefas do caso</p>
        <ul class="cn-t"><li class="an">${ic("certo", 16)}Pedir documentos</li><li class="an">${ic("certo", 16)}Montar a pasta</li><li class="an">${ic("certo", 16)}Preparar a inicial</li></ul>
      </div>
    </div>`],
  ["12h30", "Clientes lembrados", "Almoço, sem olhar o celular.", "Lembrei 3 clientes das parcelas que vencem amanhã.", `
    <p class="cn-msg an">Olá, Roberto. A parcela 3 de 5 vence amanhã. O link para pagamento está abaixo.</p>
    <ul class="cn-l">
      <li class="an"><b>Roberto Almeida</b>Parcela 3 de 5<span class="sel">Enviado</span></li>
      <li class="an"><b>Fernanda Rocha</b>Parcela 1 de 3<span class="sel">Enviado</span></li>
      <li class="an"><b>Grupo Norte</b>Mensalidade<span class="sel">Enviado</span></li>
    </ul>`],
  ["15h00", "Documentos montados", "Reunião com cliente novo.", "Contrato e procuração já montados com os dados do cadastro.", `
    <div class="cn-2 cn-docs">
      <dl class="cn-doc an"><p>Contrato</p><div><dt>Cliente</dt><dd><mark>Helena Duarte</mark></dd></div><div><dt>Ação</dt><dd><mark>Revisão de benefício</mark></dd></div><div><dt>Honorários</dt><dd><mark>4 parcelas de R$ 700</mark></dd></div></dl>
      <dl class="cn-doc an"><p>Procuração</p><div><dt>Outorgante</dt><dd><mark>Helena Duarte</mark></dd></div><div><dt>Outorgada</dt><dd><mark>Beatriz Moura</mark></dd></div><div><dt>Poderes</dt><dd><mark>Foro em geral</mark></dd></div></dl>
    </div>
    <p class="cn-f an"><span class="sel o">Prontos para assinar</span></p>`],
  ["18h00", "Agenda de amanhã", "Casa. Às 18h mesmo.", "Agenda de amanhã pronta. Ficaram 2 <span class=\"nq\">e-mails</span> esperando o seu ok.", `
    <ul class="cn-l">
      <li class="an"><b>9h00</b>Audiência, Roberto Almeida<span class="sel">Quinta</span></li>
      <li class="an"><b>14h00</b>Revisar contrarrazões<span class="sel">Quinta</span></li>
      <li class="an"><b>E-mail</b>Perícia marcada, Maria Helena<button class="bt ocre p" type="button" data-cn="ok">Aprovar</button></li>
      <li class="an"><b>E-mail</b>Boas-vindas, Marcos Andrade<button class="bt ocre p" type="button" data-cn="ok">Aprovar</button></li>
    </ul>`],
];

const PROCESSOS = [
  ["Souza &amp; Lima", "Cível", "Recurso", "3 mar", "Em dia", ""],
  ["Maria Helena Costa", "Previdenciário", "Perícia agendada", "3 mar", "Aguardando", "o"],
  ["Roberto Almeida", "Família", "Conciliação", "2 mar", "Em dia", ""],
  ["Grupo Norte Ltda.", "Internacional", "Análise contratual", "26 fev", "Em revisão", "o"],
  ["Fernanda Rocha", "Previdenciário", "Entrega de documentos", "25 fev", "Pendente", "f"],
  ["Carlos Martins", "Cível", "Réplica", "24 fev", "Em dia", ""],
];
const PUBS = [
  ["Souza &amp; Lima", "TJSP, 4ª Vara Cível", "Prazo", "f"],
  ["Maria Helena Costa", "TRF3, Previdenciário", "Ciência", "o"],
  ["Roberto Almeida", "TJSP, 2ª Vara da Família", "Triada", ""],
  ["Editora Alfa", "TJSP, 12ª Vara Cível", "Prazo", "f"],
];
const MESES = [["Set", 38], ["Out", 42], ["Nov", 47], ["Dez", 63], ["Jan", 76], ["Fev", 84.5]];

export default () => `
<section class="mostra grade sec" id="recursos">
  <span class="ancora" id="sistema"></span><span class="ancora" id="automacoes"></span>
  <div class="cab rv">
    <h2>Enquanto você está na audiência</h2>
    <p class="sub">Assista a um dia no ClaraJud ou abra cada tela e clique à vontade. Os dados são de exemplo.</p>
  </div>
  <div class="mostra-nav rv">
    <div class="rola"><div class="seg" role="tablist" aria-label="Telas do sistema" id="abas">
      ${ABAS.map((a, i) => `<button type="button" role="tab" id="ab-${a[0]}" aria-controls="tl-${a[0]}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""} data-leg="${a[2]}" data-plano="${a[3]}">${a[1]}</button>`).join("")}
    </div></div>
    <p class="mostra-leg" id="mostra-leg"><b>${ABAS[0][2]}</b><span>${ABAS[0][3]}</span></p>
  </div>

  <div class="app rv" id="app" data-luz="linha">
    <div class="app-lat escuro" aria-hidden="true">
      <svg class="app-logo" width="96" height="34"><use href="#logo"/></svg>
      <ul>${LATERAL.map(([i, t, a]) => `<li${a === "dia" ? ' class="on"' : ""}${a ? ` data-lat="${a}"` : ""}>${ic(i, 20)}<span>${t}</span></li>`).join("")}</ul>
      <p class="app-eu"><i>BM</i>Beatriz Moura</p>
    </div>
    <div class="app-mn">

      <div class="tela" role="tabpanel" id="tl-dia" aria-labelledby="ab-dia" tabindex="0">
        <div class="tela-cab">
          <div><p class="tela-t">Bom dia, Dra. Beatriz</p><p class="aux">Quarta, 3 de março</p></div>
          <button class="toc" id="toc" type="button"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path class="toc-p" d="M4 2.500h3v11H4zM9 2.500h3v11H9z"/><path class="toc-t" d="M4.500 2.300 13 8l-8.500 5.700z"/></svg><span>Pausar</span></button>
        </div>
        <div class="dia">
          <ol class="dia-lt" id="dia-lt">
            ${CENAS.map((c, i) => `<li${i ? "" : ' class="agora-e"'}><button type="button" data-cena="${i}"${i ? "" : ' aria-current="step"'}><b class="num">${c[0]}</b><span>${c[1]}</span></button></li>`).join("")}
          </ol>
          <div class="palco" id="palco">
            ${CENAS.map((c, i) => `<div class="cena" data-n="${i}"${i ? " hidden" : ""}>
              <p class="cena-v"><span>Você</span><em>${c[2]}</em></p>
              <p class="cena-c"><span>Clara</span><span>${c[3]}</span></p>
              <div class="cena-p">${c[4]}</div>
            </div>`).join("")}
            <svg class="ponteiro" id="ponteiro" width="26" height="28" viewBox="0 0 26 28" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#D6A82F" opacity=".32"/><path d="M8 7l12.500 7.800-6 1.300-2.700 5.700z" fill="#171713" stroke="#FCFBF7" stroke-width="1.300" stroke-linejoin="round"/></svg>
          </div>
        </div>
      </div>

      <div class="tela" role="tabpanel" id="tl-processos" aria-labelledby="ab-processos" tabindex="0" hidden>
        <div class="tela-cab"><div><p class="tela-t">Clientes e processos</p><p class="aux"><b class="num">148</b> clientes, <b class="num">214</b> processos ativos</p></div>
          <div class="chips" role="group" aria-label="Filtrar por área">${["Todos", "Cível", "Previdenciário", "Família", "Internacional"].map((a, i) => `<button type="button" aria-pressed="${!i}" data-area="${i ? a : ""}">${a}</button>`).join("")}</div></div>
        <div class="tela-2">
          <table class="tb" id="tb-proc"><thead><tr><th scope="col">Cliente</th><th scope="col">Área</th><th scope="col">Fase atual</th><th scope="col">Andamento</th><th scope="col">Situação</th></tr></thead><tbody>
            ${PROCESSOS.map((p, i) => `<tr data-linha data-area="${p[1]}"${i ? "" : ' class="on"'}><td><button type="button" data-caso="${i}">${p[0]}</button></td><td>${p[1]}</td><td>${p[2]}</td><td class="num">${p[3]}</td><td><span class="sel ${p[5]}">${p[4]}</span></td></tr>`).join("")}
          </tbody></table>
          <div class="ficha" id="ficha" aria-live="polite">
            <p class="ficha-t">Souza &amp; Lima</p><p class="aux">Cível, 4ª Vara Cível</p>
            <dl><div><dt>Advogada</dt><dd>Beatriz Moura</dd></div><div><dt>Responsável</dt><dd>Ana</dd></div><div><dt>Próximo prazo</dt><dd>24 de março</dd></div></dl>
            <ol class="ficha-lt"><li><b class="num">3 mar</b>Intimação para contrarrazões</li><li><b class="num">12 fev</b>Apelação da outra parte</li><li><b class="num">22 jan</b>Sentença favorável</li></ol>
          </div>
        </div>
      </div>

      <div class="tela" role="tabpanel" id="tl-tarefas" aria-labelledby="ab-tarefas" tabindex="0" hidden>
        <div class="tela-cab"><div><p class="tela-t">Tarefas</p><p class="aux" id="tar-n">2 de 6 concluídas</p></div></div>
        <div class="tela-2">
          <ul class="tar" id="tar">
            ${[["Pedir documentos", "Marcos Andrade", "Ana, hoje", 1], ["Montar a pasta", "Marcos Andrade", "Clara, hoje", 1], ["Elaborar contrarrazões", "Souza &amp; Lima", "Beatriz, até 24 de março", 0], ["Revisar a inicial", "Marcos Andrade", "Beatriz, quinta", 0], ["Avisar sobre a perícia", "Maria Helena Costa", "Ana, quinta", 0], ["Protocolar", "Marcos Andrade", "Pedro, sexta", 0]]
              .map(([t, c, d, f]) => `<li data-linha><label><input type="checkbox"${f ? " checked" : ""}><span><b>${t}</b><small>${c}</small></span><em>${d}</em></label></li>`).join("")}
          </ul>
          <div class="ficha">
            <p class="aux">Cronômetro da tarefa</p><p class="ficha-t">Elaborar contrarrazões</p>
            <p class="crono num" id="crono">00:42:18</p>
            <button class="bt p" type="button" id="crono-bt">Pausar</button>
            <dl><div><dt>Horas no caso</dt><dd class="num">3h10</dd></div></dl>
            <p class="ficha-s">Próximas checagens</p>
            <ol class="ficha-lt"><li><b class="num">30 dias</b>Marcos Andrade</li><li><b class="num">90 dias</b>Grupo Norte</li><li><b class="num">180 dias</b>Carlos Martins</li></ol>
          </div>
        </div>
      </div>

      <div class="tela" role="tabpanel" id="tl-publicacoes" aria-labelledby="ab-publicacoes" tabindex="0" hidden>
        <div class="tela-cab"><div><p class="tela-t">Publicações</p><p class="aux"><b class="num">14</b> lidas hoje às 8h30, <b class="num">4</b> com prazo</p></div></div>
        <div class="tela-2 inv">
          <ul class="pub" id="pub">
            ${PUBS.map((p, i) => `<li data-linha${i === 1 ? ' class="on"' : ""}><button type="button" data-pub="${i}"${i === 1 ? ' aria-current="true"' : ""}><b>${p[0]}</b><small>${p[1]}</small></button><span class="sel ${p[3]}">${p[2]}</span></li>`).join("")}
          </ul>
          <div class="ficha leitura" id="leitura" aria-live="polite">
            <p class="ficha-t">Maria Helena Costa</p><p class="aux">TRF3. Publicada em 3 de março</p>
            <blockquote>[...] Designo perícia médica para o dia <mark>17 de março, às 14h</mark>. A parte autora deverá apresentar <mark>documento com foto e laudos originais</mark> [...]</blockquote>
            <dl><div><dt>Ato</dt><dd>Perícia designada</dd></div><div><dt>Data</dt><dd>17 de março, 14h</dd></div></dl>
            <div class="ficha-b"><button class="bt p" type="button" data-ok="Tarefa criada">Criar tarefa</button><button class="bt sec-bt p" type="button" data-ok="Lida">Marcar como lida</button></div>
          </div>
        </div>
      </div>

      <div class="tela" role="tabpanel" id="tl-financeiro" aria-labelledby="ab-financeiro" tabindex="0" hidden>
        <div class="tela-cab"><div><p class="tela-t">Financeiro</p><p class="aux">Fevereiro fechado, março em aberto</p></div></div>
        <dl class="kpi"><div><dt>Recebido em fevereiro</dt><dd data-conta>R$ 84.500</dd></div><div><dt>A receber</dt><dd data-conta>R$ 18.250</dd></div><div><dt>Em atraso</dt><dd data-conta>R$ 12.450</dd></div></dl>
        <div class="tela-2">
          <div>
            <div class="barras" role="img" aria-label="Recebimentos por mês, em milhares de reais: setembro 38, outubro 42, novembro 47, dezembro 63, janeiro 76, fevereiro 84,5">
              ${MESES.map(([m, v], i) => `<div aria-hidden="true"><span class="num">${String(v).replace(".", ",")}</span><i style="height:${Math.round((v / 84.5) * 96)}px;--n:${i}"></i>${m}</div>`).join("")}
            </div>
            <table class="tb" id="tb-fin"><thead><tr><th scope="col">Honorário</th><th scope="col">Valor</th><th scope="col">CBS e IBS</th><th scope="col">Situação</th></tr></thead><tbody>
              <tr data-linha class="on"><td><button type="button" data-cob="0">Roberto Almeida</button></td><td class="num">R$ 800,00</td><td class="num">R$ 58,80</td><td><span class="sel o">Vence amanhã</span></td></tr>
              <tr data-linha><td><button type="button" data-cob="1">Souza &amp; Lima</button></td><td class="num">R$ 6.500,00</td><td class="num">R$ 477,75</td><td><span class="sel">Pago</span></td></tr>
              <tr data-linha><td><button type="button" data-cob="2">Editora Alfa</button></td><td class="num">R$ 4.150,00</td><td class="num">R$ 305,03</td><td><span class="sel f">Em atraso</span></td></tr>
            </tbody></table>
          </div>
          <div class="ficha" id="regua" aria-live="polite">
            <p class="ficha-t">Roberto Almeida</p><p class="aux">Régua de cobrança, parcela 3 de 5</p>
            <ol class="ficha-lt regua"><li class="ja"><b>Um dia antes</b>Olá, Roberto. A parcela 3 de 5 vence amanhã. O link para pagamento está abaixo.</li><li><b>No dia</b>Lembrete com o mesmo link.</li><li><b>Depois</b>Aviso de atraso, se ainda não pagou.</li></ol>
          </div>
        </div>
      </div>

    </div>
  </div>
</section>
`;
