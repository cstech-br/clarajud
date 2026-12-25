// Monta as páginas à parte (termos, privacidade e, depois, a calculadora).
// Elas ficam em pastas próprias (/termos/, /privacidade/) e usam a folha /assets/paginas.css.
//   node _src/paginas.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const SRC = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(SRC, "..");
const ler = (p) => readFileSync(join(SRC, p), "utf8");
const tracos = JSON.parse(ler("dados/tracos.json"));
const WHATS = "5512996693368";

// ---- folha de estilo das páginas à parte: tokens + base + paginas, com as fontes em caminho absoluto
const enxugarCss = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").replace(/:\s+/g, ":").trim();
let css = [ler("estilos/tokens.css"), ler("estilos/base.css"), ler("estilos/paginas.css")].join("\n").replace(/url\(assets\/fontes\//g, "url(/assets/fontes/");
mkdirSync(join(RAIZ, "assets"), { recursive: true });
writeFileSync(join(RAIZ, "assets", "paginas.css"), enxugarCss(css));

// ---- Markdown -> HTML (só o que estes documentos usam)
const escapar = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const inline = (s) =>
  escapar(s)
    .replace(/`([^`]+)`/g, (_, t) => `<code>${t}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
function md2html(src) {
  const linhas = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0, paragrafo = [];
  const soltaP = () => { if (paragrafo.length) { out.push(`<p>${paragrafo.join("<br>")}</p>`); paragrafo = []; } };
  while (i < linhas.length) {
    const l = linhas[i];
    if (/^\s*$/.test(l)) { soltaP(); i++; continue; }
    if (/^---+\s*$/.test(l)) { soltaP(); out.push("<hr>"); i++; continue; }
    const h = /^(#{1,3})\s+(.*)$/.exec(l);
    if (h) { soltaP(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^>\s?/.test(l)) {
      soltaP(); const bloco = [];
      while (i < linhas.length && /^>\s?/.test(linhas[i])) { bloco.push(inline(linhas[i].replace(/^>\s?/, ""))); i++; }
      out.push(`<blockquote><p>${bloco.join("<br>")}</p></blockquote>`); continue;
    }
    if (/^\s*[*-]\s+/.test(l)) {
      soltaP(); const itens = [];
      while (i < linhas.length && /^\s*[*-]\s+/.test(linhas[i])) { itens.push(`<li>${inline(linhas[i].replace(/^\s*[*-]\s+/, ""))}</li>`); i++; }
      out.push(`<ul>${itens.join("")}</ul>`); continue;
    }
    if (/^\s*\d+\.\s+/.test(l)) {
      soltaP(); const itens = [];
      while (i < linhas.length && /^\s*\d+\.\s+/.test(linhas[i])) { itens.push(`<li>${inline(linhas[i].replace(/^\s*\d+\.\s+/, ""))}</li>`); i++; }
      out.push(`<ol>${itens.join("")}</ol>`); continue;
    }
    // parágrafo: duas folgas no fim da linha viram quebra
    paragrafo.push(inline(l.replace(/\s+$/, "")));
    i++;
  }
  soltaP();
  // a última linha em itálico (observação do CNPJ) vira nota de rodapé do documento
  return out.join("\n").replace(/<p><em>(Atualmente em fase[\s\S]*?)<\/em><\/p>\s*$/, '<p class="fim">$1</p>');
}

// ---- esqueleto comum
const simbolos = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<symbol id="logo" viewBox="-4 6 ${tracos.largura + 6} 80"><path class="lg-c" d="${tracos.clara}"/><path class="lg-j" d="${tracos.jud}"/></symbol>
<symbol id="i-seta" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></symbol>
</svg>`;

const topo = `<header class="site-top">
<a class="logo" href="/" aria-label="ClaraJud, início"><svg width="116" height="41" aria-hidden="true"><use href="#logo"/></svg></a>
<a class="lk" href="/"><span>Voltar ao site</span> <svg width="20" height="20" aria-hidden="true"><use href="#i-seta"/></svg></a>
</header>`;

const rodape = `<footer class="site-bot escuro">
<div class="in">
<p>ClaraJud é um sistema da CS Tech, de Cruzeiro/SP.</p>
<nav aria-label="Rodapé"><a href="/">Início</a><a href="/termos/">Termos de uso</a><a href="/privacidade/">Política de privacidade</a><a href="https://wa.me/${WHATS}" target="_blank" rel="noopener">WhatsApp</a></nav>
</div>
</footer>`;

const GUARDA = `document.documentElement.classList.add('js');try{if(self!==top&&top.location.origin!==location.origin)throw 0}catch(e){document.documentElement.classList.add('fora')}`;

function construir({ slug, titulo, descricao, corpo, scripts = [], conectar = false }) {
  const todos = [GUARDA, ...scripts];
  const hashes = todos.map((s) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`).join(" ");
  const csp = [
    "default-src 'none'",
    `script-src 'self' ${hashes}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${conectar ? " https://*.supabase.co" : ""}`,
    "frame-src 'none'", "base-uri 'self'", "form-action 'self'", "manifest-src 'self'", "upgrade-insecure-requests",
  ].join("; ");
  const endereco = `https://clarajud.com.br/${slug}/`;
  const tagsScripts = scripts.map((s) => `<script>${s}</script>`).join("\n");
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${descricao}">
<meta name="theme-color" content="#F6F3EA">
<link rel="canonical" href="${endereco}">
<link rel="preload" href="/assets/fontes/newsreader-titulo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fontes/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/paginas.css">
<link rel="icon" href="/icone.png">
<link rel="apple-touch-icon" href="/icone.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="ClaraJud">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descricao}">
<meta property="og:url" content="${endereco}">
<script>${GUARDA}</script>
</head>
<body>
${simbolos}
${topo}
${corpo}
${rodape}
${tagsScripts}
</body>
</html>
`;
}

function escrever(slug, html) {
  const dir = join(RAIZ, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  return `${slug}/index.html (${html.length} bytes)`;
}

// ---- páginas legais
const docLegal = (arquivo) => {
  const md = readFileSync(join(SRC, "legal", arquivo), "utf8");
  const corpoMd = md2html(md);
  return `<main class="doc">\n<a class="volta" href="/"><svg width="20" height="20" aria-hidden="true"><use href="#i-seta"/></svg> Voltar ao site</a>\n${corpoMd}\n</main>`;
};

const feitos = [];
feitos.push(escrever("termos", construir({
  slug: "termos",
  titulo: "Termos de Uso — ClaraJud",
  descricao: "Termos de uso da Calculadora de Rescisão Trabalhista Gratuita e das funcionalidades públicas do ClaraJud.",
  corpo: docLegal("termos.md"),
})));
feitos.push(escrever("privacidade", construir({
  slug: "privacidade",
  titulo: "Política de Privacidade — ClaraJud",
  descricao: "Como o ClaraJud, da CS Tech, trata dados pessoais na Calculadora de Rescisão Trabalhista e no site, conforme a LGPD.",
  corpo: docLegal("privacidade.md"),
})));

export { construir, escrever, md2html };
console.log("páginas:", feitos.join(" | "));
