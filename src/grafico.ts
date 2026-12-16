// grafico.ts — SVG determinístico (byte a byte) do ARA 223:
// cobertura de acordos por tema + checklist de segurança, a
// partir da demo fictícia. Preto com rosa/vermelho suave.

import { executarDemo } from "./demo.ts";

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const r = executarDemo();
  const largura = 880;
  const altura = 560;
  const x0 = 250;
  const larguraBarra = 520;
  const linhas: string[] = [];
  linhas.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`);
  linhas.push(`<rect width="${largura}" height="${altura}" rx="24" fill="#0b0609"/>`);
  linhas.push(`<text x="40" y="52" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffe4ec">ARA 223 · Namoro com Respeito</text>`);
  linhas.push(`<text x="40" y="80" font-family="sans-serif" font-size="15" fill="#c9a3b2">Cobertura de acordos por tema — demo fictícia (${r.dataReferencia})</text>`);
  r.cobertura.porTema.forEach((t, i) => {
    const y = 116 + i * 44;
    const fracao = t.coberto ? Math.min(1, t.acordosAtivos / 2) : 0;
    const w = Math.round(larguraBarra * (t.coberto ? Math.max(0.5, fracao) : 0));
    const cor = t.coberto ? "#fb7185" : "#3a2430";
    linhas.push(`<text x="40" y="${y + 17}" font-family="sans-serif" font-size="15" fill="#f3d7e0">${escapar(t.rotulo)}</text>`);
    linhas.push(`<rect x="${x0}" y="${y}" width="${larguraBarra}" height="22" rx="11" fill="#1d1118"/>`);
    if (w > 0) linhas.push(`<rect x="${x0}" y="${y}" width="${w}" height="22" rx="11" fill="${cor}"/>`);
    linhas.push(`<text x="${x0 + larguraBarra + 14}" y="${y + 17}" font-family="sans-serif" font-size="15" fill="#ffb3c2">${t.acordosAtivos}</text>`);
  });
  const ySeg = 116 + r.cobertura.porTema.length * 44 + 18;
  const wSeg = Math.round(larguraBarra * (r.seguranca.percentual / 100));
  linhas.push(`<text x="40" y="${ySeg + 17}" font-family="sans-serif" font-size="15" fill="#f3d7e0">Checklist de segurança</text>`);
  linhas.push(`<rect x="${x0}" y="${ySeg}" width="${larguraBarra}" height="22" rx="11" fill="#1d1118"/>`);
  linhas.push(`<rect x="${x0}" y="${ySeg}" width="${wSeg}" height="22" rx="11" fill="#f43f5e"/>`);
  linhas.push(`<text x="${x0 + larguraBarra + 14}" y="${ySeg + 17}" font-family="sans-serif" font-size="15" fill="#ffb3c2">${r.seguranca.percentual}%</text>`);
  linhas.push(`<text x="40" y="${altura - 24}" font-family="sans-serif" font-size="13" fill="#9b7b88">Organização e reflexão local — não é terapia nem diagnóstico. Cobertura: ${r.cobertura.temasCobertos}/${r.cobertura.temasTotal} temas (${r.cobertura.percentual}%).</text>`);
  linhas.push("</svg>");
  return linhas.join("\n") + "\n";
}
