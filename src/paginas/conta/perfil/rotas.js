const express = require('express');
const bcrypt = require('bcryptjs');
const { um, executar } = require('../../../banco/conexao');
const { exigirLogin } = require('../../../compartilhado/middlewares');
const { UFS } = require('../../../compartilhado/config');

const router = express.Router();

function resumo(usuario) {
  if (usuario.perfil === 'gestor') return null;
  return um(
    `SELECT
       (SELECT COUNT(*) FROM favoritos WHERE usuario_id = ?) AS favoritos,
       (SELECT COUNT(*) FROM propostas WHERE comprador_id = ?) AS propostas,
       (SELECT COUNT(*) FROM propostas WHERE comprador_id = ? AND status = 'aceita') AS compras,
       (SELECT COUNT(*) FROM anuncios WHERE anunciante_id = ? AND status = 'ativo') AS ativos,
       (SELECT COUNT(*) FROM anuncios WHERE anunciante_id = ? AND status = 'vendido') AS vendidos`,
    usuario.id, usuario.id, usuario.id, usuario.id, usuario.id
  );
}

function renderizar(req, res, erro = null, status = 200) {
  const dados = um('SELECT * FROM usuarios WHERE id = ?', req.usuario.id);
  res.status(status).render('paginas/conta/perfil/perfil', {
    titulo: 'Meu perfil',
    dados,
    resumo: resumo(dados),
    ufs: UFS,
    erro,
  });
}

router.get('/perfil', exigirLogin, (req, res) => renderizar(req, res));

router.post('/perfil', exigirLogin, (req, res) => {
  const nome = (req.body.nome || '').trim();
  const cidade = (req.body.cidade || '').trim();
  const uf = UFS.includes(req.body.uf) ? req.body.uf : null;
  if (nome.length < 3) return renderizar(req, res, 'Informe seu nome completo.', 400);
  if (req.usuario.perfil !== 'gestor' && (!cidade || !uf)) return renderizar(req, res, 'Informe cidade e estado.', 400);

  executar(
    'UPDATE usuarios SET nome = ?, telefone = ?, cidade = ?, uf = ?, nome_loja = ?, sobre = ? WHERE id = ?',
    nome,
    (req.body.telefone || '').trim() || null,
    cidade || null,
    uf,
    req.usuario.perfil === 'anunciante' ? (req.body.nome_loja || '').trim() || null : null,
    req.usuario.perfil === 'anunciante' ? (req.body.sobre || '').trim().slice(0, 1500) || null : null,
    req.usuario.id
  );
  req.flash('sucesso', 'Perfil atualizado.');
  res.redirect('/perfil');
});

router.post('/perfil/senha', exigirLogin, (req, res) => {
  const atual = um('SELECT senha_hash FROM usuarios WHERE id = ?', req.usuario.id);
  const nova = req.body.nova || '';
  if (!bcrypt.compareSync(req.body.atual || '', atual.senha_hash)) return renderizar(req, res, 'A senha atual está incorreta.', 400);
  if (nova.length < 8) return renderizar(req, res, 'A nova senha precisa ter pelo menos 8 caracteres.', 400);
  if (nova !== req.body.confirmar) return renderizar(req, res, 'A confirmação não confere com a nova senha.', 400);

  executar('UPDATE usuarios SET senha_hash = ? WHERE id = ?', bcrypt.hashSync(nova, 10), req.usuario.id);
  req.flash('sucesso', 'Senha alterada.');
  res.redirect('/perfil');
});

module.exports = router;
