var database = require("../database/config");

// Monta a parte do WHERE que restringe às partidas em que o usuário jogou:
// o usuário está no grupo vencedor OU no grupo perdedor da partida
// (GrupoIntegrante liga Usuario ao Grupo; Partida guarda os dois grupos).
function whereUsuario(idUsuario) {
    return `
        JOIN GrupoIntegrante gi
            ON gi.idIntegrante = p.idIntegrante_Vencedor
            OR gi.idIntegrante = p.idIntegrante_Perdedor
        WHERE gi.Usuario_idUsuario = ${idUsuario}`;
}

// Todas as partidas que o usuário jogou, da mais recente para a mais antiga.
// venceu: 1 = venceu a partida, 0 = perdeu.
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

// Partidas do usuário dentro de uma janela [inicio, fim) — usado pelo gráfico.
// Volta em ordem cronológica (ASC) para acumular a taxa ponto a ponto.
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

module.exports = {
    listarPartidasDoUsuario,
    listarPartidasDoPeriodo
};
