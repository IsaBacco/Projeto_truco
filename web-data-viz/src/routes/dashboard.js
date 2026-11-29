var express = require("express");
var router = express.Router();
var dashboardController = require("../controllers/dashboardController");

// KPIs dos 3 cards: taxa de vitória, sequência atual e total de partidas
router.get("/kpis/:idUsuario", function (req, res) {
    dashboardController.buscarKpis(req, res);
});

// Evolução do gráfico (7d, 30d, 3m, 1a)
router.get("/evolucao/:idUsuario", function (req, res) {
    dashboardController.buscarEvolucao(req, res);
});

module.exports = router;
