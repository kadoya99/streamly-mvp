import test from "node:test";
import assert from "node:assert/strict";
import {
  toCard,
  whereToWatch,
  apiError,
  authError,
  favoriteGenre,
  parseLetterboxdCsv,
  pickMatch,
  toCsv,
  anonymize,
  isSearchText,
  isShowType,
  isShowId,
  isCatalogList,
  isCursor,
  isOrder,
} from "./lib.js";

test("favoriteGenre escolhe o gênero mais frequente entre notas >= 7", () => {
  const jaVi = {
    a: { nota: 8, genres: [{ id: "drama", name: "Drama" }, { id: "comedy", name: "Comedy" }] },
    b: { nota: 7, genres: [{ id: "drama", name: "Drama" }] },
    c: { nota: 10, genres: [{ id: "thriller", name: "Thriller" }] },
  };
  assert.deepEqual(favoriteGenre(jaVi), { id: "drama", name: "Drama" });
});

test("favoriteGenre ignora nota baixa, nula e item sem gêneros", () => {
  const jaVi = {
    a: { nota: 6, genres: [{ id: "drama", name: "Drama" }] },
    b: { nota: null, genres: [{ id: "drama", name: "Drama" }] },
    c: { nota: 9 },
    d: { nota: 8, genres: [{ id: "comedy", name: "Comedy" }] },
  };
  assert.deepEqual(favoriteGenre(jaVi), { id: "comedy", name: "Comedy" });
});

test("favoriteGenre resolve empate pela primeira ocorrência", () => {
  const jaVi = {
    a: { nota: 8, genres: [{ id: "drama", name: "Drama" }] },
    b: { nota: 8, genres: [{ id: "comedy", name: "Comedy" }] },
  };
  assert.deepEqual(favoriteGenre(jaVi), { id: "drama", name: "Drama" });
});

test("favoriteGenre devolve null sem gêneros válidos", () => {
  assert.equal(favoriteGenre({}), null);
  assert.equal(favoriteGenre(undefined), null);
});

const show = (overrides = {}) => ({
  id: "abc123",
  imdbId: "tt1234567",
  showType: "movie",
  title: "Amélie",
  overview: "Uma história em Paris.",
  releaseYear: 2001,
  genres: [{ id: "comedy", name: "Comedy" }],
  rating: 83,
  runtime: 122,
  imageSet: { verticalPoster: { w240: "https://img.example/amelie.jpg" } },
  ...overrides,
});

const option = (serviceId, name, type, extra = {}) => ({
  service: { id: serviceId, name, imageSet: { lightThemeImage: `https://img.example/${serviceId}.png` } },
  type,
  link: `https://watch.example/${serviceId}`,
  ...extra,
});

test("toCard mapeia o show da API para cartão e normaliza rating", () => {
  assert.deepEqual(toCard(show()), {
    id: "abc123",
    imdbId: "tt1234567",
    type: "movie",
    title: "Amélie",
    year: 2001,
    poster: "https://img.example/amelie.jpg",
    backdrop: null,
    rating: 8.3,
    genres: [{ id: "comedy", name: "Comedy" }],
    overview: "Uma história em Paris.",
    runtime: 122,
  });
  assert.equal(toCard(show({ showType: "series", releaseYear: undefined, firstAirYear: 2019, rating: 0, imageSet: {} })).year, 2019);
  assert.equal(toCard(show({ rating: null, imageSet: {} })).poster, null);
  assert.equal(toCard(show({ rating: null })).rating, null);
  assert.equal(toCard(show({ rating: 0 })).rating, null);
});

test("toCard mapeia backdrop horizontal e retorna null quando ausente", () => {
  assert.equal(toCard(show({ imageSet: { horizontalBackdrop: { w1080: "https://img.example/amelie-backdrop.jpg" } } })).backdrop, "https://img.example/amelie-backdrop.jpg");
  assert.equal(toCard(show({ imageSet: {} })).backdrop, null);
});
test("whereToWatch trata assinatura, repetição, aluguel, addon e ausência de streamingOptions.br", () => {
  const result = whereToWatch(show({ streamingOptions: { br: [
    option("netflix", "Netflix", "subscription"),
    option("netflix", "Netflix duplicada", "free"),
    option("prime", "Prime Video", "addon", { addon: { name: "Telecine" } }),
    option("apple", "Apple TV", "rent", { price: { formatted: "R$ 9,90" } }),
    option("google", "Google Play", "buy"),
  ] } }));
  assert.equal(result.status, "assinatura");
  assert.deepEqual(result.stream.map(({ serviceId }) => serviceId), ["netflix", "prime"]);
  assert.deepEqual(result.stream[1].addon, { name: "Telecine" });
  assert.equal(result.rent[0].price, "R$ 9,90");
  assert.deepEqual(result.buy.map(({ serviceId }) => serviceId), ["google"]);

  assert.equal(whereToWatch(show({ streamingOptions: { br: [option("apple", "Apple TV", "rent")] } })).status, "aluguel");
  assert.equal(whereToWatch(show({ streamingOptions: { br: [option("prime", "Prime", "addon")] } })).status, "assinatura");
  assert.deepEqual(whereToWatch(show()).status, "indisponivel");
  assert.equal(whereToWatch(show({ streamingOptions: { us: [option("netflix", "Netflix", "subscription")] } })).status, "indisponivel");
});

test("apiError traduz cota esgotada, não encontrado e demais status", () => {
  assert.deepEqual(apiError(429), { status: 503, message: "Catálogo fora do ar no momento. Tente mais tarde." });
  assert.deepEqual(apiError(404), { status: 404, message: "Filme não encontrado (404)" });
  assert.deepEqual(apiError(500), { status: 502, message: "Não deu pra consultar o catálogo agora. Tente de novo." });
});

test("authError traduz grupos de erros do Firebase Auth e usa mensagem padrão", () => {
  assert.equal(authError("auth/email-already-in-use"), "Já existe uma conta com esse e-mail. Use Entrar.");
  assert.equal(authError("auth/invalid-email"), "E-mail inválido.");
  assert.equal(authError("auth/weak-password"), "A senha precisa ter pelo menos 6 caracteres.");
  assert.equal(authError("auth/missing-password"), "Digite a senha.");
  for (const code of ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"]) assert.equal(authError(code), "E-mail ou senha incorretos.");
  assert.equal(authError("auth/too-many-requests"), "Muitas tentativas. Espere um pouco e tente de novo.");
  for (const code of ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]) assert.equal(authError(code), "");
  assert.equal(authError("auth/operation-not-allowed"), "Esse jeito de entrar ainda não foi ativado no Firebase.");
  assert.equal(authError("auth/network-request-failed"), "Sem conexão. Tente de novo.");
  assert.equal(authError("auth/other"), "Não foi possível entrar agora. Tente de novo.");
  assert.equal(authError(undefined), "Não foi possível entrar agora. Tente de novo.");
});

test("parseLetterboxdCsv aceita BOM, CRLF, vírgula e aspas escapadas no nome", () => {
  const csv = '\uFEFFDate,Name,Year,Letterboxd URI\r\n2024-01-01,"Amélie, ""a lenda""",2001,https://letterboxd.com/film/amelie/\r\n\r\n';
  assert.deepEqual(parseLetterboxdCsv(csv), [{ name: 'Amélie, "a lenda"', year: 2001 }]);
});

test("parseLetterboxdCsv aceita nome com acento, ano ausente e CSV com ponto e vírgula", () => {
  assert.deepEqual(parseLetterboxdCsv('Name;Year\r\n"Léon; o profissional";1994'), [
    { name: "Léon; o profissional", year: 1994 },
  ]);
  assert.deepEqual(parseLetterboxdCsv('Date,Name,Year\n2024-01-01,"Coração Valente",'), [
    { name: "Coração Valente", year: null },
  ]);
});

test("parseLetterboxdCsv rejeita cabeçalho sem coluna Name em português", () => {
  assert.throws(() => parseLetterboxdCsv("Date,Film,Year\n2024-01-01,X,2000"), /coluna Name/i);
});

test("pickMatch compara título sem acento/maiúscula e prefere ano igual", () => {
  const results = [show({ id: "wrong-year", title: "Amelie", releaseYear: 2002 }), show({ id: "right", title: "AMÉLIE", releaseYear: 2001 })];
  assert.equal(pickMatch(results, { name: "Amelie", year: 2001 }).id, "right");
  assert.equal(pickMatch(results, { name: "amelie" }).id, "wrong-year");
  assert.equal(pickMatch(results, { name: "Outro", year: 2001 }), null);
});

test("toCsv escreve BOM, separador ponto e vírgula, aspas e CRLF", () => {
  const csv = toCsv([{ title: 'Amélie; "a lenda"', year: 2001 }], ["title", "year"]);
  assert.equal(csv, '\uFEFFtitle;year\r\n"Amélie; ""a lenda""";2001\r\n');
  assert.ok(csv.startsWith("\uFEFF"));
});

test("isCursor valida stringas de 1 a 200 caracteres sem controles", () => {
  assert.equal(isCursor("abc123"), true);
  assert.equal(isCursor("x".repeat(200)), true);
  assert.equal(isCursor(""), false);
  assert.equal(isCursor("x".repeat(201)), false);
  assert.equal(isCursor(123), false);
  assert.equal(isCursor("linha\nquebrada"), false);
  assert.equal(isCursor("a\u0000b"), false);
  assert.equal(isCursor("a\u007fb"), false);
});

test("isOrder aceita apenas popularity e rating", () => {
  assert.equal(isOrder("popularity"), true);
  assert.equal(isOrder("rating"), true);
  for (const value of ["", "Rating", "popularity_1week", undefined, null, 1]) assert.equal(isOrder(value), false);
});

test("anonymize atribui identificadores sequenciais na ordem de chegada", () => {
  assert.deepEqual([...anonymize(["uid-b", "uid-a", "uid-c"]).entries()], [["uid-b", "U1"], ["uid-a", "U2"], ["uid-c", "U3"]]);
});

test("validadores aceitam limites válidos e recusam entradas fora do contrato", () => {
  assert.equal(isSearchText("a"), true);
  assert.equal(isSearchText("x".repeat(100)), true);
  assert.equal(isSearchText(""), false);
  assert.equal(isSearchText("x".repeat(101)), false);
  assert.equal(isShowType("movie"), true);
  assert.equal(isShowType("series"), true);
  assert.equal(isShowType("tv"), false);
  assert.equal(isShowId("abc/123"), true);
  assert.equal(isShowId("A-123"), false);
  assert.equal(isShowId("x".repeat(31)), false);
  assert.equal(isCatalogList("netflix,prime_video,action.1"), true);
  assert.equal(isCatalogList("netflix|prime"), false);
  assert.equal(isCatalogList("x".repeat(201)), false);
});

test("toCsv neutraliza células que o Excel leria como fórmula", () => {
  assert.equal(toCsv([{ t: "=HYPERLINK(1)" }, { t: "+1" }, { t: "-2" }, { t: "@x" }], ["t"]), "﻿t\r\n'=HYPERLINK(1)\r\n'+1\r\n'-2\r\n'@x\r\n");
});
