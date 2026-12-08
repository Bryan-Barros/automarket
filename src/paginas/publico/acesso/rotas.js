const express = require('express');
const bcrypt = require('bcryptjs');
const { um, executar } = require('../../../banco/conexao');
const { UFS, MODO_DEMO, CONTAS_DEMO } = require('../../../compartilhado/config');

const router = express.Router();

function destinoSeguro(valor) {
  return typeof valor === 'string' && valor.startsWith('/') && !valor.startsWith('//') ? valor : null;
}

function paginaInicial(perfil) {
  if (perfil === 'gestor') return '/gestor';
  if (perfil === 'anunciante') return '/meus-anuncios';
  return '/';
}

router.get('/entrar', (req, res) => {
  if (req.usuario) return res.redirect(paginaInicial(req.usuario.perfil));
  res.render('paginas/publico/acesso/entrar', { titulo: 'Entrar', erro: null, email: '', voltar: req.query.voltar || '' });
});

router.post('/entrar', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const senha = req.body.senha || '';
  const voltar = destinoSeguro(req.body.voltar);
  const usuario = um('SELECT * FROM usuarios WHERE email = ?', email);

  const falhar = (erro) =>
    res.status(401).render('paginas/publico/acesso/entrar', { titulo: 'Entrar', erro, email, voltar: voltar || '' });

  if (!usuario || !bcrypt.compareSync(senha, usuario.senha_hash)) return falhar('E-mail ou senha incorretos.');
  if (usuario.bloqueado) return falhar('Esta conta está bloqueada. Motivo: ' + (usuario.motivo_bloqueio || 'não informado') + '.');

  req.session.regenerate(() => {
    req.session.usuarioId = usuario.id;
    req.session.flash = { tipo: 'sucesso', mensagem: `Bem-vindo(a), ${usuario.nome.split(' ')[0]}!` };
    res.redirect(voltar || paginaInicial(usuario.perfil));
  });
});

router.get('/cadastro', (req, res) => {
  if (req.usuario) return res.redirect('/');
  res.render('paginas/publico/acesso/cadastro', {
    titulo: 'Criar conta',
    erro: null,
    dados: { perfil: req.query.perfil === 'anunciante' ? 'anunciante' : 'comprador' },
    ufs: UFS,
  });
});

router.post('/cadastro', (req, res) => {
  const dados = {
    nome: (req.body.nome || '').trim(),
    email: (req.body.email || '').trim().toLowerCase(),
    perfil: req.body.perfil === 'anunciante' ? 'anunciante' : 'comprador',
    telefone: (req.body.telefone || '').trim(),
    cidade: (req.body.cidade || '').trim(),
    uf: UFS.includes(req.body.uf) ? req.body.uf : '',
    nome_loja: (req.body.nome_loja || '').trim(),
  };
  const senha = req.body.senha || '';

  let erro = null;
  if (dados.nome.length < 3) erro = 'Informe seu nome completo.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) erro = 'Informe um e-mail válido.';
  else if (senha.length < 8) erro = 'A senha precisa ter pelo menos 8 caracteres.';
  else if (senha !== req.body.confirmar) erro = 'As senhas não conferem.';
  else if (!dados.cidade || !dados.uf) erro = 'Informe sua cidade e estado.';
  else if (!req.body.aceite) erro = 'Você precisa aceitar os termos de uso e a política de privacidade.';
  else if (um('SELECT id FROM usuarios WHERE email = ?', dados.email)) erro = 'Já existe uma conta com este e-mail.';

  if (erro) {
    return res.status(400).render('paginas/publico/acesso/cadastro', { titulo: 'Criar conta', erro, dados, ufs: UFS });
  }

  const resultado = executar(
    `INSERT INTO usuarios (nome, email, senha_hash, perfil, telefone, cidade, uf, nome_loja)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    dados.nome, dados.email, bcrypt.hashSync(senha, 10), dados.perfil,
    dados.telefone || null, dados.cidade, dados.uf,
    dados.perfil === 'anunciante' && dados.nome_loja ? dados.nome_loja : null
  );

  req.session.regenerate(() => {
    req.session.usuarioId = Number(resultado.lastInsertRowid);
    req.session.flash = { tipo: 'sucesso', mensagem: 'Conta criada com sucesso!' };
    res.redirect(dados.perfil === 'anunciante' ? '/meus-anuncios/novo' : '/');
  });
});

router.post('/demo/entrar/:id', (req, res) => {
  const usuario = um('SELECT * FROM usuarios WHERE id = ?', Number(req.params.id));
  if (!MODO_DEMO || !usuario || !CONTAS_DEMO.includes(usuario.email) || usuario.bloqueado) {
    return res.status(404).render('compartilhado/views/erro', { titulo: 'Página não encontrada', mensagem: 'O endereço que você acessou não existe.' });
  }
  req.session.regenerate(() => {
    req.session.usuarioId = usuario.id;
    req.session.flash = { tipo: 'sucesso', mensagem: `Entrou como ${usuario.nome_loja || usuario.nome}.` };
    res.redirect(paginaInicial(usuario.perfil));
  });
});

router.post('/sair', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
