# Streamly MVP: especificação técnica

Escopo funcional aprovado: `docs/escopo.md`. Não acrescentar nada além dele.

## Peças

- `server.js` (Express, já existe): serve `public/` e faz proxy da Streaming Availability API. A chave fica só no servidor (`SA_KEY` no `.env`). Cache em memória por URL (6 h) para caber em 1.000 consultas/mês.
- `lib.js`: funções puras em ESM, **sem imports do Node**, para rodar no servidor e no navegador (servido em `/lib.js`). Toda regra testável fica aqui.
- `public/index.html`: a tela. Login pelo Firebase Auth (Google, e-mail/senha e anônimo para quem entra sem conta) e dados do usuário (SDK modular pelo CDN `https://www.gstatic.com/firebasejs/10.12.2/...`). Configuração web do Firebase em `public/firebase-config.js` (arquivo com placeholders; não é segredo).
- `firestore.rules`: regras do banco.
- `scripts/export-csv.js`: exporta os dados de uso em CSV com `firebase-admin` (devDependency), credencial por `GOOGLE_APPLICATION_CREDENTIALS`.
- Testes: `node --test` (já configurado). Nada de framework novo.

## API de catálogo (conferido na documentação em 08/12/2026)

- Base `https://api.movieofthenight.com/v4`, header `X-API-Key: <SA_KEY>`.
- `GET /shows/search/title?title=&country=br&show_type=movie|series&series_granularity=show&output_language=en` → array de shows (até 20).
- `GET /shows/search/filters?country=br&catalogs=netflix,prime&genres=action&show_type=movie&order_by=popularity_1week&series_granularity=show` → `{ shows: [...], hasMore, nextCursor }`. Com gênero escolhido na grade das abas: `order_by=rating&order_direction=desc`.
- `GET /shows/{id}?country=br&series_granularity=show` → show. `id` aceita o id da API, IMDb (`tt...`) ou TMDB.
- `GET /genres` → `[{ id, name }]`. `GET /countries/br` → `{ services: [{ id, name, imageSet: { lightThemeImage, ... } }] }`.
- Show: `id, imdbId, showType ('movie'|'series'), title, overview, releaseYear | firstAirYear, genres [{id,name}], rating (0–100, média de notas de vários sites), runtime, imageSet.verticalPoster.w240, streamingOptions.br: [option]`.
- Option: `{ service: { id, name, imageSet }, type: 'subscription'|'free'|'rent'|'buy'|'addon', link, price?: { formatted }, addon?: { name } }`.
- Erros: 429 = cota esgotada; 404 = não encontrado.
- `output_language`: `pt` não é aceito (testado em 08/12/2026, erro 400). Títulos e sinopses vêm em inglês.

## lib.js (funções e regras)

- `toCard(show)` → `{ id, imdbId, type, title, year, poster|null, backdrop|null, rating (0–10 com 1 casa)|null, genres, overview, runtime }`.
- `whereToWatch(show, country='br')` → `{ status: 'assinatura'|'aluguel'|'indisponivel', stream: [], rent: [], buy: [] }`. `subscription`, `free` e `addon` vão para `stream`. Item: `{ serviceId, name, link, logo, price|null, addon|null }`. Sem repetir serviço dentro da mesma lista. `status` = assinatura se houver stream; aluguel se só rent/buy; senão indisponivel.
- `apiError(status)` → 429 ⇒ `{ status: 503, message: 'Catálogo fora do ar no momento. Tente mais tarde.' }`; 404 ⇒ `{ status: 404, message: 'Filme não encontrado (404)' }`; outros ⇒ `{ status: 502, message: 'Não deu pra consultar o catálogo agora. Tente de novo.' }`.
- `favoriteGenre(jaVi)` → gênero `{ id, name }` mais frequente entre itens com nota ≥ 7 e gêneros; empate pela primeira ocorrência em `Object.values`; sem itens válidos retorna `null`. `authError(code)` traduz erros do Firebase Auth para mensagens em português.
- `parseLetterboxdCsv(text)` → `[{ name, year|null }]`. Aceita BOM, CRLF, campos entre aspas com vírgula e aspas duplas escapadas. Cabeçalho do Letterboxd: `Date,Name,Year,Letterboxd URI`. Sem coluna `Name` ⇒ lança erro com mensagem em português. Ignora linhas vazias. Limite de 2.000 linhas.
- `pickMatch(results, { name, year })` → o show cujo título bate (sem acento/maiúscula) e ano igual; sem ano, o primeiro de título igual; senão `null`.
- `toCsv(rows, columns)` → texto com BOM, separador `;` (Excel em português), aspas quando preciso, `\r\n`.
- `anonymize(ids)` → `Map` id → `U1`, `U2`... na ordem de chegada.
- Validadores de entrada usados pelo servidor: texto de busca 1–100 chars; tipo `movie|series`; id do show `^[a-z0-9/]{1,30}$`; lista de catálogos e gênero `^[a-z0-9_.,]{1,200}$`; cursor: string de 1–200 caracteres sem controles.

## Servidor (rotas)

`GET /api/services`, `GET /api/genres`, `GET /api/search?q=&type=`, `GET /api/discover?type=&genre=&catalogs=&cursor=&order=` (cursor opcional; `order` opcional: `popularity` (padrão, popularidade da semana) ou `rating` (maior nota primeiro), validado por `isOrder`; devolve `{ items, nextCursor }`), `GET /api/title/:id(*)`. Cada uma devolve cartões com `where`. Erros passam por `apiError`. Remover rotas de clique e métricas em arquivo (cliques vão pro Firestore).

## Firestore

- `users/{uid}`: `{ services: [serviceId], queroVer: { [key]: item }, jaVi: { [key]: item & { nota: 1..10 | null } }, importacoes: [{ at, total }] }`. `key` = id do show, ou `lb:<nome>|<ano>` para importado ainda não aberto.
- Marcar "Já vi" tira de "Quero ver". Nota pessoal 1 a 10, só em "Já vi".
- `clicks/{auto}`: `{ at: serverTimestamp, showId, title, serviceId, kind: 'assinatura'|'aluguel'|'compra' }`, **sem uid**.
- Regras: `users/{uid}` lê/escreve só o próprio dono logado. `clicks` só criação por usuário logado, com exatamente esses campos e tipos; leitura negada.

## Exportação CSV

`npm run export` gera em `export/`: `cliques.csv`, `quero_ver.csv`, `ja_vi.csv` (com nota), `servicos.csv`, `importacoes.csv`. Usuário vira `U1`, `U2`. Nenhum e-mail, nome ou uid.

## Tela (mudanças em relação ao `public/index.html` atual)

Tela de entrada com três opções antes de tudo: "Entrar com Google", criar conta / entrar com e-mail e senha, "Entrar sem conta" (`signInAnonymously`; `user.isAnonymous` esconde serviços, listas, nota e importação e não cria `users/{uid}`; cliques continuam gravados). Erros do Firebase Auth aparecem em português via `authError(code)` em `lib.js`. Seleção de vários streamings bem visível. Busca por nome + filtros gênero, filme/série, só nos meus streamings. Tela do título: nome, capa, sinopse, nota média (rating/10), onde assistir com botão que abre `link` do serviço em nova aba e grava o clique, "Quero ver", "Já vi" com nota. Minha área: as duas listas e o upload do `watchlist.csv`. Item importado: ao abrir, busca por título e usa `pickMatch`; sem resultado ⇒ "Filme não encontrado (404)". Nada de Assistente nem progresso.
