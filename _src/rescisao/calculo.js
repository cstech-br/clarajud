/* Cálculo de rescisão trabalhista — estimativa.
   Função pura, sem tela: recebe os dados e a configuração (tabelas de 2026) e devolve o detalhamento.
   Serve tanto para o site quanto para o teste em node. NÃO substitui o cálculo oficial (TRCT) nem advogado/contador. */
function calcularRescisao(e, cfg) {
  // e: { salario, admissao, demissao, motivo, aviso, feriasVencidas, dependentes, fgts }
  //   datas em texto AAAA-MM-DD; motivo: sem_justa|pedido|justa|acordo|termo
  //   aviso: indenizado|trabalhado|dispensado
  const dia = 86400000;
  const D = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(Date.UTC(a, m - 1, d)); };
  const admissao = D(e.admissao), demissao = D(e.demissao);
  const sal = Math.max(0, Number(e.salario) || 0);
  const motivo = e.motivo, aviso = e.aviso || "indenizado";
  const dep = Math.max(0, parseInt(e.dependentes) || 0);
  const vencidas = Math.max(0, parseInt(e.feriasVencidas) || 0);
  const fgts = Math.max(0, Number(e.fgts) || 0);
  const r2 = (x) => Math.round(x * 100) / 100;

  // --- tempo de casa
  const anosCompletos = (ini, fim) => {
    let a = fim.getUTCFullYear() - ini.getUTCFullYear();
    const antes = fim.getUTCMonth() < ini.getUTCMonth() || (fim.getUTCMonth() === ini.getUTCMonth() && fim.getUTCDate() < ini.getUTCDate());
    return Math.max(0, a - (antes ? 1 : 0));
  };

  // --- aviso prévio (Lei 12.506/2011): 30 dias + 3 por ano completo, teto 90. Só na dispensa sem justa causa e no acordo (metade).
  let avisoDias = 0, avisoProjecao = false;
  if (motivo === "sem_justa") { avisoDias = Math.min(90, 30 + 3 * anosCompletos(admissao, demissao)); avisoProjecao = aviso === "indenizado"; }
  else if (motivo === "acordo") { avisoDias = Math.min(90, 30 + 3 * anosCompletos(admissao, demissao)); avisoProjecao = aviso === "indenizado"; }

  // data-base para 13º e férias: com aviso indenizado, o contrato projeta para a frente
  const fimProjetado = avisoProjecao ? new Date(demissao.getTime() + avisoDias * dia) : demissao;

  // --- avos: meses com 15+ dias trabalhados dentro de um intervalo
  const avos = (ini, fim) => {
    if (fim < ini) return 0;
    let n = 0, y = ini.getUTCFullYear(), m = ini.getUTCMonth();
    while (true) {
      const ini0 = new Date(Date.UTC(y, m, 1)), fim0 = new Date(Date.UTC(y, m + 1, 0)); // 1º e último do mês
      const de = ini > ini0 ? ini : ini0, ate = fim < fim0 ? fim : fim0;
      if (de <= ate) { const dias = Math.round((ate - de) / dia) + 1; if (dias >= 15) n++; }
      if (y === fim.getUTCFullYear() && m === fim.getUTCMonth()) break;
      m++; if (m > 11) { m = 0; y++; }
    }
    return n;
  };

  // --- início do período aquisitivo de férias em aberto (último "aniversário" de admissão antes do fim)
  const inicioAquisitivo = () => {
    let dt = new Date(Date.UTC(fimProjetado.getUTCFullYear(), admissao.getUTCMonth(), admissao.getUTCDate()));
    if (dt > fimProjetado) dt = new Date(Date.UTC(fimProjetado.getUTCFullYear() - 1, admissao.getUTCMonth(), admissao.getUTCDate()));
    return dt < admissao ? admissao : dt;
  };

  // --- saldo de salário: dias trabalhados no mês da saída
  const saldoDias = demissao.getUTCDate();
  const saldo = sal / 30 * saldoDias;

  // --- 13º proporcional: avos no ano-calendário da saída (a projeção do aviso pode entrar no ano seguinte, mas o 13º se conta a partir do ano da demissão e trava em 12/12)
  const base13 = new Date(Date.UTC(demissao.getUTCFullYear(), 0, 1));
  const ini13 = admissao > base13 ? admissao : base13;
  const avos13 = Math.min(12, avos(ini13, fimProjetado));

  // --- férias proporcionais: avos do período aquisitivo em aberto
  const avosFerias = Math.min(12, avos(inicioAquisitivo(), fimProjetado));

  // --- monta as verbas conforme o motivo
  const v = []; // {nome, valor, obs?}
  const add = (nome, valor, obs) => { if (valor > 0.005) v.push({ nome, valor: r2(valor), obs }); };
  add("Saldo de salário", saldo, `${saldoDias} ${saldoDias === 1 ? "dia" : "dias"}`);

  const temRescisorias = motivo === "sem_justa" || motivo === "acordo" || motivo === "termo" || motivo === "pedido";
  if (temRescisorias) {
    add("13º salário proporcional", sal / 12 * avos13, `${avos13}/12`);
    add("Férias proporcionais + 1/3", sal / 12 * avosFerias * (4 / 3), `${avosFerias}/12`);
  }
  if (motivo === "justa") {
    // justa causa: só saldo e férias vencidas
  }
  if (vencidas > 0 && motivo !== "termo") add("Férias vencidas + 1/3", vencidas * sal * (4 / 3), `${vencidas} ${vencidas === 1 ? "período" : "períodos"}`);

  // aviso prévio indenizado
  if (avisoProjecao && avisoDias > 0) {
    const fator = motivo === "acordo" ? 0.5 : 1;
    add(`Aviso prévio indenizado${fator < 1 ? " (50%)" : ""}`, sal / 30 * avisoDias * fator, `${avisoDias} dias${fator < 1 ? ", metade no acordo" : ""}`);
  }

  // multa do FGTS
  if (fgts > 0) {
    if (motivo === "sem_justa") add("Multa de 40% do FGTS", fgts * 0.4, "sobre o saldo informado");
    else if (motivo === "acordo") add("Multa de 20% do FGTS", fgts * 0.2, "sobre o saldo informado, no acordo");
  }

  // --- descontos: INSS (saldo e 13º, separados) e IRRF; aviso e férias indenizadas não entram
  const inssDe = (base) => {
    const t = cfg.inss.teto; base = Math.min(base, t); let imp = 0, ant = 0;
    for (const [lim, aliq] of cfg.inss.faixas) { const topo = Math.min(base, lim); if (topo > ant) imp += (topo - ant) * aliq; ant = Math.min(lim, t); if (base <= lim) break; }
    return r2(imp);
  };
  const irrfDe = (base) => {
    base = Math.max(0, base - dep * cfg.irrf.dependente);
    let imp = 0;
    for (const [lim, aliq, ded] of cfg.irrf.faixas) { if (base <= lim) { imp = base * aliq - ded; break; } }
    imp = Math.max(0, imp);
    const R = cfg.irrf.reducao; // redução 2026
    if (base <= R.ate) imp = 0;
    else if (base <= R.transicaoAte) imp = Math.max(0, imp - Math.max(0, R.base - R.fator * base));
    return r2(imp);
  };

  const inssSaldo = inssDe(saldo);
  const val13 = temRescisorias ? sal / 12 * avos13 : 0;
  const inss13 = inssDe(val13);
  const irrfSaldo = irrfDe(saldo - inssSaldo);
  const irrf13 = irrfDe(val13 - inss13);

  const descontos = [];
  const addD = (nome, valor, obs) => { if (valor > 0.005) descontos.push({ nome, valor: r2(valor), obs }); };
  addD("INSS sobre o saldo de salário", inssSaldo);
  addD("INSS sobre o 13º", inss13);
  addD("IRRF sobre o saldo de salário", irrfSaldo);
  addD("IRRF sobre o 13º", irrf13);

  const bruto = v.reduce((s, x) => s + x.valor, 0);
  const totalDesc = descontos.reduce((s, x) => s + x.valor, 0);
  const liquido = bruto - totalDesc;

  // saque do FGTS (informativo, não entra no líquido porque já está na conta do trabalhador)
  let saqueFgts = null;
  if (fgts > 0) { if (motivo === "sem_justa") saqueFgts = { pct: 100, valor: r2(fgts) }; else if (motivo === "acordo") saqueFgts = { pct: 80, valor: r2(fgts * 0.8) }; }

  const avisos = [];
  if (motivo === "pedido") avisos.push("No pedido de demissão não há multa do FGTS, saque do FGTS nem seguro-desemprego. O aviso prévio, se não for cumprido, pode ser descontado.");
  if (motivo === "justa") avisos.push("Na justa causa o trabalhador recebe apenas o saldo de salário e as férias vencidas, se houver. Não há 13º proporcional, férias proporcionais, aviso, multa nem saque do FGTS.");
  if (motivo === "acordo") avisos.push("No acordo (art. 484-A da CLT): aviso pela metade, multa do FGTS de 20%, saque de até 80% do FGTS e sem seguro-desemprego.");
  if (motivo === "termo") avisos.push("Em contrato por prazo determinado que chega ao fim não há aviso prévio nem multa de 40%. Se a dispensa for antecipada, as regras mudam.");
  if (motivo === "sem_justa") avisos.push("Na dispensa sem justa causa cabe o saque integral do FGTS e, atendidos os requisitos, o seguro-desemprego.");

  return {
    bruto: r2(bruto), descontos, totalDesc: r2(totalDesc), liquido: r2(liquido),
    verbas: v, saqueFgts, avisos,
    resumo: { avisoDias, avos13, avosFerias, saldoDias, anos: anosCompletos(admissao, demissao) },
  };
}
if (typeof module !== "undefined") module.exports = { calcularRescisao };
