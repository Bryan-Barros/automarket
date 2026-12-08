const express = require('express');
const { todos } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');

const router = express.Router();

const ACOES = {
  aprovar_anuncio: 'Aprovou anúncio',
  rejeitar_anuncio: 'Rejeitou anúncio',
  remover_anuncio: 'Removeu anúncio',
  bloquear_usuario: 'Bloqueou usuário',
  desbloquear_usuario: 'Desbloqueou usuário',
  criar_categoria: 'Criou categoria',
  editar_categoria: 'Editou categoria',
  ativar_categoria: 'Ativou categoria',
  desativar_categoria: 'Desativou categoria',
  resolver_denuncia: 'Resolveu denúncia',
};

function linkAlvo(r) {
  if (r.alvo_tipo === 'anuncio') return `/anuncio/${r.alvo_id}`;
  if (r.alvo_tipo === 'usuario') return `/gestor/usuarios`;
  if (r.alvo_tipo === 'categoria') return '/gestor/categorias';
  if (r.alvo_tipo === 'denuncia') return '/gestor/denuncias?status=procedente';
  return null;
}

router.get('/gestor/registro', exigirGestor, (req, res) => {
  const acao = ACOES[req.query.acao] ? req.query.acao : '';
  const registros = todos(
    `SELECT r.*, u.nome AS gestor FROM registro_acoes r JOIN usuarios u ON u.id = r.gestor_id
      ${acao ? 'WHERE r.acao = ?' : ''}
      ORDER BY r.criado_em DESC, r.id DESC LIMIT 300`,
    ...(acao ? [acao] : [])
  ).map((r) => ({ ...r, rotulo: ACOES[r.acao] || r.acao, link: linkAlvo(r) }));

  res.render('paginas/gestor/registro/registro', { titulo: 'Registro de ações', registros, acoes: ACOES, acaoAtual: acao });
});

module.exports = router;
