![Demonstração do ARA 223](assets/demo.gif)

# ARA 223 · Namoro com Respeito

<img src="assets/logo.svg" alt="Logo do ARA 223" width="120" align="right">

**Comunicação, limites e segurança afetiva — combinados claros, no seu ritmo, só nesta máquina.**

O 223 é uma ferramenta **local e privada** para um casal organizar o que
combinou: acordos por tema, limites declarados por cada pessoa, checklist
de segurança e registros de conversa (check-ins). Ele calcula a cobertura
dos acordos, aponta pendências e vencimentos e monta **lembretes de
conversa** — apenas organização, sem nota para o relacionamento e sem
diagnóstico.

> **Ressalva honesta:** ferramenta de organização e reflexão local: **não é
> terapia**, não faz diagnóstico e **não substitui ajuda profissional nem
> rede de proteção**. Em situação de risco ou violência, procure ajuda
> especializada e os canais oficiais de emergência e denúncia do seu país.

![Print da interface](assets/print.png)

## O que ele faz

- **Acordos do casal** em 8 temas: comunicação, tempo juntos, privacidade,
  vida digital, finanças, família e amigos, intimidade e consentimento,
  tarefas e rotina — com status (`ativo`, `revisar`, `encerrado`) e data de
  revisão combinada.
- **Cobertura por tema**: quantos temas têm acordo ativo e quais ainda não
  foram conversados.
- **Limites declarados** por pessoa, com data para revisitar.
- **Checklist de segurança**: pessoa de confiança, senhas não
  compartilhadas, como pedir ajuda, canais oficiais, independência
  financeira — você monta a sua lista; o 223 só mostra o que falta.
- **Check-ins de conversa**: último registro, vencidos e próximos (7 dias).
- **Lembretes de conversa** derivados dos dados (tema sem acordo, item
  pendente, check-in vencido…), sempre como convite à conversa.
- **Segredos mascarados**: qualquer `token=…`, `senha=…` ou campo sensível
  na entrada sai mascarado (`***`), nunca ecoado por inteiro.

## Demonstração (saída real, dados fictícios)

```console
$ ./bin/ara223 demo
ARA 223 · Namoro com Respeito — demonstração (dados fictícios, offline)
Casal: Lia & Rafa · referência 2026-12-16
Cobertura de acordos: 5/8 temas (63%)
  ● Comunicação                  1 acordo(s) ativo(s)
  ● Tempo juntos                 1 acordo(s) ativo(s)
  ● Privacidade                  1 acordo(s) ativo(s)
  ○ Vida digital                 0 acordo(s) ativo(s)
  ● Finanças                     1 acordo(s) ativo(s)
  ○ Família e amigos             0 acordo(s) ativo(s)
  ● Intimidade e consentimento   1 acordo(s) ativo(s)
  ○ Tarefas e rotina             0 acordo(s) ativo(s)
Acordos: 6 (5 ativos, 1 para revisar, 0 encerrados; revisão vencida: ac-digital)
Limites declarados: 3 (Lia: 2 · Rafa: 1)
Segurança: 3/5 itens feitos (60%)
  ☐ pendente: Conhecer os canais oficiais de emergência e denúncia do país
  ☐ pendente: Independência financeira mínima de cada um preservada
Check-ins: 3 registrado(s), último em 2026-12-13; vencidos: 1; próximos (7 dias): 1
Lembretes de conversa (organização, sem diagnóstico):
  - Conversar sobre Vida digital: ainda não há acordo ativo nesse tema.
  - Conversar sobre Família e amigos: ainda não há acordo ativo nesse tema.
  - Conversar sobre Tarefas e rotina: ainda não há acordo ativo nesse tema.
  - Checklist de segurança pendente: Conhecer os canais oficiais de emergência e denúncia do país.
  - Checklist de segurança pendente: Independência financeira mínima de cada um preservada.
  - Check-in de Comunicação venceu há 3 dia(s) (2026-12-13): remarcar a conversa.
  - Check-in de Tempo juntos em 4 dia(s) (2026-12-20).
  - Acordo ac-digital passou da data de revisão combinada.
  - 1 acordo(s) marcado(s) como "revisar" aguardando conversa.
  - Limite lim-lia-2 sem data de revisão: combinar quando revisitar.
Observação: Dados fictícios de demonstração. token=*** (mascarado na saída).
Ressalva: Ferramenta de organização e reflexão local: não é terapia, não faz diagnóstico e não substitui ajuda profissional nem rede de proteção. Em situação de risco ou violência, procure ajuda especializada e os canais oficiais de emergência e denúncia do seu país.
```

## Gráfico

Gerado pelo próprio código (`./bin/ara223 grafico`), determinístico:

![Gráfico de cobertura](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo). Zero dependências, só stdlib.

```console
./bin/ara223 demo                          # demonstração offline
./bin/ara223 demo --json                   # a mesma demo em JSON
./bin/ara223 analisar exemplo/casal.json   # analisa o seu arquivo
./bin/ara223 analisar exemplo/casal.json --json
./bin/ara223 grafico                       # imprime o SVG
./bin/ara223 serve                         # http://127.0.0.1:2230/
./bin/ara223 --version
make check                                 # testes + gráfico + exemplo
```

### Formato da entrada

Veja [`exemplo/casal.json`](exemplo/casal.json): `casal` (nomes ou
apelidos), `dataReferencia` (`AAAA-MM-DD`), `acordos[]`, `limites[]`,
`seguranca[]` e `checkins[]`. Use apelidos se preferir — o arquivo é seu
e fica na sua máquina.

## Interface web

Dashboard escuro premium em preto com rosa/vermelho suave: vidro fosco,
cartões arredondados de acordos e limites, checklist de segurança,
pílulas de navegação, números grandes e a ressalva em destaque. Dá para
colar o seu JSON e analisar na própria página, sem sair da máquina.

## API JSON (só 127.0.0.1:2230)

| Rota | Descrição |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara223","porta":2230}` |
| `GET /api/demo` | relatório da demonstração fictícia |
| `POST /api/analisar` | corpo = entrada JSON (ou `{"entrada": …}`); devolve o relatório |

## Testes

```console
node --test tests/*.test.ts   # ou: make test
```

Cobrem o núcleo (cobertura, segurança, check-ins, limites, validação,
mascaramento), a demo e o gráfico determinísticos, a CLI e o servidor
(health/demo/POST/página).

## Privacidade

- Servidor só em `127.0.0.1:2230`; sem conta, sem nuvem, sem telemetria,
  sem CDN e sem nenhuma chamada de rede externa.
- Nenhum dado é gravado pelo agente: a análise acontece em memória, a
  partir do arquivo que você indicar.
- Dados de exemplo são 100% fictícios e respeitosos.
- Ressalva repetida porque importa: **não é terapia** e não substitui
  ajuda profissional nem rede de proteção; em risco ou violência,
  procure ajuda especializada e os canais oficiais de emergência e
  denúncia do seu país.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
