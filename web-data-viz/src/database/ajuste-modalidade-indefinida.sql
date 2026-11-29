-- Ajuste para bancos já criados com a versão antiga do script-tabelas.sql:
-- a modalidade 'indefinida' (usada pelos times criados pelo placar) não cabia
-- em varchar(5) nem passava no CHECK antigo. Em banco novo, o próprio
-- script-tabelas.sql já sai com essa versão.
use truco;

ALTER TABLE Grupo MODIFY modalidade varchar(10) NOT NULL;
ALTER TABLE Grupo DROP CHECK Grupo_chk_1;
ALTER TABLE Grupo ADD CONSTRAINT Grupo_chk_1
    CHECK (modalidade in ('Solo','Dupla', 'Trio', 'indefinida'));
