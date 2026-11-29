-- Seed de teste para o banco `truco` (gerado para conferir as KPIs da dashboard).
-- Rodar DEPOIS de script-tabelas.sql:
--   mysql -h localhost -u root -p'...' truco < seed-teste.sql
use truco;

-- Usuários (senha em texto puro, igual ao projeto faz no login)
INSERT INTO Usuario (idUsuario, nome, email, senha) VALUES
  (1, 'Isabelle Silva',  'isabelle@mesa.com', '123456'),
  (2, 'Bia Costa',       'bia@mesa.com',      '123456'),
  (3, 'Caio Alves',      'caio@mesa.com',     '123456'),
  (4, 'Rafa Mendes',     'rafa@mesa.com',     '123456'),
  (5, 'Leo Martins',     'leo@mesa.com',      '123456'),
  (6, 'Pedro Nunes',     'pedro@mesa.com',    '123456'),
  (7, 'Ana Souza',       'ana@mesa.com',      '123456'),
  (8, 'Bruno Lima',      'bruno@mesa.com',    '123456'),
  (9, 'Carla Dias',      'carla@mesa.com',    '123456');

-- Grupos: 1/2/3 são os MEUS (solo, dupla, trio); 4-7 adversários; 8 só de outros jogadores
INSERT INTO Grupo (idGrupo, nome, modalidade) VALUES
  (1, 'Isabelle Solo',   'Solo'),
  (2, 'Os Vira-Mesas',   'Dupla'),
  (3, 'Zap na Mesa',     'Trio'),
  (4, 'Rafa Solo',       'Solo'),
  (5, 'Naipe Vermelho',  'Dupla'),
  (6, 'Trio do Baralho', 'Trio'),
  (7, 'Mesa Cheia',      'Trio'),
  (8, 'Bruno Solo',      'Solo');

INSERT INTO GrupoIntegrante (idIntegrante, Usuario_idUsuario) VALUES
  (1,1), (2,1), (3,1),          -- eu (solo, dupla, trio)
  (2,2),                        -- Bia comigo na dupla
  (3,3),                        -- Caio comigo no trio
  (4,4), (5,5), (5,6), (6,7), (6,8), (6,9), (7,7), (7,8), (7,9), -- adversários
  (8,8);                        -- Bruno sozinho

-- Partidas (vencedor, perdedor, pontosVencedor, pontosPerdedor, jogadaEm)
INSERT INTO Partida (idIntegrante_Vencedor, idIntegrante_Perdedor, pontosVencedor, pontosPerdedor, jogadaEm) VALUES
  (4, 1, 12, 0, DATE_ADD(DATE_ADD(NOW(), INTERVAL -330 DAY), INTERVAL -0 HOUR)),
  (5, 2, 12, 1, DATE_ADD(DATE_ADD(NOW(), INTERVAL -321 DAY), INTERVAL -7 HOUR)),
  (3, 6, 12, 2, DATE_ADD(DATE_ADD(NOW(), INTERVAL -312 DAY), INTERVAL -2 HOUR)),
  (4, 1, 12, 3, DATE_ADD(DATE_ADD(NOW(), INTERVAL -303 DAY), INTERVAL -9 HOUR)),
  (2, 5, 12, 4, DATE_ADD(DATE_ADD(NOW(), INTERVAL -293 DAY), INTERVAL -4 HOUR)),
  (3, 6, 12, 5, DATE_ADD(DATE_ADD(NOW(), INTERVAL -284 DAY), INTERVAL -11 HOUR)),
  (4, 1, 12, 6, DATE_ADD(DATE_ADD(NOW(), INTERVAL -275 DAY), INTERVAL -6 HOUR)),
  (2, 5, 12, 7, DATE_ADD(DATE_ADD(NOW(), INTERVAL -266 DAY), INTERVAL -1 HOUR)),
  (3, 6, 12, 8, DATE_ADD(DATE_ADD(NOW(), INTERVAL -257 DAY), INTERVAL -8 HOUR)),
  (1, 4, 12, 9, DATE_ADD(DATE_ADD(NOW(), INTERVAL -248 DAY), INTERVAL -3 HOUR)),
  (2, 5, 12, 10, DATE_ADD(DATE_ADD(NOW(), INTERVAL -239 DAY), INTERVAL -10 HOUR)),
  (3, 6, 12, 11, DATE_ADD(DATE_ADD(NOW(), INTERVAL -229 DAY), INTERVAL -5 HOUR)),
  (1, 4, 12, 0, DATE_ADD(DATE_ADD(NOW(), INTERVAL -220 DAY), INTERVAL -0 HOUR)),
  (2, 5, 12, 1, DATE_ADD(DATE_ADD(NOW(), INTERVAL -211 DAY), INTERVAL -7 HOUR)),
  (6, 3, 12, 2, DATE_ADD(DATE_ADD(NOW(), INTERVAL -202 DAY), INTERVAL -2 HOUR)),
  (1, 4, 12, 3, DATE_ADD(DATE_ADD(NOW(), INTERVAL -193 DAY), INTERVAL -9 HOUR)),
  (2, 5, 12, 4, DATE_ADD(DATE_ADD(NOW(), INTERVAL -184 DAY), INTERVAL -4 HOUR)),
  (6, 3, 12, 5, DATE_ADD(DATE_ADD(NOW(), INTERVAL -175 DAY), INTERVAL -11 HOUR)),
  (1, 4, 12, 6, DATE_ADD(DATE_ADD(NOW(), INTERVAL -166 DAY), INTERVAL -6 HOUR)),
  (5, 2, 12, 7, DATE_ADD(DATE_ADD(NOW(), INTERVAL -156 DAY), INTERVAL -1 HOUR)),
  (6, 3, 12, 8, DATE_ADD(DATE_ADD(NOW(), INTERVAL -147 DAY), INTERVAL -8 HOUR)),
  (1, 4, 12, 9, DATE_ADD(DATE_ADD(NOW(), INTERVAL -138 DAY), INTERVAL -3 HOUR)),
  (2, 5, 12, 10, DATE_ADD(DATE_ADD(NOW(), INTERVAL -129 DAY), INTERVAL -10 HOUR)),
  (6, 3, 12, 11, DATE_ADD(DATE_ADD(NOW(), INTERVAL -120 DAY), INTERVAL -5 HOUR)),
  (1, 4, 12, 0, DATE_ADD(DATE_ADD(NOW(), INTERVAL -111 DAY), INTERVAL -0 HOUR)),
  (2, 5, 12, 1, DATE_ADD(DATE_ADD(NOW(), INTERVAL -102 DAY), INTERVAL -7 HOUR)),
  (6, 3, 12, 2, DATE_ADD(DATE_ADD(NOW(), INTERVAL -92 DAY), INTERVAL -2 HOUR)),
  (1, 4, 12, 3, DATE_ADD(DATE_ADD(NOW(), INTERVAL -83 DAY), INTERVAL -9 HOUR)),
  (2, 5, 12, 4, DATE_ADD(DATE_ADD(NOW(), INTERVAL -74 DAY), INTERVAL -4 HOUR)),
  (3, 6, 12, 5, DATE_ADD(DATE_ADD(NOW(), INTERVAL -65 DAY), INTERVAL -11 HOUR)),
  (4, 1, 12, 6, DATE_ADD(DATE_ADD(NOW(), INTERVAL -56 DAY), INTERVAL -6 HOUR)),
  (2, 5, 12, 7, DATE_ADD(DATE_ADD(NOW(), INTERVAL -52 DAY), INTERVAL -1 HOUR)),
  (3, 6, 12, 8, DATE_ADD(DATE_ADD(NOW(), INTERVAL -48 DAY), INTERVAL -8 HOUR)),
  (4, 1, 12, 9, DATE_ADD(DATE_ADD(NOW(), INTERVAL -44 DAY), INTERVAL -3 HOUR)),
  (2, 5, 12, 10, DATE_ADD(DATE_ADD(NOW(), INTERVAL -40 DAY), INTERVAL -10 HOUR)),
  (6, 3, 12, 11, DATE_ADD(DATE_ADD(NOW(), INTERVAL -36 DAY), INTERVAL -5 HOUR)),
  (1, 4, 12, 0, DATE_ADD(DATE_ADD(NOW(), INTERVAL -32 DAY), INTERVAL -0 HOUR)),
  (2, 5, 12, 1, DATE_ADD(DATE_ADD(NOW(), INTERVAL -27 DAY), INTERVAL -7 HOUR)),
  (3, 6, 12, 2, DATE_ADD(DATE_ADD(NOW(), INTERVAL -24 DAY), INTERVAL -2 HOUR)),
  (4, 1, 12, 3, DATE_ADD(DATE_ADD(NOW(), INTERVAL -21 DAY), INTERVAL -9 HOUR)),
  (2, 5, 12, 4, DATE_ADD(DATE_ADD(NOW(), INTERVAL -18 DAY), INTERVAL -4 HOUR)),
  (3, 6, 12, 5, DATE_ADD(DATE_ADD(NOW(), INTERVAL -15 DAY), INTERVAL -11 HOUR)),
  (4, 1, 12, 6, DATE_ADD(DATE_ADD(NOW(), INTERVAL -12 DAY), INTERVAL -6 HOUR)),
  (2, 5, 12, 7, DATE_ADD(DATE_ADD(NOW(), INTERVAL -9 DAY), INTERVAL -1 HOUR)),
  (3, 6, 12, 8, DATE_ADD(DATE_ADD(NOW(), INTERVAL -7 DAY), INTERVAL -8 HOUR)),
  (1, 4, 12, 9, DATE_ADD(DATE_ADD(NOW(), INTERVAL -5 DAY), INTERVAL -3 HOUR)),
  (2, 5, 12, 10, DATE_ADD(DATE_ADD(NOW(), INTERVAL -3 DAY), INTERVAL -10 HOUR)),
  (3, 6, 12, 11, DATE_ADD(DATE_ADD(NOW(), INTERVAL -1 DAY), INTERVAL -5 HOUR)),
  (4, 8, 12, 3, DATE_ADD(NOW(), INTERVAL -47 DAY)),
  (4, 8, 12, 4, DATE_ADD(NOW(), INTERVAL -46 DAY)),
  (4, 8, 12, 5, DATE_ADD(NOW(), INTERVAL -45 DAY));

-- Conferência: total e taxa da usuária 1 (esperado: 48 partidas, 68.75%)
SELECT COUNT(*) AS total, SUM(venceu) AS vitorias,
       ROUND(SUM(venceu) * 100 / COUNT(*), 2) AS taxa FROM (
  SELECT MAX(CASE WHEN p.idIntegrante_Vencedor = gi.idIntegrante THEN 1 ELSE 0 END) AS venceu
  FROM Partida p
  JOIN GrupoIntegrante gi ON gi.idIntegrante IN (p.idIntegrante_Vencedor, p.idIntegrante_Perdedor)
  WHERE gi.Usuario_idUsuario = 1
  GROUP BY p.idPartida, p.jogadaEm) x;
