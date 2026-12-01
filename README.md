# SafeTech — Segurança em Praças Públicas

Plataforma para monitoramento e gestão da segurança em praças públicas. Cidadãos registram ocorrências
(iluminação precária, vandalismo, assaltos, uso de drogas, infraestrutura danificada etc.), agentes e
gestores públicos acompanham, atendem e resolvem essas ocorrências, e equipamentos de segurança
instalados nas praças (câmeras, iluminação inteligente, botões de pânico, totens) geram alertas em
tempo real.

> Projeto Prático **AV2 — Desafios do Banco de Oportunidades (Implementação)**, Edital de Convocação nº 02/2026.2.
> Centro Universitário Maurício de Nassau (UNINASSAU) — Campus Recife (Graças) · Semestre 2026.2 · Prof. Breno Holanda.
> A AV2 transforma o protótipo validado na AV1 em uma aplicação real e funcional, com código-fonte estruturado,
> banco de dados e integrações, resolvendo um desafio do Banco de Oportunidades da Prefeitura do Recife.
>
> **Aplicação publicada:** https://safe-tech-prd.vercel.app (deploy automático a cada merge na `main`).
>
> Protótipo da AV1 (Figma Make): https://www.figma.com/make/ILamNGNr7s2SHJDX4IiLkn/SafeTech-%E2%80%94-Seguran%C3%A7a-em-Pra%C3%A7as-P%C3%BAblicas

## Equipe

| Nome | GitHub | Papel técnico |
|------|--------|---------------|
| Lucas Victor | [@Lukasv30](https://github.com/Lukasv30) | Engenheiro de Dados |
| Ana Carolina | [@carolssgalvao-ai](https://github.com/carolssgalvao-ai) | Product Manager |
| Davi Mendes  | [@davi-vini-01](https://github.com/davi-vini-01) | Desenvolvedor BackEnd |
| Santhiago Augusto | [@santhiagoagst](https://github.com/santhiagoagst) | Desenvolvedor FrontEnd |
| Paulo Santana | [@paulosantana110203-commits](https://github.com/paulosantana110203-commits) | Quality Assurance - QA |

Papéis sugeridos pelo edital: Desenvolvedor Front-end, Desenvolvedor Back-end, DBA, QA/Testes e Líder Técnico.

## Cronograma oficial (Edital nº 02/2026.2)

| Data | Etapa | Entregáveis | Status |
|------|-------|-------------|--------|
| 30/10/2026 | Checkpoint 1 | Repositório criado (com todos os membros adicionados) e Modelagem Lógica do Banco de Dados / DDL inicial | 🟢 Finalizado |
| 13/11/2026 | Checkpoint 2 | Endpoints principais criados e conexão com o banco de dados funcionando | 🟢 Finalizado |
| 27/11/2026 | Checkpoint 3 | Aplicação funcional ("MVP" integrado). Front-end consumindo o Back-end | 🟢 Finalizado |
| 01/12 a 08/12/2026 | AV2 — Apresentação Oficial | Pitch Técnico, entrega do repositório final e demonstração do software ao vivo | 🟢 Finalizado |

### Entregáveis obrigatórios

- **Repositório de código-fonte:** este repositório, com o código da aplicação.
- **Banco de dados:** scripts de criação e inserção de dados — [database/](database/).
- **Documentação técnica:** atualização do Template de Documentação, focado na Arquitetura da Solução — [docs/](docs/).
- **Apresentação final:** demonstração da aplicação rodando ao vivo e pitch.

### Critérios de avaliação

| Critério | Pontuação | O que é avaliado |
|----------|-----------|------------------|
| Funcionalidade e Aderência | 3,0 | A aplicação funciona sem erros críticos e faz o que o protótipo da AV1 propôs |
| Qualidade do Código e Boas Práticas | 3,0 | Organização, legibilidade e uso adequado de padrões no repositório |
| Estrutura e Persistência de Dados | 2,0 | Modelagem correta e capacidade de salvar/recuperar informações |
| Pitch e Domínio Técnico | 2,0 | Clareza na explicação, segurança da equipe nas tecnologias e demonstração fluida |

## Estrutura do repositório

```text
safe-tech-prd/
├── README.md
├── .env.example                     # Modelo das variáveis do healthcheck (SUPABASE_URL, SUPABASE_ANON_KEY)
├── .gitignore
├── .github/
│   └── workflows/
│       ├── ci.yml                   # CI: build + lint do front, healthcheck + e2e da API em todo PR
│       └── keepalive.yml            # Healthcheck a cada 3 dias para o Supabase gratuito não pausar
├── docs/
│   ├── api/                         # Contrato da API (endpoints.md) e coleção de testes (safetech.http)
│   ├── arquitetura/                 # Template de Documentação (Arquitetura da Solução) — checkpoints 2 e 3
│   ├── checkpoint-2/                # Plano de ação e roteiros do CP2 (endpoints + conexão)
│   ├── checkpoint-3/                # Plano de ação e roteiros do CP3 (MVP integrado)
│   ├── requisitos/
│   │   └── requisitos.md            # Requisitos funcionais e não funcionais
│   ├── modelagem/
│   │   ├── modelo-conceitual.md     # Entidades, relacionamentos e regras de negócio
│   │   ├── modelo-logico.md         # Tabelas, colunas, chaves e diagrama ER (Mermaid)
│   │   └── dicionario-de-dados.md   # Descrição campo a campo
│   └── prototipo/
│       ├── README.md                # Link do Figma e mapa de telas
│       └── telas/                   # Capturas de tela do protótipo
├── database/
│   ├── ddl/
│   │   ├── 01_schema.sql            # Schema, extensões e tipos (ENUMs)
│   │   ├── 02_tables.sql            # Criação das tabelas
│   │   ├── 03_indexes.sql           # Índices
│   │   ├── 04_triggers.sql          # Triggers (atualizado_em, histórico de status)
│   │   └── 05_views.sql             # Views de apoio (dashboard, ocorrências abertas)
│   ├── seeds/
│   │   ├── 01_seed_dev.sql          # Dados iniciais para desenvolvimento
│   │   ├── 02_seed_demo_cp3.sql     # Massa de dados para a demonstração do MVP
│   │   └── 03_pracas_recife.sql     # 10 praças e parques conhecidos do Recife, com equipamentos e ocorrências
│   ├── supabase/                    # Grants da API, Auth, RLS, Storage, usuários demo (01..05) — só no Supabase
│   └── scripts/
│       ├── healthcheck.sh           # Testa a API do Supabase (praças, resumo, RPC)
│       ├── e2e.mjs                  # Teste ponta a ponta: REST, RPCs, Auth, RLS, Storage, Edge Function
│       ├── limpar_e2e.sql           # Remove os registros [E2E] antes de apresentar
│       ├── criar_usuarios_demo.sh   # Cadastra os usuários demo pela API do Auth
│       ├── create_db.sql            # Cria o banco de dados
│       ├── drop_all.sql             # Remove o schema (reset)
│       └── run_all.ps1 / run_all.sh # Executa DDL + seeds em ordem
├── supabase/
│   ├── config.toml                  # Projeto da Supabase CLI
│   └── functions/
│       └── evento-equipamento/      # Edge Function: eventos de câmeras/sensores → alertas
└── src/
    ├── backend/                     # Reservado (a lógica de servidor vive no Supabase: RPC + Edge Functions)
    └── frontend/                    # React + Vite + supabase-js (vercel.json: deploy na Vercel)
        └── src/
            ├── api/                 # Uma função por endpoint (REST, RPC, Storage, Realtime)
            ├── components/          # ui.tsx (design system), layout/ (AppShell, AuthLayout), MapaPracas
            ├── contexts/            # AuthContext: sessão e perfil do usuário
            ├── lib/                 # supabase.ts (cliente) e format.ts (rótulos, datas, nível de atenção)
            ├── pages/               # Uma tela por arquivo, carregada sob demanda
            └── styles/app.css       # Tokens e componentes visuais
```

## Front-end

Aplicação React 19 + Vite + TypeScript, publicada em https://safe-tech-prd.vercel.app.

| Perfil | Telas |
|--------|-------|
| Público | Página inicial, praças (lista e mapa), detalhe da praça, consulta de protocolo |
| Cidadão | Registrar ocorrência (com fotos e opção anônima), minhas ocorrências, avaliar praça |
| Agente | Painel de ocorrências (assumir, analisar, finalizar, cancelar), alertas em tempo real |
| Gestor / Admin | Tudo do agente + dashboard com indicadores |

- **Design system próprio** em `src/styles/app.css` (tokens de cor, tipografia Inter, componentes) e `src/components/ui.tsx`.
  Ícones: `lucide-react`. Mapa: `leaflet` com OpenStreetMap.
- **Carregamento sob demanda:** cada página e o mapa viram arquivos separados no build; o cidadão não baixa o
  código do painel nem do dashboard.
- **Nível de atenção da praça** (Tranquila, Atenção, Crítica): combina ocorrências em aberto, alertas pendentes e a
  nota dos cidadãos (`src/lib/format.ts`). Aparece no mapa, nos cartões, no detalhe e no ranking do dashboard.
- **Acesso rápido de demonstração** na tela de login (cidadão, agente, gestor). Para esconder:
  `VITE_MOSTRAR_DEMO=false` nas variáveis da Vercel.

```bash
cd src/frontend
cp .env.example .env      # VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm ci
npm run dev               # http://localhost:5173
npm run lint && npm run build
```

## Back-end: Supabase (Checkpoint 2)

O back-end é o **Supabase**: PostgreSQL gerenciado com o schema `safetech`, API REST automática (PostgREST),
funções RPC para as regras de negócio, Supabase Auth para login e uma Edge Function para eventos de equipamentos.

- **Plano de ação e divisão por membro:** [docs/checkpoint-2/README.md](docs/checkpoint-2/README.md).
- **Ordem de aplicação no SQL Editor:** `database/ddl/01..05` → `database/seeds/01` → `database/supabase/01..05`
  (detalhes em [Ambiente Supabase](#ambiente-supabase)).
- **Contrato da API:** [docs/api/endpoints.md](docs/api/endpoints.md) · testes: [docs/api/safetech.http](docs/api/safetech.http).
- **Configuração local:** copie `.env.example` para `.env` na raiz (usado pelo healthcheck) e
  `src/frontend/.env.example` para `src/frontend/.env` (usado pelo front). Preencha com a `Project URL` e a
  `anon key` do painel. Os arquivos `.env` são ignorados pelo git; as chaves nunca são commitadas.
- Como o schema não é o `public`, chamadas REST usam `Accept-Profile: safetech` (GET) ou `Content-Profile: safetech`
  (POST/PATCH/RPC); no supabase-js basta `createClient(url, key, { db: { schema: 'safetech' } })`.

## Banco de dados

- **SGBD:** PostgreSQL 15+ (compatível com Supabase).
- **Schema:** `safetech`.
- **Modelagem completa:** [docs/modelagem/modelo-logico.md](docs/modelagem/modelo-logico.md).

### Executando a DDL

Com o `psql` instalado e um servidor PostgreSQL rodando:

```bash
# 1. Criar o banco (apenas uma vez)
psql -U postgres -f database/scripts/create_db.sql

# 2. Criar schema, tabelas, índices, triggers, views e carregar seeds
cd database/scripts
./run_all.sh            # Linux / macOS / Git Bash
.\run_all.ps1           # Windows PowerShell
```

Para resetar o banco em desenvolvimento:

```bash
psql -U postgres -d safetech -f database/scripts/drop_all.sql
```

Variáveis de conexão aceitas pelos scripts: `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`
(padrão: `localhost`, `5432`, `postgres`, vazio, `safetech`).

### Ambiente Supabase

O ambiente oficial do projeto (Checkpoint 2 em diante) é um projeto **Supabase** (PostgreSQL gerenciado).
A mesma DDL do Checkpoint 1 foi aplicada no **SQL Editor** e, em seguida, os scripts específicos do Supabase.

| Ordem | Arquivo | O que faz |
|-------|---------|-----------|
| 1 | `database/ddl/01_schema.sql` … `05_views.sql` | Schema `safetech`, tipos, tabelas, índices, triggers e views (igual ao ambiente local) |
| 2 | `database/seeds/01_seed_dev.sql` | Dados de desenvolvimento (praças, categorias, equipamentos, ocorrências) |
| 3 | `database/supabase/01_supabase_grants.sql` | Permissões dos papéis da API: `anon` (leitura pública de praças, categorias e resumo), `authenticated` e `service_role` |
| 4 | `database/supabase/02_supabase_auth.sql` | Integra o Supabase Auth com `usuario`: `senha_hash` opcional, trigger que cria o perfil ao cadastrar, funções `perfil_atual()`, `eh_equipe()`, `eh_gestor()` |
| 5 | `database/supabase/03_rls.sql` | Row Level Security por perfil (cidadão vê só as próprias ocorrências; equipe vê alertas, atendimentos e rondas; gestor cadastra praças) |
| 6 | `database/supabase/04_storage.sql` | Políticas do bucket `anexos` (leitura pública, upload só logado, cada um apaga só o que enviou) |
| 7 | `database/supabase/05_users_teste.sql` | Promove os usuários demo criados no painel (`*.demo@safetech.app`) para AGENTE, GESTOR e ADMIN |
| 8 | `database/supabase/08_supabase_rpc.sql` | RPCs de negócio do CP2: registrar/consultar ocorrência, status, atendimento, alertas, botão de pânico, minhas ocorrências |
| 9 | `database/supabase/09_rpc_cp3.sql` | RPCs do MVP: `detalhe_praca`, `avaliar_praca`, `registrar_anexo`, `dashboard_resumo` |
| 10 | `database/supabase/10_hardening_cp3.sql` | Views `vw_ocorrencia_aberta` e `vw_alerta_pendente` passam a respeitar o RLS (`security_invoker`), Realtime em `alerta` e `ocorrencia`, uma avaliação por usuário/praça, exclusão do próprio anexo |
| 11 | `database/seeds/02_seed_demo_cp3.sql` | Massa de dados para a demonstração (30 dias de ocorrências, alertas, rondas, avaliações). Idempotente |
| 12 | `database/seeds/03_pracas_recife.sql` | 10 praças e parques conhecidos do Recife (Jaqueira, Tamarineira, Dona Lindu, 13 de Maio...) com equipamentos, ocorrências e avaliações. Idempotente |

Antes de uma apresentação, `database/scripts/limpar_e2e.sql` remove os registros `[E2E]` criados pelos testes.

Configurações feitas no painel (não ficam em SQL): schema `safetech` adicionado em **Settings → API → Exposed
schemas**; confirmação de e-mail desativada em **Authentication → Providers → Email** (ambiente de
desenvolvimento); bucket público `anexos` criado em **Storage**; usuários demo criados em **Authentication → Users**.

Para conferir a conexão (lista praças, resumo e consulta um protocolo via RPC):

```bash
cp .env.example .env            # preencha SUPABASE_URL e SUPABASE_ANON_KEY
bash database/scripts/healthcheck.sh      # conexão básica
node database/scripts/e2e.mjs             # bateria completa (65 do CP2 + 21 do CP3); evidências em docs/checkpoint-*/evidencias/e2e-api.md
```

As regras de negócio (RPCs) e a Edge Function de eventos de equipamentos são descritas em
[docs/checkpoint-2/README.md](docs/checkpoint-2/README.md) e no contrato [docs/api/endpoints.md](docs/api/endpoints.md).

## Visão geral do modelo

| Tabela | Descrição |
|--------|-----------|
| `usuario` | Cidadãos, agentes, gestores e administradores da plataforma |
| `praca` | Praças públicas monitoradas (endereço e geolocalização) |
| `equipamento` | Equipamentos de segurança instalados nas praças (câmera, iluminação, botão de pânico, totem, sensor) |
| `categoria_ocorrencia` | Tipos de ocorrência (iluminação, vandalismo, assalto, ...) com gravidade padrão |
| `ocorrencia` | Registro de ocorrências feitas por cidadãos ou agentes |
| `anexo_ocorrencia` | Fotos/vídeos anexados a uma ocorrência |
| `historico_ocorrencia` | Trilha de mudanças de status de cada ocorrência |
| `atendimento` | Vínculo entre agente responsável e ocorrência |
| `alerta` | Alertas gerados por equipamentos, botão de pânico ou manualmente |
| `ronda` | Rondas/patrulhas realizadas por agentes em uma praça |
| `avaliacao_praca` | Avaliação da sensação de segurança da praça pelos cidadãos |
| `notificacao` | Notificações enviadas aos usuários |

## Convenções de colaboração

- **Branches:** `main` (estável) ← `feature/<descricao-curta>`, `fix/<descricao-curta>`, `docs/<descricao-curta>`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/) — ex.: `feat(db): adiciona tabela alerta`, `docs: atualiza dicionário de dados`.
- **Pull Requests:** toda alteração em `main` passa por PR com revisão de pelo menos um membro.
- **SQL:** nomes em `snake_case`, singular para tabelas, chaves primárias `id`, chaves estrangeiras `<tabela>_id`.
