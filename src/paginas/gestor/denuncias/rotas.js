const express = require('express');
const { um, todos, executar, transacao } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');
const { notificar, registrarAcao, bloquearUsuario } = require('../../../compartilhado/servicos');

const router = express.Router();

router.get('/gestor/denuncias', exigirGestor, (req, res) => {
  const status = ['aberta', 'procedente', 'improcedente'].includes(req.query.status) ? req.query.status : 'aberta';
  const denuncias = todos(
    `SELECT d.*, a.titulo, a.status AS status_anuncio,
            ud.nome AS denunciante,
            COALESCE(ua.nome_loja, ua.nome) AS denunciado, ua.bloqueado AS denunciado_bloqueado, ua.perfil AS denunciado_perfil,
            g.nome AS gestor,
            (SELECT COUNT(*) FROM denuncias d2 WHERE d2.usuario_id = d.usuario_id) AS total_contra
       FROM denuncias d
       JOIN usuarios ud ON ud.id = d.denunciante_id
       LEFT JOIN anuncios a ON a.id = d.anuncio_id
       LEFT JOIN usuarios ua ON ua.id = d.usuario_id
       LEFT JOIN usuarios g ON g.id = d.gestor_id
      WHERE d.status = ?
      ORDER BY d.criado_em ${status === 'aberta' ? 'ASC' : 'DESC'}`,
    status
  );
  const contagem = Object.fromEntries(todos('SELECT status, COUNT(*) AS total FROM denuncias GROUP BY status').map((c) => [c.status, c.total]));
  res.render('paginas/gestor/denuncias/denuncias', { titulo: 'Denúncias', denuncias, contagem, statusAtual: status });
});

router.post('/gestor/denuncias/:id/resolver', exigirGestor, (req, res) => {
  const denuncia = um("SELECT * FROM denuncias WHERE id = ? AND status = 'aberta'", Number(req.params.id));
  const decisao = req.body.decisao;
  const resolucao = (req.body.resolucao || '').trim().slice(0, 500);

  if (!denuncia) {
    req.flash('erro', 'Denúncia não encontrada ou já resolvida.');
    return res.redirect('/gestor/denuncias');
  }
  if (!['improcedente', 'remover_anuncio', 'bloquear_usuario'].includes(decisao) || resolucao.length < 5) {
    req.flash('erro', 'Escolha uma decisão e escreva a justificativa.');
    return res.redirect(`/gestor/denuncias#denuncia-${denuncia.id}`);
  }
  if (decisao === 'remover_anuncio' && !denuncia.anuncio_id) {
    req.flash('erro', 'Esta denúncia não está ligada a um anúncio.');
    return res.redirect('/gestor/denuncias');
  }

  transacao(() => {
    if (decisao === 'remover_anuncio') {
      const anuncio = um('SELECT * FROM anuncios WHERE id = ?', denuncia.anuncio_id);
      if (anuncio && !['vendido', 'encerrado', 'rejeitado'].includes(anuncio.status)) {
        executar(
          "UPDATE anuncios SET status = 'rejeitado', motivo_rejeicao = ?, atualizado_em = datetime('now', 'localtime') WHERE id = ?",
          `Removido após denúncia: ${resolucao}`, anuncio.id
        );
        const pendentes = todos("SELECT id, comprador_id FROM propostas WHERE anuncio_id = ? AND status = 'pendente'", anuncio.id);
        for (const p of pendentes) {
          executar("UPDATE propostas SET status = 'cancelada', respondido_em = datetime('now', 'localtime') WHERE id = ?", p.id);
          notificar(p.comprador_id, `O anúncio "${anuncio.titulo}" foi removido pela administração e sua proposta foi cancelada.`, '/minhas-compras');
        }
        notificar(anuncio.anunciante_id, `Seu anúncio "${anuncio.titulo}" foi removido após denúncia: ${resolucao}`, '/meus-anuncios?status=rejeitado');
        registrarAcao(req.usuario.id, 'remover_anuncio', 'anuncio', anuncio.id, resolucao);
      }
    }
    if (decisao === 'bloquear_usuario' && denuncia.usuario_id) {
      const alvo = um('SELECT * FROM usuarios WHERE id = ?', denuncia.usuario_id);
      if (alvo && !alvo.bloqueado && alvo.perfil !== 'gestor') bloquearUsuario(req.usuario.id, alvo, resolucao);
    }

    executar(
      `UPDATE denuncias SET status = ?, resolucao = ?, gestor_id = ?, resolvido_em = datetime('now', 'localtime') WHERE id = ?`,
      decisao === 'improcedente' ? 'improcedente' : 'procedente', resolucao, req.usuario.id, denuncia.id
    );
    registrarAcao(req.usuario.id, 'resolver_denuncia', 'denuncia', denuncia.id, `${decisao}: ${resolucao}`);
  });

  notificar(denuncia.denunciante_id, `Sua denúncia foi analisada: ${decisao === 'improcedente' ? 'nenhuma irregularidade encontrada' : 'providências tomadas'}. Obrigado!`);
  req.flash('sucesso', 'Denúncia resolvida.');
  res.redirect('/gestor/denuncias');
});

module.exports = router;
