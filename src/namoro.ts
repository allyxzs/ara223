// namoro.ts — núcleo do ARA 223 Namoro com Respeito.
//
// Ferramenta LOCAL de organização e reflexão: acordos do casal,
// limites declarados, checklist de segurança e registros de
// conversa (check-ins). Calcula cobertura dos acordos por tema,
// itens de segurança pendentes, check-ins vencidos/próximos e
// lembretes de conversa. NÃO é terapia, NÃO faz diagnóstico e
// NÃO substitui ajuda profissional nem rede de proteção.

export class ErroNamoro extends Error {}

export const TEMAS = [
  "comunicacao",
  "tempo-juntos",
  "privacidade",
  "digital",
  "financas",
  "familia-amigos",
  "intimidade",
  "tarefas",
] as const;
export type Tema = (typeof TEMAS)[number];

export const ROTULO_TEMA: Record<Tema, string> = {
  "comunicacao": "Comunicação",
  "tempo-juntos": "Tempo juntos",
  "privacidade": "Privacidade",
  "digital": "Vida digital",
  "financas": "Finanças",
  "familia-amigos": "Família e amigos",
  "intimidade": "Intimidade e consentimento",
  "tarefas": "Tarefas e rotina",
};

export const RESSALVA =
  "Ferramenta de organização e reflexão local: não é terapia, não faz " +
  "diagnóstico e não substitui ajuda profissional nem rede de proteção. " +
  "Em situação de risco ou violência, procure ajuda especializada e os " +
  "canais oficiais de emergência e denúncia do seu país.";

export interface Acordo {
  id: string;
  tema: Tema;
  texto: string;
  status: "ativo" | "revisar" | "encerrado";
  revisaoEm?: string;
}
export interface Limite {
  id: string;
  pessoa: string;
  tema: Tema;
  texto: string;
  revisaoEm?: string;
}
export interface ItemSeguranca {
  id: string;
  item: string;
  feito: boolean;
}
export interface Checkin {
  id: string;
  data: string;
  tema: Tema;
  proximoEm?: string;
  nota?: string;
}
export interface Entrada {
  casal: string[];
  dataReferencia: string;
  acordos: Acordo[];
  limites: Limite[];
  seguranca: ItemSeguranca[];
  checkins: Checkin[];
  observacao?: string;
}

export interface Lembrete {
  tipo: "tema-sem-acordo" | "seguranca-pendente" | "checkin-vencido" |
        "acordo-revisar" | "limite-sem-revisao" | "checkin-proximo";
  texto: string;
}

export interface Relatorio {
  casal: string[];
  dataReferencia: string;
  ressalva: string;
  cobertura: {
    temasCobertos: number;
    temasTotal: number;
    percentual: number;
    porTema: { tema: Tema; rotulo: string; acordosAtivos: number; coberto: boolean }[];
    temasSemAcordo: Tema[];
  };
  acordos: { total: number; ativos: number; paraRevisar: number; encerrados: number; revisaoVencida: string[] };
  limites: { total: number; porPessoa: Record<string, number>; semDataRevisao: string[] };
  seguranca: { total: number; feitos: number; pendentes: string[]; percentual: number };
  checkins: {
    total: number;
    ultimoEm: string | null;
    vencidos: { id: string; tema: Tema; proximoEm: string; diasAtraso: number }[];
    proximos: { id: string; tema: Tema; proximoEm: string; emDias: number }[];
  };
  lembretes: Lembrete[];
  observacao?: string;
}

// ---------- mascaramento de segredos ----------

export function mascararSegredos(texto: string): string {
  return texto
    .replace(/\b(token|senha|password|passwd|api[_-]?key|secret|segredo)\s*[:=]\s*\S+/gi, "$1=***")
    .replace(/\bBearer\s+\S+/gi, "Bearer ***")
    .replace(/\b(sk|ghp|gho|xox[baprs])[-_][A-Za-z0-9_-]{8,}\b/g, "***");
}

const CHAVE_SENSIVEL = /senha|token|segredo|secret|password|api[_-]?key/i;

export function sanitizar<T>(valor: T): T {
  if (typeof valor === "string") return mascararSegredos(valor) as T;
  if (Array.isArray(valor)) return valor.map((v) => sanitizar(v)) as T;
  if (valor && typeof valor === "object") {
    const saida: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      saida[k] = CHAVE_SENSIVEL.test(k) ? "***" : sanitizar(v);
    }
    return saida as T;
  }
  return valor;
}

// ---------- validação ----------

function objeto(v: unknown, nome: string): Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    throw new ErroNamoro(`${nome} precisa ser um objeto JSON`);
  }
  return v as Record<string, unknown>;
}
function texto(v: unknown, nome: string): string {
  if (typeof v !== "string" || v.trim() === "") {
    throw new ErroNamoro(`${nome} precisa ser texto não vazio`);
  }
  return v.trim();
}
function lista(v: unknown, nome: string): unknown[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) throw new ErroNamoro(`${nome} precisa ser uma lista`);
  return v;
}
export function validarData(v: unknown, nome: string): string {
  const s = texto(v, nome);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    throw new ErroNamoro(`${nome} precisa estar no formato AAAA-MM-DD: ${s}`);
  }
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
    throw new ErroNamoro(`${nome} não é uma data válida: ${s}`);
  }
  return s;
}
function tema(v: unknown, nome: string): Tema {
  const s = texto(v, nome);
  if (!(TEMAS as readonly string[]).includes(s)) {
    throw new ErroNamoro(`${nome}: tema desconhecido "${s}" (use: ${TEMAS.join(", ")})`);
  }
  return s as Tema;
}
function dataOpcional(v: unknown, nome: string): string | undefined {
  return v === undefined || v === null || v === "" ? undefined : validarData(v, nome);
}

export function validarEntrada(bruto: unknown): Entrada {
  const e = objeto(bruto, "entrada");
  const casalBruto = lista(e.casal, "casal");
  if (casalBruto.length < 1 || casalBruto.length > 4) {
    throw new ErroNamoro("casal precisa listar de 1 a 4 nomes (fictícios ou apelidos, se preferir)");
  }
  const casal = casalBruto.map((n, i) => texto(n, `casal[${i}]`));
  const dataReferencia = validarData(e.dataReferencia, "dataReferencia");

  const acordos: Acordo[] = lista(e.acordos, "acordos").map((a, i) => {
    const o = objeto(a, `acordos[${i}]`);
    const status = texto(o.status ?? "ativo", `acordos[${i}].status`);
    if (!["ativo", "revisar", "encerrado"].includes(status)) {
      throw new ErroNamoro(`acordos[${i}].status inválido: ${status} (use ativo, revisar ou encerrado)`);
    }
    return {
      id: texto(o.id ?? `acordo-${i + 1}`, `acordos[${i}].id`),
      tema: tema(o.tema, `acordos[${i}].tema`),
      texto: texto(o.texto, `acordos[${i}].texto`),
      status: status as Acordo["status"],
      revisaoEm: dataOpcional(o.revisaoEm, `acordos[${i}].revisaoEm`),
    };
  });
  const limites: Limite[] = lista(e.limites, "limites").map((l, i) => {
    const o = objeto(l, `limites[${i}]`);
    return {
      id: texto(o.id ?? `limite-${i + 1}`, `limites[${i}].id`),
      pessoa: texto(o.pessoa, `limites[${i}].pessoa`),
      tema: tema(o.tema, `limites[${i}].tema`),
      texto: texto(o.texto, `limites[${i}].texto`),
      revisaoEm: dataOpcional(o.revisaoEm, `limites[${i}].revisaoEm`),
    };
  });
  const seguranca: ItemSeguranca[] = lista(e.seguranca, "seguranca").map((s, i) => {
    const o = objeto(s, `seguranca[${i}]`);
    if (typeof o.feito !== "boolean") {
      throw new ErroNamoro(`seguranca[${i}].feito precisa ser true ou false`);
    }
    return {
      id: texto(o.id ?? `seg-${i + 1}`, `seguranca[${i}].id`),
      item: texto(o.item, `seguranca[${i}].item`),
      feito: o.feito,
    };
  });
  const checkins: Checkin[] = lista(e.checkins, "checkins").map((c, i) => {
    const o = objeto(c, `checkins[${i}]`);
    return {
      id: texto(o.id ?? `checkin-${i + 1}`, `checkins[${i}].id`),
      data: validarData(o.data, `checkins[${i}].data`),
      tema: tema(o.tema, `checkins[${i}].tema`),
      proximoEm: dataOpcional(o.proximoEm, `checkins[${i}].proximoEm`),
      nota: o.nota === undefined ? undefined : texto(o.nota, `checkins[${i}].nota`),
    };
  });
  const ids = [...acordos, ...limites, ...seguranca, ...checkins].map((x) => x.id);
  const duplicado = ids.find((id, i) => ids.indexOf(id) !== i);
  if (duplicado) throw new ErroNamoro(`id duplicado na entrada: ${duplicado}`);

  return {
    casal, dataReferencia, acordos, limites, seguranca, checkins,
    observacao: e.observacao === undefined ? undefined : texto(e.observacao, "observacao"),
  };
}

// ---------- análise ----------

export function diasEntre(de: string, ate: string): number {
  const ms = Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function analisar(bruto: unknown): Relatorio {
  const e = validarEntrada(bruto);
  const ref = e.dataReferencia;

  const porTema = TEMAS.map((t) => {
    const ativos = e.acordos.filter((a) => a.tema === t && a.status === "ativo").length;
    return { tema: t, rotulo: ROTULO_TEMA[t], acordosAtivos: ativos, coberto: ativos > 0 };
  });
  const temasSemAcordo = porTema.filter((t) => !t.coberto).map((t) => t.tema);
  const temasCobertos = porTema.length - temasSemAcordo.length;

  const revisaoVencida = e.acordos
    .filter((a) => a.status !== "encerrado" && a.revisaoEm && diasEntre(a.revisaoEm, ref) > 0)
    .map((a) => a.id).sort();
  const paraRevisar = e.acordos.filter((a) => a.status === "revisar").length;

  const porPessoa: Record<string, number> = {};
  for (const nome of [...e.casal].sort()) porPessoa[nome] = 0;
  for (const l of e.limites) porPessoa[l.pessoa] = (porPessoa[l.pessoa] ?? 0) + 1;
  const limitesSemRevisao = e.limites.filter((l) => !l.revisaoEm).map((l) => l.id).sort();

  const pendentes = e.seguranca.filter((s) => !s.feito).map((s) => s.item);
  const feitos = e.seguranca.length - pendentes.length;

  const ordenados = [...e.checkins].sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
  const vencidos = e.checkins
    .filter((c) => c.proximoEm && diasEntre(c.proximoEm, ref) > 0)
    .map((c) => ({ id: c.id, tema: c.tema, proximoEm: c.proximoEm!, diasAtraso: diasEntre(c.proximoEm!, ref) }))
    .sort((a, b) => b.diasAtraso - a.diasAtraso || a.id.localeCompare(b.id));
  const proximos = e.checkins
    .filter((c) => c.proximoEm && diasEntre(ref, c.proximoEm) >= 0 && diasEntre(ref, c.proximoEm) <= 7)
    .map((c) => ({ id: c.id, tema: c.tema, proximoEm: c.proximoEm!, emDias: diasEntre(ref, c.proximoEm!) }))
    .sort((a, b) => a.emDias - b.emDias || a.id.localeCompare(b.id));

  // Lembretes de conversa — apenas organização, sem diagnóstico.
  const lembretes: Lembrete[] = [];
  for (const t of temasSemAcordo) {
    lembretes.push({ tipo: "tema-sem-acordo", texto: `Conversar sobre ${ROTULO_TEMA[t]}: ainda não há acordo ativo nesse tema.` });
  }
  for (const item of pendentes) {
    lembretes.push({ tipo: "seguranca-pendente", texto: `Checklist de segurança pendente: ${item}.` });
  }
  for (const v of vencidos) {
    lembretes.push({ tipo: "checkin-vencido", texto: `Check-in de ${ROTULO_TEMA[v.tema]} venceu há ${v.diasAtraso} dia(s) (${v.proximoEm}): remarcar a conversa.` });
  }
  for (const p of proximos) {
    lembretes.push({ tipo: "checkin-proximo", texto: `Check-in de ${ROTULO_TEMA[p.tema]} ${p.emDias === 0 ? "é hoje" : `em ${p.emDias} dia(s)`} (${p.proximoEm}).` });
  }
  for (const id of revisaoVencida) {
    lembretes.push({ tipo: "acordo-revisar", texto: `Acordo ${id} passou da data de revisão combinada.` });
  }
  if (paraRevisar > 0) {
    lembretes.push({ tipo: "acordo-revisar", texto: `${paraRevisar} acordo(s) marcado(s) como "revisar" aguardando conversa.` });
  }
  for (const id of limitesSemRevisao) {
    lembretes.push({ tipo: "limite-sem-revisao", texto: `Limite ${id} sem data de revisão: combinar quando revisitar.` });
  }

  const relatorio: Relatorio = {
    casal: e.casal,
    dataReferencia: ref,
    ressalva: RESSALVA,
    cobertura: {
      temasCobertos,
      temasTotal: TEMAS.length,
      percentual: Math.round((temasCobertos / TEMAS.length) * 100),
      porTema,
      temasSemAcordo,
    },
    acordos: {
      total: e.acordos.length,
      ativos: e.acordos.filter((a) => a.status === "ativo").length,
      paraRevisar,
      encerrados: e.acordos.filter((a) => a.status === "encerrado").length,
      revisaoVencida,
    },
    limites: { total: e.limites.length, porPessoa, semDataRevisao: limitesSemRevisao },
    seguranca: {
      total: e.seguranca.length,
      feitos,
      pendentes,
      percentual: e.seguranca.length === 0 ? 0 : Math.round((feitos / e.seguranca.length) * 100),
    },
    checkins: {
      total: e.checkins.length,
      ultimoEm: ordenados.length ? ordenados[ordenados.length - 1].data : null,
      vencidos,
      proximos,
    },
    lembretes,
    observacao: e.observacao,
  };
  return sanitizar(relatorio);
}

export function formatarRelatorio(r: Relatorio): string {
  const linhas: string[] = [];
  linhas.push(`Casal: ${r.casal.join(" & ")} · referência ${r.dataReferencia}`);
  linhas.push(
    `Cobertura de acordos: ${r.cobertura.temasCobertos}/${r.cobertura.temasTotal} temas (${r.cobertura.percentual}%)`,
  );
  for (const t of r.cobertura.porTema) {
    linhas.push(`  ${t.coberto ? "●" : "○"} ${t.rotulo.padEnd(28)} ${t.acordosAtivos} acordo(s) ativo(s)`);
  }
  linhas.push(
    `Acordos: ${r.acordos.total} (${r.acordos.ativos} ativos, ${r.acordos.paraRevisar} para revisar, ` +
      `${r.acordos.encerrados} encerrados; revisão vencida: ${r.acordos.revisaoVencida.join(", ") || "nenhuma"})`,
  );
  const porPessoa = Object.entries(r.limites.porPessoa).map(([n, q]) => `${n}: ${q}`).join(" · ");
  linhas.push(`Limites declarados: ${r.limites.total} (${porPessoa})`);
  linhas.push(`Segurança: ${r.seguranca.feitos}/${r.seguranca.total} itens feitos (${r.seguranca.percentual}%)`);
  for (const p of r.seguranca.pendentes) linhas.push(`  ☐ pendente: ${p}`);
  linhas.push(
    `Check-ins: ${r.checkins.total} registrado(s), último em ${r.checkins.ultimoEm ?? "—"}; ` +
      `vencidos: ${r.checkins.vencidos.length}; próximos (7 dias): ${r.checkins.proximos.length}`,
  );
  if (r.lembretes.length) {
    linhas.push("Lembretes de conversa (organização, sem diagnóstico):");
    for (const l of r.lembretes) linhas.push(`  - ${l.texto}`);
  } else {
    linhas.push("Lembretes de conversa: nenhum no momento.");
  }
  if (r.observacao) linhas.push(`Observação: ${r.observacao}`);
  linhas.push(`Ressalva: ${r.ressalva}`);
  return mascararSegredos(linhas.join("\n"));
}
