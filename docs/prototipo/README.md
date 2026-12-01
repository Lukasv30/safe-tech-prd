# SafeTech — Matriz de Aderência (AV1 × MVP Checkpoint 3)

Documento de referência para o critério **Funcionalidade e Aderência** (peso **3,0** no projeto SafeTech — Segurança em Praças Públicas, Recife), consolidando a evolução entre o protótipo navegável da AV1 e o MVP integrado do Checkpoint 3.

## 1. Contexto e Evolução da AV1 para o Checkpoint 3

Na AV1, o SafeTech foi concebido como protótipo navegável focado na comunicação de ocorrências (iluminação precária, vandalismo, situações suspeitas, violência e infraestrutura danificada), consulta de informações de praças públicas do Recife, visualização de pontos de atenção e atalhos para serviços oficiais de emergência (Polícia Militar 190, SAMU 192, Corpo de Bombeiros 193 e Defesa Civil 199).

No Checkpoint 3, o projeto evolui para um MVP integrado conectado ao banco de dados, cobrindo fluxos públicos e autenticados para Cidadão, Agente de Campo e Gestor, mantendo a premissa de prevenção, informação e comunicação sem substituir os canais oficiais de emergência.

## 2. Aderência protótipo (AV1) × MVP (Checkpoint 3)

| Tela do protótipo | Rota no MVP | Perfil | O que funciona | Fora do MVP | Captura |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Login / Cadastro | `/login`, `/cadastro` | todos | Cadastro cria conta no Auth e perfil em `usuario`; login redireciona por perfil | Login social | `telas/mvp-login.png` |
| Lista de praças | `/pracas` | público | Cartões com ocorrências abertas, alertas e nota; busca por nome/bairro | Mapa interativo (link para OpenStreetMap no detalhe) | `telas/mvp-pracas.png` |
| Detalhe da praça | `/pracas/:id` | público | Endereço, horário, indicadores, equipamentos e status, ocorrências abertas, avaliações com estrelas | — | `telas/mvp-praca.png` |
| Registrar ocorrência | `/ocorrencias/nova` | logado | Praça, categoria, gravidade, anônima, até 3 fotos/vídeos; protocolo gerado | Geolocalização automática | `telas/mvp-nova-ocorrencia.png` |
| Minhas ocorrências / Protocolo | `/minhas-ocorrencias`, `/protocolo` | cidadão / público | Lista com status e anexos; linha do tempo pelo protocolo sem login | Notificações push | `telas/mvp-protocolo.png` |
| Painel de ocorrências | `/painel` | equipe | Fila por gravidade, filtros, histórico, assumir, em análise, finalizar, cancelar | Atribuir a outro agente pela tela (RPC existe) | `telas/mvp-painel.png` |
| Alertas em tempo real | `/alertas` | equipe | Pendentes chegam ao vivo (Realtime); reconhecer, encerrar, falso positivo; histórico | Som/notificação do navegador | `telas/mvp-alertas.png` |
| Rondas | — | — | — | Toda a tela (tabela `ronda` e RLS existem) | — |
| Dashboard do gestor | `/dashboard` | gestor/admin | 8 indicadores, série por dia, por categoria/status/gravidade, ranking de praças, alertas pendentes | Exportar relatório | `telas/mvp-dashboard.png` |
| Administração | — | — | Gestor cria/edita praça via API (RLS); demais via SQL | Toda a tela | — |

## 3. Diretrizes para Capturas de Tela e Comparação Visual

- **Resolução e ambiente:** autenticar em cada perfil na URL publicada na Vercel, mantendo a janela do navegador em torno de **1280 px** de largura.
- **Arquivos no repositório:** salvar as capturas do MVP em `docs/prototipo/telas/` com os nomes indicados na coluna **Captura** (`mvp-login.png`, `mvp-pracas.png`, `mvp-praca.png`, `mvp-nova-ocorrencia.png`, `mvp-protocolo.png`, `mvp-painel.png`, `mvp-alertas.png` e `mvp-dashboard.png`).
- **Comparação lado a lado:** sempre que disponível, registrar as capturas equivalentes do protótipo (`telas/figma-<tela>.png`) para evidenciar visualmente a evolução do fluxo.