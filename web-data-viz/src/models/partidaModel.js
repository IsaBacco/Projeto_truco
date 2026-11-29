var database = require("../database/config");
var mysql = require("mysql2");

// Cria um time (grupo) com a modalidade 'indefinida'. O dono detalha depois
// na futura página de times se é solo/dupla/trio e quem faz parte.
// O nome vem do input do placar e é escapado com mysql.escape().
function criarGrupo(nome) {
    console.log("ACESSEI O PARTIDA MODEL \n function criarGrupo():", nome);
    var instrucaoSql = `
        INSERT INTO Grupo (nome, modalidade) VALUES (${mysql.escape(nome)}, 'indefinida');
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Liga o usuário ao time que ele comandou no placar (sempre o da EQUIPE 01).
// É por isso que a KPI da dashboard conta a partida como dele.
function adicionarIntegrante(idGrupo, idUsuario) {
    console.log("ACESSEI O PARTIDA MODEL \n function adicionarIntegrante():", idGrupo, idUsuario);
    var instrucaoSql = `
        INSERT INTO GrupoIntegrante (idIntegrante, Usuario_idUsuario) VALUES (${idGrupo}, ${idUsuario});
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Grava o resultado da partida: grupo vencedor × grupo perdedor + pontos finais.
function registrarPartida(idGrupoVencedor, idGrupoPerdedor, pontosVencedor, pontosPerdedor) {
    console.log("ACESSEI O PARTIDA MODEL \n function registrarPartida():",
        idGrupoVencedor, idGrupoPerdedor, pontosVencedor, pontosPerdedor);
    var instrucaoSql = `
        INSERT INTO Partida (idIntegrante_Vencedor, idIntegrante_Perdedor, pontosVencedor, pontosPerdedor, jogadaEm)
        VALUES (${idGrupoVencedor}, ${idGrupoPerdedor}, ${pontosVencedor}, ${pontosPerdedor}, NOW());
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    criarGrupo,
    adicionarIntegrante,
    registrarPartida
};
