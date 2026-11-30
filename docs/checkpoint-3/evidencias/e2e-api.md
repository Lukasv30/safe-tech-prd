# Evidências — teste ponta a ponta da API (Checkpoint 3)

Executado em 29/11/2026 com `node database/scripts/e2e.mjs --md` contra o projeto Supabase do SafeTech.
A CI do GitHub roda a mesma bateria em todo push e PR (job "API").

**== Resultado: 86/86 OK**

Além dos 65 testes do CP2, cobre o que entrou no CP3:

- **Hardening** (`10_hardening_cp3.sql`): cidadão não lê alertas nem ocorrências anônimas de outros pelas views;
  agente continua vendo a fila completa; `vw_praca_resumo` continua pública; cidadão apaga o próprio anexo.
- **RPCs do MVP** (`09_rpc_cp3.sql`): `detalhe_praca` (pública, sem expor autor), `avaliar_praca` (uma por
  usuário e praça, nota 1 a 5), `registrar_anexo` (só autor ou equipe), `dashboard_resumo` (só gestor).
- **Limpeza:** ao final, o gestor cancela a ocorrência que o teste deixou em aberto, para os contadores de
  "abertas" não crescerem a cada execução.

Os casos de sucesso da Edge Function exigem `DEVICE_SECRET` e foram validados manualmente no CP2 (`davi-rpc.md`).

## Realtime (tela de alertas)

Teste com `supabase-js`: agente e cidadão assinam `postgres_changes` em `safetech.alerta`; um anônimo aciona
o botão de pânico `BTN-DERBY-01`.

| Verificação | Resultado |
|-------------|-----------|
| Canal do agente | SUBSCRIBED |
| Agente recebeu o alerta sem recarregar | sim, em ~1,2 s |
| Cidadão recebeu o alerta (não deveria) | não — o RLS vale também no Realtime |

## Deploy

| Verificação | Resultado |
|-------------|-----------|
| URL | https://safe-tech-prd.vercel.app |
| Bundle aponta para o projeto Supabase e o schema `safetech` | sim |
| Chave embutida no front | `anon` (pública); a `service_role` não aparece |
| CORS a partir do domínio da Vercel; login e lista de praças | ok |
| Recarregar rota interna (`/pracas/<id>`, `/protocolo`) | 200, sem 404 (`vercel.json`) |

## Achado durante a execução

Numa rodada, 83/84: o cidadão demo já tinha uma avaliação na Praça do Derby, feita num teste manual, e o
índice único `uk_avaliacao_praca_usuario` barrou a segunda. O banco estava correto; o teste passou a remover a
avaliação anterior antes de começar.

## Resultado por teste

| # | Grupo | Teste | Resultado | Detalhe |
|---|-------|-------|-----------|---------|
| 1 | anon | GET praca (leitura pública) | ✅ | 200 / 3 praças |
| 2 | anon | GET categoria_ocorrencia | ✅ | 200 / 9 categorias |
| 3 | anon | GET vw_praca_resumo (dashboard) | ✅ | 200 / {"nome":"Praça do Derby","ocorrencias_abertas":12,"alertas_novos":6} |
| 4 | anon | GET equipamento bloqueado sem login | ✅ | 401 |
| 5 | anon | GET ocorrencia bloqueado sem login | ✅ | 401 |
| 6 | anon | GET vw_alerta_pendente bloqueado sem login | ✅ | 401 |
| 7 | anon | RPC consultar_protocolo (seed) | ✅ | 200 / EM_ATENDIMENTO |
| 8 | anon | RPC consultar_protocolo inexistente → null | ✅ | 200 / null |
| 9 | anon | RPC registrar_ocorrencia anônima | ✅ | 200 / STC-2026-000065 |
| 10 | anon | RPC registrar_ocorrencia identificada sem login → 42501 | ✅ | 401 / É necessário estar autenticado para registrar uma ocorrência identificada |
| 11 | anon | RPC acionar_botao_panico (BTN-DERBY-01) | ✅ | 200 / NOVO |
| 12 | anon | RPC acionar_botao_panico em câmera → erro | ✅ | 400 / Equipamento CAM-DERBY-01 não é um botão de pânico operante |
| 13 | anon | RPC minhas_ocorrencias sem login → bloqueado | ✅ | 401 / É necessário estar autenticado para listar suas ocorrências |
| 14 | anon | RPC atualizar_status_ocorrencia sem login → bloqueado | ✅ | 401 / Apenas agentes, gestores ou administradores podem alterar o status |
| 15 | auth | login cidadao.demo@safetech.app | ✅ | token ok |
| 16 | auth | login agente.demo@safetech.app | ✅ | token ok |
| 17 | auth | login gestor.demo@safetech.app | ✅ | token ok |
| 18 | auth | login admin.demo@safetech.app | ✅ | token ok |
| 19 | auth | perfil_atual() de cidadao = CIDADAO | ✅ | 200 / "CIDADAO" |
| 20 | auth | perfil_atual() de agente = AGENTE | ✅ | 200 / "AGENTE" |
| 21 | auth | perfil_atual() de gestor = GESTOR | ✅ | 200 / "GESTOR" |
| 22 | auth | perfil_atual() de admin = ADMIN | ✅ | 200 / "ADMIN" |
| 23 | auth | trigger Auth → usuario: cidadão vê só o próprio perfil | ✅ | 200 / {"id":"8e9aa920-1740-429d-b282-0c0ed3b0cad8","nome":"Cidad�o Demo","email":"cidadao. |
| 24 | auth | gestor vê todos os usuários | ✅ | 200 / 14 usuários |
| 25 | cidadao | RPC registrar_ocorrencia identificada | ✅ | 200 / STC-2026-000066 |
| 26 | cidadao | RPC minhas_ocorrencias contém a recém-criada | ✅ | 200 / 12 ocorrências |
| 27 | cidadao | RLS: GET ocorrencia mostra só não anônimas + as próprias (nenhuma anônima vaza) | ✅ | 200 / 26 visíveis |
| 28 | cidadao | trigger histórico: 1 registro ABERTA na criação | ✅ | 200 / [{"status_novo":"ABERTA"}] |
| 29 | cidadao | RPC consultar_protocolo do próprio registro | ✅ | 200 / ABERTA |
| 30 | cidadao | RPC atualizar_status_ocorrencia → bloqueado (42501) | ✅ | 403 / Apenas agentes, gestores ou administradores podem alterar o status |
| 31 | cidadao | RPC atribuir_atendimento → bloqueado | ✅ | 403 / Apenas a equipe pode atribuir atendimentos |
| 32 | cidadao | RPC reconhecer_alerta → bloqueado | ✅ | 403 / Apenas a equipe pode tratar alertas |
| 33 | cidadao | RLS: GET alerta vazio | ✅ | 200 / 0 |
| 34 | cidadao | GET equipamento logado lista | ✅ | 200 / 7 equipamentos |
| 35 | cidadao | RLS: PATCH praca ignorado (0 linhas) | ✅ | 200 / 0 linhas |
| 36 | cidadao | POST avaliacao_praca como eu mesmo | ✅ | 201 / 0d17d356-24cd-4a01-a17f-20a34b58add8 |
| 37 | cidadao | RLS: POST avaliacao_praca como outro usuário → bloqueado | ✅ | 403 / new row violates row-level security policy for table "avaliacao_praca" |
| 38 | cidadao | DELETE da própria avaliação (limpeza) | ✅ | 200 |
| 39 | storage | upload no bucket anexos logado | ✅ | 200 / {"Key":"anexos/e2e/1795999302057.txt","Id":"2d5edeb6-39ce-40cc-bd19-be4e12a015f7","v |
| 40 | storage | leitura pública do arquivo | ✅ | 200 |
| 41 | storage | upload sem login → bloqueado | ✅ | 400 / headers must have required property 'authorization' |
| 42 | storage | DELETE por outro usuário → bloqueado | ✅ | 400 |
| 43 | storage | DELETE pelo dono (limpeza) | ✅ | 200 / Successfully deleted |
| 44 | agente | RLS: GET alerta lista (inclui o do botão de pânico) | ✅ | 200 / 25 alertas |
| 45 | agente | GET vw_alerta_pendente | ✅ | 200 / 8 pendentes |
| 46 | agente | notificação do botão de pânico recebida | ✅ | 200 / {"titulo":"Botão de pânico acionado"} |
| 47 | agente | RPC atribuir_atendimento (assume a ocorrência do cidadão) | ✅ | 200 / 96142dc5-4b89-4c72-9659-d14a7ce5208d |
| 48 | agente | trigger: ocorrência foi para EM_ATENDIMENTO | ✅ | 200 / EM_ATENDIMENTO |
| 49 | agente | RPC finalizar_atendimento | ✅ | 200 / 2026-11-30T00:41:49.598625+00:00 |
| 50 | agente | ocorrência RESOLVIDA com resolvida_em preenchido | ✅ | 200 / {"status":"RESOLVIDA","resolvida_em":"2026-11-30T00:41:49.598625+00:00"} |
| 51 | agente | histórico: ABERTA → EM_ATENDIMENTO → RESOLVIDA | ✅ | 200 / ABERTA>EM_ATENDIMENTO>RESOLVIDA |
| 52 | agente | RPC finalizar_atendimento repetido → erro | ✅ | 500 / Atendimento 96142dc5-4b89-4c72-9659-d14a7ce5208d não encontrado ou já finalizado |
| 53 | agente | RPC reconhecer_alerta → RECONHECIDO | ✅ | 200 / RECONHECIDO |
| 54 | agente | RPC reconhecer_alerta com NOVO → erro | ✅ | 400 / Status inválido para reconhecimento |
| 55 | agente | RLS: POST praca por agente → bloqueado | ✅ | 403 / new row violates row-level security policy for table "praca" |
| 56 | gestor | RPC atualizar_status_ocorrencia (anônima → EM_ANALISE) | ✅ | 200 / EM_ANALISE |
| 57 | gestor | RPC atualizar_status_ocorrencia inexistente → P0002 | ✅ | 500 / Ocorrência 00000000-0000-0000-0000-000000000000 não encontrada |
| 58 | gestor | RPC reconhecer_alerta → ENCERRADO com encerrado_em | ✅ | 200 / ENCERRADO |
| 59 | gestor | POST praca por gestor | ✅ | 201 / 60bc82ca-9a39-4254-8ace-eb70724cd8a9 |
| 60 | gestor | PATCH praca por gestor | ✅ | 200 |
| 61 | admin | DELETE praca por admin (limpeza) | ✅ | 200 / [{"id":"60bc82ca-9a39-4254-8ace-eb70724cd8a9","nome":"[E2E] Praça temporária","descr |
| 62 | gestor | RLS: gestor vê ocorrências anônimas | ✅ | 200 / 51 ocorrências |
| 63 | gestor | GET vw_ocorrencia_aberta | ✅ | 200 / 20 abertas |
| 64 | edge | POST sem x-device-secret → 401 | ✅ | 401 / Não autorizado |
| 65 | edge | GET → 405 | ✅ | 405 / Use POST |
| 66 | cp3 | hardening: cidadão não lê alertas pela vw_alerta_pendente | ✅ | 200 / 0 alertas visíveis |
| 67 | cp3 | hardening: cidadão não vê anônimas de outros na vw_ocorrencia_aberta | ✅ | 200 / 8 visíveis |
| 68 | cp3 | hardening: agente continua vendo a fila completa (inclui anônimas) | ✅ | 200 / 20 visíveis |
| 69 | cp3 | hardening: agente continua vendo alertas pendentes | ✅ | 200 / 7 pendentes |
| 70 | cp3 | hardening: vw_praca_resumo continua pública | ✅ | 200 |
| 71 | cp3 | RPC detalhe_praca sem login | ✅ | 200 / Praça do Derby |
| 72 | cp3 | detalhe_praca não expõe autor das ocorrências | ✅ | 13 abertas |
| 73 | cp3 | detalhe_praca inexistente → null | ✅ | 200 |
| 74 | cp3 | RPC avaliar_praca sem login → bloqueado | ✅ | 401 / ├ë necess├írio estar autenticado para avaliar uma pra├ºa |
| 75 | cp3 | RPC avaliar_praca como cidadão | ✅ | 200 / 4 |
| 76 | cp3 | avaliar_praca de novo atualiza (não duplica) | ✅ | 200 |
| 77 | cp3 | só existe 1 avaliação minha nesta praça | ✅ | 1 |
| 78 | cp3 | avaliar_praca nota 9 → erro | ✅ | 400 / A nota deve ser um inteiro de 1 a 5 |
| 79 | cp3 | limpeza da avaliação | ✅ | 200 |
| 80 | cp3 | RPC registrar_anexo na própria ocorrência | ✅ | 200 / 3068d9b5-641e-4856-be2b-b866b7c21090 |
| 81 | cp3 | registrar_anexo em ocorrência de outro → bloqueado | ✅ | 403 / Apenas o autor da ocorr├¬ncia ou a equipe podem anexar arquivos |
| 82 | cp3 | registrar_anexo pela equipe em qualquer ocorrência | ✅ | 200 |
| 83 | cp3 | hardening: cidadão apaga o próprio anexo (política anexo_delete) | ✅ | 200 / 1 linhas |
| 84 | cp3 | RPC dashboard_resumo como cidadão → bloqueado | ✅ | 403 / Apenas gestores ou administradores acessam o dashboard |
| 85 | cp3 | RPC dashboard_resumo como gestor | ✅ | 200 / {"pracas":3,"alertas_novos":7,"resolvidas_periodo":19,"ocorrencias_abertas":20,"ocor |
| 86 | limpeza | ocorrência anônima do teste cancelada pelo gestor | ✅ | 200 / CANCELADA |
