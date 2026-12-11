# Streamly

Site que mostra em qual dos streamings que a pessoa já assina está o filme ou a série que ela quer ver. O botão "assistir" abre o título no app oficial; o Streamly não transmite vídeo.

Projeto feito em grupo na disciplina de Empreendedorismo do curso de Sistemas de Informação (2026/2). O trabalho pedia um plano de negócios completo e um pitch; este repositório é o MVP que saiu desse plano.

MVP no ar: https://streamly-br.onrender.com (plano grátis do Render: sem visitas o site dorme e a primeira abertura leva uns 50 segundos).

## O que ele faz

- Busca filmes e séries por nome e explora por gênero e tipo (filmes, séries, animes).
- Mostra onde o título está no Brasil, separado em assinatura, aluguel e compra.
- A pessoa marca os streamings que assina e pode filtrar para ver só o que está neles.
- Conta grátis com Google ou e-mail e senha, ou uso sem conta.
- Listas "Quero ver" e "Já vi" salvas na conta, com nota pessoal de 1 a 10.
- Importa o `watchlist.csv` exportado do Letterboxd.
- Conta os cliques em "assistir" por título e serviço, sem guardar quem clicou, e exporta os dados de uso em CSV com usuários anonimizados (U1, U2...).

## Diferença para o JustWatch

O JustWatch é o concorrente direto: já mostra onde assistir no Brasil e filtra pelos serviços do usuário, de graça. O Streamly aposta em:

| | Streamly | JustWatch |
|---|---|---|
| Onde assistir no Brasil | Sim | Sim |
| Filtrar pelos serviços que assino | Sim | Sim |
| Importar lista do Letterboxd | Sim | Não encontrado (dez/2026) |
| Recomendar pelo gosto de usuários parecidos | Planejado (premium) | Não verificado |
| Mostrar quanto a pessoa gasta e em qual assinatura está cada título da lista | Planejado (premium) | Não |

A facilidade de uso também foi apontada como vantagem, mas o Streamly não foi comparado com o JustWatch nas mesmas tarefas, então isso continua como hipótese.

## Do plano de negócios ao MVP

1. **Problema.** Pesquisa online com 37 pessoas: 31 usam dois ou mais streamings pagos e 36 já se irritaram ao descobrir que um título não estava onde procuravam. A amostra é do círculo do grupo e não representa o mercado.
2. **Ideação.** Foram geradas 13 alternativas. Ficou a de reunir os catálogos dos serviços que a pessoa assina, porque responde direto à pergunta "onde está o título".
3. **Protótipo e teste.** Protótipo navegável com cerca de 33 títulos fixos, testado com 13 pessoas: 13 entenderam a proposta sem explicação e 10 não relataram dificuldade. Os pedidos mais comuns foram capas e mais títulos.
4. **MVP.** As mudanças vieram do teste: catálogo real por API, capas, seleção de vários serviços no cadastro, conta para salvar a lista. Funções simuladas no protótipo (assistente e progresso do que estou assistindo) saíram, porque os streamings não liberam esse dado.
5. **Modelo de receita.** Freemium: grátis com anúncios discretos e premium sem anúncios. Depois, comissão de afiliado quando alguém assina um streaming pelo link do Streamly.
6. **Custos.** Gasto em dinheiro até a entrega: R$ 0. A regra foi usar só planos gratuitos (API de catálogo, Firebase, Render) e só passar para um plano pago quando a receita cobrir esse custo.
7. **Hipóteses em aberto.** Se alguém paga pelo premium, quanto rende a comissão e se as pessoas preferem o Streamly ao JustWatch.

## Tecnologia

- **Back-end:** Node.js 22 + Express 5, servindo como intermediário da API de catálogo (a chave fica no servidor) e com cache para caber na cota gratuita.
- **Dados de onde assistir:** Streaming Availability API (plano grátis).
- **Front-end:** HTML, CSS e JavaScript puro, sem framework.
- **Conta e banco:** Firebase Authentication e Firestore, com regras de acesso em `firestore.rules`.
- **Testes:** `node --test` para a lógica pura (`lib.js`): formatação dos títulos, onde assistir, leitura do CSV do Letterboxd, validações e exportação.
- **Deploy:** Render (plano grátis).

Documentos do projeto: [escopo do MVP](docs/escopo.md) e [especificação técnica](docs/espec-tecnica.md).

## Rodar localmente

1. Copie `.env.example` para `.env` e preencha `SA_KEY` com a chave da Streaming Availability API.
2. `npm install` e `npm start`; abra http://localhost:3000.
3. `npm test` roda os testes (no PowerShell, `npm.cmd test`).

Para usar outro projeto Firebase: ative Google, E-mail/senha e Anônimo em Authentication, crie o Firestore, cole a configuração do app Web em `public/firebase-config.js` (essa configuração não é segredo) e publique `firestore.rules`.

`npm run export` gera os CSVs de uso em `export/`; precisa de `GOOGLE_APPLICATION_CREDENTIALS` apontando para uma conta de serviço com leitura no Firestore.
