/* CONFIGURAÇÃO DO SITE DO CLARAJUD
   Este é o único arquivo para editar no dia a dia. Troque só o que está entre aspas, ou os números. */
window.CLARAJUD = {
  /* Banco de cadastros (Supabase). A chave daqui é a que começa com sb_publishable_.
     Nunca cole a que começa com sb_secret_. */
  BANCO_URL: 'https://mewdgxbrqdanewhrpycq.supabase.co',
  BANCO_CHAVE: 'sb_publishable_uFlH8iIJQDdrV7T17LIWdQ_4c0HLxKL',

  /* Impostos da calculadora: alíquotas da advocacia em 2027, no regime regular,
     já com a redução de 30% (LC 214/2025, art. 127). Fonte: OAB SP. */
  CBS: 7.28,
  IBS: 0.07,

  /* Página de agendamento do Google Agenda. Vazio, o botão abre o WhatsApp. */
  AGENDA_URL: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ31EEc3ADIjyP72h0F3NZ8OOP68FThhrcSgXiJSWdavCHhD8dN-1TqJLJEQIXnuMb_kEUvfQq_P',

  /* WhatsApp, só números, com 55 e DDD */
  WHATS: '5512996693368',

  /* Google Analytics 4. Só carrega depois que a pessoa aceita os cookies. */
  ANALYTICS: 'G-ELK211RVD7',

  /* CALCULADORA DE RESCISÃO — tabelas de 2026. Atualize em janeiro de cada ano.
     INSS progressivo (vigente desde jan/2026) e IRRF com a redução da Lei 15.270/2025.
     As faixas são [limite_superior, alíquota] e, no IRRF, [limite, alíquota, parcela_a_deduzir]. */
  RESCISAO: {
    inss: { teto: 8475.55, faixas: [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]] },
    irrf: {
      faixas: [[2259.20, 0, 0], [2826.65, 0.075, 169.44], [3751.05, 0.15, 381.44], [4664.68, 0.225, 662.77], [999999, 0.275, 896.00]],
      dependente: 189.59,
      reducao: { ate: 5000, max: 312.89, transicaoAte: 7350, base: 978.62, fator: 0.133145 }
    }
  }
};
