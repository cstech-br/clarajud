# Guarda do site

Confere cada arquivo que sobe para este projeto. O resultado aparece na aba **Actions** do GitHub: verde passou, vermelho tem problema. No vermelho, ele diz o arquivo, a linha e como resolver, e o GitHub manda um e-mail para quem enviou.

## Como subir uma página nova

1. Crie uma pasta só dele, como `material/` ou `campanha/`.
2. Ponha a página com o nome `index.html` e, junto, tudo o que ela usa: imagens, sons e bibliotecas.
3. Envie para o GitHub e espere o sinal verde.

O endereço fica `clarajud.com.br/material/`.

Pasta que começa com `_` ou com `.` não vai para o ar. Mesmo assim qualquer pessoa consegue ver, porque o projeto é público.

## Ligar o bloqueio

No GitHub, abra **Settings**, **Pages** e, em **Source**, escolha **GitHub Actions**. Depois abra **Actions**, **Guarda do site**, **Run workflow**.

A partir daí só vai para o ar o que passou. As páginas novas também ganham a proteção do navegador sozinhas. Antes disso, o guarda avisa, mas não impede.

## O que ele barra

- Senha, chave de API, arquivo `.env` e chave antiga que ficou no histórico
- Arquivo disfarçado, como foto que é programa, planilha com macro e pacote com vírus dentro
- Planilha ou lista com CPF, e-mail ou número de processo de verdade
- Foto que guarda o endereço de onde foi tirada
- Página que roda o que a pessoa digita ou o que vem no link
- Código de outro site, que pode mudar sem você saber
- Script para baixar que apaga arquivos ou esconde o que faz

## O que não pode ser feito só com HTML e JavaScript

Tudo que roda no navegador a pessoa consegue ler e mudar. Por isso, nada disto pode ser decidido na página:

- login, senha e quem é administrador
- preço, cupom, desconto e pagamento
- dados de cliente
- conversa com IA, porque a chave ficaria à mostra

Um sistema com qualquer um desses itens precisa de servidor ou de um banco com regras de acesso, e de um endereço separado, como `app.clarajud.com.br`.

## Liberar uma exceção

Tudo fica em `permitidos.json`:

- `downloads`: programas para baixar, cada um com a sua impressão digital. O guarda mostra a linha pronta. Antes, confira o arquivo em virustotal.com.
- `conexoes`: sites com que as páginas podem trocar dados.
- `quadros`: sites que podem aparecer dentro das páginas.
- `revisado`: quantos trechos que montam a página com variável já foram conferidos.

Se for de propósito, como a senha de um enigma de jogo, escreva `// guarda: ok` na linha. Isso não libera chave, senha de banco nem arquivo disfarçado.

## Rodar no computador

```
node .github/seguranca/verificar.mjs             confere
node .github/seguranca/verificar.mjs --arrumar   põe a proteção nas páginas novas
```
