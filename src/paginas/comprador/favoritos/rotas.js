const express = require('express');
const { todos } = require('../../../banco/conexao');
const { CAMPOS_CARD, BASE_CARD } = require('../../../compartilhado/consultas');
const { exigirCliente } = require('../../../compartilhado/middlewares');

const router = express.Router();

router.get('/favoritos', exigirCliente, (req, res) => {
  const favoritos = todos(
    `SELECT ${CAMPOS_CARD}, fav.criado_em AS salvo_em
       ${BASE_CARD}
       JOIN favoritos fav ON fav.anuncio_id = a.id
      WHERE fav.usuario_id = ?
      ORDER BY (a.status = 'ativo') DESC, fav.criado_em DESC`,
    req.usuario.id
  );
  res.render('paginas/comprador/favoritos/favoritos', { titulo: 'Favoritos', favoritos });
});

module.exports = router;
