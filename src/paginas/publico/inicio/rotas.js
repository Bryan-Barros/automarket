const express = require('express');
const { um, todos } = require('../../../banco/conexao');
const { CAMPOS_CARD, BASE_CARD, PUBLICO, categoriasAgrupadas } = require('../../../compartilhado/consultas');

const router = express.Router();

router.get('/', (req, res) => {
  const recentes = todos(`SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${PUBLICO} ORDER BY a.criado_em DESC, a.id DESC LIMIT 8`);
  const laudados = todos(
    `SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${PUBLICO} AND v.laudo_cautelar = 1 ORDER BY a.visualizacoes DESC LIMIT 4`
  );

  const contagens = todos(
    `SELECT a.categoria_id, c.pai_id, COUNT(*) AS total
       FROM anuncios a JOIN categorias c ON c.id = a.categoria_id JOIN usuarios u ON u.id = a.anunciante_id
      WHERE ${PUBLICO} GROUP BY a.categoria_id`
  );
  const categorias = categoriasAgrupadas().map((pai) => ({
    ...pai,
    filhas: pai.filhas.map((f) => ({ ...f, total: contagens.find((c) => c.categoria_id === f.id)?.total || 0 })),
  }));

  const numeros = um(
    `SELECT COUNT(*) AS anuncios,
            SUM(CASE WHEN v.tipo = 'carro' THEN 1 ELSE 0 END) AS carros,
            SUM(CASE WHEN v.tipo = 'moto' THEN 1 ELSE 0 END) AS motos
       ${BASE_CARD} WHERE ${PUBLICO}`
  );

  const marcas = todos(
    `SELECT v.marca, COUNT(*) AS total ${BASE_CARD} WHERE ${PUBLICO} GROUP BY v.marca ORDER BY total DESC, v.marca LIMIT 10`
  );

  res.render('paginas/publico/inicio/inicio', { recentes, laudados, categorias, numeros, marcas });
});

module.exports = router;
