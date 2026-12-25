// Guarda do site: confere tudo antes de publicar. Só precisa do Node, sem instalar nada.
//   node .github/seguranca/verificar.mjs                 confere
//   node .github/seguranca/verificar.mjs --arrumar       põe a proteção nas páginas novas do projeto
//   node .github/seguranca/verificar.mjs --saida _site   confere e monta a pasta que vai para o ar, já protegida
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, relative, dirname, basename, extname, sep } from "node:path";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = process.env.RAIZ || join(AQUI, "..", "..");
const arg = (n) => process.argv.includes(n), PUBLICANDO = arg("--saida"), ARRUMANDO = arg("--arrumar"), CI = !!process.env.GITHUB_ACTIONS;
const LISTA = join(process.env.LISTA || AQUI, "permitidos.json");
const OK = { scripts: [], estilos: [], fontes: [], conexoes: [], quadros: [], imagens: [], downloads: {}, revisado: {}, ...(existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, "utf8")) : {}) };

const achados = [];
let liberadas = new Set(); // linhas do arquivo atual com o comentário "guarda: ok"
const diz = (nivel, arq, linha, titulo, comoResolver, fixo) => { if (fixo || !liberadas.has(linha)) achados.push({ nivel, arq, linha, titulo, comoResolver }); };
const erro = (...a) => diz("ERRO", ...a), aviso = (...a) => diz("AVISO", ...a);
const grave = (arq, linha, titulo, comoResolver) => diz("ERRO", arq, linha, titulo, comoResolver, true); // este ninguém libera com comentário
const linhaDe = (t, i) => t.slice(0, i).split("\n").length;
const casa = (host, lista) => lista.some((p) => (p.startsWith("*.") ? host.endsWith(p.slice(1)) : host === p));
const sha = (tipo, c) => createHash(tipo).update(c).digest("base64");
const digital = (codigo) => `'sha256-${sha("sha256", codigo.replace(/\r\n?/g, "\n"))}'`;

// ---------- arquivos ----------
const PULA = new Set([".git", "node_modules", "_site", "previa"]);
const listar = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (PULA.has(e.name) ? [] : e.isDirectory() ? listar(join(d, e.name)) : e.isFile() ? [join(d, e.name)] : []));
const rel = (p, base = RAIZ) => relative(base, p).split(sep).join("/");
const interno = (r) => r.split("/").some((x) => x.startsWith("_") || x.startsWith(".")); // não vai para o ar
const TEXTO = /\.(m?js|html?|css|json|xml|txt|md|svg|csv|tsv|ya?ml|py|bat|cmd|ps1|vbs|sh|reg|sql|ini|toml|env|webmanifest)$/i;
const PROGRAMA = /\.(exe|msi|scr|com|dll|jar|apk|dmg|iso|hta|xlsm|docm|pptm|lnk)$/i;
const MAGIA = { png: ["89504e47"], jpg: ["ffd8ff"], jpeg: ["ffd8ff"], gif: ["47494638"], webp: ["52494646"], ico: ["00000100", "89504e47"], pdf: ["25504446"], zip: ["504b0304", "504b0506"], woff: ["774f4646"], woff2: ["774f4632"], mp3: ["494433", "fffb", "fff3", "fff2", "fffa"], ogg: ["4f676753"], wav: ["52494646"], xlsx: ["504b0304"], docx: ["504b0304"], pptx: ["504b0304"], wasm: ["0061736d"] };

function conferirArquivo(p, r) {
  const n = basename(r), b = readFileSync(p), ext = extname(n).slice(1).toLowerCase(), hash = createHash("sha256").update(b).digest("hex"), liberado = OK.downloads[r] === hash;
  const pedirLiberacao = (oq) => liberado || grave(r, 1, OK.downloads[r] ? "Este arquivo mudou desde que foi liberado." : oq, `Confira em virustotal.com. Se estiver limpo, ponha em permitidos.json, dentro de "downloads": "${r}": "${hash}"`);
  if (/^\.env(\.|$)/i.test(n) && !/example|exemplo/i.test(n)) grave(r, 1, "Arquivo .env não pode subir: ele guarda senhas e chaves.", "Apague do GitHub e troque todas as senhas que estavam nele, porque quem viu já copiou.");
  if (/\.(pem|key|p12|pfx|kdbx|keystore|jks|ovpn)$/i.test(n) || /^id_(rsa|ed25519)/.test(n) || /(service-?account|credenciais|credentials|client_secret).*\.json$/i.test(n)) grave(r, 1, "Isto parece uma chave ou credencial.", "Apague e gere outra no serviço de origem.");
  if (/\.(sqlite3?|db|mdb|bak|dump|old|swp|log)$|~$/i.test(n)) grave(r, 1, "Banco de dados, cópia antiga ou registro não deve ir para um site público.", "Apague este arquivo do repositório.");
  if (/\.(php\d?|phtml|aspx?|jsp|cgi|pl|rb)$/i.test(n)) grave(r, 1, "Este tipo de arquivo não roda aqui e mostra o código para todo mundo.", "Aqui só rodam HTML, CSS e JavaScript. O que precisa de servidor tem de ficar em outro lugar.");
  if (/\.(jpe?g|png|gif|webp|pdf|docx?|xlsx?|txt|mp3|mp4)\.[a-z0-9]{2,5}$/i.test(n)) grave(r, 1, "Nome com duas extensões, truque comum para disfarçar vírus.", "Renomeie com uma extensão só.");
  if (PROGRAMA.test(n)) pedirLiberacao("Programa para baixar precisa ser liberado antes.");
  if (MAGIA[ext] && b.length && !MAGIA[ext].some((m) => b.subarray(0, m.length / 2).toString("hex") === m)) grave(r, 1, `Diz que é .${ext}, mas o conteúdo não é.`, "Abra o arquivo original e salve de novo no formato certo.");
  if (/^(png|jpe?g|gif|webp|ico)$/.test(ext)) {
    if (/<\?php|<script[\s>]/i.test(b.toString("latin1"))) grave(r, 1, "Imagem com código escondido dentro.", "Não use este arquivo. Pegue a imagem de outra fonte.");
    if (temLugar(b)) erro(r, 1, "A foto guarda o endereço de onde foi tirada.", "Mande a foto para você mesma no WhatsApp e suba a que chegar, ou tire um print dela.");
  }
  if (ext === "pdf" && /\/(JavaScript|JS|Launch|EmbeddedFile)\b/.test(b.toString("latin1"))) grave(r, 1, "PDF com código ou arquivo escondido dentro.", "Abra no navegador, escolha imprimir e salve como PDF de novo.");
  if (/^(rar|7z)$/.test(ext)) pedirLiberacao("Não consigo olhar dentro deste tipo de arquivo.");
  if (/^(zip|xlsx|docx|pptx)$/.test(ext)) conferirPacote(b, r, pedirLiberacao);
  if (b.length > 25e6) aviso(r, 1, `Arquivo de ${(b.length / 1e6).toFixed(0)} MB deixa o site lento.`, "Comprima ou hospede em outro lugar.");
  if (!TEXTO.test(n)) return;
  const t = b.toString("utf8");
  segredos(t, r);
  if (ext === "svg" && /<script|\son[a-z]+\s*=|javascript:|<foreignObject/i.test(t)) grave(r, 1, "Imagem SVG com código dentro.", "Exporte de novo como SVG simples ou PNG.");
  if (/^(csv|tsv|txt|json|sql|md|js|html?)$/.test(ext) && !interno(r)) dadosDePessoas(t, r, /^(js|html?)$/.test(ext));
  if (/^(bat|cmd|ps1|vbs|sh|py|reg)$/.test(ext)) scriptParaBaixar(t, r);
}

function temLugar(b) { // foto de celular costuma guardar latitude e longitude
  if (b.includes("GPSLatitude")) return true;
  const i = b.indexOf("Exif\0\0", 0, "latin1"); if (i < 0) return false;
  try {
    const t = i + 6, le = b.toString("latin1", t, t + 2) === "II", u16 = (o) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o)), u32 = (o) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
    const campos = (d) => Array.from({ length: u16(d) }, (_, k) => d + 2 + 12 * k), gps = campos(t + u32(t + 4)).find((e) => u16(e) === 0x8825);
    return !!gps && campos(t + u32(gps + 8)).some((e) => u16(e) === 2 && u32(t + u32(e + 8) + 4) > 0);
  } catch { return false; }
}

function conferirPacote(b, r, pedirLiberacao) { // zip e arquivos do Office são pacotes
  const fim = b.lastIndexOf(Buffer.from("504b0506", "hex")); if (fim < 0) return;
  let o = b.readUInt32LE(fim + 16), soma = 0;
  try {
    for (let i = b.readUInt16LE(fim + 10); i > 0 && b.readUInt32LE(o) === 0x02014b50; i--) {
      const comprimido = b.readUInt16LE(o + 10), tam = b.readUInt32LE(o + 20), nl = b.readUInt16LE(o + 28), ini = b.readUInt32LE(o + 42), nome = b.toString("utf8", o + 46, o + 46 + nl);
      soma += b.readUInt32LE(o + 24);
      if (/(^|[\\/])\.\.([\\/]|$)|^[\\/]|^[a-z]:/i.test(nome)) grave(r, 1, "Pacote com caminho que escapa da pasta.", "Não use este arquivo.");
      if (/vbaProject\.bin$/i.test(nome)) pedirLiberacao("Documento com macro, que roda código no computador de quem abre.");
      if (PROGRAMA.test(nome) || /\.(rar|7z)$/i.test(nome)) pedirLiberacao(`Tem programa dentro do pacote (${basename(nome)}).`);
      if (/^\.env/i.test(basename(nome))) grave(r, 1, "Tem um arquivo .env dentro do pacote.", "Tire o .env, refaça o pacote e troque as senhas que estavam nele.");
      if (soma > 1e9) { grave(r, 1, "Pacote que cresce demais ao abrir e trava o computador.", "Não use este arquivo."); return; }
      if (TEXTO.test(nome) && tam < 2e7) {
        const s = b.subarray(ini + 30 + b.readUInt16LE(ini + 26) + b.readUInt16LE(ini + 28)).subarray(0, tam), t = (comprimido ? inflateRawSync(s, { maxOutputLength: 6e7 }) : s).toString("utf8");
        segredos(t, r, false, 1); if (!/\.(rels|js|css|html?)$/i.test(nome)) dadosDePessoas(t.replace(/<[^>]+>/g, " "), r);
        if (/\.(bat|cmd|ps1|vbs|sh|py|reg)$/i.test(nome)) scriptParaBaixar(t, r, 1);
      }
      o += 46 + nl + b.readUInt16LE(o + 30) + b.readUInt16LE(o + 32);
    }
  } catch { aviso(r, 1, "Não consegui abrir este pacote para conferir.", "Refaça o arquivo e suba de novo."); }
}

function dadosDePessoas(t, r, soAvisa) {
  const conta = (re) => new Set(t.match(re)).size, cpf = conta(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g), em = conta(/[\w.+-]+@(?![\w.-]*(example|exemplo|teste?)\b)[\w-]+\.[a-z.]{2,}/gi), proc = conta(/\b\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}\b/g);
  if (cpf >= 3 || em >= 10 || proc >= 5) (soAvisa ? aviso : erro)(r, 1, `Parece uma lista com dados de pessoas (${[cpf && cpf + " CPFs", em && em + " e-mails", proc && proc + " processos"].filter(Boolean).join(", ")}).`, "Dado de cliente não pode ficar em site público, por causa da LGPD. Troque por dados inventados.");
}

// ---------- senhas e chaves ----------
const SEGREDOS = [
  ["a chave secreta do Supabase", /sb_secret_[\w-]{8,}/g], ["uma chave de acesso total (JWT)", /eyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{10,}/g], ["uma chave de IA", /\bsk-(?:ant-|proj-|or-|svcacct-)?[A-Za-z0-9_-]{24,}|\bgsk_\w{30,}/g],
  ["uma chave do Google", /AIza[\w-]{30,}|GOCSPX-[\w-]{10,}/g], ["um token do GitHub", /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}/g], ["uma chave da Amazon", /\bAKIA[0-9A-Z]{16}\b/g],
  ["uma chave de pagamento", /(?:sk|rk)_live_\w{16,}|APP_USR-[\w-]{20,}/g], ["uma chave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g], ["o acesso ao banco com senha", /(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s"'<>:]+:[^\s"'<>@]+@/g],
  ["um webhook ou robô de mensagens", /discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+|xox[baprs]-[\w-]{10,}|\b\d{8,10}:AA[\w-]{30,}/g],
];
const publica = (chave) => { try { return JSON.parse(Buffer.from(chave.split(".")[1], "base64url").toString()).role === "anon"; } catch { return false; } }; // a chave "anon" do Supabase é feita para aparecer
function segredos(t, r, historico, linha) {
  for (const [nome, re] of SEGREDOS) for (const m of t.matchAll(re)) if (!publica(m[0]))
    grave(r, linha || (historico ? 1 : linhaDe(t, m.index)), `Aqui está ${nome}${historico ? ", em uma versão antiga" : ""} (${m[0].slice(0, 9)}…).`, "Troque a chave no serviço agora. Apagar o arquivo não resolve, porque o histórico do GitHub é público.");
}

// ---------- scripts para baixar ----------
const PERIGO = [
  [/(iwr|irm|Invoke-WebRequest|Invoke-RestMethod|DownloadString|curl|wget)[^\n]*\|\s*(iex|Invoke-Expression|bash|sh|python)|(iex|Invoke-Expression)[^\n]*(iwr|irm|DownloadString|Invoke-WebRequest)/i, "Baixa e executa código da internet sem conferir."],
  [/-e(nc|ncodedcommand)\s+[A-Za-z0-9+/=]{20,}|FromBase64String|(exec|eval)\([^\n]*(b64decode|decompress|fromhex)/i, "Tem código escondido."],
  [/rm\s+-rf\s+[/~](?:\s|$)|format\s+[c-z]:|(del|rd|rmdir)\s+\/s[^\n]*[c-z]:\\(\s|\*|$|windows|users)|rmtree\(\s*["'](\/|[c-z]:\\\\?)["']/i, "Pode apagar o computador de quem baixar."],
  [/vssadmin\s+delete|DisableRealtimeMonitoring|Add-MpPreference\s+-Exclusion|netsh\s+advfirewall\s+set[^\n]*off/i, "Desliga a proteção do Windows."], [/CurrentVersion\\Run\b|schtasks\s+\/create/i, "Se instala para abrir sozinho no Windows."],
];
function scriptParaBaixar(t, r, linha) {
  for (const [re, oq] of PERIGO) { const m = re.exec(t); if (m) grave(r, linha || linhaDe(t, m.index), oq, "Tire esse trecho. Antivírus e navegadores também vão bloquear o site por causa dele."); }
  const s = /\b(senha|password|passwd|pwd|token|api_?key)\s*=\s*["'][^"'\s]{4,}["']/i.exec(t); if (s) erro(r, linha || linhaDe(t, s.index), "Senha escrita dentro do script.", "Peça a senha na hora. Em Python, use getpass.getpass().");
  const q = /execute\(\s*(f["']|["'][^"'\n]*["']\s*(%|\+|\.format))/i.exec(t); if (q) erro(r, linha || linhaDe(t, q.index), "Consulta ao banco montada com texto digitado.", "Passe os valores separados: execute('... WHERE id = ?', (id,)).");
}

// ---------- JavaScript ----------
const DO_LINK = /location\s*\.\s*(hash|search|href)|URLSearchParams|document\.(referrer|URL)|window\.name\b|\b(e|ev|evt|event|msg)\.data\b/, DIGITADO = /(local|session)Storage|\bprompt\s*\(|\.value\b/;
const VELHAS = [[/jQuery (?:JavaScript Library )?v([123]\.[\d.]+)/, "jQuery", [3, 5, 0]], [/Bootstrap v([345]\.[\d.]+)/, "Bootstrap", [3, 4, 1]], [/AngularJS v(1\.[\d.]+)/, "AngularJS", [9, 0, 0]], [/DOMPurify ([\d.]+)/, "DOMPurify", [3, 1, 3]]];
function javascript(t, r, base = 0) {
  const ln = (i) => base + linhaDe(t, i), cada = (re, f) => { for (const m of t.matchAll(re)) f(m); };
  for (const [re, nome, min] of VELHAS) { const v = re.exec(t)?.[1].split(".").map(Number); if (v && (v[0] - min[0] || v[1] - min[1] || (v[2] || 0) - min[2]) < 0) aviso(r, base + 1, `${nome} ${v.join(".")} tem falha conhecida.`, "Troque pela versão mais nova."); }
  const pronta = /\.min\.m?js$/i.test(r) || (t.length > 3e4 && t.length / t.split("\n").length > 400); // biblioteca pronta: o navegador já barra o que for perigoso
  cada(/(?<![\w$.'"])(eval\s*\(|new\s+Function\s*\((?!\s*["']return this["'])|document\.write(ln)?\s*\()|\b(setTimeout|setInterval)\s*\(\s*["'`]/g, (m) => {
    if (/^\s*(\/\/|\*)/.test(t.slice(t.lastIndexOf("\n", m.index) + 1, m.index + 2))) return;
    (pronta ? aviso : erro)(r, ln(m.index), `"${m[0].trim()}" executa texto como código, e a proteção do navegador bloqueia.`, "Dá para fazer o mesmo sem isso. Peça ajuda para trocar.");
  });
  if (pronta) return;
  for (const c of cliquesNoJs(t)) if (!c.fixo || !PUBLICANDO) erro(r, ln(c.i), `Botão criado com ${c.k}= dentro do texto. A proteção do navegador bloqueia, e o botão não funciona.`, "Peça para trocar por addEventListener.");
  let soltos = 0; const temBanco = /supabase|firebase|\/rest\/v1\//i.test(t);
  cada(/\.(innerHTML|outerHTML|srcdoc)\s*\+?=(?!=)|\.insertAdjacentHTML\s*\(/g, (m) => {
    const c = t.slice(m.index, m.index + 1200).split(/;\s*\n|\n\s*\n/)[0], junta = /\$\{|["'`]\s*\+\s*\w/.test(c), limpa = /\b(esc|escapa\w*|escape\w*|sanitize|limpa\w*)\s*\(/i.test(c);
    if (limpa) return;
    if (DO_LINK.test(c)) erro(r, ln(m.index), "Texto que vem no link entra na página como código. Basta mandar um link malicioso para alguém.", "Use textContent no lugar de innerHTML.");
    else if (junta && temBanco) erro(r, ln(m.index), "Dado que veio do banco entra na página como código. Um cadastro malicioso ataca quem abrir a lista.", "Use textContent, ou passe cada valor por uma função que troca < por &lt;.");
    else if (DIGITADO.test(c)) aviso(r, ln(m.index), "Texto digitado entra na página como código.", "Use textContent no lugar de innerHTML.");
    else if (junta) soltos++;
  });
  if (soltos > (OK.revisado[r] || 0)) aviso(r, base + 1, `${soltos} trecho(s) montam a página com variável.`, `Confira se nenhum usa texto digitado. Depois, em permitidos.json, dentro de "revisado", ponha "${r}": ${soltos}`);
  cada(/addEventListener\s*\(\s*["'`]message["'`]|\bonmessage\s*=\s*(?!null)/g, (m) => !/\.origin\b/.test(t.slice(m.index, m.index + 700)) && !/new Worker|\bself\b|importScripts/.test(t) && erro(r, ln(m.index), "Aceita mensagem de qualquer site.", "Antes de usar a mensagem, confira: if (e.origin !== location.origin) return;"));
  cada(/api\.(openai|anthropic|groq|mistral|deepseek|cohere)\.(com|ai)|generativelanguage\.googleapis\.com|openrouter\.ai/g, (m) => grave(r, ln(m.index), "Chama a IA direto do navegador, então a chave fica visível para todo mundo.", "A chamada precisa sair de um servidor ou de uma função do Supabase, que guarda a chave."));
  const enigma = "Se for enigma de jogo, escreva // guarda: ok nessa linha.";
  cada(/\b(senha|password|passwd|pwd|pass)\w*["'`]?\s*[)\]]?(\s*\.\s*(value|trim\(\)|toLowerCase\(\)))*\s*={2,3}\s*["'`][^"'`]{3,}["'`]|\b(?:const|let|var)\s+\w*(senha|password|passwd|pwd)\w*\s*=\s*["'`][^"'`\s]{4,}["'`]/gi, (m) => erro(r, ln(m.index), "Senha escrita no código. Qualquer pessoa abre o código e lê.", "Login de verdade precisa de servidor. " + enigma));
  cada(/\b(pin|codigo|código|token|otp)\w*(\s*\.\s*value)?(\s*\.\s*trim\(\))?\s*={2,3}\s*["'`][^"'`]{3,}["'`]/gi, (m) => aviso(r, ln(m.index), "Código secreto conferido no navegador, onde qualquer pessoa lê.", "Se protege algo de verdade, tem de ser conferido no servidor. " + enigma));
  cada(/\b(isAdmin|ehAdmin|perfil|role|cargo)\b["']?\s*(:|={1,3})\s*(["'`]admin|true)/gi, (m) => aviso(r, ln(m.index), "Quem é administrador está sendo decidido no navegador.", "A pessoa consegue mudar isso. Quem decide tem de ser o banco ou o servidor."));
  cada(/\b(cupom|coupon)\w*(\s*\.\s*value)?\s*={2,3}\s*["'`]|\b(mercadopago|pagseguro|stripe|pagarme)\b/gi, (m) => aviso(r, ln(m.index), "Cupom ou pagamento decidido no navegador.", "Preço, cupom e confirmação de pagamento têm de ser conferidos no servidor."));
  cada(/(SELECT\s[^"'`\n]*\sFROM|INSERT\s+INTO|DELETE\s+FROM|UPDATE\s+\w+\s+SET)\b[^\n]*(["']\s*\+\s*\w|\$\{)/g, (m) => erro(r, ln(m.index), "Consulta ao banco montada com texto digitado.", "Quem usa a página consegue mudar a consulta. Use os filtros da biblioteca do banco."));
  cada(/\b(fetch|sendBeacon|open|WebSocket|EventSource|importScripts|import|from|Audio)\s*\(?\s*(?:["']\w+["']\s*,\s*)?["'`](https?|wss?):\/\/([^/"'`$?]+)/g, (m) => {
    const [, usa, prot, h] = m; if (/^(import|from|importScripts)$/.test(usa)) return casa(h, OK.scripts) || erro(r, ln(m.index), `Carrega código de ${h}, que pode mudar sem você saber.`, "Baixe o arquivo e suba junto com o seu, na mesma pasta.");
    if (/^(http|ws)$/.test(prot)) return erro(r, ln(m.index), `Fala com ${h} sem cadeado (http).`, "Troque para https.");
    if (usa === "open" ? /window\s*\.\s*$/.test(t.slice(0, m.index)) : usa === "Audio") return; // abrir outra aba pode
    casa(h, OK.conexoes) || erro(r, ln(m.index), `Troca dados com ${h}, que não está na lista.`, 'Se é de confiança, ponha em permitidos.json, dentro de "conexoes".');
  });
  cada(/(local|session)Storage\.setItem\([^)]*(senha|password|cpf|cartao|cartão)/gi, (m) => aviso(r, ln(m.index), "Guarda dado sensível no navegador.", "Em computador compartilhado, a próxima pessoa consegue ver. Guarde no servidor."));
}

// ---------- páginas ----------
const reScript = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, reTag = /<([a-z][\w-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?|\s*\/)*)\s*>/gi, reAtr = /([^\s"'>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
const executavel = (a) => !/type\s*=\s*["']?(application\/(ld\+)?json|text\/(template|x-|plain|html)|importmap|speculationrules)/i.test(a);
const cspDe = (t) => /<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*content="([^"]*)"/i.exec(t)?.[1];
const texto = (v) => v.replace(/&(?:#x([\da-f]+)|#(\d+)|(quot|apos|amp|lt|gt));/gi, (m, h, d, n) => (h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(+d) : { quot: '"', apos: "'", amp: "&", lt: "<", gt: ">" }[n.toLowerCase()]));
const branco = (m) => m.replace(/[^\n]/g, " "), semCodigo = (t) => t.replace(reScript, branco).replace(/<style[\s\S]*?<\/style\s*>|<!--[\s\S]*?-->/gi, branco);
const etiquetas = (t) => [...semCodigo(t).matchAll(reTag)].map((m) => ({ nome: m[1].toLowerCase(), atr: Object.fromEntries([...m[2].matchAll(reAtr)].map((x) => [x[1].toLowerCase(), texto(x[2] ?? x[3] ?? x[4] ?? "")])), cru: m[0], linha: linhaDe(t, m.index) }));
const hostDe = (u) => /^\s*(?:https?:)?\/\/([^/?#]+)/i.exec(u || "")?.[1];
const CDN = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/, comVersao = (u) => /[@/]v?\d+\.\d+\.\d+/.test(u);
// botão com onclick: o que é fixo dá para autorizar um por um; o que muda sozinho, não
const cliques = (t) => ({ html: etiquetas(t).flatMap((e) => Object.entries(e.atr).filter(([k]) => /^on[a-z]+$/.test(k)).map(([k, v]) => ({ k, v, linha: e.linha }))), js: [...t.matchAll(reScript)].map((m) => m[2]) });
const cliquesNoJs = (js) => [...js.matchAll(/<[a-z][^<>]*?\s(on[a-z]+)\s*=\s*(\\?["'])([^\n]*?)\2/gi)].map((m) => ({ k: m[1], v: m[3], fixo: !/\$\{|["'`]\s*\+|\\/.test(m[3]), i: m.index }));

function pagina(t, r) {
  const csp = cspDe(t), jaVaiProteger = !csp && PUBLICANDO, d = csp ? Object.fromEntries(csp.split(";").map((x) => x.trim().split(/\s+/)).filter((x) => x[0]).map(([k, ...v]) => [k, v])) : {}, s = d["script-src"] || d["default-src"] || ["*"];
  const pode = (codigo) => jaVaiProteger || s.includes(digital(codigo));
  for (const c of cliques(t).html) if (!pode(c.v)) erro(r, c.linha, `Código dentro da etiqueta (${c.k}=). A proteção do navegador bloqueia, e o botão para de funcionar.`, "Passe para o arquivo .js, com addEventListener.");
  for (const e of etiquetas(t)) {
    const a = e.atr, u = a.src || a.href || a.action || a.data, h = hostDe(u), l = e.linha;
    if (/^\s*(javascript|vbscript|data:text\/html)/i.test((u || "").replace(/[\s\x00-\x1f]/g, "")) && !/^javascript:\s*(void\(?\s*0?\s*\)?)?;?$/i.test(u)) erro(r, l, "Link que executa código.", "Troque por um botão com addEventListener.");
    if (e.nome === "base" && h) erro(r, l, "Manda todos os links da página para outro site.", "Apague a etiqueta <base>.");
    if (e.nome === "a" && a.target === "_blank" && h && !/noopener|noreferrer/.test(a.rel || "") && /opener/.test(a.rel || "")) aviso(r, l, "Link que abre outra aba sem proteção.", 'Troque por rel="noopener".');
    if (e.nome === "meta" && /refresh/i.test(a["http-equiv"] || "") && hostDe(/url\s*=\s*['"]?([^'"]+)/i.exec(a.content || "")?.[1])) erro(r, l, "Manda a pessoa para outro site sem avisar.", "Troque por um link normal.");
    if (!h || e.nome === "a" || e.nome === "script" || /canonical|alternate|author|\bme\b|preconnect|dns-prefetch|license/i.test(a.rel || "")) continue;
    if (/^http:/i.test(u)) erro(r, l, `Carrega ${h} sem cadeado (http).`, "Troque para https.");
    else if (e.nome === "link" && /stylesheet|preload/i.test(a.rel || "")) { if (h === "fonts.googleapis.com") aviso(r, l, "As letras vêm do Google, que fica sabendo quem abriu a página.", "Dá para baixar as letras e subir junto."); else if (!casa(h, OK.estilos) && !(CDN.test(h) && comVersao(u))) erro(r, l, `Carrega o visual de ${h}, que pode mudar sem você saber.`, "Baixe o arquivo e suba junto com o seu."); }
    else if (/^(iframe|embed|object)$/.test(e.nome) && !casa(h, OK.quadros)) erro(r, l, `Mostra outro site (${h}) dentro da página.`, 'Se é de confiança, ponha em permitidos.json, dentro de "quadros".');
    else if (e.nome === "form") erro(r, l, `Formulário manda os dados para ${h}.`, "Aqui o formulário precisa gravar no Supabase, como o da ClaraJud.");
    else if (/^(img|source|video|audio|image|input)$/.test(e.nome) && !casa(h, OK.imagens)) erro(r, l, `Usa imagem ou som de ${h}. Se o arquivo sumir ou mudar lá, muda aqui.`, "Baixe o arquivo e suba junto com o seu.");
  }
  if (/<input[^>]+type=["']?password/i.test(semCodigo(t)) && !/supabase|firebase/i.test(t)) aviso(r, 1, "Página com campo de senha.", "Se quem confere a senha é a própria página, ela não protege nada. Quem confere tem de ser um servidor.");
  for (const m of t.matchAll(reScript)) {
    const a = Object.fromEntries([...m[1].matchAll(reAtr)].map((x) => [x[1].toLowerCase(), x[2] ?? x[3] ?? x[4]])), h = hostDe(a.src), l = linhaDe(t, m.index);
    if (h) {
      if (/^http:/i.test(a.src)) erro(r, l, `Carrega código de ${h} sem cadeado (http).`, "Troque para https.");
      else if (casa(h, OK.scripts)) continue;
      else if (!CDN.test(h)) erro(r, l, `Carrega código de ${h}, que pode mudar sem você saber.`, "Baixe o arquivo e suba junto com o seu, na mesma pasta.");
      else if (!comVersao(a.src)) erro(r, l, `Carrega código de ${h} sem dizer a versão exata, então ele muda sozinho.`, "Ponha a versão no endereço, como @3.80.1, ou baixe o arquivo e suba junto.");
      else if (!a.integrity && !jaVaiProteger) erro(r, l, `Carrega código de ${h} sem conferir se foi trocado.`, "Rode com --arrumar, ou baixe o arquivo e suba junto.");
    } else if (!a.src && executavel(m[1]) && m[2].trim()) {
      javascript(m[2], r, l - 1);
      if (csp && !pode(m[2])) erro(r, l, "Este script está dentro da página e o navegador vai bloquear.", "Passe para um arquivo .js, ou apague a linha Content-Security-Policy para o guarda refazer.");
    }
  }
  if (!csp && !jaVaiProteger) erro(r, 1, "Página sem a proteção do navegador.", "Ligue a publicação pelo guarda (no GitHub: Settings, Pages, Source, GitHub Actions), que ele protege sozinho. Ou rode: node .github/seguranca/verificar.mjs --arrumar");
  if (csp && (s.some((v) => /^('unsafe-eval'|\*|https?:|data:|blob:)$/.test(v)) || (s.includes("'unsafe-inline'") && !s.some((v) => /^'(sha|nonce)/.test(v))))) erro(r, 1, "A proteção do navegador está frouxa: deixa rodar qualquer script.", "Apague a linha Content-Security-Policy e deixe o guarda refazer.");
}

// ---------- proteger: só roda o que é seu ----------
async function politica(t, pasta) {
  const chama = [...t.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]).filter((x) => !hostDe(x)).map((x) => (x[0] === "/" ? join(RAIZ, x) : join(pasta, x)).split(/[?#]/)[0]);
  const meus = [...new Set([...chama, ...(pasta === RAIZ ? [] : listar(pasta).filter((f) => /\.m?js$/.test(f)))])].filter((f) => existsSync(f)).map((f) => readFileSync(f, "utf8")), tudo = [t, ...meus].join("\n");
  const usa = (lista) => lista.filter((h) => tudo.includes(h.replace("*.", ""))).map((h) => "https://" + h), ga = /googletagmanager\.com/.test(tudo) ? OK.conexoes.filter((h) => /google/.test(h)).map((h) => "https://" + h) : [];
  const deFora = (re) => [...t.matchAll(re)].map((m) => m[1].split(/[?#]/)[0]).filter((u) => CDN.test(hostDe(u) || "") && comVersao(u)), libs = deFora(/<script\b[^>]*\ssrc\s*=\s*["']?(https:[^"'\s>]+)/gi), css = deFora(/<link\b[^>]*\shref\s*=\s*["']?(https:[^"'\s>]+)/gi);
  const dentro = PUBLICANDO ? [...t.matchAll(reScript)].filter((m) => !/\ssrc\s*=/.test(m[1]) && executavel(m[1]) && m[2].trim()).map((m) => digital(m[2])) : [];
  const botoes = PUBLICANDO ? [...cliques(t).html.map((c) => c.v), ...cliquesNoJs(tudo).filter((c) => c.fixo).flatMap((c) => [c.v, texto(c.v)])].map(digital) : [];
  const wasm = pasta !== RAIZ && listar(pasta).some((f) => f.endsWith(".wasm")) ? ["'wasm-unsafe-eval'"] : [], letras = tudo.includes("fonts.googleapis.com");
  const linhas = [
    ["default-src", "'none'"], ["script-src", "'self'", ...wasm, ...new Set(dentro), ...(botoes.length ? ["'unsafe-hashes'", ...new Set(botoes)] : []), ...usa(OK.scripts), ...libs], ["style-src", "'self'", "'unsafe-inline'", ...usa(OK.estilos), ...css, ...(letras ? ["https://fonts.googleapis.com"] : [])],
    ["img-src", "'self'", "data:", "blob:", ...ga, ...usa(OK.imagens)], ["media-src", "'self'", "data:", "blob:", ...usa(OK.imagens)], ["font-src", "'self'", "data:", ...usa(OK.fontes), ...css.map((u) => "https://" + hostDe(u)), ...(letras ? ["https://fonts.gstatic.com"] : [])],
    ["connect-src", "'self'", "data:", "blob:", ...new Set([...ga, ...usa(OK.conexoes)])], ["frame-src", "'self'", ...usa(OK.quadros)], ["worker-src", "'self'", "blob:"], ["manifest-src", "'self'"], ["base-uri", "'self'"], ["form-action", "'self'"], ["upgrade-insecure-requests"],
  ];
  return linhas.map((x) => [...new Set(x)].join(" ")).join("; ");
}

async function lacrar(t, r) { // biblioteca de fora: anota a impressão digital, e o navegador recusa se alguém trocar o arquivo
  for (const m of [...t.matchAll(/<(script|link)\b[^>]*\s(?:src|href)\s*=\s*["']?(https:[^"'\s>]+)["']?[^>]*>/gi)]) {
    if (!CDN.test(hostDe(m[2])) || !comVersao(m[2]) || /\sintegrity\s*=/i.test(m[0]) || (m[1].toLowerCase() === "link" && !/stylesheet/i.test(m[0]))) continue;
    try {
      const resp = await fetch(m[2], { signal: AbortSignal.timeout(20000) }); if (!resp.ok) throw new Error(resp.status);
      t = t.replace(m[0], m[0].replace(/\s*\/?>$/, ` integrity="sha384-${sha("sha384", Buffer.from(await resp.arrayBuffer()))}" crossorigin="anonymous">`).replace(/(\scrossorigin(?:="[^"]*")?)(?=[\s\S]*\scrossorigin="anonymous">$)/i, ""));
    } catch (e) { erro(r, linhaDe(t, m.index), `Não consegui conferir ${m[2]} (${e.message}).`, "Baixe o arquivo e suba junto com o seu."); }
  }
  return t;
}

async function proteger(p, base) {
  let t = readFileSync(p, "utf8"); if (cspDe(t)) return;
  const r = rel(p, base), pasta = dirname(p), origem = join(RAIZ, dirname(r)), nome = basename(p).replace(/\.html?$/i, "") === "index" ? "pagina" : basename(p).replace(/\.html?$/i, ""), feito = ["proteção do navegador"]; let n = 0;
  t = await lacrar(t, r);
  if (!PUBLICANDO) t = t.replace(reScript, (m, a, c) => { // no projeto, o script vai para um arquivo, e editar não quebra a proteção
    if (/\ssrc\s*=/.test(a) || !executavel(a) || !c.trim()) return m;
    let f; do { f = `${nome}${n++ ? "-" + n : ""}.js`; } while (existsSync(join(pasta, f)));
    writeFileSync(join(pasta, f), c.replace(/^\r?\n/, "")); feito.push(f); return `<script src="${f}"${a}></script>`;
  });
  const mold = existsSync(join(RAIZ, "assets", "moldura.js")) ? `<script defer src="${"../".repeat(r.split("/").length - 1)}assets/moldura.js"></script>\n` : "";
  const meta = `<meta http-equiv="Content-Security-Policy" content="${await politica(t, origem)}">\n<meta name="referrer" content="strict-origin-when-cross-origin">\n${/moldura\.js/.test(t) ? "" : mold}`;
  t = /<meta[^>]+charset[^>]*>/i.test(t) ? t.replace(/(<meta[^>]+charset[^>]*>)\s*?\n?/i, (m, c) => c + "\n" + meta) : /<head[^>]*>/i.test(t) ? t.replace(/(<head[^>]*>)/i, (m) => m + "\n" + meta) : /<html[^>]*>/i.test(t) ? t.replace(/(<html[^>]*>)/i, (m) => `${m}\n<head>\n${meta}</head>`) : t.replace(/^(\s*<!doctype[^>]*>)?/i, (m) => m + "\n" + meta);
  writeFileSync(p, t); console.log(`protegi ${r}: ${feito.join(", ")}`);
}

// ---------- roda ----------
const minha = (r) => r.startsWith(".github/"), ehPagina = (r) => /\.html?$/i.test(r) && !interno(r);
if (ARRUMANDO) for (const p of listar(RAIZ)) if (ehPagina(rel(p))) await proteger(p, RAIZ);
const arqs = listar(RAIZ).filter((p) => !minha(rel(p)));
for (const p of arqs) {
  const r = rel(p); liberadas = new Set(); if (statSync(p).size > 95e6) { erro(r, 1, "Arquivo grande demais para o GitHub.", "Comprima ou hospede em outro lugar."); continue; }
  if (/\.(m?js|html?|py)$/i.test(r)) readFileSync(p, "utf8").split("\n").forEach((l, i) => /guarda:\s*ok/i.test(l) && (liberadas.add(i + 1), /^\s*(\/\/|\/\*|#|<!--)/.test(l) && liberadas.add(i + 2)));
  conferirArquivo(p, r);
  if (interno(r)) continue;
  if (/\.html?$/i.test(r)) pagina(readFileSync(p, "utf8"), r); else if (/\.m?js$/i.test(r)) javascript(readFileSync(p, "utf8"), r);
}
try { // versões antigas também são públicas
  const hist = execFileSync("git", ["-C", RAIZ, "log", "--all", "-p", "--no-color", "--format=", "--", ".", ":(exclude).github"], { maxBuffer: 5e8, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8");
  const antes = achados.length, chave = (a) => /\((.*?)…\)/.exec(a.titulo)?.[1]; segredos(hist.split("\n").filter((l) => l[0] === "+" || l[0] === "-").join("\n"), "histórico do GitHub", true);
  const novos = achados.splice(antes); for (const a of novos) if (!achados.some((x) => chave(x) && chave(x) === chave(a))) achados.push(a);
} catch { /* sem git por perto */ }

let publicados = 0;
if (PUBLICANDO && !achados.some((a) => a.nivel === "ERRO")) { // só vai para o ar o que é do site
  const saida = join(RAIZ, process.argv[process.argv.indexOf("--saida") + 1]); rmSync(saida, { recursive: true, force: true });
  for (const p of arqs) { const r = rel(p); if (interno(r) || /^(README|LEIA-?ME)/i.test(basename(r))) continue; mkdirSync(dirname(join(saida, r)), { recursive: true }); copyFileSync(p, join(saida, r)); publicados++; }
  liberadas = new Set(); for (const p of listar(saida)) if (/\.html?$/i.test(p)) await proteger(p, saida);
}

const erros = achados.filter((a) => a.nivel === "ERRO"), avisos = achados.filter((a) => a.nivel === "AVISO");
for (const a of [...erros, ...avisos]) {
  console.log(`${a.nivel}  ${a.arq}:${a.linha}\n       ${a.titulo}\n       Como resolver: ${a.comoResolver}`);
  if (CI) console.log(`::${a.nivel === "ERRO" ? "error" : "warning"} file=${a.arq.replace(/[,:%\r\n]/g, " ")},line=${a.linha}::${(a.titulo + " " + a.comoResolver).replace(/%/g, "%25").replace(/\r?\n/g, " ")}`);
}
const fim = erros.length ? `${erros.length} problema(s) para resolver antes de publicar.` : `Tudo certo: ${arqs.length} arquivos conferidos${avisos.length ? `, ${avisos.length} aviso(s)` : ""}${publicados ? `, ${publicados} prontos para o ar` : ""}.`;
console.log("\n" + fim);
const celula = (x) => String(x).replace(/[|\r\n]/g, " ").replace(/[<>]/g, (c) => ({ "<": "&lt;", ">": "&gt;" }[c]));
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${erros.length ? "Não passou" : "Passou"}\n\n${fim}\n\n${achados.length ? "| | Onde | O que é | Como resolver |\n|---|---|---|---|\n" + [...erros, ...avisos].map((a) => `| ${a.nivel === "ERRO" ? "Erro" : "Aviso"} | ${celula(a.arq)}:${a.linha} | ${celula(a.titulo)} | ${celula(a.comoResolver)} |`).join("\n") : ""}\n`, { flag: "a" });
process.exitCode = erros.length ? 1 : 0;
