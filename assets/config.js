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
  ANALYTICS: 'G-ELK211RVD7'
};
