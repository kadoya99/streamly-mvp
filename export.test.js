import test from "node:test";
import assert from "node:assert/strict";
import { buildExportRows } from "./scripts/export-csv.js";

test("buildExportRows creates anonymized rows from user documents", () => {
  const rows = buildExportRows([
    { id: "uid-a", data: { services: ["netflix"], queroVer: { tt1: { title: "Filme A" } }, jaVi: { tt2: { title: "Filme B", nota: 8 } }, importacoes: [{ at: "2026-01-02", total: 1 }] } },
    { id: "uid-b", data: { services: ["prime"] } },
  ]);
  assert.deepEqual(rows.quero_ver, [{ usuario: "U1", showId: "tt1", titulo: "Filme A" }]);
  assert.deepEqual(rows.ja_vi, [{ usuario: "U1", showId: "tt2", titulo: "Filme B", nota: 8 }]);
  assert.deepEqual(rows.servicos, [{ usuario: "U1", servico: "netflix" }, { usuario: "U2", servico: "prime" }]);
  assert.deepEqual(rows.importacoes, [{ usuario: "U1", data: "2026-01-02", total: 1 }]);
});
