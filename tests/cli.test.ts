import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const raiz = new URL("..", import.meta.url).pathname;
function rodar(...args: string[]): string {
  return execFileSync(`${raiz}bin/ara223`, args, { encoding: "utf8", cwd: raiz });
}

test("--version e help com ressalva", () => {
  assert.equal(rodar("--version").trim(), "ara223 1.0.0");
  assert.match(rodar("help"), /não é terapia/);
});

test("demo e analisar exemplo via CLI", () => {
  assert.match(rodar("demo"), /Lia & Rafa/);
  const saida = rodar("analisar", "exemplo/casal.json");
  assert.match(saida, /Cobertura de acordos: 3\/8/);
  assert.ok(!saida.includes("nao-compartilhar-999"));
  const json = JSON.parse(rodar("analisar", "exemplo/casal.json", "--json"));
  assert.equal(json.checkins.vencidos.length, 1);
});

test("grafico da CLI bate com assets/grafico.svg", () => {
  assert.equal(rodar("grafico"), readFileSync(`${raiz}assets/grafico.svg`, "utf8"));
});
