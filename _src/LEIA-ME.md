# Site do ClaraJud

O GitHub Pages publica `index.html` e a pasta `assets`. Esta pasta `_src` guarda as peças que montam os dois e não aparece no site.

## Mudança do dia a dia

Abra `assets/config.js`. Ali ficam o banco de cadastros, a CBS e o IBS da calculadora, o link da agenda, o WhatsApp e o Google Analytics. Salvou, o site já usa o valor novo. Não precisa montar nada.

Nunca cole nesse arquivo a chave que começa com `sb_secret_`.

## Mudança de texto, preço ou visual

1. Edite o arquivo da peça, conforme a tabela abaixo.
2. Rode `node _src/montar.mjs` na raiz do projeto. Só precisa do Node, sem instalar mais nada.
3. Envie `index.html` e `assets/site.js` junto com o arquivo que você editou.

Se editar direto o `index.html`, a próxima montagem apaga a mudança.

| Quero mudar | Arquivo |
| --- | --- |
| Preços, itens dos planos, adicionais, formas de pagamento | `dados/planos.json` |
| Perguntas e respostas | `dados/duvidas.json` |
| Cores, fontes, espaços e tempos de animação | `estilos/tokens.css` |
| Botões, títulos, etiquetas e grade | `estilos/base.css` |
| Título e descrição no Google, imagem do link compartilhado | `pagina.mjs` |
| Uma seção | `componentes/<nome da seção>/` |

As perguntas e os preços também alimentam os dados que o Google lê, então mudam nos dois lugares de uma vez.

## As seções, na ordem da página

| Pasta | O que é |
| --- | --- |
| `Header` | Cabeçalho, menu do celular e fio de leitura |
| `HeroSection` | Abertura, com antes e agora e a calculadora curta |
| `ValueProposition` | O cliente assina, o trabalho fica esperando |
| `HowItWorks` | Os três passos |
| `ProductShowcase` | Tela do sistema. A aba Visualização roda sozinha |
| `BenefitsSection` | Quatro benefícios |
| `HonorariumCalculator` | Calculadora com CBS e IBS |
| `DocumentsSection` | Contrato de exemplo para assinar |
| `PricingSection` | Planos, comparação, pagamento e adicionais |
| `CredibilitySection` | O que a Clara não faz e quem está por trás |
| `FAQSection` | Dúvidas |
| `FinalCTA` | Chamada final e agenda |
| `Footer` | Rodapé e privacidade |
| `SignupDialog` | Formulário, grava na tabela `cadastros` do Supabase |
| `CustomCursor` | A luz que acompanha o mouse |
| `ScrollReveal` | Entrada das seções |
| `Analytics` | Aviso de cookies e métricas |

A conta da calculadora está em `fazerConta`, no arquivo `HonorariumCalculator.js`. A calculadora da abertura usa a mesma função. Não mude sem conferir com o contador.

## Ver antes de publicar

`node _src/montar.mjs --previa` cria `previa/index.html`, um arquivo único. Nele o cadastro não grava. Não envie a pasta `previa` para o GitHub.

## Segurança

A página diz ao navegador quais scripts e endereços ela usa, na linha `Content-Security-Policy`, e ele recusa o resto. A lista fica em `protecao`, no `pagina.mjs`. Se o site passar a usar um serviço novo, o endereço dele entra ali. O `montar.mjs` calcula sozinho a parte que muda.

O guarda em `.github/seguranca` confere cada envio.

## Fontes

Newsreader (títulos) e Manrope (textos), as duas com licença SIL Open Font 1.1. Os arquivos em `assets/fontes` são versões reduzidas, só com as letras do português, para a página abrir rápido.
