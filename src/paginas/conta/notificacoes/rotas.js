const express = require('express');
const { todos, executar } = require('../../../banco/conexao');
const { exigirLogin } = require('../../../compartilhado/middlewares');

const router = express.Router();

router.get('/notificacoes', exigirLogin, (req, res) => {
  const notificacoes = todos(
    'SELECT * FROM notificacoes WHERE usuario_id = ? ORDER BY criado_em DESC, id DESC LIMIT 100',
    req.usuario.id
  );
  executar('UPDATE notificacoes SET lida = 1 WHERE usuario_id = ? AND lida = 0', req.usuario.id);
  res.locals.naoLidas = 0;
  res.render('paginas/conta/notificacoes/notificacoes', { titulo: 'Notificações', notificacoes });
});

module.exports = router;
