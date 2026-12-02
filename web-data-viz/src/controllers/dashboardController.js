var dashboardModel = require("../models/dashboardModel");


function parseId(valor) {
    var id = Number(valor);
    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}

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

function horaCurta(data) {
    function dois(n) { return String(n).padStart(2, "0"); }
    return dois(data.getHours()) + ":" + dois(data.getMinutes()) + ":" + dois(data.getSeconds());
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

// Faixas do gráfico. O início pode ser a 1ª partida do usuário quando ela
// cai dentro do período (conta nova) — senão a série fica só de null e o
// Chart.js não tem segmento para desenhar a linha.
function montarBuckets(periodo, inicio, fim) {
    var buckets = [];
    var tipo = PERIODOS[periodo].tipo;
    var diasJanela = Math.max(1, Math.ceil((fim - inicio) / 86400000));
    var i;
    var ini;
    var proximo;
    var fimBucket;

    // 3m / 1a: um ponto por mês, desde que a janela cubra 2 meses ou mais.
    if (tipo === "mes" && diasJanela > 14) {
        var atual = new Date(inicio.getFullYear(), inicio.getMonth(), 1);
        while (atual <= fim) {
            proximo = new Date(atual.getFullYear(), atual.getMonth() + 1, 1);
            buckets.push({
                label: proximo > fim ? "Hoje" : NOMES_MESES[atual.getMonth()],
                fim: proximo > fim ? fim : proximo
            });
            atual = proximo;
        }
        if (buckets.length >= 2) {
            return buckets;
        }
        buckets = [];   // janela de 1 mês só: cai pro agrupamento por dia
    }

    // 7d: um ponto por dia. Demais períodos: um passo que mantém ~6 pontos
    // (30d cheio = a cada 5 dias; janela curta = a cada dia).
    var passo = tipo === "dia" ? 1 : Math.max(1, Math.ceil(diasJanela / 6));

    i = 0;
    while (true) {
        ini = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i * passo);
        if (ini > fim) {
            break;
        }
        proximo = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + (i + 1) * passo);
        fimBucket = proximo > fim ? fim : proximo;
        buckets.push({ ini: ini, fim: fimBucket });
        i = i + 1;
        if (i > 60) {
            break;
        }
    }

    // Rótulos: o último é sempre "Hoje".
    for (var k = 0; k < buckets.length; k++) {
        if (k === buckets.length - 1) {
            buckets[k].label = "Hoje";
        } else if (passo === 1) {
            buckets[k].label = DIAS_SEMANA[buckets[k].ini.getDay()];
        } else {
            buckets[k].label = dataCurta(buckets[k].ini);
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
        dashboardModel.listarPartidasDoPeriodo(idUsuario, paraSql(inicioAnterior), paraSql(fimAnterior)),
        dashboardModel.buscarPrimeiraPartida(idUsuario)
    ]).then(function (resultados) {
        var doPeriodo = resultados[0];          // ASC (cronológico)
        var doPeriodoAnterior = resultados[1];
        var primeira = resultados[2][0] ? resultados[2][0].primeira : null;

        // O gráfico começa na 1ª partida do usuário quando ela cai dentro do
        // período escolhido (conta nova) — senão a série fica só de null e a
        // linha não aparece. Com o filtro de 7 dias, por exemplo, a janela
        // continua cobrindo só os últimos 7 dias (nunca antes da 1ª partida).
        var inicioGrafico = inicio;
        if (primeira) {
            var primeiraDia = zeroHora(new Date(primeira));
            if (primeiraDia > inicioGrafico) {
                inicioGrafico = primeiraDia;
            }
        }

        var buckets = montarBuckets(periodo, inicioGrafico, fim);

        // Rede de segurança: se a janela gerou menos de 2 faixas (ex.: conta
        // com todas as partidas no mesmo dia), usa uma faixa por partida —
        // com 2+ partidas no período a linha sempre aparece.
        if (buckets.length < 2 && doPeriodo.length >= 2) {
            var salto = Math.max(1, Math.ceil(doPeriodo.length / 8));
            var escolhidas = [];
            for (var m = 0; m < doPeriodo.length; m = m + salto) {
                escolhidas.push(doPeriodo[m]);
            }
            if (escolhidas[escolhidas.length - 1] !== doPeriodo[doPeriodo.length - 1]) {
                escolhidas.push(doPeriodo[doPeriodo.length - 1]);
            }
            buckets = escolhidas.map(function (partida, indice) {
                var instante = new Date(partida.jogadaEm);
                return {
                    label: indice === escolhidas.length - 1 ? "Hoje" : horaCurta(instante),
                    fim: new Date(instante.getTime() + 1)
                };
            });
        }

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

// ---------------------------------------------------------------------------
// Histórico da página Histórico (GET /dashboard/historico/:idUsuario)
// ---------------------------------------------------------------------------

function buscarHistorico(req, res) {
    var idUsuario = parseId(req.params.idUsuario);
    if (idUsuario == null) {
        res.status(400).json({ mensagem: "Usuário inválido." });
        return;
    }

    dashboardModel.listarHistoricoDoUsuario(idUsuario)
        .then(function (partidas) {
            // Converte para o formato que o front já espera na tabela.
            var historico = partidas.map(function (p) {
                var venceu = Number(p.venceu) === 1;
                return {
                    idPartida: p.idPartida,
                    resultado: venceu ? "vitoria" : "derrota",
                    time: p.time,
                    adversarios: p.adversarios,
                    pontosMeu: p.pontosMeu,
                    pontosAdversario: p.pontosAdversario,
                    // pontosPerdedor é nullable no banco: evita "12 x null".
                    placar: p.pontosMeu + " x " +
                        (p.pontosAdversario == null ? "—" : p.pontosAdversario),
                    jogadaEm: p.jogadaEm
                };
            });

            res.status(200).json(historico);
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar o histórico.", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    buscarKpis,
    buscarEvolucao,
    buscarHistorico
};
