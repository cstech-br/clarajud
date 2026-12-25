// Controlador da calculadora de rescisão. Usa calcularRescisao (acima) e window.CLARAJUD (config.js).
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var CFG = window.CLARAJUD || {};
  var $ = function (s) { return document.querySelector(s); };
  var moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var R$ = function (n) { return moeda.format(n || 0); };
  var ultimo = null; // guarda o cálculo até a pessoa liberar

  // elemento com texto seguro (sem innerHTML)
  function el(tag, cls, texto) { var e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e; }

  // --- motivo muda os campos visíveis
  var motivo = $("#f-motivo"), campoAviso = $("#campo-aviso"), selAviso = $("#f-aviso"), campoVenc = $("#campo-vencidas");
  function ajustar() {
    var m = motivo.value;
    var temAviso = m === "sem_justa" || m === "acordo";
    campoAviso.hidden = !temAviso;
    campoVenc.hidden = m === "termo";
  }
  motivo.addEventListener("change", ajustar); ajustar();

  // --- validação do formulário de cálculo
  var form = $("#form-calc"), erro = $("#calc-erro");
  form.addEventListener("input", function (e) { erro.textContent = ""; e.target.removeAttribute("aria-invalid"); });
  function invalido(msg, id) { erro.textContent = msg; var c = $("#" + id); c.setAttribute("aria-invalid", "true"); c.focus(); return null; }

  function lerEntrada() {
    var salario = parseFloat(($("#f-salario").value || "").replace(/\./g, "").replace(",", "."));
    if (!(salario > 0)) return invalido("Informe o salário bruto mensal.", "f-salario");
    var adm = $("#f-admissao").value, dem = $("#f-demissao").value;
    if (!adm) return invalido("Informe a data de admissão.", "f-admissao");
    if (!dem) return invalido("Informe a data de saída.", "f-demissao");
    if (dem < adm) return invalido("A data de saída não pode ser antes da admissão.", "f-demissao");
    return {
      salario: salario, admissao: adm, demissao: dem, motivo: motivo.value,
      aviso: selAviso.value, feriasVencidas: $("#f-vencidas").value || 0,
      dependentes: $("#f-dependentes").value || 0,
      fgts: ($("#f-fgts").value || "").replace(/\./g, "").replace(",", "."),
    };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var entrada = lerEntrada(); if (!entrada) return;
    var r = calcularRescisao(entrada, CFG.RESCISAO || {});
    ultimo = { entrada: entrada, r: r };
    // mostra a porta de liberação
    $("#form-calc").closest(".cartao").hidden = true;
    var porta = $("#porta"); porta.hidden = false;
    porta.scrollIntoView({ behavior: "smooth", block: "start" });
    $("#l-nome").focus();
  });

  // --- porta: e-mail + telefone + consentimento
  var formLead = $("#form-lead"), erroL = $("#l-erro");
  formLead.addEventListener("input", function (e) { erroL.textContent = ""; e.target.removeAttribute("aria-invalid"); });
  function invL(msg, id) { erroL.textContent = msg; var c = $("#" + id); c.setAttribute("aria-invalid", "true"); c.focus(); return false; }
  var mail = function (v) { return /^\S+@\S+\.\S+$/.test(v); };

  async function gravar(d) {
    var url = CFG.BANCO_URL, chave = CFG.BANCO_CHAVE;
    if (!url || !chave || chave.indexOf("sb_secret_") === 0) return false;
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 12000);
    try {
      var r = await fetch(new URL("/rest/v1/rescisao_leads", url.trim()), {
        method: "POST",
        headers: { apikey: chave, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(d), signal: c.signal,
      });
      if (!r.ok) { console.error("O banco recusou o lead:", r.status); return r.status; }
      return true;
    } catch (err) { console.error("O banco não respondeu:", err); return false; } finally { clearTimeout(t); }
  }

  formLead.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!ultimo) return;
    var nome = $("#l-nome").value.trim();
    var email = $("#l-email").value.trim();
    var tel = $("#l-telefone").value.replace(/\D/g, "").replace(/^0+/, "");
    if (tel.length > 11 && tel.indexOf("55") === 0) tel = tel.slice(2);
    if (!mail(email)) return invL("Digite um e-mail completo, como voce@email.com.", "l-email");
    if (!/^\d{10,11}$/.test(tel)) return invL("Digite o WhatsApp com DDD, como (12) 99999-9999.", "l-telefone");
    if (!$("#l-consent").checked) { erroL.textContent = "Para ver o resultado, marque o aceite dos termos."; $("#l-consent").focus(); return; }

    var ent = ultimo.entrada, res = ultimo.r;
    var lead = {
      nome: nome.slice(0, 120) || null, email: email.slice(0, 160), telefone: tel,
      salario: parseFloat(ent.salario) || null, admissao: ent.admissao, demissao: ent.demissao,
      motivo: ent.motivo, aviso: (ent.motivo === "sem_justa" || ent.motivo === "acordo") ? ent.aviso : null,
      ferias_vencidas: parseInt(ent.feriasVencidas) || 0, dependentes: parseInt(ent.dependentes) || 0,
      fgts: parseFloat(ent.fgts) || null, bruto: res.bruto, liquido: res.liquido,
      consentimento: true, versao_docs: "2026-12-25",
      origem: (location.search || "").slice(1, 200) || document.referrer.slice(0, 200) || null,
    };
    var bt = $("#bt-ver"); bt.disabled = true; bt.textContent = "Calculando...";
    var ok = $("#l-site").value ? true : await gravar(lead); // honeypot
    bt.disabled = false; bt.textContent = "Ver o meu resultado";
    if (ok === 429) { erroL.textContent = "Muitos cálculos em pouco tempo. Tente de novo em instantes."; return; }
    mostrarResultado(res); // libera mesmo que a gravação falhe: a pessoa não perde o resultado
  });

  // --- render do resultado
  function linha(nome, valor, obs, cls) {
    var li = el("div", "linha" + (cls ? " " + cls : ""));
    var e = el("div"); var nm = el("span", "nm", nome); e.appendChild(nm);
    if (obs) e.appendChild(el("span", "ob", obs));
    li.appendChild(e); li.appendChild(el("span", "vl", (cls === "desc" ? "− " : "") + R$(valor)));
    return li;
  }
  function mostrarResultado(r) {
    $("#porta").hidden = true;
    var box = $("#resultado"); box.textContent = "";

    var topo = el("div", "res-topo");
    topo.appendChild(el("div", "rot", "Total líquido estimado"));
    topo.appendChild(el("div", "valor", R$(r.liquido)));
    topo.appendChild(el("div", "bruto", "Bruto das verbas: " + R$(r.bruto)));
    box.appendChild(topo);

    var cart = el("div", "cartao");
    var linhas = el("div", "linhas");
    r.verbas.forEach(function (v) { linhas.appendChild(linha(v.nome, v.valor, v.obs)); });
    r.descontos.forEach(function (d) { linhas.appendChild(linha(d.nome, d.valor, null, "desc")); });
    linhas.appendChild(linha("Total a receber (estimado)", r.liquido, null, "tot"));
    cart.appendChild(linhas);

    if (r.saqueFgts) {
      var bf = el("div", "res-bloco");
      bf.appendChild(el("h3", null, "FGTS para sacar (fora da conta acima)"));
      var fs = el("div", "fgts-saque");
      fs.appendChild(el("span", null, "Saldo do FGTS liberado (" + r.saqueFgts.pct + "%)"));
      fs.appendChild(el("span", "vl", R$(r.saqueFgts.valor)));
      bf.appendChild(fs); cart.appendChild(bf);
    }
    if (r.avisos.length) {
      var ba = el("div", "res-bloco");
      ba.appendChild(el("h3", null, "Importante para o seu caso"));
      var ul = el("ul", "avisos");
      r.avisos.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      ba.appendChild(ul); cart.appendChild(ba);
    }
    box.appendChild(cart);

    var disc = el("div", "disclaimer");
    var s1 = el("strong", null, "Isto é uma estimativa. ");
    disc.appendChild(s1);
    disc.appendChild(document.createTextNode("O valor final depende da convenção coletiva, de médias de horas extras e comissões, de descontos do contrato e do cálculo oficial (TRCT). Confirme com o seu advogado ou contador. Nada do que você digitou aqui fica salvo no seu navegador."));
    box.appendChild(disc);

    // CTA
    var cta = el("div", "res-cta");
    cta.appendChild(el("h2", null, "Quer conferir com quem entende?"));
    cta.appendChild(el("p", "sub", "Mande os números para um advogado trabalhista de confiança e tire a sua dúvida."));
    var acoes = el("div", "acoes");
    var wa = el("a", "bt"); wa.href = "https://wa.me/" + (CFG.WHATS || "") + "?text=" + encodeURIComponent("Olá! Usei a calculadora de rescisão do ClaraJud e queria tirar uma dúvida.");
    wa.target = "_blank"; wa.rel = "noopener"; wa.textContent = "Falar no WhatsApp";
    acoes.appendChild(wa);
    cta.appendChild(acoes);
    box.appendChild(cta);

    var re = el("button", "recalc", "Fazer outro cálculo"); re.type = "button";
    re.addEventListener("click", function () { location.reload(); });
    box.appendChild(re);

    box.hidden = false; box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
