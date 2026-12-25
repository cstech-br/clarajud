// Monta o site a partir dos componentes. Não precisa instalar nada: node _src/montar.mjs
// Saída: index.html (com o CSS dentro), assets/site.js e, com --previa, um arquivo único em previa/index.html.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

const SRC = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(SRC, "..");
const ler = (p) => readFileSync(join(SRC, p), "utf8");

// A ordem desta lista é a ordem da página.
const COMPONENTES = [
  "Analytics", "Header", "HeroSection", "ValueProposition", "HowItWorks", "ProductShowcase", "BenefitsSection",
  "HonorariumCalculator", "DocumentsSection", "PricingSection", "CredibilitySection", "FAQSection", "FinalCTA",
  "Footer", "SignupDialog", "CustomCursor", "ScrollReveal",
];

const dados = {
  planos: JSON.parse(ler("dados/planos.json")),
  duvidas: JSON.parse(ler("dados/duvidas.json")),
  tracos: JSON.parse(ler("dados/tracos.json")),
};

async function htmlDe(nome) {
  const base = join(SRC, "componentes", nome, nome);
  if (existsSync(base + ".mjs")) return (await import(pathToFileURL(base + ".mjs"))).default(dados);
  return existsSync(base + ".html") ? readFileSync(base + ".html", "utf8") : "";
}
const parte = (nome, ext) => {
  const p = join(SRC, "componentes", nome, `${nome}.${ext}`);
  return existsSync(p) ? readFileSync(p, "utf8") : "";
};

const enxugarCss = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").replace(/:\s+/g, ":").trim();
const enxugarJs = (s) =>
  s.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//")).join("\n");
const enxugarHtml = (s) => s.replace(/<!--(?!\[)[\s\S]*?-->/g, "").replace(/\n\s*\n/g, "\n").replace(/^[ \t]+/gm, "");

// valor e moeda nunca se separam no fim da linha, nem o “seu ok”
const juntar = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|R\$ (?=\d)|seu ok\b/g, (m) => (m[0] === "<" ? m : m.replace(" ", "\u00a0")));

const blocos = {};
for (const nome of COMPONENTES) blocos[nome] = await htmlDe(nome);

let pagina = (await import(pathToFileURL(join(SRC, "pagina.mjs")))).default(dados);
pagina = pagina.replace(/<!--@(\w+)-->/g, (_, nome) => {
  if (!(nome in blocos)) throw new Error(`Componente desconhecido: ${nome}`);
  return blocos[nome];
});

const css = enxugarCss([ler("estilos/tokens.css"), ler("estilos/base.css"), ...COMPONENTES.map((n) => parte(n, "css"))].join("\n"));
const js = "(()=>{\n'use strict';\n" + enxugarJs(ler("util.js")) + "\n" +
  COMPONENTES.map((n) => parte(n, "js")).filter(Boolean).map((s) => `{\n${enxugarJs(s)}\n}`).join("\n") + "\n})();\n";

let html = juntar(enxugarHtml(pagina)).replace("/*@css*/", () => css);
const digital = (c) => `'sha256-${createHash("sha256").update(c).digest("base64")}'`;
html = html.replace("@script", () => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => digital(m[1])).join(" "));
writeFileSync(join(RAIZ, "index.html"), html);
writeFileSync(join(RAIZ, "assets/site.js"), js);
console.log(`index.html ${(html.length / 1024).toFixed(1)} KB (CSS ${(css.length / 1024).toFixed(1)} KB), site.js ${(js.length / 1024).toFixed(1)} KB`);

if (process.argv.includes("--previa")) {
  // Arquivo único para aprovar antes de publicar. Aqui o cadastro não grava e a agenda abre em outra aba.
  const b64 = (p) => readFileSync(join(RAIZ, p)).toString("base64");
  const semFim = (s) => s.replace(/<\/script/g, "<\\/script");
  const ajuste = `{const c=window.CLARAJUD,f=window.fetch;c.AGENDA_URL=c.AGENDA_URL.replace('calendar.google.com/','calendar.google.com:443/');
window.fetch=(u,o)=>String(u).includes('/rest/v1/cadastros')?Promise.resolve(new Response(null,{status:201})):f(u,o);}`;
  const unico = html
    .replace(/url\((assets\/fontes\/[\w-]+\.woff2)\)/g, (_, p) => `url(data:font/woff2;base64,${b64(p)})`)
    .replace(/<link rel="preload"[^>]*>\n?/g, "")
    .replace(/<link rel="(icon|apple-touch-icon)"[^>]*>\n?/g, "")
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, "") // a prévia é um arquivo único e abre dentro de outra página
    .replace(/try\{if\(self!==top[\s\S]*?'fora'\)\}/, "")
    .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">')
    .replace("</title>", '</title>\n<meta name="claude:search" content="Prévia do novo site do ClaraJud, sistema de gestão para escritórios de advocacia. A página mostra um dia do sistema em uma tela animada, telas para clicar, calculadora de honorários com CBS, contrato de exemplo para assinar, planos e dúvidas. Visual editorial em marfim, preto e ocre, com títulos em serifa. Também chamada de landing page ou site institucional.">')
    .replace("</style>", '#rs::after{content:"Prévia: este envio não foi gravado. No site, ele cai no banco de cadastros.";display:block;margin-top:8px;font-size:14px;color:var(--ocre-texto)}</style>')
    .replace(/<script defer src="assets\/config\.js"><\/script>\n?/, () => `<script>${semFim(readFileSync(join(RAIZ, "assets/config.js"), "utf8"))}\n${ajuste}</script>\n`)
    .replace(/<script defer src="assets\/site\.js"><\/script>\n?/, "")
    .replace("</body>", () => `<script>${semFim(js)}</script>\n${existsSync(join(SRC, "previa-fim.html")) ? ler("previa-fim.html") : ""}</body>`);
  mkdirSync(join(RAIZ, "previa"), { recursive: true });
  writeFileSync(join(RAIZ, "previa/index.html"), unico);
  console.log(`previa/index.html ${(unico.length / 1024).toFixed(1)} KB`);
}
