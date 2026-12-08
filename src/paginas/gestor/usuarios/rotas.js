const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');
const { notificar, registrarAcao, bloquearUsuario } = require('../../../compartilhado/servicos');

const router = express.Router();

router.get('/gestor/usuarios', exigirGestor, (req, res) => {
  const filtros = {
    q: (req.query.q || '').trim(),
    perfil: ['comprador', 'anunciante', 'gestor'].includes(req.query.perfil) ? req.query.perfil : '',
    situacao: ['ativos', 'bloqueados'].includes(req.query.situacao) ? req.query.situacao : '',
  };
  const condicoes = ['1 = 1'];
  const params = [];
  if (filtros.q) {
    condicoes.push('(u.nome LIKE ? OR u.email LIKE ? OR u.nome_loja LIKE ?)');
    params.push(`%${filtros.q}%`, `%${filtros.q}%`, `%${filtros.q}%`);
  }
  if (filtros.perfil) { condicoes.push('u.perfil = ?'); params.push(filtros.perfil); }
  if (filtros.situacao) condicoes.push(`u.bloqueado = ${filtros.situacao === 'bloqueados' ? 1 : 0}`);

  const usuarios = todos(
    `SELECT u.*,
            (SELECT COUNT(*) FROM anuncios a WHERE a.anunciante_id = u.id) AS anuncios,
            (SELECT COUNT(*) FROM propostas p WHERE p.comprador_id = u.id AND p.status = 'aceita') AS compras,
            (SELECT COUNT(*) FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id WHERE a.anunciante_id = u.id AND p.status = 'aceita') AS vendas,
            (SELECT COUNT(*) FROM denuncias d WHERE d.usuario_id = u.id) AS denuncias,
            (SELECT ROUND(AVG(nota), 1) FROM avaliacoes av WHERE av.anunciante_id = u.id) AS nota
       FROM usuarios u
      WHERE ${condicoes.join(' AND ')}
      ORDER BY u.bloqueado DESC, u.criado_em DESC`,
    ...params
  );
  res.render('paginas/gestor/usuarios/usuarios', { titulo: 'Usuários', usuarios, filtros });
});

function carregarAlvo(req, res, next) {
  const alvo = um('SELECT * FROM usuarios WHERE id = ?', Number(req.params.id));
  if (!alvo || alvo.perfil === 'gestor') {
    req.flash('erro', 'Usuário não encontrado ou não pode ser alterado.');
    return res.redirect('/gestor/usuarios');
  }
  req.alvo = alvo;
  next();
}

router.post('/gestor/usuarios/:id/bloquear', exigirGestor, carregarAlvo, (req, res) => {
  const motivo = (req.body.motivo || '').trim();
  if (motivo.length < 5) {
    req.flash('erro', 'Informe o motivo do bloqueio.');
  } else if (req.alvo.bloqueado) {
    req.flash('erro', 'Este usuário já está bloqueado.');
  } else {
    bloquearUsuario(req.usuario.id, req.alvo, motivo.slice(0, 300));
    req.flash('sucesso', `${req.alvo.nome} foi bloqueado. Seus anúncios saíram do ar e as negociações pendentes foram canceladas.`);
  }
  res.redirect('/gestor/usuarios');
});

router.post('/gestor/usuarios/:id/desbloquear', exigirGestor, carregarAlvo, (req, res) => {
  if (!req.alvo.bloqueado) {
    req.flash('erro', 'Este usuário não está bloqueado.');
  } else {
    executar('UPDATE usuarios SET bloqueado = 0, motivo_bloqueio = NULL WHERE id = ?', req.alvo.id);
    registrarAcao(req.usuario.id, 'desbloquear_usuario', 'usuario', req.alvo.id, req.alvo.nome);
    notificar(req.alvo.id, 'Sua conta foi desbloqueada pela administração.');
    req.flash('sucesso', `${req.alvo.nome} foi desbloqueado.`);
  }
  res.redirect('/gestor/usuarios');
});

module.exports = router;
