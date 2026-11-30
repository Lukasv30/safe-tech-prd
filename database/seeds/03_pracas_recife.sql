-- =============================================================================
-- SafeTech — 03_pracas_recife.sql : praças e parques conhecidos do Recife
-- Idempotente (IDs fixos, ON CONFLICT / NOT EXISTS). Aplicar depois de 01_seed_dev e 02_seed_demo_cp3.
-- Coordenadas aproximadas (centro do espaço), suficientes para o mapa da aplicação.
-- Gerado a partir de uma lista única de dados; para mudar, edite e gere de novo.
-- =============================================================================
SET search_path TO safetech, public;

-- -----------------------------------------------------------------------------
-- Praças
-- -----------------------------------------------------------------------------
INSERT INTO praca (id, nome, descricao, logradouro, numero, bairro, cidade, uf, cep, latitude, longitude, area_m2, horario_abertura, horario_fechamento) VALUES
    ('aaaaaaaa-0000-0000-0000-000000000004', 'Parque da Jaqueira',
     'Um dos maiores parques da Zona Norte, com pista de cooper, ciclovia, playgrounds, quadras e a capela de Nossa Senhora da Conceição.',
     'Av. Rui Barbosa', 's/n', 'Jaqueira', 'Recife', 'PE', NULL, -8.0371, -34.9052, 70000, '05:00', '22:00'),
    ('aaaaaaaa-0000-0000-0000-000000000005', 'Parque da Tamarineira',
     'Área verde no bairro da Tamarineira, com trilhas sombreadas, espaços de convivência e atividades ao ar livre.',
     'Parque da Tamarineira', 's/n', 'Tamarineira', 'Recife', 'PE', NULL, -8.0292, -34.9041, 50000, '05:00', '21:00'),
    ('aaaaaaaa-0000-0000-0000-000000000006', 'Praça de Boa Viagem',
     'Praça em frente à orla, conhecida pela feira de artesanato e comidas típicas nos fins de semana.',
     'Av. Boa Viagem', 's/n', 'Boa Viagem', 'Recife', 'PE', NULL, -8.1283, -34.8991, 6000, NULL, NULL),
    ('aaaaaaaa-0000-0000-0000-000000000007', 'Parque Dona Lindu',
     'Parque à beira-mar projetado por Oscar Niemeyer, com teatro, galeria de arte, quadras e pista de skate.',
     'Av. Boa Viagem', 's/n', 'Boa Viagem', 'Recife', 'PE', NULL, -8.1419, -34.9033, 33000, '05:00', '22:00'),
    ('aaaaaaaa-0000-0000-0000-000000000008', 'Praça da República',
     'Praça histórica cercada pelo Palácio do Campo das Princesas, Teatro de Santa Isabel e Palácio da Justiça, com o baobá centenário.',
     'Praça da República', 's/n', 'Santo Antônio', 'Recife', 'PE', NULL, -8.0597, -34.8774, 15000, NULL, NULL),
    ('aaaaaaaa-0000-0000-0000-000000000009', 'Parque 13 de Maio',
     'Parque centenário no centro da cidade, com lago, viveiro, playground e árvores de grande porte.',
     'Parque 13 de Maio', 's/n', 'Boa Vista', 'Recife', 'PE', NULL, -8.0572, -34.8846, 69000, '05:00', '20:00'),
    ('aaaaaaaa-0000-0000-0000-000000000010', 'Parque Santana',
     'Parque às margens do Capibaribe com quadras, pista de skate, academia ao ar livre e área de eventos.',
     'Parque Santana', 's/n', 'Santana', 'Recife', 'PE', NULL, -8.0317, -34.9179, 63000, '05:00', '22:00'),
    ('aaaaaaaa-0000-0000-0000-000000000011', 'Praça Euclides da Cunha',
     'Jardim projetado por Burle Marx com plantas da caatinga, conhecido como Praça do Internacional.',
     'Praça Euclides da Cunha', 's/n', 'Madalena', 'Recife', 'PE', NULL, -8.0539, -34.9096, 9000, NULL, NULL),
    ('aaaaaaaa-0000-0000-0000-000000000012', 'Praça Maciel Pinheiro',
     'Praça com chafariz histórico no coração da Boa Vista, rodeada de casarões e comércio popular.',
     'Praça Maciel Pinheiro', 's/n', 'Boa Vista', 'Recife', 'PE', NULL, -8.0603, -34.8829, 4000, NULL, NULL),
    ('aaaaaaaa-0000-0000-0000-000000000013', 'Praça do Arsenal',
     'Praça no Recife Antigo, ao lado do Paço do Frevo, palco de shows e eventos culturais.',
     'Praça do Arsenal da Marinha', 's/n', 'Recife', 'Recife', 'PE', NULL, -8.0613, -34.8714, 5000, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Equipamentos de segurança
-- -----------------------------------------------------------------------------
INSERT INTO equipamento (id, praca_id, tipo, codigo, descricao, localizacao, status, instalado_em) VALUES
    ('bbbbbbbb-0000-0000-0000-000000000101', 'aaaaaaaa-0000-0000-0000-000000000004', 'CAMERA', 'CAM-JAQ-01', 'Câmera dome 360°', 'Entrada da Av. Rui Barbosa', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000102', 'aaaaaaaa-0000-0000-0000-000000000004', 'CAMERA', 'CAM-JAQ-02', 'Câmera fixa', 'Pista de cooper', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000103', 'aaaaaaaa-0000-0000-0000-000000000004', 'ILUMINACAO', 'ILU-JAQ-01', 'Poste LED inteligente', 'Ciclovia', 'INOPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000104', 'aaaaaaaa-0000-0000-0000-000000000004', 'BOTAO_PANICO', 'BTN-JAQ-01', 'Botão de pânico com interfone', 'Playground', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000105', 'aaaaaaaa-0000-0000-0000-000000000005', 'CAMERA', 'CAM-TAM-01', 'Câmera dome 360°', 'Portão principal', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000106', 'aaaaaaaa-0000-0000-0000-000000000005', 'ILUMINACAO', 'ILU-TAM-01', 'Poste LED inteligente', 'Trilha central', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000107', 'aaaaaaaa-0000-0000-0000-000000000005', 'TOTEM', 'TTM-TAM-01', 'Totem de emergência', 'Área de convivência', 'EM_MANUTENCAO', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000108', 'aaaaaaaa-0000-0000-0000-000000000006', 'CAMERA', 'CAM-BVG-01', 'Câmera PTZ', 'Feira de artesanato', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000109', 'aaaaaaaa-0000-0000-0000-000000000006', 'SENSOR_RUIDO', 'SRU-BVG-01', 'Sensor de ruído', 'Palco da praça', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000110', 'aaaaaaaa-0000-0000-0000-000000000006', 'BOTAO_PANICO', 'BTN-BVG-01', 'Botão de pânico', 'Calçadão', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000111', 'aaaaaaaa-0000-0000-0000-000000000007', 'CAMERA', 'CAM-DLI-01', 'Câmera dome 360°', 'Entrada do teatro', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000112', 'aaaaaaaa-0000-0000-0000-000000000007', 'CAMERA', 'CAM-DLI-02', 'Câmera fixa', 'Pista de skate', 'INOPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000113', 'aaaaaaaa-0000-0000-0000-000000000007', 'ILUMINACAO', 'ILU-DLI-01', 'Poste LED inteligente', 'Quadras', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000114', 'aaaaaaaa-0000-0000-0000-000000000007', 'TOTEM', 'TTM-DLI-01', 'Totem de emergência', 'Galeria', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000115', 'aaaaaaaa-0000-0000-0000-000000000008', 'CAMERA', 'CAM-REP-01', 'Câmera PTZ', 'Frente ao Teatro de Santa Isabel', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000116', 'aaaaaaaa-0000-0000-0000-000000000008', 'ILUMINACAO', 'ILU-REP-01', 'Iluminação cênica', 'Baobá', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000117', 'aaaaaaaa-0000-0000-0000-000000000009', 'CAMERA', 'CAM-TMA-01', 'Câmera dome 360°', 'Lago', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000118', 'aaaaaaaa-0000-0000-0000-000000000009', 'ILUMINACAO', 'ILU-TMA-01', 'Poste LED inteligente', 'Alameda central', 'INOPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000119', 'aaaaaaaa-0000-0000-0000-000000000009', 'BOTAO_PANICO', 'BTN-TMA-01', 'Botão de pânico', 'Playground', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000120', 'aaaaaaaa-0000-0000-0000-000000000010', 'CAMERA', 'CAM-SAN-01', 'Câmera fixa', 'Pista de skate', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000121', 'aaaaaaaa-0000-0000-0000-000000000010', 'SENSOR_PRESENCA', 'SPR-SAN-01', 'Sensor de presença', 'Margem do rio', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000122', 'aaaaaaaa-0000-0000-0000-000000000010', 'BOTAO_PANICO', 'BTN-SAN-01', 'Botão de pânico', 'Academia ao ar livre', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000123', 'aaaaaaaa-0000-0000-0000-000000000011', 'CAMERA', 'CAM-EUC-01', 'Câmera fixa', 'Jardim de Burle Marx', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000124', 'aaaaaaaa-0000-0000-0000-000000000011', 'ILUMINACAO', 'ILU-EUC-01', 'Poste LED', 'Calçada da Rua Benfica', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000125', 'aaaaaaaa-0000-0000-0000-000000000012', 'CAMERA', 'CAM-MPI-01', 'Câmera PTZ', 'Chafariz', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000126', 'aaaaaaaa-0000-0000-0000-000000000012', 'TOTEM', 'TTM-MPI-01', 'Totem de emergência', 'Esquina com a Rua da Imperatriz', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000127', 'aaaaaaaa-0000-0000-0000-000000000013', 'CAMERA', 'CAM-ARS-01', 'Câmera PTZ', 'Paço do Frevo', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000128', 'aaaaaaaa-0000-0000-0000-000000000013', 'SENSOR_RUIDO', 'SRU-ARS-01', 'Sensor de ruído', 'Palco de eventos', 'OPERANTE', '2025-06-01'),
    ('bbbbbbbb-0000-0000-0000-000000000129', 'aaaaaaaa-0000-0000-0000-000000000013', 'BOTAO_PANICO', 'BTN-ARS-01', 'Botão de pânico', 'Acesso à Rua do Bom Jesus', 'OPERANTE', '2025-06-01')
ON CONFLICT (codigo) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Ocorrências (protocolo e histórico pelas triggers; criado_em acompanha ocorrida_em)
-- -----------------------------------------------------------------------------
WITH dados (id, praca, categoria, autor, titulo, descricao, gravidade, anonima, dias_atras) AS (VALUES
    ('dddddddd-0000-0000-0000-000000000101'::uuid, 'aaaaaaaa-0000-0000-0000-000000000004'::uuid, 'Iluminação precária', '44444444-4444-4444-4444-444444444444'::uuid, 'Ciclovia escura no trecho do lago', 'Poste LED da ciclovia apagado há uma semana; à noite o trecho fica sem visibilidade.', 'MEDIA'::nivel_gravidade, FALSE, 6),
    ('dddddddd-0000-0000-0000-000000000102'::uuid, 'aaaaaaaa-0000-0000-0000-000000000004'::uuid, 'Assalto / Roubo', NULL::uuid, 'Roubo de bicicleta na saída da Rui Barbosa', 'Dois homens abordaram um ciclista às 19h na saída do parque.', 'ALTA'::nivel_gravidade, TRUE, 3),
    ('dddddddd-0000-0000-0000-000000000103'::uuid, 'aaaaaaaa-0000-0000-0000-000000000004'::uuid, 'Vandalismo', '66666666-6666-6666-6666-666666666666'::uuid, 'Banco quebrado perto do playground', 'Banco de madeira com tábuas soltas, risco para crianças.', 'BAIXA'::nivel_gravidade, FALSE, 14),
    ('dddddddd-0000-0000-0000-000000000104'::uuid, 'aaaaaaaa-0000-0000-0000-000000000005'::uuid, 'Pessoa suspeita', NULL::uuid, 'Pessoa rondando a trilha central', 'Homem abordando quem caminha sozinho no fim da tarde.', 'MEDIA'::nivel_gravidade, TRUE, 2),
    ('dddddddd-0000-0000-0000-000000000105'::uuid, 'aaaaaaaa-0000-0000-0000-000000000006'::uuid, 'Aglomeração / Briga', '77777777-7777-7777-7777-777777777777'::uuid, 'Briga durante a feira de domingo', 'Discussão entre ambulantes terminou em agressão perto do palco.', 'ALTA'::nivel_gravidade, FALSE, 9),
    ('dddddddd-0000-0000-0000-000000000106'::uuid, 'aaaaaaaa-0000-0000-0000-000000000006'::uuid, 'Assalto / Roubo', NULL::uuid, 'Arrastão no calçadão', 'Grupo levou celulares de turistas no fim da tarde de sábado.', 'CRITICA'::nivel_gravidade, TRUE, 1),
    ('dddddddd-0000-0000-0000-000000000107'::uuid, 'aaaaaaaa-0000-0000-0000-000000000007'::uuid, 'Equipamento de segurança', '55555555-5555-5555-5555-555555555555'::uuid, 'Câmera da pista de skate sem funcionar', 'A câmera da pista de skate está com a luz apagada e virada para cima.', 'ALTA'::nivel_gravidade, FALSE, 5),
    ('dddddddd-0000-0000-0000-000000000108'::uuid, 'aaaaaaaa-0000-0000-0000-000000000008'::uuid, 'Infraestrutura danificada', '44444444-4444-4444-4444-444444444444'::uuid, 'Piso solto perto do baobá', 'Pedras portuguesas soltas formando buraco no caminho principal.', 'BAIXA'::nivel_gravidade, FALSE, 20),
    ('dddddddd-0000-0000-0000-000000000109'::uuid, 'aaaaaaaa-0000-0000-0000-000000000009'::uuid, 'Iluminação precária', '66666666-6666-6666-6666-666666666666'::uuid, 'Alameda central às escuras', 'Postes da alameda central não acendem; o parque fica deserto à noite.', 'MEDIA'::nivel_gravidade, FALSE, 4),
    ('dddddddd-0000-0000-0000-000000000110'::uuid, 'aaaaaaaa-0000-0000-0000-000000000009'::uuid, 'Uso de drogas', NULL::uuid, 'Uso de drogas perto do lago', 'Grupo usando drogas no banco próximo ao lago durante a tarde.', 'ALTA'::nivel_gravidade, TRUE, 7),
    ('dddddddd-0000-0000-0000-000000000111'::uuid, 'aaaaaaaa-0000-0000-0000-000000000010'::uuid, 'Vandalismo', '77777777-7777-7777-7777-777777777777'::uuid, 'Pichação na pista de skate', 'Pichações novas cobrindo as rampas da pista.', 'BAIXA'::nivel_gravidade, FALSE, 11),
    ('dddddddd-0000-0000-0000-000000000112'::uuid, 'aaaaaaaa-0000-0000-0000-000000000012'::uuid, 'Assalto / Roubo', NULL::uuid, 'Furto de celular no chafariz', 'Celular furtado enquanto a vítima esperava o ônibus.', 'ALTA'::nivel_gravidade, TRUE, 3),
    ('dddddddd-0000-0000-0000-000000000113'::uuid, 'aaaaaaaa-0000-0000-0000-000000000013'::uuid, 'Aglomeração / Briga', '55555555-5555-5555-5555-555555555555'::uuid, 'Confusão na saída de show', 'Empurra-empurra na saída do show de sexta, sem feridos graves.', 'MEDIA'::nivel_gravidade, FALSE, 16),
    ('dddddddd-0000-0000-0000-000000000114'::uuid, 'aaaaaaaa-0000-0000-0000-000000000011'::uuid, 'Infraestrutura danificada', '44444444-4444-4444-4444-444444444444'::uuid, 'Grade do jardim arrancada', 'Parte da grade que protege os cactos foi arrancada.', 'BAIXA'::nivel_gravidade, FALSE, 8)
)
INSERT INTO ocorrencia (id, praca_id, categoria_id, autor_id, titulo, descricao, gravidade, anonima, ocorrida_em, criado_em)
SELECT d.id, d.praca, c.id, d.autor, d.titulo, d.descricao, d.gravidade, d.anonima,
       NOW() - make_interval(days => d.dias_atras, hours => 3),
       NOW() - make_interval(days => d.dias_atras, hours => 2)
  FROM dados d JOIN categoria_ocorrencia c ON c.nome = d.categoria
ON CONFLICT (id) DO NOTHING;

UPDATE ocorrencia SET status = 'EM_ANALISE' WHERE id IN ('dddddddd-0000-0000-0000-000000000102', 'dddddddd-0000-0000-0000-000000000110') AND status = 'ABERTA';

-- Atendidas pelo agente demo do seed (resolvidas e a que segue em atendimento)
INSERT INTO atendimento (ocorrencia_id, agente_id, atribuido_por, iniciado_em, finalizado_em, relato)
SELECT o.id, '33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222',
       o.criado_em + INTERVAL '3 hours', o.criado_em + INTERVAL '1 day', 'Equipe acionada e situação normalizada.'
  FROM ocorrencia o
 WHERE o.id IN ('dddddddd-0000-0000-0000-000000000103', 'dddddddd-0000-0000-0000-000000000105', 'dddddddd-0000-0000-0000-000000000108', 'dddddddd-0000-0000-0000-000000000113', 'dddddddd-0000-0000-0000-000000000107')
   AND NOT EXISTS (SELECT 1 FROM atendimento a WHERE a.ocorrencia_id = o.id);

UPDATE ocorrencia SET status = 'RESOLVIDA' WHERE id IN ('dddddddd-0000-0000-0000-000000000103', 'dddddddd-0000-0000-0000-000000000105', 'dddddddd-0000-0000-0000-000000000108', 'dddddddd-0000-0000-0000-000000000113') AND status <> 'RESOLVIDA';
UPDATE atendimento SET finalizado_em = NULL, relato = NULL WHERE ocorrencia_id IN ('dddddddd-0000-0000-0000-000000000107');
UPDATE ocorrencia SET status = 'CANCELADA' WHERE id IN ('dddddddd-0000-0000-0000-000000000111') AND status <> 'CANCELADA';

-- -----------------------------------------------------------------------------
-- Avaliações de sensação de segurança (uma por usuário em cada praça)
-- -----------------------------------------------------------------------------
INSERT INTO avaliacao_praca (praca_id, usuario_id, nota, comentario)
SELECT v.praca, v.usuario, v.nota, v.comentario
  FROM (VALUES
    ('aaaaaaaa-0000-0000-0000-000000000004'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 4, 'Ótimo para correr de manhã; à noite o trecho do lago fica escuro.'),
    ('aaaaaaaa-0000-0000-0000-000000000004'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 4, 'Bem movimentado e com guarda municipal.'),
    ('aaaaaaaa-0000-0000-0000-000000000005'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 3, 'Bonito, mas faltam câmeras nas trilhas.'),
    ('aaaaaaaa-0000-0000-0000-000000000006'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 3, 'De dia tranquilo; na feira é preciso cuidado com o celular.'),
    ('aaaaaaaa-0000-0000-0000-000000000006'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 2, 'Arrastões frequentes no fim da tarde.'),
    ('aaaaaaaa-0000-0000-0000-000000000007'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 4, 'Bem iluminado e com bastante gente.'),
    ('aaaaaaaa-0000-0000-0000-000000000008'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 4, 'Policiamento por causa do Palácio.'),
    ('aaaaaaaa-0000-0000-0000-000000000009'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 2, 'Evito depois que escurece.'),
    ('aaaaaaaa-0000-0000-0000-000000000010'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 4, 'Ótimo para levar as crianças no fim de semana.'),
    ('aaaaaaaa-0000-0000-0000-000000000011'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 5, 'Tranquila e bem cuidada.'),
    ('aaaaaaaa-0000-0000-0000-000000000012'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 2, 'Muito furto perto do ponto de ônibus.'),
    ('aaaaaaaa-0000-0000-0000-000000000013'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 3, 'Seguro em dia de evento, vazio no resto da semana.')
  ) AS v(praca, usuario, nota, comentario)
 WHERE NOT EXISTS (SELECT 1 FROM avaliacao_praca a WHERE a.praca_id = v.praca AND a.usuario_id = v.usuario);
