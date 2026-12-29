# Jogos O Liberal

Site estático com jogos para os leitores de O Liberal, no celular e no computador, apresentado pelo mascote LibBot.

| Jogo | Endereço | Renovação |
| --- | --- | --- |
| Rota do Açaí (corrida) | `/jogos/rota-do-acai/` | livre |
| Palavra do dia | `/jogos/palavra/` | diária |
| Sudoku, três níveis | `/jogos/sudoku/` | diária |
| Caça-palavras temático | `/jogos/caca-palavras/` | diária |
| Palavras cruzadas | `/jogos/cruzadas/` | diária |
| Voo do Guará | `/jogos/voo-do-guara/` | livre |
| Jogo da velha | `/jogos/jogo-da-velha/` | livre |

A página `/divulgar/` gera os QR Codes para o impresso.

## Rodar no computador

Não há instalação nem etapa de build. Na pasta do projeto:

```
python3 -m http.server 8000
```

Depois, abra `http://localhost:8000`.

## Onde mexer

- `config.js`: nome da plataforma, nome do jornal e endereço final.
- `comum/base.css`: cores e estilo geral.
- `comum/base.js`: data do desafio, sorteio do dia, sequência e compartilhamento.
- `jogos/palavra/palavras.js`: palavras que podem ser sorteadas. O modo de duas palavras abre em `/jogos/palavra/#2` e o de quatro em `/jogos/palavra/#4`.
- `jogos/caca-palavras/temas.js`: temas e palavras.
- `jogos/cruzadas/banco.js`: palavras e dicas das cruzadas. Depois de mexer, rode `node ferramentas/confere-cruzadas.mjs`, que aponta repetições, dicas que entregam a resposta e testa um ano de jogos.
- `jogos/voo-do-guara/jogo.js`: a constante `CFG` controla gravidade, velocidade e tamanho dos vãos.
- `jogos/rota-do-acai/index.html`: a constante `CFG` controla meta, velocidade, duração do dia, distância entre as fileiras de carros, curvas e subidas. As regras e a colisão também ficam nele. `cena3d.js` desenha a pista, o cenário, as luzes e as partículas; `veiculos3d.js` tem os modelos do Buggy e do trânsito, com o tamanho de cada um. As imagens dos céus ficam na pasta `img`.

## Como os desafios diários funcionam

O número da edição é contado a partir de `inicio`, em `config.js`, e serve de semente do sorteio. Assim, todos os leitores recebem o mesmo desafio sem precisar de servidor. Depois do lançamento, não mude `inicio` nem as listas de palavras: a ordem dos dias mudaria.

## Palavras impróprias

`comum/improprias.js` guarda, em código, as palavras que nunca podem aparecer. A Palavra do dia recusa essas tentativas, e o Caça-palavras impede que as letras de enchimento formem alguma delas, em qualquer direção. Palavras de duplo sentido podem ser tentadas pelo leitor, mas o jogo nunca as sorteia.

Depois de mexer em qualquer lista de palavras, rode `node ferramentas/confere-palavras.mjs`. Ele confere respostas, temas, cruzadas, dicas e três anos de grades. Para bloquear mais uma palavra: `node ferramentas/confere-palavras.mjs --bloquear palavra`.

## Ranking

`comum/ranking.js` guarda os 20 melhores da Rota do Açaí e do Voo do Guará, com nome de até 10 letras, no aparelho do leitor. Os nomes passam pelo filtro de palavras impróprias. Um ranking único para todos os leitores exige um banco de dados.

## Limitações atuais

- Sequências e recordes ficam só no aparelho do leitor. Ranking entre leitores exige servidor.
- As respostas estão no código da página, então um leitor curioso consegue vê-las.

## Créditos

- Lista de tentativas aceitas: `an-array-of-portuguese-words` (MIT).
- QR Code: `qrcode-generator`, de Kazuhiko Arase (MIT).
- Fontes: Lilita One e Nunito, via Google Fonts.

## Como os céus foram gerados

A pasta `ferramentas/ceu` tem o gerador das nuvens (C e Python). Ele não é usado pelo site: serve só para refazer as imagens com outra luz ou quantidade de nuvens.

## Biblioteca 3D da Rota do Açaí

A Rota do Açaí usa uma versão enxuta da biblioteca three.js (licença MIT), em `comum/vendor/three-rota.js`. Para refazer, em uma pasta temporária: `npm i three@0.170.0 esbuild`, copie `ferramentas/three/entrada.js` e rode `npx esbuild entrada.js --bundle --minify --format=iife --global-name=THREE --outfile=three-rota.js`.

## Imagem ao compartilhar

As páginas têm as marcas `og:` com o endereço completo `https://atnee.github.io/O-Liberal-Jogos/`. Se o site mudar de endereço, troque esse texto em `index.html` e em `jogos/*/index.html`, além de `url` em `config.js`.

## Marca

As logos e o LibBot ficam em `comum/marca` e pertencem ao Grupo O Liberal. O azul da marca é `#013a82`. As falas do LibBot na página inicial estão no fim de `index.html`, na lista `falas`.

## Expressões do LibBot

As versões `-festa`, `-triste` e `-pensando` em `comum/marca` foram feitas a partir da imagem original com `ferramentas/libbot/expressoes.py`, que muda só os olhos e a boca. Se o jornal enviar poses oficiais, basta trocar os arquivos mantendo os nomes.

## Antes de publicar uma mudança

Rode `python ferramentas/versao.py` na raiz do site. Ele marca os arquivos `.js` e `.css` com a versão do conteúdo, para o navegador do leitor não misturar uma página nova com um arquivo antigo.
