// pagina.ts — página única do ARA 223: dashboard escuro premium
// em preto com rosa/vermelho suave, vidro fosco, cartões
// arredondados, pílulas de navegação e números grandes.
// Acordos e limites em cartões, checklist de segurança visível e
// ressalva honesta em destaque. Sem CDN, sem rede externa.

import { ENTRADA_DEMO } from "./demo.ts";
import { RESSALVA, ROTULO_TEMA } from "./namoro.ts";
import type { Relatorio } from "./namoro.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function paginaHtml(r: Relatorio): string {
  const acordos = ENTRADA_DEMO.acordos.map((a) => `
        <article class="cartao" data-tema="${a.tema}">
          <span class="selo ${a.status}">${esc(ROTULO_TEMA[a.tema])} · ${a.status}</span>
          <p>${esc(a.texto)}</p>
          <small>${a.revisaoEm ? `revisar em ${a.revisaoEm}` : "sem data de revisão"}</small>
        </article>`).join("");
  const limites = ENTRADA_DEMO.limites.map((l) => `
        <article class="cartao limite" data-tema="${l.tema}">
          <span class="selo">${esc(l.pessoa)} · ${esc(ROTULO_TEMA[l.tema])}</span>
          <p>${esc(l.texto)}</p>
          <small>${l.revisaoEm ? `revisar em ${l.revisaoEm}` : "sem data de revisão"}</small>
        </article>`).join("");
  const seguranca = ENTRADA_DEMO.seguranca.map((s) => `
        <li class="${s.feito ? "feito" : "pendente"}"><span class="caixa">${s.feito ? "✓" : ""}</span>${esc(s.item)}</li>`).join("");
  const lembretes = r.lembretes.map((l) => `<li>${esc(l.texto)}</li>`).join("");
  const temas = r.cobertura.porTema.map((t) => `
        <div class="tema ${t.coberto ? "ok" : "falta"}"><span>${esc(t.rotulo)}</span><strong>${t.acordosAtivos}</strong></div>`).join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 223 · Namoro com Respeito</title>
<style>
  :root{--fundo:#07040a;--vidro:rgba(255,228,236,.055);--borda:rgba(251,113,133,.22);
    --texto:#ffeef3;--suave:#c9a3b2;--rosa:#fb7185;--vermelho:#f43f5e;--rosa-claro:#ffb3c2}
  *{box-sizing:border-box} body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);
    background:radial-gradient(900px 500px at 85% -10%,rgba(244,63,94,.28),transparent 60%),
    radial-gradient(700px 500px at -10% 30%,rgba(251,113,133,.16),transparent 60%),var(--fundo)}
  main{max-width:1180px;margin:0 auto;padding:28px 20px 60px}
  header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
  h1{font-size:34px;margin:0} h1 span{color:var(--rosa)} .slogan{color:var(--suave);margin:6px 0 0}
  nav{display:flex;gap:8px;flex-wrap:wrap}
  nav a{color:var(--texto);text-decoration:none;padding:8px 16px;border:1px solid var(--borda);
    border-radius:999px;background:var(--vidro);backdrop-filter:blur(8px);font-size:14px}
  nav a:hover{border-color:var(--rosa);color:var(--rosa-claro)}
  .ressalva{margin:22px 0;padding:16px 20px;border:1px solid rgba(244,63,94,.55);border-radius:18px;
    background:linear-gradient(120deg,rgba(244,63,94,.16),rgba(251,113,133,.06));line-height:1.55}
  .numeros{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:18px 0}
  .numero{background:var(--vidro);border:1px solid var(--borda);border-radius:22px;padding:20px;
    backdrop-filter:blur(10px)}
  .numero strong{display:block;font-size:52px;line-height:1;color:var(--rosa-claro)}
  .numero span{color:var(--suave);font-size:14px}
  section{margin-top:34px} h2{font-size:22px;margin:0 0 14px}
  .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
  .cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:20px;padding:18px;
    backdrop-filter:blur(10px)} .cartao p{line-height:1.55;margin:12px 0 8px}
  .cartao small{color:var(--suave)} .cartao.limite{border-style:dashed}
  .selo{display:inline-block;padding:4px 12px;border-radius:999px;font-size:12px;letter-spacing:.02em;
    background:rgba(251,113,133,.16);color:var(--rosa-claro);border:1px solid var(--borda)}
  .selo.revisar{background:rgba(244,63,94,.3);color:#fff}
  .temas{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
  .tema{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-radius:16px;
    background:var(--vidro);border:1px solid var(--borda)} .tema strong{font-size:24px;color:var(--rosa-claro)}
  .tema.falta{opacity:.55} .tema.falta strong{color:var(--suave)}
  ul.check{list-style:none;padding:0;margin:0;display:grid;gap:10px}
  ul.check li{display:flex;gap:12px;align-items:center;background:var(--vidro);
    border:1px solid var(--borda);border-radius:16px;padding:14px 16px}
  .caixa{width:24px;height:24px;flex:none;border-radius:8px;border:1px solid var(--rosa);
    display:grid;place-items:center;color:#fff;background:transparent;font-size:14px}
  li.feito .caixa{background:linear-gradient(135deg,var(--rosa),var(--vermelho))}
  li.pendente{color:var(--rosa-claro)}
  ul.lembretes{line-height:1.7;color:#f3d7e0}
  textarea{width:100%;min-height:180px;border-radius:16px;border:1px solid var(--borda);
    background:rgba(0,0,0,.45);color:var(--texto);padding:14px;font-family:ui-monospace,monospace}
  button{margin-top:10px;padding:11px 22px;border:0;border-radius:999px;cursor:pointer;color:#fff;
    background:linear-gradient(120deg,var(--rosa),var(--vermelho));font-size:15px}
  pre{white-space:pre-wrap;background:rgba(0,0,0,.45);border:1px solid var(--borda);
    border-radius:16px;padding:16px;line-height:1.55}
  footer{margin-top:44px;color:var(--suave);font-size:14px;line-height:1.6}
</style>
</head>
<body>
<main>
  <header>
    <div>
      <h1>ARA <span>223</span> · Namoro com Respeito</h1>
      <p class="slogan">Comunicação, limites e segurança afetiva — combinados claros, no seu ritmo, só nesta máquina.</p>
    </div>
    <nav>
      <a href="#visao">Visão</a><a href="#acordos">Acordos</a><a href="#limites">Limites</a>
      <a href="#seguranca">Segurança</a><a href="#lembretes">Lembretes</a><a href="#analisar">Analisar</a>
    </nav>
  </header>

  <div class="ressalva"><strong>Ressalva honesta:</strong> ${esc(RESSALVA)}</div>

  <section id="visao">
    <div class="numeros">
      <div class="numero"><strong id="n-cobertura">${r.cobertura.percentual}%</strong><span>temas com acordo ativo (${r.cobertura.temasCobertos}/${r.cobertura.temasTotal})</span></div>
      <div class="numero"><strong id="n-seguranca">${r.seguranca.percentual}%</strong><span>checklist de segurança feito (${r.seguranca.feitos}/${r.seguranca.total})</span></div>
      <div class="numero"><strong id="n-limites">${r.limites.total}</strong><span>limites declarados e respeitados</span></div>
      <div class="numero"><strong id="n-vencidos">${r.checkins.vencidos.length}</strong><span>check-ins vencidos para remarcar</span></div>
    </div>
    <div class="temas">${temas}</div>
    <p style="color:var(--suave)">Demonstração com casal fictício (${esc(r.casal.join(" &amp; "))}), referência ${r.dataReferencia}. Nada sai de 127.0.0.1.</p>
  </section>

  <section id="acordos"><h2>Acordos do casal</h2><div class="grade">${acordos}</div></section>
  <section id="limites"><h2>Limites declarados</h2><div class="grade">${limites}</div></section>
  <section id="seguranca"><h2>Checklist de segurança</h2><ul class="check">${seguranca}</ul></section>
  <section id="lembretes"><h2>Lembretes de conversa</h2>
    <p style="color:var(--suave)">Apenas organização — sem diagnóstico, sem nota para o relacionamento.</p>
    <ul class="lembretes">${lembretes}</ul></section>

  <section id="analisar"><h2>Analisar os seus combinados (JSON local)</h2>
    <textarea id="entrada">${esc(JSON.stringify(ENTRADA_DEMO, null, 2))}</textarea>
    <button id="botao" type="button">Analisar nesta máquina</button>
    <pre id="saida">O resultado aparece aqui. Segredos na entrada são mascarados na saída.</pre>
  </section>

  <footer>ARA 223 roda só em 127.0.0.1:2230, sem conta, sem nuvem e sem telemetria.
  ${esc(RESSALVA)}</footer>
</main>
<script>
  document.getElementById("botao").addEventListener("click", async () => {
    const saida = document.getElementById("saida");
    try {
      const corpo = JSON.parse(document.getElementById("entrada").value);
      const resp = await fetch("/api/analisar", {method:"POST",
        headers:{"content-type":"application/json"}, body: JSON.stringify(corpo)});
      const dados = await resp.json();
      if (!resp.ok) { saida.textContent = "Erro: " + (dados.erro || resp.status); return; }
      document.getElementById("n-cobertura").textContent = dados.cobertura.percentual + "%";
      document.getElementById("n-seguranca").textContent = dados.seguranca.percentual + "%";
      document.getElementById("n-limites").textContent = dados.limites.total;
      document.getElementById("n-vencidos").textContent = dados.checkins.vencidos.length;
      saida.textContent = JSON.stringify(dados, null, 2);
    } catch (e) { saida.textContent = "JSON inválido: " + e.message; }
  });
</script>
</body>
</html>
`;
}
