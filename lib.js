export function toCard(show) {
  if (!show || typeof show !== "object") return null;
  const rating = typeof show.rating === "number" && Number.isFinite(show.rating) && show.rating > 0 ? Math.round((show.rating / 10) * 10) / 10 : null;
  return {
    id: show.id,
    imdbId: show.imdbId ?? null,
    type: show.showType,
    title: show.title || "Sem título",
    year: show.releaseYear ?? show.firstAirYear ?? null,
    poster: show.imageSet?.verticalPoster?.w240 ?? null,
    backdrop: show.imageSet?.horizontalBackdrop?.w1080 ?? null,
    rating,
    genres: Array.isArray(show.genres) ? show.genres : [],
    overview: show.overview ?? "",
    runtime: show.runtime ?? null,
  };
}

export function whereToWatch(show, country = "br") {
  const lists = { stream: [], rent: [], buy: [] };
  const seen = { stream: new Set(), rent: new Set(), buy: new Set() };
  for (const option of show?.streamingOptions?.[country] ?? []) {
    const key = ["subscription", "free", "addon"].includes(option.type) ? "stream" : option.type === "rent" ? "rent" : option.type === "buy" ? "buy" : null;
    const id = option.service?.id;
    if (!key || id == null || seen[key].has(id)) continue;
    seen[key].add(id);
    lists[key].push({ serviceId: id, name: option.service?.name ?? "", link: option.link ?? "", logo: option.service?.imageSet?.lightThemeImage ?? null, price: option.price?.formatted ?? null, addon: option.addon ?? null });
  }
  return { status: lists.stream.length ? "assinatura" : lists.rent.length || lists.buy.length ? "aluguel" : "indisponivel", ...lists };
}

export function apiError(status) {
  if (status === 429) return { status: 503, message: "Catálogo fora do ar no momento. Tente mais tarde." };
  if (status === 404) return { status: 404, message: "Filme não encontrado (404)" };
  return { status: 502, message: "Não deu pra consultar o catálogo agora. Tente de novo." };
}

export function authError(code) {
  if (code === "auth/email-already-in-use") return "Já existe uma conta com esse e-mail. Use Entrar.";
  if (code === "auth/invalid-email") return "E-mail inválido.";
  if (code === "auth/weak-password") return "A senha precisa ter pelo menos 6 caracteres.";
  if (code === "auth/missing-password") return "Digite a senha.";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(code)) return "E-mail ou senha incorretos.";
  if (code === "auth/too-many-requests") return "Muitas tentativas. Espere um pouco e tente de novo.";
  if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(code)) return "";
  if (code === "auth/operation-not-allowed") return "Esse jeito de entrar ainda não foi ativado no Firebase.";
  if (code === "auth/network-request-failed") return "Sem conexão. Tente de novo.";
  return "Não foi possível entrar agora. Tente de novo.";
}

export function favoriteGenre(jaVi) {
  const counts = new Map();
  for (const item of Object.values(jaVi ?? {})) {
    if (item?.nota < 7 || !Array.isArray(item?.genres) || item.genres.length === 0) continue;
    for (const genre of item.genres) {
      if (genre?.id == null) continue;
      const entry = counts.get(genre.id);
      if (entry) entry.count++;
      else counts.set(genre.id, { genre, count: 1 });
    }
  }
  let favorite = null;
  for (const { genre, count } of counts.values()) {
    if (!favorite || count > favorite.count) favorite = { genre, count };
  }
  return favorite?.genre ?? null;
}

export function parseLetterboxdCsv(text) {
  const input = String(text ?? "").replace(/^\uFEFF/, "");
  const first = input.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = first.includes(";") && !first.includes(",") ? ";" : ",";
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) { if (c === '"' && input[i + 1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else field += c; }
    else if (c === '"') quoted = true;
    else if (c === delimiter) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && input[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const header = (rows.shift() ?? []).map((v) => v.trim());
  const nameIndex = header.indexOf("Name"), yearIndex = header.indexOf("Year");
  if (nameIndex < 0) throw new Error("O CSV precisa ter a coluna Name.");
  const output = [];
  for (const values of rows) {
    if (values.every((v) => !v.trim())) continue;
    const name = values[nameIndex] ?? "";
    const rawYear = yearIndex < 0 ? "" : (values[yearIndex] ?? "").trim();
    output.push({ name, year: /^\d{4}$/.test(rawYear) ? Number(rawYear) : null });
    if (output.length > 2000) throw new Error("O CSV pode ter no máximo 2.000 linhas.");
  }
  return output;
}

function normalize(value) { return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim(); }
export function pickMatch(results, target) {
  const matches = (results ?? []).filter((item) => normalize(item.title) === normalize(target?.name));
  return target?.year == null ? matches[0] ?? null : matches.find((item) => (item.releaseYear ?? item.firstAirYear) === target.year) ?? null;
}

export function toCsv(rows, columns) {
  const cell = (value) => { let str = value == null ? "" : String(value); if (/^[=+\-@]/.test(str)) str = "'" + str; return /[;"\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str; };
  return "\uFEFF" + [columns.map(cell).join(";"), ...(rows ?? []).map((r) => columns.map((c) => cell(r[c])).join(";"))].join("\r\n") + "\r\n";
}
export function anonymize(ids) { return new Map([...new Set(ids)].map((id, index) => [id, `U${index + 1}`])); }
export const isSearchText = (v) => typeof v === "string" && v.trim().length >= 1 && v.trim().length <= 100;
export const isShowType = (v) => v === "movie" || v === "series";
export const isShowId = (v) => typeof v === "string" && /^[a-z0-9/]{1,30}$/.test(v);
export const isCatalogList = (v) => typeof v === "string" && /^[a-z0-9_.,]{1,200}$/.test(v);
export const isCursor = (v) => typeof v === "string" && v.length >= 1 && v.length <= 200 && !/[\u0000-\u001f\u007f]/.test(v);
export const isOrder = (v) => v === "popularity" || v === "rating";
