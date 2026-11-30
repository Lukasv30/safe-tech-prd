# Checkpoint 3 ÔÇö MVP funcional (entrega 27/11/2026)

> **O que o edital pede:** "Aplica├º├úo funcional ('MVP' integrado). Front-end consumindo o Back-end."
> **O que isso significa para n├│s:** as telas do prot├│tipo da AV1 funcionando de ponta a ponta, por perfil
> (cidad├úo, agente, gestor), lendo e gravando no Supabase, publicadas em uma URL e cobertas por testes.

**Situa├º├úo ao come├ºar (25/11):** back-end completo e testado no CP2 (65/65 no e2e), front com 5 telas b├ísicas
(cadastro, login, pra├ºas, nova ocorr├¬ncia, protocolo) sem layout, sem perfis e sem as telas da equipe.

**Prazo:** 3 dias (qua 25, qui 26, sex 27). Por isso o plano ├® enxuto: cada pessoa entrega algo vis├¡vel
e todo c├│digo que entra j├í vem **escrito e verificado** nos roteiros (SQL testado no PGlite, front com
`tsc`, `eslint` e `vite build` passando). O trabalho de cada um ├® aplicar, integrar, testar no projeto real
e abrir o PR.

## Escopo do MVP

| Tela do prot├│tipo | Rota | Perfil | Dono | Status |
|-------------------|------|--------|------|--------|
| Login / Cadastro | `/login`, `/cadastro` | todos | Santhiago | existe ÔåÆ ganha layout e redirecionamento por perfil |
| Lista de pra├ºas | `/pracas` | p├║blico | Santhiago | existe ÔåÆ vira p├║blica, com busca e cart├Áes |
| **Detalhe da pra├ºa** | `/pracas/:id` | p├║blico | Santhiago | **novo**: equipamentos, ocorr├¬ncias abertas, avalia├º├Áes, mapa |
| Registrar ocorr├¬ncia | `/ocorrencias/nova` | logado | Santhiago | existe ÔåÆ ganha **anexo de foto/v├¡deo** |
| Minhas ocorr├¬ncias / Protocolo | `/minhas-ocorrencias`, `/protocolo` | cidad├úo / p├║blico | Santhiago | **novo** / existe ÔåÆ linha do tempo |
| **Painel de ocorr├¬ncias** | `/painel` | equipe | Davi | **novo**: fila, assumir, status, finalizar |
| **Alertas em tempo real** | `/alertas` | equipe | Davi | **novo**: Realtime + reconhecer/encerrar |
| **Dashboard do gestor** | `/dashboard` | gestor/admin | Lucas | **novo**: indicadores, s├®ries, ranking |
| Rondas | ÔÇö | ÔÇö | ÔÇö | **fora do MVP** (fica para a AV2 se sobrar tempo) |
| Administra├º├úo (pra├ºas, equipamentos, usu├írios) | ÔÇö | ÔÇö | ÔÇö | **fora do MVP** (gestor cria pra├ºa via SQL/REST) |

Al├®m das telas: **deploy p├║blico** (Vercel), **CI** no GitHub (lint, build e e2e em todo PR), **massa de dados
de demonstra├º├úo**, documenta├º├úo de arquitetura e manual de uso atualizados, e testes manuais por perfil.

## Arquitetura (o que muda em rela├º├úo ao CP2)

```mermaid
flowchart LR
    subgraph Navegador
        FE[React + Vite<br/>Vercel]
    end
    subgraph Supabase
        AUTH[Auth]
        REST[PostgREST<br/>tabelas + views]
        RPC[RPC<br/>12 fun├º├Áes]
        RT[Realtime<br/>alerta, ocorrencia]
        ST[Storage<br/>bucket anexos]
        EDGE[Edge Function<br/>evento-equipamento]
        DB[(PostgreSQL<br/>schema safetech<br/>RLS)]
    end
    FE -- login/JWT --> AUTH
    FE -- supabase-js --> REST & RPC & ST
    FE -. websocket .-> RT
    REST & RPC --> DB
    RT --> DB
    EDGE -- service_role --> DB
    Sensores[C├ómeras / sensores] -- x-device-secret --> EDGE
    GH[GitHub Actions] -- e2e --> REST
```

Novidades: **4 RPCs** (`detalhe_praca`, `avaliar_praca`, `registrar_anexo`, `dashboard_resumo`), **Realtime**
na tabela `alerta`, views `vw_ocorrencia_aberta` e `vw_alerta_pendente` passam a respeitar o RLS de quem
consulta (`security_invoker`), ├¡ndice ├║nico de avalia├º├úo por usu├írio/pra├ºa, pol├¡tica para apagar o pr├│prio anexo.

## Quem faz o qu├¬

| Membro | Papel | Roteiro | Entrega |
|--------|-------|---------|---------|
| Santhiago Augusto | Front-end | [roteiro-santhiago.md](roteiro-santhiago.md) | Base do app (contexto de autentica├º├úo, layout, rotas por perfil, CSS) + telas do cidad├úo: detalhe da pra├ºa, avalia├º├úo, anexo, minhas ocorr├¬ncias, protocolo com linha do tempo. **A base dele destrava Davi e Lucas: merge at├® 14h de quarta.** |
| Davi Mendes | Back-end | [roteiro-davi.md](roteiro-davi.md) | SQL das 4 RPCs novas (`database/supabase/09_rpc_cp3.sql`) + telas da equipe: painel de ocorr├¬ncias e alertas em tempo real. |
| Lucas Victor | Engenheiro de Dados | [roteiro-lucas.md](roteiro-lucas.md) | Hardening (`10_hardening_cp3.sql`: security_invoker, Realtime, ├¡ndice), seed de demonstra├º├úo, dashboard do gestor, deploy na Vercel, CI no GitHub, e2e ampliado, tag. |
| Ana Carolina | Product Manager | [roteiro-ana.md](roteiro-ana.md) | Matriz de ader├¬ncia prot├│tipo ├ù MVP (com capturas), `docs/api/endpoints.md` v2, `docs/arquitetura/arquitetura.md` v2, manual do usu├írio, issues CP3, roteiro da apresenta├º├úo do CP3 e esbo├ºo do pitch da AV2. |
| Membro 5 / QA | QA | [roteiro-qa.md](roteiro-qa.md) | Plano de testes manuais por perfil (CT11ÔÇôCT30), execu├º├úo na quinta e na sexta, bugs como issues, evid├¬ncias. Sem 5┬║ membro, Ana absorve. |

## Cronograma

| Dia | Santhiago | Davi | Lucas | Ana / QA |
|-----|-----------|------|-------|----------|
| **Qua 25/11** | Manh├ú: `AuthContext`, `Layout`, `RotaProtegida`, `App.tsx`, CSS, p├íginas-stub. **PR da base at├® 14h.** Tarde: detalhe da pra├ºa + avalia├º├úo. | Manh├ú: aplica `09_rpc_cp3.sql` no SQL Editor, testa com `curl`, PR do SQL. Tarde: `api/equipe.ts`, `api/alertas.ts`, p├ígina Painel. | Manh├ú: `10_hardening_cp3.sql` + seed de demo no SQL Editor, roda e2e. Tarde: projeto na Vercel apontando para `main`, CI no GitHub, secrets. | Issues CP3-01..16 e quadro. Mapa de telas ├ù rotas. Come├ºa `endpoints.md` v2. QA: escreve CT11ÔÇôCT30. |
| **Qui 26/11** | Anexo na nova ocorr├¬ncia, Minhas ocorr├¬ncias, Protocolo com linha do tempo, Login por perfil. PR. | Alertas com Realtime, filtros do painel, PR. Ajuda Santhiago no que travar. | Dashboard do gestor, e2e com os casos do CP3, revisa PRs, redeploy. | Arquitetura v2, manual do usu├írio. QA: executa CT11ÔÇôCT30 na URL da Vercel, abre bugs. |
| **Sex 27/11** | Manh├ú: corre├º├Áes dos bugs do QA. Ensaio. | Manh├ú: corre├º├Áes. Ensaio. | Merge final, `git tag checkpoint-3`, deploy final, e2e verde na CI. | Conduz a apresenta├º├úo. QA: reexecuta os CTs que falharam, fecha issues. |

## Defini├º├úo de pronto (Checkpoint 3)

- [ ] URL p├║blica na Vercel abre a lista de pra├ºas sem login e carrega dados do Supabase.
- [ ] Cadastro ÔåÆ login ÔåÆ cada perfil cai na sua tela (cidad├úo: pra├ºas; agente: painel; gestor: dashboard).
- [ ] Cidad├úo: v├¬ detalhe da pra├ºa, avalia (nota 1ÔÇô5), registra ocorr├¬ncia **com foto**, v├¬ suas ocorr├¬ncias e a linha do tempo pelo protocolo.
- [ ] Agente: v├¬ fila no painel, assume uma ocorr├¬ncia (vira EM ATENDIMENTO), finaliza (vira RESOLVIDA), reconhece um alerta.
- [ ] Alerta criado pela Edge Function ou pelo bot├úo de p├ónico **aparece na tela de alertas sem recarregar**.
- [ ] Gestor: dashboard com indicadores, gr├ífico por dia e ranking de pra├ºas.
- [ ] Cidad├úo **n├úo** acessa `/painel`, `/alertas`, `/dashboard` (mensagem de perfil sem acesso) e n├úo l├¬ alertas pela API.
- [ ] `node database/scripts/e2e.mjs` verde (Ôëê85 testes) e CI verde no ├║ltimo PR.
- [ ] `docs/api/endpoints.md`, `docs/arquitetura/arquitetura.md`, `docs/prototipo/README.md` (ader├¬ncia) e README atualizados; manual do usu├írio publicado.
- [ ] Tudo em `main` via PR revisado, tag `checkpoint-3`.

## Regras de trabalho

- **Branches:** `feat/cp3-santhiago`, `feat/cp3-davi`, `feat/cp3-lucas`, `docs/cp3-ana`, `test/cp3-qa`. PR pequeno, um por dia por pessoa. Revis├úo cruzada: Santhiago Ôåö Davi, Lucas Ôåö Ana.
- **Ordem de merge no dia 25:** 1┬║ base do Santhiago, 2┬║ SQL do Davi e do Lucas. Painel, Alertas e Dashboard s├│ come├ºam depois de `git pull` da base, porque usam `useAuth()` e as classes do CSS.
- **Donos de arquivo (evita conflito):** `App.tsx`, `index.css`, `contexts/`, `components/` ÔåÆ Santhiago. `pages/Painel.tsx`, `pages/Alertas.tsx`, `api/equipe.ts`, `api/alertas.ts` ÔåÆ Davi. `pages/Dashboard.tsx`, `api/dashboard.ts`, `vercel.json`, `.github/workflows/` ÔåÆ Lucas. Precisa mexer em arquivo de outro? Avisa no grupo antes.
- **SQL versionado:** tudo que rodar no SQL Editor vai para `database/supabase/NN_nome.sql` no mesmo PR.
- **Chaves:** continuam s├│ no `.env` local, nos secrets da Vercel e nos secrets do GitHub. Nunca no c├│digo.
- **Dados de teste:** o e2e cria registros com prefixo `[E2E]`. Antes da apresenta├º├úo, Lucas limpa com o SQL do roteiro dele.
- **Bloqueio por mais de 1h:** avisa no grupo marcando o dono da ├írea.
