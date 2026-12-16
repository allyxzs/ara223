import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { ENTRADA_DEMO } from "../src/demo.ts";

let servidor: Server;
let base = "";
before(async () => {
  servidor = criarServidor();
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  const endereco = servidor.address();
  base = `http://127.0.0.1:${typeof endereco === "object" && endereco ? endereco.port : 0}`;
});
after(() => servidor.close());

test("GET /api/health exato", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara223", porta: 2230 });
});

test("GET /api/demo e página com ressalva e checklist", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.cobertura.temasCobertos, 5);
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /Namoro com Respeito/);
  assert.match(html, /não é terapia/);
  assert.match(html, /Checklist de segurança/);
  assert.match(html, /Acordos do casal/);
});

test("POST /api/analisar analisa e mascara segredo", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(ENTRADA_DEMO),
  });
  assert.equal(r.status, 200);
  const dados = await r.json();
  assert.equal(dados.seguranca.percentual, 60);
  assert.ok(!JSON.stringify(dados).includes("exemplo-nao-usar-123"));
});

test("POST inválido retorna 400 e rota desconhecida 404", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ casal: ["A"], dataReferencia: "ontem" }),
  });
  assert.equal(r.status, 400);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});
