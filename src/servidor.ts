// servidor.ts — HTTP local do ARA 223, só em 127.0.0.1:2230.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { analisar, ErroNamoro } from "./namoro.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 2230;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroNamoro("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroNamoro("corpo não é JSON válido");
  }
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml(demo);
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, { ok: true, agente: "ara223", porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, demo);
      }
      if (caminho === "/api/analisar") {
        if (req.method !== "POST") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const corpo = await lerJson(req);
        const entrada = (corpo && typeof corpo === "object" && "entrada" in corpo)
          ? (corpo as Record<string, unknown>).entrada
          : corpo;
        return responderJson(res, 200, analisar(entrada));
      }
      return responderJson(res, 404, { ok: false, erro: "rota não encontrada" });
    } catch (e) {
      if (e instanceof ErroNamoro) return responderJson(res, 400, { ok: false, erro: e.message });
      return responderJson(res, 500, { ok: false, erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 223 · Namoro com Respeito em http://127.0.0.1:${porta}/ (só nesta máquina)`);
  });
  return servidor;
}
