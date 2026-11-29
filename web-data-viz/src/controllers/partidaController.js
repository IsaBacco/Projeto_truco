var partidaModel = require("../models/partidaModel");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Só aceita inteiro positivo (mesmo padrão dos outros controllers).
function parseId(valor) {
    var id = Number(valor);
    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}

// Nome do time: usa o que o usuário digitou no input; vazio vira o padrão.
function nomeDoTime(valor, padrao) {
    var nome = String(valor == null ? "" : valor).trim();
    if (nome == "") {
        return padrao;
    }
    // A coluna Grupo.nome é varchar(100)
    return nome.substring(0, 100);
}

// ---------------------------------------------------------------------------
// Registrar partida do placar (POST /partidas/registrar)
// ---------------------------------------------------------------------------

function registrar(req, res) {
    var idUsuario = parseId(req.body.idUsuario);
    if (idUsuario == null) {
        res.status(400).json({ mensagem: "Faça login para registrar a partida." });
        return;
    }

    var nomeTime1 = nomeDoTime(req.body.nomeTime1, "EQUIPE 01");
    var nomeTime2 = nomeDoTime(req.body.nomeTime2, "EQUIPE 02");

    var pontosTime1 = Number(req.body.pontosTime1);
    var pontosTime2 = Number(req.body.pontosTime2);
    var inteiro = function (n) { return Number.isInteger(n) && n >= 0 && n <= 12; };

    if (!inteiro(pontosTime1) || !inteiro(pontosTime2)) {
        res.status(400).json({ mensagem: "Pontuação inválida." });
        return;
    }

    // Só registra quando um dos lados chega exatamente a 12 (regra do truco
    // usada pelo placar) e o outro fica abaixo — o CHECK do banco exige isso.
    var time1Venceu = pontosTime1 === 12 && pontosTime2 < 12;
    var time2Venceu = pontosTime2 === 12 && pontosTime1 < 12;
    if (!time1Venceu && !time2Venceu) {
        res.status(400).json({ mensagem: "A partida só é registrada quando um dos times chega a 12 pontos." });
        return;
    }

    var idGrupoTime1;
    var idGrupoTime2;
    var idPartida;

    // 1) cria os 2 times da partida (modalidade 'indefinida')
    partidaModel.criarGrupo(nomeTime1)
        .then(function (resultado1) {
            idGrupoTime1 = resultado1.insertId;
            return partidaModel.criarGrupo(nomeTime2);
        })
        .then(function (resultado2) {
            idGrupoTime2 = resultado2.insertId;
            // 2) o usuário entra no time dele (sempre o da EQUIPE 01)
            return partidaModel.adicionarIntegrante(idGrupoTime1, idUsuario);
        })
        .then(function () {
            // 3) grava o resultado: 12 x pontos do outro time
            var idVencedor = time1Venceu ? idGrupoTime1 : idGrupoTime2;
            var idPerdedor = time1Venceu ? idGrupoTime2 : idGrupoTime1;
            var pontosPerdedor = time1Venceu ? pontosTime2 : pontosTime1;
            return partidaModel.registrarPartida(idVencedor, idPerdedor, 12, pontosPerdedor);
        })
        .then(function (resultadoPartida) {
            idPartida = resultadoPartida.insertId;
            res.status(201).json({
                idPartida: idPartida,
                idGrupoTime1: idGrupoTime1,
                idGrupoTime2: idGrupoTime2,
                venceu: time1Venceu,          // true = vitória do usuário (EQUIPE 01)
                pontosTime1: pontosTime1,
                pontosTime2: pontosTime2
            });
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("\nHouve um erro ao registrar a partida! Erro: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    registrar
};
