const express = require('express');
const { um, todos, executar, transacao } = require('../../../banco/conexao');
const { exigirAnunciante } = require('../../../compartilhado/middlewares');
const { notificar } = require('../../../compartilhado/servicos');
const { COMISSAO, STATUS_PROPOSTA } = require('../../../compartilhado/config');
const { preco } = require('../../../compartilhado/helpers');

const router = express.Router();

function carregarProposta(req, res, next) {
  const proposta = um(
    `SELECT p.*, a.titulo, a.status AS status_anuncio, a.anunciante_id
       FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
      WHERE p.id = ? AND a.anunciante_id = ?`,
    Number(req.params.id), req.usuario.id
  );
  if (!proposta || proposta.status !== 'pendente') {
    req.flash('erro', 'Esta proposta não está mais pendente.');
    return res.redirect('/vendas');
  }
  req.proposta = proposta;
  next();
}

router.get('/vendas', exigirAnunciante, (req, res) => {
  const status = Object.keys(STATUS_PROPOSTA).includes(req.query.status) ? req.query.status : 'pendente';
  const propostas = todos(
    `SELECT p.*, a.titulo, a.preco AS preco_anuncio, a.status AS status_anuncio,
            u.nome AS comprador, u.email AS comprador_email, u.telefone AS comprador_telefone,
            u.cidade AS comprador_cidade, u.uf AS comprador_uf,
            (SELECT arquivo FROM fotos f WHERE f.anuncio_id = a.id ORDER BY f.ordem, f.id LIMIT 1) AS capa,
            av.nota, av.comentario AS comentario_avaliacao
       FROM propostas p
       JOIN anuncios a ON a.id = p.anuncio_id
       JOIN usuarios u ON u.id = p.comprador_id
       LEFT JOIN avaliacoes av ON av.proposta_id = p.id
      WHERE a.anunciante_id = ? AND p.status = ?
      ORDER BY p.criado_em DESC`,
    req.usuario.id, status
  );

  const resumo = um(
    `SELECT COUNT(CASE WHEN p.status = 'aceita' THEN 1 END) AS vendas,
            COALESCE(SUM(CASE WHEN p.status = 'aceita' THEN p.valor END), 0) AS faturado,
            COALESCE(SUM(CASE WHEN p.status = 'aceita' THEN p.comissao END), 0) AS comissao,
            COUNT(CASE WHEN p.status = 'pendente' THEN 1 END) AS pendentes
       FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
      WHERE a.anunciante_id = ?`,
    req.usuario.id
  );
  const contagem = Object.fromEntries(
    todos(
      `SELECT p.status, COUNT(*) AS total FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
        WHERE a.anunciante_id = ? GROUP BY p.status`,
      req.usuario.id
    ).map((c) => [c.status, c.total])
  );

  res.render('paginas/anunciante/vendas/vendas', {
    titulo: 'Propostas recebidas',
    propostas,
    resumo,
    contagem,
    statusAtual: status,
    taxa: COMISSAO,
  });
});

router.post('/vendas/:id/aceitar', exigirAnunciante, carregarProposta, (req, res) => {
  const { proposta } = req;
  if (proposta.status_anuncio !== 'ativo') {
    req.flash('erro', 'O anúncio precisa estar ativo para fechar a venda. Reative-o primeiro.');
    return res.redirect('/vendas');
  }

  const comissao = Math.round(proposta.valor * COMISSAO * 100) / 100;
  const recusadas = transacao(() => {
    executar(
      "UPDATE propostas SET status = 'aceita', comissao = ?, respondido_em = datetime('now', 'localtime') WHERE id = ?",
      comissao, proposta.id
    );
    executar("UPDATE anuncios SET status = 'vendido', atualizado_em = datetime('now', 'localtime') WHERE id = ?", proposta.anuncio_id);
    const outras = todos(
      "SELECT id, comprador_id FROM propostas WHERE anuncio_id = ? AND status = 'pendente' AND id <> ?",
      proposta.anuncio_id, proposta.id
    );
    for (const outra of outras) {
      executar("UPDATE propostas SET status = 'recusada', respondido_em = datetime('now', 'localtime') WHERE id = ?", outra.id);
    }
    return outras;
  });

  notificar(proposta.comprador_id, `Sua proposta de ${preco(proposta.valor)} por "${proposta.titulo}" foi aceita!`, '/minhas-compras');
  for (const outra of recusadas) {
    notificar(outra.comprador_id, `O veículo "${proposta.titulo}" foi vendido para outro comprador.`, '/minhas-compras');
  }
  req.flash('sucesso', `Venda confirmada por ${preco(proposta.valor)}. Comissão da plataforma: ${preco(comissao, true)}.`);
  res.redirect('/vendas?status=aceita');
});

router.post('/vendas/:id/recusar', exigirAnunciante, carregarProposta, (req, res) => {
  const { proposta } = req;
  executar("UPDATE propostas SET status = 'recusada', respondido_em = datetime('now', 'localtime') WHERE id = ?", proposta.id);
  notificar(proposta.comprador_id, `Sua proposta por "${proposta.titulo}" foi recusada. Você pode enviar uma nova.`, `/anuncio/${proposta.anuncio_id}`);
  req.flash('sucesso', 'Proposta recusada.');
  res.redirect('/vendas');
});

module.exports = router;
