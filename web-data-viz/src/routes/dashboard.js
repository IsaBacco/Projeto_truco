var express = require("express");
var router = express.Router();
var dashboardController = require("../controllers/dashboardController");


router.get("/kpis/:idUsuario", function (req, res) {
    dashboardController.buscarKpis(req, res);
});

router.get("/evolucao/:idUsuario", function (req, res) {
    dashboardController.buscarEvolucao(req, res);
});

router.get("/historico/:idUsuario", function (req, res) {
    dashboardController.buscarHistorico(req, res);
});

module.exports = router;
