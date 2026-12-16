// demo.ts — demonstração determinística offline do ARA 223.
// Casal e dados 100% fictícios, data de referência fixa.

import { analisar, formatarRelatorio } from "./namoro.ts";
import type { Entrada, Relatorio } from "./namoro.ts";

export const ENTRADA_DEMO: Entrada = {
  casal: ["Lia", "Rafa"],
  dataReferencia: "2026-12-16",
  acordos: [
    { id: "ac-comunicacao", tema: "comunicacao", texto: "Pausar a conversa se esquentar e retomar em até 24h, sem silêncio punitivo.", status: "ativo", revisaoEm: "2027-01-15" },
    { id: "ac-tempo", tema: "tempo-juntos", texto: "Um programa a dois por semana e uma noite livre para cada um.", status: "ativo", revisaoEm: "2026-12-20" },
    { id: "ac-privacidade", tema: "privacidade", texto: "Celular e mensagens de cada um são privados; nada de ler sem permissão.", status: "ativo" },
    { id: "ac-digital", tema: "digital", texto: "Fotos do casal só vão para redes sociais com o ok dos dois.", status: "revisar", revisaoEm: "2026-12-10" },
    { id: "ac-financas", tema: "financas", texto: "Despesas do programa divididas; compras acima de um valor combinado são conversadas antes.", status: "ativo", revisaoEm: "2027-02-01" },
    { id: "ac-intimidade", tema: "intimidade", texto: "Consentimento sempre explícito e revogável; um não é sempre respeitado, sem insistência.", status: "ativo" },
  ],
  limites: [
    { id: "lim-lia-1", pessoa: "Lia", tema: "comunicacao", texto: "Não grito nem aceito gritos; se acontecer, pausamos.", revisaoEm: "2027-01-15" },
    { id: "lim-rafa-1", pessoa: "Rafa", tema: "familia-amigos", texto: "Domingo de manhã é do meu futebol com os amigos.", revisaoEm: "2027-01-15" },
    { id: "lim-lia-2", pessoa: "Lia", tema: "digital", texto: "Não compartilho minha localização em tempo real." },
  ],
  seguranca: [
    { id: "seg-1", item: "Cada um tem uma pessoa de confiança fora do namoro para conversar", feito: true },
    { id: "seg-2", item: "Senhas e contas pessoais não são compartilhadas", feito: true },
    { id: "seg-3", item: "Combinado como pedir ajuda e encerrar um programa se algo incomodar", feito: true },
    { id: "seg-4", item: "Conhecer os canais oficiais de emergência e denúncia do país", feito: false },
    { id: "seg-5", item: "Independência financeira mínima de cada um preservada", feito: false },
  ],
  checkins: [
    { id: "ck-1", data: "2026-11-29", tema: "comunicacao", proximoEm: "2026-12-13", nota: "Conversa tranquila; manter a pausa de 24h." },
    { id: "ck-2", data: "2026-12-06", tema: "tempo-juntos", proximoEm: "2026-12-20" },
    { id: "ck-3", data: "2026-12-13", tema: "digital", proximoEm: "2026-12-27" },
  ],
  observacao: "Dados fictícios de demonstração. token=exemplo-nao-usar-123 (mascarado na saída).",
};

export function executarDemo(): Relatorio {
  return analisar(ENTRADA_DEMO);
}

export function relatorioDemo(): string {
  return [
    "ARA 223 · Namoro com Respeito — demonstração (dados fictícios, offline)",
    formatarRelatorio(executarDemo()),
  ].join("\n");
}
