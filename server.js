import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { apiError, isCatalogList, isCursor, isOrder, isSearchText, isShowId, isShowType, toCard, whereToWatch } from "./lib.js";

const PORT = Number(process.env.PORT || 3000);
const BASE = "https://api.movieofthenight.com/v4";
const KEY = process.env.SA_KEY;
const here = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map();
async function catalog(route, params = {}) {
  const url = new URL(`${BASE}${route}`);
  for (const [key, value] of Object.entries(params)) if (value != null && value !== "") url.searchParams.set(key, value);
  const hit = cache.get(url.href);
  if (hit && hit.until > Date.now()) return hit.data;
  const response = await fetch(url, { headers: { "X-API-Key": KEY ?? "", accept: "application/json" }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw Object.assign(new Error(`Streaming Availability respondeu ${response.status}`), { status: response.status });
  const data = await response.json();
  cache.set(url.href, { data, until: Date.now() + 6 * 60 * 60 * 1000 });
  return data;
}
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "2kb" }));
app.use((req, res, next) => { res.setHeader("X-Content-Type-Options", "nosniff"); next(); });
app.use(express.static(path.join(here, "public")));
app.get("/lib.js", (req, res) => res.sendFile(path.join(here, "lib.js")));

const route = (fn) => async (req, res) => {
  try { res.json(await fn(req)); }
  catch (error) {
    if (error.status === 400) return res.status(400).json({ error: error.message });
    console.error(error.message);
    const mapped = apiError(error.status);
    res.status(mapped.status).json({ error: mapped.message });
  }
};
const bad = (message) => Object.assign(new Error(message), { status: 400 });
const withWhere = async (shows) => Promise.all((Array.isArray(shows) ? shows : []).slice(0, 20).map(async (show) => {
  const card = toCard(show);
  if (!card) return null;
  // sem streamingOptions = indisponível no BR; não gastar consulta extra por item
  return { ...card, where: whereToWatch(show) };
}));

app.get("/api/services", route(async () => (await catalog("/countries/br")).services ?? []));
app.get("/api/genres", route(async () => catalog("/genres")));
app.get("/api/search", route(async (req) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const type = req.query.type ?? "movie";
  if (!isSearchText(q) || !isShowType(type)) throw bad("Busca ou tipo inválido.");
  const data = await catalog("/shows/search/title", { title: q, country: "br", show_type: type, series_granularity: "show", output_language: "en" });
  return withWhere(data);
}));
app.get("/api/discover", route(async (req) => {
  const { type = "movie", genre, catalogs, cursor, order } = req.query;
  if (!isShowType(type) || (genre != null && !isCatalogList(genre)) || (catalogs != null && !isCatalogList(catalogs)) || (cursor != null && !isCursor(cursor)) || (order != null && !isOrder(order))) throw bad("Filtro inválido.");
  const byRating = order === "rating";
  const data = await catalog("/shows/search/filters", { country: "br", show_type: type, order_by: byRating ? "rating" : "popularity_1week", order_direction: byRating ? "desc" : undefined, series_granularity: "show", genres: genre, catalogs, cursor });
  return { items: await withWhere(data?.shows), nextCursor: data?.hasMore ? data.nextCursor ?? null : null };
}));
app.get(/^\/api\/title\/(.+)$/, route(async (req) => {
  const id = req.params[0];
  if (!isShowId(id)) throw bad("Título inválido.");
  const show = await catalog(`/shows/${encodeURIComponent(id)}`, { country: "br", series_granularity: "show" });
  return { ...toCard(show), where: whereToWatch(show) };
}));

app.listen(PORT, () => console.log(`Streamly MVP em http://localhost:${PORT}`));
