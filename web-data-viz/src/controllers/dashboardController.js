var dashboardModel = require("../models/dashboardModel");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Só aceita inteiro positivo (senão 400 — igual ao padrão dos outros controllers).
function parseId(valor) {
    var id = Number(valor);
    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}

// Períodos que o gráfico entende (botões 7D/30D/3M/1A da dashboard).
var PERIODOS = {
    "7d": { dias: 7, tipo: "dia" },
    "30d": { dias: 30, tipo: "cinco_dias" },
    "3m": { dias: 90, tipo: "mes" },
    "1a": { dias: 365, tipo: "mes" }
};

function zeroHora(data) {
    return new Date(data.getFullYear(), data.getMonth(), data.getDate(), 0, 0, 0, 0);
}

function paraSql(data) {
    function dois(n) { return String(n).padStart(2, "0"); }
    return data.getFullYear() + "-" + dois(data.getMonth() + 1) + "-" + dois(data.getDate()) +
        " " + dois(data.getHours()) + ":" + dois(data.getMinutes()) + ":" + dois(data.getSeconds());
}

var DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
var NOMES_MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function dataCurta(data) {
    function dois(n) { return String(n).padStart(2, "0"); }
    return dois(data.getDate()) + "/" + dois(data.getMonth() + 1);
}

// Estatísticas a partir das partidas (DESC = mais recente primeiro).
function calcularEstatisticas(partidas) {
    var total = partidas.length;
    var vitorias = 0;
    var sequenciaAtual = 0;
    var recorde = 0;
    var atual = 0;

    for (var i = 0; i < partidas.length; i++) {
        var venceu = Number(partidas[i].venceu) === 1;
        if (venceu) {
            vitorias = vitorias + 1;
            atual = atual + 1;
            if (atual > recorde) {
                recorde = atual;
            }
        } else {
            atual = 0;
        }
    }

    // Sequência atual = vitórias seguidas a partir da partida mais recente.
    for (var j = 0; j < partidas.length; j++) {
        if (Number(partidas[j].venceu) === 1) {
            sequenciaAtual = sequenciaAtual + 1;
        } else {
            break;
        }
    }

    return {
        total: total,
        vitorias: vitorias,
        taxa: total > 0 ? (vitorias / total) * 100 : null,
        sequenciaAtual: sequenciaAtual,
        recorde: recorde
    };
}

// Taxa de vitória de um conjunto de partidas (null se não houver nenhuma).
function taxaDe(partidas) {
    if (partidas.length === 0) {
        return null;
    }
    var vitorias = 0;
    for (var i = 0; i < partidas.length; i++) {
        if (Number(partidas[i].venceu) === 1) {
            vitorias = vitorias + 1;
        }
    }
    return (vitorias / partidas.length) * 100;
}

// Faixas do gráfico conforme o período escolhido.
function montarBuckets(periodo, inicio, fim) {
    var buckets = [];
    var i;
    var ini;
    var fimBucket;

    if (PERIODOS[periodo].tipo === "dia") {
        // 7d: um ponto por dia, o último é "Hoje".
        for (i = 0; i < 7; i++) {
            ini = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
            fimBucket = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i + 1);
            if (fimBucket > fim) {
                fimBucket = fim;
            }
            buckets.push({
                label: i === 6 ? "Hoje" : DIAS_SEMANA[ini.getDay()],
                fim: fimBucket
            });
        }
    } else if (PERIODOS[periodo].tipo === "cinco_dias") {
        // 30d: um ponto a cada 5 dias (6 pontos), o último é "Hoje".
        for (i = 0; i < 6; i++) {
            ini = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i * 5);
            fimBucket = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + (i + 1) * 5);
            if (fimBucket > fim) {
                fimBucket = fim;
            }
            buckets.push({
                label: i === 5 ? "Hoje" : dataCurta(ini),
                fim: fimBucket
            });
        }
    } else {
        // 3m / 1a: um ponto por mês, o último é "Hoje".
        var atual = new Date(inicio.getFullYear(), inicio.getMonth(), 1);
        if (atual < inicio) {
            atual = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 1);
        }
        while (atual <= fim) {
            var proximo = new Date(atual.getFullYear(), atual.getMonth() + 1, 1);
            fimBucket = proximo > fim ? fim : proximo;
            buckets.push({
                label: proximo > fim ? "Hoje" : NOMES_MESES[atual.getMonth()],
                fim: fimBucket
            });
            atual = proximo;
        }
    }

    return buckets;
}

// ---------------------------------------------------------------------------
// KPIs dos 3 cards (GET /dashboard/kpis/:idUsuario)
// ---------------------------------------------------------------------------

function buscarKpis(req, res) {
    var idUsuario = parseId(req.params.idUsuario);
    if (idUsuario == null) {
        res.status(400).json({ mensagem: "Usuário inválido." });
        return;
    }

    dashboardModel.listarPartidasDoUsuario(idUsuario)
        .then(function (partidas) {
            var stats = calcularEstatisticas(partidas);

            // Comparação "vs. mês anterior": mês corrente x mês anterior.
            var hoje = new Date();
            var inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
            var inicioMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);

            var doMes = [];
            var doMesAnterior = [];
            for (var i = 0; i < partidas.length; i++) {
                var data = new Date(partidas[i].jogadaEm);
                if (data >= inicioMes) {
                    doMes.push(partidas[i]);
                } else if (data >= inicioMesAnterior) {
                    doMesAnterior.push(partidas[i]);
                }
            }

            var taxaMes = taxaDe(doMes);
            var taxaMesAnterior = taxaDe(doMesAnterior);
            var variacaoMes = (taxaMes != null && taxaMesAnterior != null)
                ? taxaMes - taxaMesAnterior
                : null;

            res.status(200).json({
                taxa_vitoria: stats.taxa,
                variacao_mes: variacaoMes,              // em pontos percentuais
                partidas_mes: doMes.length,
                sequencia_atual: stats.sequenciaAtual,
                recorde_sequencia: stats.recorde,
                total_partidas: stats.total,
                total_vitorias: stats.vitorias
            });
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar as KPIs.", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// ---------------------------------------------------------------------------
// Evolução do gráfico (GET /dashboard/evolucao/:idUsuario?periodo=7d|30d|3m|1a)
// ---------------------------------------------------------------------------

function buscarEvolucao(req, res) {
    var idUsuario = parseId(req.params.idUsuario);
    if (idUsuario == null) {
        res.status(400).json({ mensagem: "Usuário inválido." });
        return;
    }

    var periodo = req.query.periodo || "30d";
    if (!PERIODOS[periodo]) {
        res.status(400).json({ mensagem: "Período inválido. Use 7d, 30d, 3m ou 1a." });
        return;
    }

    var dias = PERIODOS[periodo].dias;
    var hoje = new Date();
    var fim = hoje;
    var inicio = zeroHora(hoje);
    inicio.setDate(inicio.getDate() - (dias - 1));

    // Período anterior = mesma janela imediatamente antes.
    var fimAnterior = new Date(inicio);
    var inicioAnterior = new Date(inicio);
    inicioAnterior.setDate(inicioAnterior.getDate() - dias);

    Promise.all([
        dashboardModel.listarPartidasDoPeriodo(idUsuario, paraSql(inicio), paraSql(fim)),
        dashboardModel.listarPartidasDoPeriodo(idUsuario, paraSql(inicioAnterior), paraSql(fimAnterior))
    ]).then(function (resultados) {
        var doPeriodo = resultados[0];          // ASC (cronológico)
        var doPeriodoAnterior = resultados[1];

        var buckets = montarBuckets(periodo, inicio, fim);

        // Taxa acumulada: até o fim de cada faixa, considerando o período inteiro.
        var taxas = buckets.map(function (bucket) {
            var ateAqui = 0;
            var vitorias = 0;
            for (var i = 0; i < doPeriodo.length; i++) {
                if (new Date(doPeriodo[i].jogadaEm) < bucket.fim) {
                    ateAqui = ateAqui + 1;
                    if (Number(doPeriodo[i].venceu) === 1) {
                        vitorias = vitorias + 1;
                    }
                }
            }
            return ateAqui > 0 ? (vitorias / ateAqui) * 100 : null;
        });

        var taxaPeriodo = taxaDe(doPeriodo);
        var taxaAnterior = taxaDe(doPeriodoAnterior);
        var variacao = (taxaPeriodo != null && taxaAnterior != null)
            ? taxaPeriodo - taxaAnterior
            : null;

        res.status(200).json({
            periodo: periodo,
            labels: buckets.map(function (b) { return b.label; }),
            taxas: taxas,
            taxa_periodo: taxaPeriodo,
            variacao_periodo: variacao,          // em pontos percentuais
            total_periodo: doPeriodo.length
        });
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar a evolução.", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {
    buscarKpis,
    buscarEvolucao
};
