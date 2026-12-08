const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { CAMPOS_CARD, BASE_CARD, PUBLICO, reputacao } = require('../../../compartilhado/consultas');
const { exigirCliente } = require('../../../compartilhado/middlewares');
const { MOTIVOS_DENUNCIA } = require('../../../compartilhado/config');

const router = express.Router();

function carregarLoja(req, res, next) {
  const loja = um(
    "SELECT id, nome, nome_loja, cidade, uf, sobre, bloqueado, criado_em FROM usuarios WHERE id = ? AND perfil = 'anunciante'",
    Number(req.params.id)
  );
  const podeVer = loja && (!loja.bloqueado || (req.usuario && req.usuario.perfil === 'gestor'));
  if (!podeVer) {
    return res.status(404).render('compartilhado/views/erro', {
      titulo: 'Loja não encontrada',
      mensagem: 'Este anunciante não existe ou não está disponível.',
    });
  }
  req.loja = loja;
  next();
}

router.get('/loja/:id', carregarLoja, (req, res) => {
  const { loja } = req;
  const anuncios = todos(
    `SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${PUBLICO} AND a.anunciante_id = ? ORDER BY a.criado_em DESC`,
    loja.id
  );
  const vendidos = um("SELECT COUNT(*) AS n FROM anuncios WHERE anunciante_id = ? AND status = 'vendido'", loja.id).n;
  const avaliacoes = todos(
    `SELECT av.*, u.nome AS comprador, an.titulo
       FROM avaliacoes av
       JOIN usuarios u ON u.id = av.comprador_id
       JOIN propostas p ON p.id = av.proposta_id
       JOIN anuncios an ON an.id = p.anuncio_id
      WHERE av.anunciante_id = ? ORDER BY av.criado_em DESC`,
    loja.id
  );
  const distribuicao = [5, 4, 3, 2, 1].map((nota) => ({
    nota,
    total: avaliacoes.filter((a) => a.nota === nota).length,
  }));

  res.render('paginas/publico/loja/loja', {
    titulo: loja.nome_loja || loja.nome,
    loja,
    anuncios,
    vendidos,
    avaliacoes,
    distribuicao,
    reputacao: reputacao(loja.id),
    motivos: MOTIVOS_DENUNCIA,
  });
});

router.post('/loja/:id/denuncia', exigirCliente, carregarLoja, (req, res) => {
  const motivo = MOTIVOS_DENUNCIA.includes(req.body.motivo) ? req.body.motivo : null;
  if (!motivo || req.loja.id === req.usuario.id) {
    req.flash('erro', 'Não foi possível registrar a denúncia.');
    return res.redirect(`/loja/${req.loja.id}`);
  }
  executar(
    'INSERT INTO denuncias (denunciante_id, usuario_id, motivo, descricao) VALUES (?, ?, ?, ?)',
    req.usuario.id, req.loja.id, motivo, (req.body.descricao || '').trim().slice(0, 1000) || null
  );
  req.flash('sucesso', 'Denúncia registrada. Nossa equipe vai analisar.');
  res.redirect(`/loja/${req.loja.id}`);
});

module.exports = router;
