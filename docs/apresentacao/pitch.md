# SafeTech — Roteiro de 10 Minutos (CP3) e Esboço do Pitch (AV2)

## Roteiro da Apresentação do Checkpoint 3 (10 Minutos)

| Minuto | Responsável | O que apresentar |
| :--- | :--- | :--- |
| 0–1 | Ana Carolina | Problema (praças públicas do Recife, iluminação, infraestrutura e dificuldade de comunicação de ocorrências), o que era o Checkpoint 2, o que é o MVP integrado agora e apresentação da matriz de aderência (AV1 × MVP). |
| 1–4 | Santhiago Augusto | Fluxo do Cidadão na URL pública: cadastro/acesso, consulta de praça, registro de ocorrência com anexo de foto/vídeo e geração de protocolo. |
| 4–7 | Davi Mendes | Fluxo da Equipe/Agente: painel de ocorrências, assumir atendimento e resolver (retornando ao protocolo apresentado pelo Santhiago para mostrar a linha do tempo atualizada). Disparo de botão de pânico, chegada do alerta ao vivo via Realtime e reconhecimento. |
| 7–8,5 | Lucas Victor | Fluxo do Gestor: dashboard com indicadores, séries e ranking de praças. Demonstração da CI verde e suíte de testes e2e (85/85). |
| 8,5–10 | Ana Carolina | Visão geral da arquitetura em um slide, limitações atuais do MVP, próximos passos para a AV2 e abertura para perguntas. |

---

## Esboço do Pitch da AV2 (Máximo de 8 Slides)

1. **Slide 1 — Capa e Problema:** SafeTech — Segurança em Praças Públicas do Recife; sensação de insegurança, problemas de iluminação e infraestrutura e falta de um canal centralizado para comunicar riscos e acompanhar ocorrências.
2. **Slide 2 — Proposta de Solução:** Plataforma web de prevenção, informação e comunicação que conecta cidadãos, agentes de campo e gestores públicos, mantendo atalhos para serviços oficiais de emergência (190, 192, 193 e 199) sem substituí-los.
3. **Slide 3 — Demonstração (Roteiro Compacto):** Versão objetiva da jornada ao vivo: Cidadão registra ocorrência com foto e obtém protocolo → Agente assume e resolve com atualização na linha do tempo → Alerta em tempo real → Dashboard do Gestor.
4. **Slide 4 — Arquitetura da Solução:** Front-end hospedado na Vercel, banco relacional/RPCs, canal em tempo real e armazenamento de anexos, estruturados com validação automatizada e revisão de código.
5. **Slide 5 — Diferenciais Técnicos:** Envio anônimo e proteção de identidade/dados, monitoramento e alertas em tempo real e controle de acesso granular por perfil (RLS).
6. **Slide 6 — Equipe e Papéis:** Ana Carolina (Product Manager), Davi Mendes (Desenvolvedor Back-end), Lucas Victor (Engenheiro de Dados) e Santhiago Augusto (Desenvolvedor Front-end).
7. **Slide 7 — Limitações e Próximos Passos:** Evoluções previstas além do MVP: mapa interativo nativo, geolocalização automática, notificações push e alertas sonoros no navegador, exportação de relatórios, tela dedicada de rondas e administração completa.
8. **Slide 8 — Encerramento e Perguntas:** Síntese do impacto social e técnico do projeto e espaço para perguntas da banca.