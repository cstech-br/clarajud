// Esqueleto da página: cabeça, símbolos SVG e a ordem das seções.
export default ({ planos, duvidas, tracos }) => {
  const endereco = "https://clarajud.com.br/";
  const titulo = "ClaraJud: software de gestão jurídica para escritórios de advocacia";
  const resumo = "Casos, prazos e honorários em uma linha do tempo só. Contratos, procurações, cobrança e publicações preparados pela Clara e aprovados por você.";
  const semMarcas = (s) => s.replace(/<[^>]+>/g, "");
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": endereco + "#cstech", name: "CS Tech", url: "https://cstech.dev.br", telephone: "+55 12 99669-3368" },
      {
        "@type": "SoftwareApplication", name: "ClaraJud", url: endereco, applicationCategory: "BusinessApplication", operatingSystem: "Navegador",
        inLanguage: "pt-BR", description: resumo, publisher: { "@id": endereco + "#cstech" }, sameAs: ["https://www.instagram.com/clarajud.br/"],
        offers: planos.lista.map((p) => ({ "@type": "Offer", name: `Plano ${p.nome}`, price: p.mensal.toFixed(2), priceCurrency: "BRL", url: endereco + "#planos" })),
      },
      { "@type": "FAQPage", mainEntity: duvidas.map((d) => ({ "@type": "Question", name: d.p, acceptedAnswer: { "@type": "Answer", text: semMarcas(d.r) } })) },
    ],
  };
  // O navegador só aceita o que está nesta lista. É o que impede um script estranho de rodar na página.
  // O montar.mjs troca @script pela impressão digital do script que fica dentro da página.
  const google = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";
  const protecao = [
    "default-src 'none'", "script-src 'self' @script https://www.googletagmanager.com", "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${google}`, "font-src 'self'", `connect-src 'self' https://*.supabase.co ${google}`,
    "frame-src https://calendar.google.com", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'", "upgrade-insecure-requests",
  ].join("; ");
  const icone = (id, d) => `<symbol id="i-${id}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</symbol>`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${protecao}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${resumo}">
<meta name="theme-color" content="#F6F3EA">
<link rel="canonical" href="${endereco}">
<link rel="preload" href="assets/fontes/newsreader-titulo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fontes/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="icone.png">
<link rel="apple-touch-icon" href="icone.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="ClaraJud">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="A clareza que planilhas nunca vão entregar.">
<meta property="og:url" content="${endereco}">
<meta property="og:image" content="${endereco}previa.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>/*@css*/</style>
<script>document.documentElement.classList.add('js');try{if(self!==top&&top.location.origin!==location.origin)throw 0}catch(e){document.documentElement.classList.add('fora')}</script>
<script defer src="assets/config.js"></script>
<script defer src="assets/site.js"></script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<symbol id="logo" viewBox="-4 6 ${tracos.largura + 6} 80"><path class="lg-c" d="${tracos.clara}"/><path class="lg-j" d="${tracos.jud}"/></symbol>
<symbol id="assinatura" viewBox="-4 -6 ${tracos.ass_larg + 8} 110"><path d="${tracos.ass}"/></symbol>
${icone("seta", '<path d="M4 10h12M11 5l5 5-5 5"/>')}
${icone("certo", '<path d="m4 10.5 4 4 8-9"/>')}
${icone("mais", '<path d="M10 4v12M4 10h12"/>')}
${icone("fechar", '<path d="m5 5 10 10M15 5 5 15"/>')}
${icone("inicio", '<path d="M3 9.2 10 3.5l7 5.7V17h-4.6v-4.6H7.6V17H3z"/>')}
${icone("processos", '<path d="M5 2.8h6.5L15.5 7v10.2H5zM11.3 2.8V7h4.2M7.6 10.4h5.3M7.6 13.4h5.3"/>')}
${icone("clientes", '<circle cx="10" cy="6.6" r="3.2"/><path d="M3.8 17c.5-3.6 3-5.4 6.2-5.4s5.700 1.800 6.200 5.400"/>')}
${icone("tarefas", '<rect x="3.200" y="3.200" width="13.600" height="13.600" rx="2"/><path d="m6.800 10.200 2.300 2.300 4.200-5"/>')}
${icone("publicacoes", '<path d="M3 8v4h3l7.500 3.800V4.200L6 8zM6.400 12l1.200 4.600h2M16 8.200v3.600"/>')}
${icone("financeiro", '<circle cx="10" cy="10" r="7"/><path d="M12.400 7.600c-.5-.8-1.400-1.200-2.400-1.200-1.400 0-2.400.7-2.400 1.800 0 2.600 4.900 1.100 4.900 3.700 0 1.100-1.100 1.800-2.500 1.800-1.100 0-2.100-.5-2.600-1.300M10 5v1.400M10 13.700V15"/>')}
${icone("relatorios", '<path d="M3 17h14M5.500 17v-5M10 17V5M14.500 17V9"/>')}
${icone("sino", '<path d="M5 14V9a5 5 0 0 1 10 0v5l1.300 1.300H3.700zM8.400 17.500h3.200"/>')}
${icone("busca", '<circle cx="9" cy="9" r="5.200"/><path d="m13 13 4 4"/>')}
</svg>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<!--@Header-->
<main id="conteudo">
<!--@HeroSection-->
<!--@ValueProposition-->
<!--@HowItWorks-->
<!--@ProductShowcase-->
<!--@BenefitsSection-->
<!--@HonorariumCalculator-->
<!--@DocumentsSection-->
<!--@PricingSection-->
<!--@CredibilitySection-->
<!--@FAQSection-->
<!--@FinalCTA-->
</main>
<!--@Footer-->
<!--@SignupDialog-->
</body>
</html>
`;
};
