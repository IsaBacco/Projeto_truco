var database = require("../database/config");


function whereUsuario(idUsuario) {
    return `
        JOIN GrupoIntegrante gi
            ON gi.idIntegrante = p.idIntegrante_Vencedor
            OR gi.idIntegrante = p.idIntegrante_Perdedor
        WHERE gi.Usuario_idUsuario = ${idUsuario}`;
}

function listarPartidasDoUsuario(idUsuario) {
    console.log("ACESSEI O DASHBOARD MODEL \n function listarPartidasDoUsuario():", idUsuario);
    var instrucaoSql = `
        SELECT p.idPartida, p.jogadaEm,
            MAX(CASE WHEN p.idIntegrante_Vencedor = gi.idIntegrante THEN 1 ELSE 0 END) AS venceu
        FROM Partida p
        ${whereUsuario(idUsuario)}
        GROUP BY p.idPartida, p.jogadaEm
        ORDER BY p.jogadaEm DESC, p.idPartida DESC;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}


function listarPartidasDoPeriodo(idUsuario, inicio, fim) {
    console.log("ACESSEI O DASHBOARD MODEL \n function listarPartidasDoPeriodo():", idUsuario, inicio, "->", fim);
    var instrucaoSql = `
        SELECT p.idPartida, p.jogadaEm,
            MAX(CASE WHEN p.idIntegrante_Vencedor = gi.idIntegrante THEN 1 ELSE 0 END) AS venceu
        FROM Partida p
        ${whereUsuario(idUsuario)}
            AND p.jogadaEm >= '${inicio}'
            AND p.jogadaEm < '${fim}'
        GROUP BY p.idPartida, p.jogadaEm
        ORDER BY p.jogadaEm ASC, p.idPartida ASC;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarPrimeiraPartida(idUsuario) {
    console.log("ACESSEI O DASHBOARD MODEL \n function buscarPrimeiraPartida():", idUsuario);
    var instrucaoSql = `
        SELECT MIN(p.jogadaEm) AS primeira
        FROM Partida p
        ${whereUsuario(idUsuario)};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    listarPartidasDoUsuario,
    listarPartidasDoPeriodo,
    buscarPrimeiraPartida
};
