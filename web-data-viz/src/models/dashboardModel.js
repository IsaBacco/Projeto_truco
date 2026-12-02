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

// Histórico completo da página Histórico: cada partida do usuário com o nome
// do time dele, do adversário, o placar do ponto de vista dele e o resultado.
// venceu sai como 1/0 (mesmo padrão das KPIs) e o placar é orientado pelo
// usuário: se ele perdeu, aparece "8 x 12" e não "12 x 8".
// O GROUP BY precisa listar TODAS as colunas do SELECT: o MySQL deste projeto
// roda com sql_mode only_full_group_by e rejeita a query caso contrário.
function listarHistoricoDoUsuario(idUsuario) {
    console.log("ACESSEI O DASHBOARD MODEL \n function listarHistoricoDoUsuario():", idUsuario);
    var instrucaoSql = `
        SELECT p.idPartida, p.jogadaEm,
            giMeu.nome AS time,
            gAdv.nome AS adversarios,
            CASE WHEN p.idIntegrante_Vencedor = giMeu.idGrupo
                 THEN p.pontosVencedor ELSE p.pontosPerdedor END AS pontosMeu,
            CASE WHEN p.idIntegrante_Vencedor = giMeu.idGrupo
                 THEN p.pontosPerdedor ELSE p.pontosVencedor END AS pontosAdversario,
            MAX(CASE WHEN p.idIntegrante_Vencedor = giMeu.idGrupo THEN 1 ELSE 0 END) AS venceu
        FROM Partida p
        JOIN GrupoIntegrante gi
            ON gi.idIntegrante = p.idIntegrante_Vencedor
            OR gi.idIntegrante = p.idIntegrante_Perdedor
        JOIN Grupo giMeu
            ON giMeu.idGrupo = gi.idIntegrante
        JOIN Grupo gAdv
            ON gAdv.idGrupo = CASE WHEN p.idIntegrante_Vencedor = gi.idIntegrante
                                   THEN p.idIntegrante_Perdedor
                                   ELSE p.idIntegrante_Vencedor END
        WHERE gi.Usuario_idUsuario = ${idUsuario}
        GROUP BY p.idPartida, p.jogadaEm, giMeu.idGrupo, giMeu.nome, gAdv.nome,
                 p.idIntegrante_Vencedor, p.pontosVencedor, p.pontosPerdedor
        ORDER BY p.jogadaEm DESC, p.idPartida DESC;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    listarPartidasDoUsuario,
    listarPartidasDoPeriodo,
    buscarPrimeiraPartida,
    listarHistoricoDoUsuario
};
