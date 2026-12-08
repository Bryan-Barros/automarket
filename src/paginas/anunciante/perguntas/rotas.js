const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { exigirAnunciante } = require('../../../compartilhado/middlewares');
const { notificar } = require('../../../compartilhado/servicos');

const router = express.Router();

router.get('/perguntas-recebidas', exigirAnunciante, (req, res) => {
  const filtro = req.query.filtro === 'respondidas' ? 'respondidas' : 'pendentes';
  const perguntas = todos(
    `SELECT q.*, a.titulo, u.nome AS autor,
            (SELECT arquivo FROM fotos f WHERE f.anuncio_id = a.id ORDER BY f.ordem, f.id LIMIT 1) AS capa
       FROM perguntas q
       JOIN anuncios a ON a.id = q.anuncio_id
       JOIN usuarios u ON u.id = q.usuario_id
      WHERE a.anunciante_id = ? AND q.resposta IS ${filtro === 'pendentes' ? 'NULL' : 'NOT NULL'}
      ORDER BY q.criado_em ${filtro === 'pendentes' ? 'ASC' : 'DESC'}`,
    req.usuario.id
  );
  const pendentes = um(
    `SELECT COUNT(*) AS n FROM perguntas q JOIN anuncios a ON a.id = q.anuncio_id
      WHERE a.anunciante_id = ? AND q.resposta IS NULL`,
    req.usuario.id
  ).n;
  res.render('paginas/anunciante/perguntas/perguntas', { titulo: 'Perguntas recebidas', perguntas, filtro, pendentes });
});

router.post('/perguntas-recebidas/:id/responder', exigirAnunciante, (req, res) => {
  const pergunta = um(
    `SELECT q.*, a.titulo FROM perguntas q JOIN anuncios a ON a.id = q.anuncio_id
      WHERE q.id = ? AND a.anunciante_id = ?`,
    Number(req.params.id), req.usuario.id
  );
  const resposta = (req.body.resposta || '').trim();

  if (!pergunta) {
    req.flash('erro', 'Pergunta não encontrada.');
  } else if (resposta.length < 2 || resposta.length > 1000) {
    req.flash('erro', 'A resposta deve ter entre 2 e 1000 caracteres.');
  } else {
    executar("UPDATE perguntas SET resposta = ?, respondido_em = datetime('now', 'localtime') WHERE id = ?", resposta, pergunta.id);
    notificar(pergunta.usuario_id, `Sua pergunta sobre "${pergunta.titulo}" foi respondida`, `/anuncio/${pergunta.anuncio_id}#perguntas`);
    req.flash('sucesso', 'Resposta publicada.');
  }
  res.redirect('/perguntas-recebidas');
});

module.exports = router;
