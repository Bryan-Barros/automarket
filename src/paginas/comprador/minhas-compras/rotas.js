const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { exigirCliente } = require('../../../compartilhado/middlewares');
const { notificar } = require('../../../compartilhado/servicos');
const { inteiroOuNulo } = require('../../../compartilhado/helpers');

const router = express.Router();

router.get('/minhas-compras', exigirCliente, (req, res) => {
  const propostas = todos(
    `SELECT p.*, a.titulo, a.preco AS preco_anuncio, a.status AS status_anuncio, a.anunciante_id,
            COALESCE(u.nome_loja, u.nome) AS loja, u.email AS loja_email, u.telefone AS loja_telefone,
            (SELECT arquivo FROM fotos f WHERE f.anuncio_id = a.id ORDER BY f.ordem, f.id LIMIT 1) AS capa,
            av.nota, av.comentario AS comentario_avaliacao
       FROM propostas p
       JOIN anuncios a ON a.id = p.anuncio_id
       JOIN usuarios u ON u.id = a.anunciante_id
       LEFT JOIN avaliacoes av ON av.proposta_id = p.id
      WHERE p.comprador_id = ?
      ORDER BY CASE p.status WHEN 'aceita' THEN 0 WHEN 'pendente' THEN 1 ELSE 2 END, p.criado_em DESC`,
    req.usuario.id
  );

  const totais = {
    compras: propostas.filter((p) => p.status === 'aceita').length,
    pendentes: propostas.filter((p) => p.status === 'pendente').length,
    gasto: propostas.filter((p) => p.status === 'aceita').reduce((soma, p) => soma + p.valor, 0),
  };

  res.render('paginas/comprador/minhas-compras/minhas-compras', { titulo: 'Minhas compras e propostas', propostas, totais });
});

router.post('/minhas-compras/:id/cancelar', exigirCliente, (req, res) => {
  const proposta = um(
    `SELECT p.*, a.titulo, a.anunciante_id FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
      WHERE p.id = ? AND p.comprador_id = ?`,
    Number(req.params.id), req.usuario.id
  );
  if (!proposta || proposta.status !== 'pendente') {
    req.flash('erro', 'Só é possível cancelar propostas pendentes.');
    return res.redirect('/minhas-compras');
  }
  executar("UPDATE propostas SET status = 'cancelada', respondido_em = datetime('now', 'localtime') WHERE id = ?", proposta.id);
  notificar(proposta.anunciante_id, `${req.usuario.nome} cancelou a proposta em "${proposta.titulo}"`, '/vendas');
  req.flash('sucesso', 'Proposta cancelada.');
  res.redirect('/minhas-compras');
});

router.post('/minhas-compras/:id/avaliar', exigirCliente, (req, res) => {
  const proposta = um(
    `SELECT p.*, a.titulo, a.anunciante_id FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
      WHERE p.id = ? AND p.comprador_id = ? AND p.status = 'aceita'`,
    Number(req.params.id), req.usuario.id
  );
  const nota = inteiroOuNulo(req.body.nota);

  if (!proposta) {
    req.flash('erro', 'Só é possível avaliar compras concluídas.');
  } else if (!nota || nota < 1 || nota > 5) {
    req.flash('erro', 'Escolha uma nota de 1 a 5.');
  } else if (um('SELECT 1 FROM avaliacoes WHERE proposta_id = ?', proposta.id)) {
    req.flash('erro', 'Você já avaliou esta compra.');
  } else {
    executar(
      'INSERT INTO avaliacoes (proposta_id, comprador_id, anunciante_id, nota, comentario) VALUES (?, ?, ?, ?, ?)',
      proposta.id, req.usuario.id, proposta.anunciante_id, nota, (req.body.comentario || '').trim().slice(0, 1000) || null
    );
    notificar(proposta.anunciante_id, `Você recebeu uma avaliação ${nota}★ pela venda de "${proposta.titulo}"`, `/loja/${proposta.anunciante_id}`);
    req.flash('sucesso', 'Obrigado pela avaliação!');
  }
  res.redirect('/minhas-compras');
});

module.exports = router;
