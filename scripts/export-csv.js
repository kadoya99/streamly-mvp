import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { anonymize, toCsv } from "../lib.js";

export function buildExportRows(documents) {
  const ids = documents.map((doc) => doc.id);
  const users = anonymize(ids);
  const rows = { cliques: [], quero_ver: [], ja_vi: [], servicos: [], importacoes: [] };
  for (const doc of documents) {
    const user = users.get(doc.id), data = doc.data ?? {};
    for (const [showId, item] of Object.entries(data.queroVer ?? {})) rows.quero_ver.push({ usuario: user, showId, titulo: item.title ?? item.name ?? "" });
    for (const [showId, item] of Object.entries(data.jaVi ?? {})) rows.ja_vi.push({ usuario: user, showId, titulo: item.title ?? item.name ?? "", nota: item.nota ?? "" });
    for (const service of data.services ?? []) rows.servicos.push({ usuario: user, servico: service });
    for (const item of data.importacoes ?? []) rows.importacoes.push({ usuario: user, data: item.at?.toDate?.()?.toISOString?.() ?? item.at ?? "", total: item.total ?? "" });
  }
  return rows;
}

const clickRows = (docs) => docs.map((doc) => { const d = doc.data(); return { data: d.at?.toDate?.()?.toISOString?.() ?? "", showId: d.showId ?? "", titulo: d.title ?? "", servico: d.serviceId ?? "", tipo: d.kind ?? "" }; });

async function main() {
  const [{ initializeApp, applicationDefault }, { getFirestore }] = await Promise.all([import("firebase-admin/app"), import("firebase-admin/firestore")]);
  initializeApp({ credential: applicationDefault() });
  const db = getFirestore();
  const [usersSnapshot, clicksSnapshot] = await Promise.all([db.collection("users").get(), db.collection("clicks").get()]);
  const rows = buildExportRows(usersSnapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() })));
  rows.cliques = clickRows(clicksSnapshot.docs);
  await mkdir(new URL("../export/", import.meta.url), { recursive: true });
  const configs = {
    "cliques.csv": [rows.cliques, ["data", "showId", "titulo", "servico", "tipo"]],
    "quero_ver.csv": [rows.quero_ver, ["usuario", "showId", "titulo"]],
    "ja_vi.csv": [rows.ja_vi, ["usuario", "showId", "titulo", "nota"]],
    "servicos.csv": [rows.servicos, ["usuario", "servico"]],
    "importacoes.csv": [rows.importacoes, ["usuario", "data", "total"]],
  };
  for (const [name, [data, columns]] of Object.entries(configs)) await writeFile(new URL(`../export/${name}`, import.meta.url), toCsv(data, columns), "utf8");
  console.log("Exportados 5 CSVs em export/.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
