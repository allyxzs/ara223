import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analisar, diasEntre, formatarRelatorio, mascararSegredos, sanitizar,
  validarEntrada, ErroNamoro, RESSALVA,
} from "../src/namoro.ts";
import { ENTRADA_DEMO } from "../src/demo.ts";

test("cobertura por tema conta só acordos ativos", () => {
  const r = analisar(ENTRADA_DEMO);
  assert.equal(r.cobertura.temasCobertos, 5);
  assert.equal(r.cobertura.temasTotal, 8);
  assert.equal(r.cobertura.percentual, 63);
  assert.deepEqual(r.cobertura.temasSemAcordo, ["digital", "familia-amigos", "tarefas"]);
});

test("segurança pendente e percentual", () => {
  const r = analisar(ENTRADA_DEMO);
  assert.equal(r.seguranca.feitos, 3);
  assert.equal(r.seguranca.pendentes.length, 2);
  assert.equal(r.seguranca.percentual, 60);
});

test("check-ins vencidos e próximos com dias exatos", () => {
  const r = analisar(ENTRADA_DEMO);
  assert.equal(r.checkins.ultimoEm, "2026-12-13");
  assert.deepEqual(r.checkins.vencidos.map((v) => [v.id, v.diasAtraso]), [["ck-1", 3]]);
  assert.deepEqual(r.checkins.proximos.map((p) => [p.id, p.emDias]), [["ck-2", 4]]);
  assert.equal(diasEntre("2026-12-16", "2026-12-16"), 0);
});

test("limites por pessoa e sem data de revisão", () => {
  const r = analisar(ENTRADA_DEMO);
  assert.deepEqual(r.limites.porPessoa, { Lia: 2, Rafa: 1 });
  assert.deepEqual(r.limites.semDataRevisao, ["lim-lia-2"]);
  assert.deepEqual(r.acordos.revisaoVencida, ["ac-digital"]);
});

test("lembretes são de conversa, sem diagnóstico, e ressalva presente", () => {
  const r = analisar(ENTRADA_DEMO);
  assert.ok(r.lembretes.length >= 8);
  assert.equal(r.ressalva, RESSALVA);
  assert.match(formatarRelatorio(r), /não é terapia/);
  assert.match(formatarRelatorio(r), /canais oficiais de emergência/);
});

test("entrada vazia de listas gera cobertura zero sem quebrar", () => {
  const r = analisar({ casal: ["A", "B"], dataReferencia: "2026-12-16" });
  assert.equal(r.cobertura.percentual, 0);
  assert.equal(r.seguranca.percentual, 0);
  assert.equal(r.checkins.ultimoEm, null);
});

test("validação rejeita tema, status, data e id duplicado", () => {
  const base = { casal: ["A"], dataReferencia: "2026-12-16" };
  assert.throws(() => validarEntrada({ ...base, acordos: [{ tema: "x", texto: "t" }] }), ErroNamoro);
  assert.throws(() => validarEntrada({ ...base, acordos: [{ tema: "digital", texto: "t", status: "talvez" }] }), ErroNamoro);
  assert.throws(() => validarEntrada({ casal: ["A"], dataReferencia: "2026-02-30" }), ErroNamoro);
  assert.throws(() => validarEntrada({ ...base, seguranca: [{ item: "i", feito: "sim" }] }), ErroNamoro);
  assert.throws(() => validarEntrada({
    ...base,
    limites: [{ id: "x", pessoa: "A", tema: "digital", texto: "t" }],
    seguranca: [{ id: "x", item: "i", feito: true }],
  }), /duplicado/);
});

test("segredos mascarados em texto, chaves e relatório", () => {
  assert.equal(mascararSegredos("token=abc123 fim"), "token=*** fim");
  assert.equal(mascararSegredos("senha: xyz"), "senha=***");
  assert.deepEqual(sanitizar({ senha: "abc", nota: "Bearer abcdef" }), { senha: "***", nota: "Bearer ***" });
  const r = analisar(ENTRADA_DEMO);
  assert.ok(!JSON.stringify(r).includes("exemplo-nao-usar-123"));
  assert.ok(!formatarRelatorio(r).includes("exemplo-nao-usar-123"));
});
