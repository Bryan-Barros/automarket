const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { CAMPOS_CARD, BASE_CARD, PUBLICO, anuncioCompleto, reputacao } = require('../../../compartilhado/consultas');
const { exigirCliente } = require('../../../compartilhado/middlewares');
const { notificar } = require('../../../compartilhado/servicos');
const { FORMAS_PAGAMENTO, MOTIVOS_DENUNCIA } = require('../../../compartilhado/config');
const { numero, preco } = require('../../../compartilhado/helpers');

const router = express.Router();

function podeVer(anuncio, usuario) {
  if (!anuncio) return false;
  if (usuario && (usuario.perfil === 'gestor' || usuario.id === anuncio.anunciante_id)) return true;
  if (anuncio.anunciante_bloqueado) return false;
  if (['ativo', 'vendido'].includes(anuncio.status)) return true;
  if (!usuario) return false;
  return !!um(
    `SELECT 1 FROM propostas WHERE anuncio_id = ? AND comprador_id = ?
     UNION SELECT 1 FROM favoritos WHERE anuncio_id = ? AND usuario_id = ?`,
    anuncio.id, usuario.id, anuncio.id, usuario.id
  );
}

function carregar(req, res, next) {
  const anuncio = anuncioCompleto(Number(req.params.id));
  if (!podeVer(anuncio, req.usuario)) {
    return res.status(404).render('compartilhado/views/erro', {
      titulo: 'Anúncio indisponível',
      mensagem: 'Este anúncio não existe ou não está mais disponível.',
    });
  }
  req.anuncio = anuncio;
  next();
}

function exigirAtivoDeOutro(req, res, next) {
  if (req.anuncio.anunciante_id === req.usuario.id) {
    req.flash('erro', 'Você não pode fazer isso no seu próprio anúncio.');
    return res.redirect(`/anuncio/${req.anuncio.id}`);
  }
  if (req.anuncio.status !== 'ativo') {
    req.flash('erro', 'Este anúncio não está ativo no momento.');
    return res.redirect(`/anuncio/${req.anuncio.id}`);
  }
  next();
}

router.get('/anuncio/:id', carregar, (req, res) => {
  const { anuncio } = req;
  const usuario = req.usuario;
  const ehDono = usuario && usuario.id === anuncio.anunciante_id;

  if (!ehDono && anuncio.status === 'ativo') {
    executar('UPDATE anuncios SET visualizacoes = visualizacoes + 1 WHERE id = ?', anuncio.id);
  }

  const fotos = todos('SELECT * FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', anuncio.id);
  const perguntas = todos(
    `SELECT p.*, u.nome AS autor FROM perguntas p JOIN usuarios u ON u.id = p.usuario_id
      WHERE p.anuncio_id = ? ORDER BY p.criado_em DESC`,
    anuncio.id
  );
  const outros = todos(
    `SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${PUBLICO} AND a.anunciante_id = ? AND a.id <> ? ORDER BY a.criado_em DESC LIMIT 4`,
    anuncio.anunciante_id, anuncio.id
  );
  const semelhantes = todos(
    `SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${PUBLICO} AND a.categoria_id = ? AND a.id <> ? AND a.anunciante_id <> ?
      ORDER BY ABS(a.preco - ?) LIMIT 4`,
    anuncio.categoria_id, anuncio.id, anuncio.anunciante_id, anuncio.preco
  );

  let favorito = false;
  let minhaProposta = null;
  if (usuario) {
    favorito = !!um('SELECT 1 FROM favoritos WHERE usuario_id = ? AND anuncio_id = ?', usuario.id, anuncio.id);
    minhaProposta = um(
      'SELECT * FROM propostas WHERE anuncio_id = ? AND comprador_id = ? ORDER BY id DESC LIMIT 1',
      usuario.id === anuncio.anunciante_id ? -1 : anuncio.id, usuario.id
    );
  }

  const propostasPendentes = ehDono
    ? um("SELECT COUNT(*) AS n FROM propostas WHERE anuncio_id = ? AND status = 'pendente'", anuncio.id).n
    : 0;

  res.render('paginas/publico/anuncio/anuncio', {
    titulo: anuncio.titulo,
    anuncio,
    fotos,
    perguntas,
    outros,
    semelhantes,
    favorito,
    minhaProposta,
    ehDono,
    propostasPendentes,
    reputacao: reputacao(anuncio.anunciante_id),
    formas: FORMAS_PAGAMENTO,
    motivos: MOTIVOS_DENUNCIA,
  });
});

router.post('/anuncio/:id/perguntas', exigirCliente, carregar, exigirAtivoDeOutro, (req, res) => {
  const texto = (req.body.pergunta || '').trim();
  if (texto.length < 5 || texto.length > 500) {
    req.flash('erro', 'A pergunta deve ter entre 5 e 500 caracteres.');
    return res.redirect(`/anuncio/${req.anuncio.id}#perguntas`);
  }
  executar('INSERT INTO perguntas (anuncio_id, usuario_id, pergunta) VALUES (?, ?, ?)', req.anuncio.id, req.usuario.id, texto);
  notificar(req.anuncio.anunciante_id, `Nova pergunta em "${req.anuncio.titulo}"`, '/perguntas-recebidas');
  req.flash('sucesso', 'Pergunta enviada! Você será avisado quando o anunciante responder.');
  res.redirect(`/anuncio/${req.anuncio.id}#perguntas`);
});

router.post('/anuncio/:id/favorito', exigirCliente, carregar, (req, res) => {
  const { anuncio, usuario } = req;
  const existe = um('SELECT 1 FROM favoritos WHERE usuario_id = ? AND anuncio_id = ?', usuario.id, anuncio.id);
  if (existe) {
    executar('DELETE FROM favoritos WHERE usuario_id = ? AND anuncio_id = ?', usuario.id, anuncio.id);
    req.flash('sucesso', 'Removido dos favoritos.');
  } else {
    executar('INSERT INTO favoritos (usuario_id, anuncio_id) VALUES (?, ?)', usuario.id, anuncio.id);
    req.flash('sucesso', 'Salvo nos favoritos.');
  }
  res.redirect(req.body.voltar === 'favoritos' ? '/favoritos' : `/anuncio/${anuncio.id}`);
});

router.post('/anuncio/:id/proposta', exigirCliente, carregar, exigirAtivoDeOutro, (req, res) => {
  const { anuncio, usuario } = req;
  const destino = `/anuncio/${anuncio.id}#negociar`;
  const tipo = req.body.tipo === 'proposta' ? 'proposta' : 'compra';
  const forma = Object.keys(FORMAS_PAGAMENTO).includes(req.body.forma_pagamento) ? req.body.forma_pagamento : 'a_vista';
  const valor = tipo === 'compra' ? anuncio.preco : numero(req.body.valor);
  const mensagem = (req.body.mensagem || '').trim().slice(0, 1000);

  const pendente = um(
    "SELECT id FROM propostas WHERE anuncio_id = ? AND comprador_id = ? AND status = 'pendente'",
    anuncio.id, usuario.id
  );

  let erro = null;
  if (pendente) erro = 'Você já tem uma proposta pendente neste anúncio. Aguarde a resposta ou cancele-a.';
  else if (tipo === 'proposta' && !anuncio.negociavel) erro = 'Este anúncio tem preço fixo e não aceita propostas.';
  else if (forma === 'troca' && !anuncio.aceita_troca) erro = 'Este anunciante não aceita troca.';
  else if (!valor || valor <= 0) erro = 'Informe um valor válido.';
  else if (tipo === 'proposta' && valor >= anuncio.preco) erro = 'Para pagar o valor anunciado, use a opção "Comprar pelo preço anunciado".';
  else if (tipo === 'proposta' && valor < anuncio.preco * 0.5) erro = `A proposta mínima é de ${preco(anuncio.preco * 0.5)} (50% do valor anunciado).`;

  if (erro) {
    req.flash('erro', erro);
    return res.redirect(destino);
  }

  executar(
    'INSERT INTO propostas (anuncio_id, comprador_id, tipo, valor, forma_pagamento, mensagem) VALUES (?, ?, ?, ?, ?, ?)',
    anuncio.id, usuario.id, tipo, valor, forma, mensagem || null
  );
  notificar(
    anuncio.anunciante_id,
    tipo === 'compra'
      ? `${usuario.nome} quer comprar "${anuncio.titulo}" pelo preço anunciado`
      : `Nova proposta de ${preco(valor)} em "${anuncio.titulo}"`,
    '/vendas'
  );
  req.flash('sucesso', tipo === 'compra'
    ? 'Pedido de compra enviado! O anunciante precisa confirmar a venda.'
    : 'Proposta enviada! Acompanhe em "Minhas compras e propostas".');
  res.redirect(destino);
});

router.post('/anuncio/:id/denuncia', exigirCliente, carregar, (req, res) => {
  const { anuncio, usuario } = req;
  const motivo = MOTIVOS_DENUNCIA.includes(req.body.motivo) ? req.body.motivo : null;
  if (!motivo) {
    req.flash('erro', 'Escolha o motivo da denúncia.');
    return res.redirect(`/anuncio/${anuncio.id}`);
  }
  const jaDenunciou = um(
    "SELECT 1 FROM denuncias WHERE denunciante_id = ? AND anuncio_id = ? AND status = 'aberta'",
    usuario.id, anuncio.id
  );
  if (!jaDenunciou) {
    executar(
      'INSERT INTO denuncias (denunciante_id, anuncio_id, usuario_id, motivo, descricao) VALUES (?, ?, ?, ?, ?)',
      usuario.id, anuncio.id, anuncio.anunciante_id, motivo, (req.body.descricao || '').trim().slice(0, 1000) || null
    );
  }
  req.flash('sucesso', 'Denúncia registrada. Nossa equipe vai analisar.');
  res.redirect(`/anuncio/${anuncio.id}`);
});

module.exports = router;
