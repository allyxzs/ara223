import assert from "node:assert/strict";
import { test } from "node:test";
import { executarDemo, relatorioDemo, ENTRADA_DEMO } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo determinística e fictícia com data fixa", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.equal(executarDemo().dataReferencia, "2026-12-16");
  assert.deepEqual(ENTRADA_DEMO.casal, ["Lia", "Rafa"]);
  assert.match(relatorioDemo(), /Cobertura de acordos: 5\/8/);
});

test("grafico determinístico, escuro rosa, com ressalva", () => {
  const a = gerarGrafico();
  assert.equal(a, gerarGrafico());
  assert.match(a, /<svg/);
  assert.match(a, /#fb7185/);
  assert.match(a, /não é terapia/);
  assert.ok(a.endsWith("\n"));
});
