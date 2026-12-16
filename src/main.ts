// main.ts — CLI do ARA 223 Namoro com Respeito.
//
//   bin/ara223 demo [--json]
//   bin/ara223 analisar <arquivo.json> [--json]
//   bin/ara223 grafico [arquivo.svg]
//   bin/ara223 serve [--porta 2230]
//   bin/ara223 --version | help

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { analisar, formatarRelatorio, RESSALVA, ErroNamoro } from "./namoro.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 223 · Namoro com Respeito ${VERSAO}
Comunicação, limites e segurança afetiva — combinados claros, só nesta máquina.

Organiza acordos do casal, limites declarados, checklist de
segurança e check-ins de conversa, e calcula cobertura por tema,
pendências e lembretes de conversa (sem diagnóstico).

Uso:
  ./bin/ara223 demo                    demonstração offline (dados fictícios)
  ./bin/ara223 demo --json             a mesma demo em JSON
  ./bin/ara223 analisar exemplo/casal.json
  ./bin/ara223 analisar exemplo/casal.json --json
  ./bin/ara223 grafico                 imprime assets/grafico.svg
  ./bin/ara223 grafico arq.svg         grava o gráfico em arq.svg
  ./bin/ara223 serve                   página em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara223 --version               versão
  ./bin/ara223 help                    esta ajuda

Ressalva: ${RESSALVA}
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara223 ${VERSAO}`);
        return 0;
      case "demo": {
        if (args.includes("--json")) console.log(JSON.stringify(executarDemo(), null, 2));
        else console.log(relatorioDemo());
        return 0;
      }
      case "analisar": {
        const arquivo = args.find((a) => !a.startsWith("--"));
        if (!arquivo) throw new ErroNamoro("uso: analisar <arquivo.json> [--json]");
        let bruto: unknown;
        try {
          bruto = JSON.parse(readFileSync(arquivo, "utf8"));
        } catch (e) {
          throw new ErroNamoro(`não consegui ler JSON de ${arquivo}: ${(e as Error).message}`);
        }
        const relatorio = analisar(bruto);
        if (args.includes("--json")) console.log(JSON.stringify(relatorio, null, 2));
        else console.log(formatarRelatorio(relatorio));
        return 0;
      }
      case "grafico": {
        const destino = args.find((a) => !a.startsWith("--"));
        const svg = gerarGrafico();
        if (destino) writeFileSync(destino, svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroNamoro(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    if (e instanceof ErroNamoro) {
      console.error(`erro: ${e.message}`);
      return 1;
    }
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
