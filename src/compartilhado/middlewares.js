const { um, todos } = require('../banco/conexao');
const { MODO_DEMO, CONTAS_DEMO } = require('./config');

function carregarUsuario(req, res, next) {
  req.flash = (tipo, mensagem) => {
    req.session.flash = { tipo, mensagem };
  };

  res.locals.usuario = null;
  res.locals.naoLidas = 0;
  res.locals.pendencias = null;
  res.locals.contasDemo = MODO_DEMO
    ? todos(`SELECT id, nome, nome_loja, perfil FROM usuarios WHERE email IN (${CONTAS_DEMO.map(() => '?').join(', ')}) AND bloqueado = 0 ORDER BY id`, ...CONTAS_DEMO)
    : [];
  res.locals.caminho = req.path;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;

  if (!req.session.usuarioId) return next();

  const usuario = um('SELECT id, nome, email, perfil, nome_loja, bloqueado FROM usuarios WHERE id = ?', req.session.usuarioId);
  if (!usuario || usuario.bloqueado) {
    req.session.usuarioId = null;
    res.locals.flash = { tipo: 'erro', mensagem: 'Sua conta está bloqueada. Fale com a administração.' };
    return next();
  }

  req.usuario = usuario;
  res.locals.usuario = usuario;
  res.locals.naoLidas = um('SELECT COUNT(*) AS n FROM notificacoes WHERE usuario_id = ? AND lida = 0', usuario.id).n;

  if (usuario.perfil === 'gestor') {
    res.locals.pendencias = um(
      `SELECT (SELECT COUNT(*) FROM anuncios WHERE status = 'aguardando') AS aprovacoes,
              (SELECT COUNT(*) FROM denuncias WHERE status = 'aberta') AS denuncias`
    );
  }
  next();
}

function exigirLogin(req, res, next) {
  if (req.usuario) return next();
  req.flash('aviso', 'Entre na sua conta para continuar.');
  const destino = req.method === 'GET' ? req.originalUrl : req.get('Referer') || '/';
  res.redirect(`/entrar?voltar=${encodeURIComponent(destino)}`);
}

function exigirPerfil(...perfis) {
  return [
    exigirLogin,
    (req, res, next) => {
      if (perfis.includes(req.usuario.perfil)) return next();
      res.status(403).render('compartilhado/views/erro', {
        titulo: 'Acesso negado',
        mensagem: 'Seu perfil não tem permissão para acessar esta página.',
      });
    },
  ];
}

const exigirCliente = exigirPerfil('comprador', 'anunciante');
const exigirAnunciante = exigirPerfil('anunciante');
const exigirGestor = exigirPerfil('gestor');

module.exports = { carregarUsuario, exigirLogin, exigirPerfil, exigirCliente, exigirAnunciante, exigirGestor };
