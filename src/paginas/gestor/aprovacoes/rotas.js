const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');
const { notificar, registrarAcao } = require('../../../compartilhado/servicos');

const router = express.Router();

const MOTIVOS_PRONTOS = [
  'Fotos não mostram o veículo anunciado',
  'Preço muito abaixo do mercado (suspeita de golpe)',
  'Informações da ficha técnica inconsistentes',
  'Descrição com contato externo ou link',
  'Veículo duplicado em outro anúncio',
];

router.get('/gestor/aprovacoes', exigirGestor, (req, res) => {
  const anuncios = todos(
    `SELECT a.*, v.*, a.id AS id, c.nome AS categoria, cp.nome AS categoria_pai,
            COALESCE(u.nome_loja, u.nome) AS anunciante, u.id AS anunciante_id, u.criado_em AS anunciante_desde,
            (SELECT COUNT(*) FROM anuncios a2 WHERE a2.anunciante_id = u.id AND a2.status = 'rejeitado') AS rejeitados_antes,
            (SELECT COUNT(*) FROM anuncios a3 WHERE a3.anunciante_id = u.id AND a3.status IN ('ativo', 'vendido')) AS aprovados_antes,
            (SELECT ROUND(AVG(a4.preco)) FROM anuncios a4 JOIN veiculos v4 ON v4.anuncio_id = a4.id
              WHERE v4.marca = v.marca AND v4.modelo = v.modelo AND a4.status IN ('ativo', 'vendido') AND a4.id <> a.id) AS media_modelo
       FROM anuncios a
       JOIN veiculos v ON v.anuncio_id = a.id
       JOIN categorias c ON c.id = a.categoria_id
       LEFT JOIN categorias cp ON cp.id = c.pai_id
       JOIN usuarios u ON u.id = a.anunciante_id
      WHERE a.status = 'aguardando'
      ORDER BY a.atualizado_em ASC`
  );
  for (const anuncio of anuncios) {
    anuncio.fotos = todos('SELECT arquivo FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', anuncio.id);
  }
  const recentes = todos(
    `SELECT r.*, a.titulo FROM registro_acoes r LEFT JOIN anuncios a ON a.id = r.alvo_id
      WHERE r.alvo_tipo = 'anuncio' AND r.acao IN ('aprovar_anuncio', 'rejeitar_anuncio')
      ORDER BY r.criado_em DESC, r.id DESC LIMIT 8`
  );
  res.render('paginas/gestor/aprovacoes/aprovacoes', { titulo: 'Aprovações', anuncios, recentes, motivos: MOTIVOS_PRONTOS });
});

function carregarPendente(req, res, next) {
  const anuncio = um("SELECT * FROM anuncios WHERE id = ? AND status = 'aguardando'", Number(req.params.id));
  if (!anuncio) {
    req.flash('erro', 'Este anúncio não está mais aguardando aprovação.');
    return res.redirect('/gestor/aprovacoes');
  }
  req.anuncio = anuncio;
  next();
}

router.post('/gestor/aprovacoes/:id/aprovar', exigirGestor, carregarPendente, (req, res) => {
  const { anuncio } = req;
  executar("UPDATE anuncios SET status = 'ativo', motivo_rejeicao = NULL, atualizado_em = datetime('now', 'localtime') WHERE id = ?", anuncio.id);
  registrarAcao(req.usuario.id, 'aprovar_anuncio', 'anuncio', anuncio.id, anuncio.titulo);
  notificar(anuncio.anunciante_id, `Seu anúncio "${anuncio.titulo}" foi aprovado e já está no ar!`, `/anuncio/${anuncio.id}`);
  req.flash('sucesso', `Anúncio "${anuncio.titulo}" aprovado.`);
  res.redirect('/gestor/aprovacoes');
});

router.post('/gestor/aprovacoes/:id/rejeitar', exigirGestor, carregarPendente, (req, res) => {
  const { anuncio } = req;
  const motivo = [req.body.motivo_pronto, (req.body.motivo || '').trim()].filter(Boolean).join('. ');
  if (motivo.length < 5) {
    req.flash('erro', 'Informe a justificativa da rejeição.');
    return res.redirect(`/gestor/aprovacoes#anuncio-${anuncio.id}`);
  }
  executar(
    "UPDATE anuncios SET status = 'rejeitado', motivo_rejeicao = ?, atualizado_em = datetime('now', 'localtime') WHERE id = ?",
    motivo.slice(0, 500), anuncio.id
  );
  registrarAcao(req.usuario.id, 'rejeitar_anuncio', 'anuncio', anuncio.id, motivo);
  notificar(anuncio.anunciante_id, `Seu anúncio "${anuncio.titulo}" foi rejeitado: ${motivo}`, '/meus-anuncios?status=rejeitado');
  req.flash('sucesso', `Anúncio "${anuncio.titulo}" rejeitado.`);
  res.redirect('/gestor/aprovacoes');
});

module.exports = router;
