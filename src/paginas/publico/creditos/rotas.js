const express = require('express');
const { todos } = require('../../../banco/conexao');

const router = express.Router();

router.get('/creditos', (req, res) => {
  const creditos = todos(
    `SELECT v.marca, v.modelo, f.arquivo, f.credito, f.fonte, COUNT(*) AS anuncios
       FROM fotos f JOIN veiculos v ON v.anuncio_id = f.anuncio_id
      WHERE f.credito IS NOT NULL
      GROUP BY f.arquivo ORDER BY v.marca, v.modelo`
  );
  res.render('paginas/publico/creditos/creditos', { titulo: 'Créditos das fotos', creditos });
});

module.exports = router;
