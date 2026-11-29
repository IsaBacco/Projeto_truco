var express = require("express");
var router = express.Router();
var partidaController = require("../controllers/partidaController");

// Registra uma partida finalizada no placar (só quando um time chega a 12)
router.post("/registrar", function (req, res) {
    partidaController.registrar(req, res);
});

module.exports = router;
