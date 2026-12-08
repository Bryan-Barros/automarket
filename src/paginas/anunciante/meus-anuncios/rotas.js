const express = require('express');
const { um, todos, executar, transacao } = require('../../../banco/conexao');
const { exigirAnunciante } = require('../../../compartilhado/middlewares');
const { receberFotos, apagarArquivos } = require('../../../compartilhado/upload');
const { categoriasAgrupadas } = require('../../../compartilhado/consultas');
const { notificar } = require('../../../compartilhado/servicos');
const config = require('../../../compartilhado/config');
const { numero, inteiroOuNulo, marcado } = require('../../../compartilhado/helpers');

const router = express.Router();
const ANO_MAXIMO = new Date().getFullYear() + 1;

function lerFormulario(body) {
  const categoria = um(
    'SELECT id, tipo_veiculo, pai_id FROM categorias WHERE id = ? AND ativa = 1',
    inteiroOuNulo(body.categoria_id)
  );
  const tipo = categoria ? categoria.tipo_veiculo : body.tipo === 'moto' ? 'moto' : 'carro';

  const anuncio = {
    titulo: (body.titulo || '').trim(),
    descricao: (body.descricao || '').trim(),
    preco: numero(body.preco),
    categoria_id: categoria ? categoria.id : null,
    negociavel: marcado(body.negociavel),
    aceita_troca: marcado(body.aceita_troca),
  };

  const veiculo = {
    tipo,
    marca: (body.marca || '').trim(),
    modelo: (body.modelo || '').trim(),
    versao: (body.versao || '').trim() || null,
    ano_fabricacao: inteiroOuNulo(body.ano_fabricacao),
    ano_modelo: inteiroOuNulo(body.ano_modelo),
    quilometragem: inteiroOuNulo(body.quilometragem),
    combustivel: config.COMBUSTIVEIS.includes(body.combustivel) ? body.combustivel : null,
    cambio: config.CAMBIOS.includes(body.cambio) ? body.cambio : null,
    cor: config.CORES.includes(body.cor) ? body.cor : null,
    portas: tipo === 'carro' ? inteiroOuNulo(body.portas) : null,
    cilindrada: tipo === 'moto' ? inteiroOuNulo(body.cilindrada) : null,
    final_placa: body.final_placa === '' ? null : inteiroOuNulo(body.final_placa),
    unico_dono: marcado(body.unico_dono),
    laudo_cautelar: marcado(body.laudo_cautelar),
    ipva_pago: marcado(body.ipva_pago),
    cidade: (body.cidade || '').trim(),
    uf: config.UFS.includes(body.uf) ? body.uf : null,
  };

  let erro = null;
  if (!categoria || !categoria.pai_id) erro = 'Escolha uma categoria (ex.: SUV, Hatch, Street).';
  else if (anuncio.titulo.length < 10 || anuncio.titulo.length > 90) erro = 'O título deve ter entre 10 e 90 caracteres.';
  else if (anuncio.descricao.length < 30) erro = 'Descreva o veículo com pelo menos 30 caracteres.';
  else if (!anuncio.preco || anuncio.preco < 500) erro = 'Informe um preço válido (mínimo R$ 500).';
  else if (!veiculo.marca || !veiculo.modelo) erro = 'Informe marca e modelo.';
  else if (!veiculo.ano_fabricacao || veiculo.ano_fabricacao < 1950 || veiculo.ano_fabricacao > ANO_MAXIMO) erro = 'Ano de fabricação inválido.';
  else if (!veiculo.ano_modelo || veiculo.ano_modelo < veiculo.ano_fabricacao || veiculo.ano_modelo > veiculo.ano_fabricacao + 1) erro = 'O ano do modelo deve ser igual ou 1 ano após o de fabricação.';
  else if (veiculo.quilometragem == null || veiculo.quilometragem < 0 || veiculo.quilometragem > 2000000) erro = 'Quilometragem inválida.';
  else if (!veiculo.combustivel || !veiculo.cambio || !veiculo.cor) erro = 'Preencha combustível, câmbio e cor.';
  else if (tipo === 'carro' && ![2, 3, 4, 5].includes(veiculo.portas)) erro = 'Informe o número de portas.';
  else if (tipo === 'moto' && (!veiculo.cilindrada || veiculo.cilindrada < 50 || veiculo.cilindrada > 2500)) erro = 'Informe a cilindrada da moto (50 a 2500 cc).';
  else if (veiculo.final_placa != null && (veiculo.final_placa < 0 || veiculo.final_placa > 9)) erro = 'O final da placa deve ser um número de 0 a 9.';
  else if (!veiculo.cidade || !veiculo.uf) erro = 'Informe a cidade e o estado onde o veículo está.';

  return { anuncio, veiculo, erro };
}

function renderizarFormulario(res, { anuncioId = null, dados, fotos = [], erro = null, status = 200 }) {
  res.status(status).render('paginas/anunciante/meus-anuncios/formulario', {
    titulo: anuncioId ? 'Editar anúncio' : 'Novo anúncio',
    anuncioId,
    dados,
    fotos,
    erro,
    categorias: categoriasAgrupadas(),
    anoMaximo: ANO_MAXIMO,
  });
}

function carregarMeu(req, res, next) {
  const anuncio = um('SELECT * FROM anuncios WHERE id = ? AND anunciante_id = ?', Number(req.params.id), req.usuario.id);
  if (!anuncio) {
    req.flash('erro', 'Anúncio não encontrado.');
    return res.redirect('/meus-anuncios');
  }
  req.anuncio = anuncio;
  next();
}

function salvarFotos(anuncioId, arquivos) {
  const ultima = um('SELECT COALESCE(MAX(ordem), -1) AS ordem FROM fotos WHERE anuncio_id = ?', anuncioId).ordem;
  arquivos.forEach((arquivo, i) => {
    executar('INSERT INTO fotos (anuncio_id, arquivo, ordem) VALUES (?, ?, ?)', anuncioId, arquivo.filename, ultima + 1 + i);
  });
}

function avisarGestores(titulo) {
  for (const gestor of todos("SELECT id FROM usuarios WHERE perfil = 'gestor'")) {
    notificar(gestor.id, `Novo anúncio para aprovar: "${titulo}"`, '/gestor/aprovacoes');
  }
}

router.get('/meus-anuncios', exigirAnunciante, (req, res) => {
  const status = Object.keys(config.STATUS_ANUNCIO).includes(req.query.status) ? req.query.status : '';
  const anuncios = todos(
    `SELECT a.*, v.marca, v.modelo, v.ano_modelo, v.quilometragem, v.tipo,
            (SELECT arquivo FROM fotos f WHERE f.anuncio_id = a.id ORDER BY f.ordem, f.id LIMIT 1) AS capa,
            (SELECT COUNT(*) FROM propostas p WHERE p.anuncio_id = a.id AND p.status = 'pendente') AS propostas_pendentes,
            (SELECT COUNT(*) FROM perguntas q WHERE q.anuncio_id = a.id AND q.resposta IS NULL) AS perguntas_pendentes,
            (SELECT COUNT(*) FROM favoritos fv WHERE fv.anuncio_id = a.id) AS favoritado
       FROM anuncios a JOIN veiculos v ON v.anuncio_id = a.id
      WHERE a.anunciante_id = ? ${status ? 'AND a.status = ?' : ''}
      ORDER BY a.atualizado_em DESC, a.id DESC`,
    req.usuario.id, ...(status ? [status] : [])
  );
  const contagem = todos('SELECT status, COUNT(*) AS total FROM anuncios WHERE anunciante_id = ? GROUP BY status', req.usuario.id);
  const porStatus = Object.fromEntries(contagem.map((c) => [c.status, c.total]));
  const total = contagem.reduce((soma, c) => soma + c.total, 0);

  res.render('paginas/anunciante/meus-anuncios/lista', { titulo: 'Meus anúncios', anuncios, porStatus, total, statusAtual: status });
});

router.get('/meus-anuncios/novo', exigirAnunciante, (req, res) => {
  const perfil = um('SELECT cidade, uf FROM usuarios WHERE id = ?', req.usuario.id);
  renderizarFormulario(res, { dados: { negociavel: 1, cidade: perfil.cidade, uf: perfil.uf, tipo: 'carro' } });
});

router.post('/meus-anuncios', exigirAnunciante, receberFotos, (req, res) => {
  const arquivos = req.files || [];
  const { anuncio, veiculo, erro } = lerFormulario(req.body);
  const erroFinal = req.erroUpload || erro || (arquivos.length === 0 ? 'Envie pelo menos uma foto do veículo.' : null);

  if (erroFinal) {
    apagarArquivos(arquivos.map((a) => a.filename));
    return renderizarFormulario(res, { dados: { ...req.body, ...anuncio, ...veiculo }, erro: erroFinal, status: 400 });
  }

  const id = transacao(() => {
    const resultado = executar(
      `INSERT INTO anuncios (anunciante_id, categoria_id, titulo, descricao, preco, negociavel, aceita_troca)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      req.usuario.id, anuncio.categoria_id, anuncio.titulo, anuncio.descricao, anuncio.preco, anuncio.negociavel, anuncio.aceita_troca
    );
    const novoId = Number(resultado.lastInsertRowid);
    executar(
      `INSERT INTO veiculos (anuncio_id, tipo, marca, modelo, versao, ano_fabricacao, ano_modelo, quilometragem, combustivel,
                             cambio, cor, portas, cilindrada, final_placa, unico_dono, laudo_cautelar, ipva_pago, cidade, uf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      novoId, ...Object.values(veiculo)
    );
    salvarFotos(novoId, arquivos);
    return novoId;
  });

  avisarGestores(anuncio.titulo);
  req.flash('sucesso', 'Anúncio enviado! Ele ficará visível assim que for aprovado pela nossa equipe.');
  res.redirect(`/meus-anuncios?status=aguardando#anuncio-${id}`);
});

router.get('/meus-anuncios/:id/editar', exigirAnunciante, carregarMeu, (req, res) => {
  if (['vendido', 'encerrado'].includes(req.anuncio.status)) {
    req.flash('erro', 'Anúncios vendidos ou encerrados não podem ser editados.');
    return res.redirect('/meus-anuncios');
  }
  const veiculo = um('SELECT * FROM veiculos WHERE anuncio_id = ?', req.anuncio.id);
  const fotos = todos('SELECT * FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', req.anuncio.id);
  renderizarFormulario(res, { anuncioId: req.anuncio.id, dados: { ...veiculo, ...req.anuncio }, fotos });
});

router.post('/meus-anuncios/:id', exigirAnunciante, carregarMeu, receberFotos, (req, res) => {
  const atual = req.anuncio;
  const arquivos = req.files || [];
  const fotos = todos('SELECT * FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', atual.id);
  const { anuncio, veiculo, erro } = lerFormulario(req.body);

  let erroFinal = req.erroUpload || erro;
  if (['vendido', 'encerrado'].includes(atual.status)) erroFinal = 'Este anúncio não pode mais ser editado.';
  else if (fotos.length + arquivos.length > config.MAX_FOTOS) erroFinal = `O anúncio pode ter no máximo ${config.MAX_FOTOS} fotos.`;

  if (erroFinal) {
    apagarArquivos(arquivos.map((a) => a.filename));
    return renderizarFormulario(res, { anuncioId: atual.id, dados: { ...req.body, ...anuncio, ...veiculo }, fotos, erro: erroFinal, status: 400 });
  }

  const voltaParaAprovacao = atual.status !== 'aguardando';
  transacao(() => {
    executar(
      `UPDATE anuncios SET categoria_id = ?, titulo = ?, descricao = ?, preco = ?, negociavel = ?, aceita_troca = ?,
              status = 'aguardando', motivo_rejeicao = NULL, atualizado_em = datetime('now', 'localtime')
        WHERE id = ?`,
      anuncio.categoria_id, anuncio.titulo, anuncio.descricao, anuncio.preco, anuncio.negociavel, anuncio.aceita_troca, atual.id
    );
    const campos = Object.keys(veiculo).map((c) => `${c} = ?`).join(', ');
    executar(`UPDATE veiculos SET ${campos} WHERE anuncio_id = ?`, ...Object.values(veiculo), atual.id);
    salvarFotos(atual.id, arquivos);
  });

  if (voltaParaAprovacao) avisarGestores(anuncio.titulo);
  req.flash('sucesso', voltaParaAprovacao
    ? 'Alterações salvas. O anúncio voltou para aprovação e será republicado após a revisão.'
    : 'Alterações salvas.');
  res.redirect('/meus-anuncios');
});

router.post('/meus-anuncios/:id/fotos/:fotoId/remover', exigirAnunciante, carregarMeu, (req, res) => {
  const fotos = todos('SELECT * FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', req.anuncio.id);
  const foto = fotos.find((f) => f.id === Number(req.params.fotoId));
  if (!foto) req.flash('erro', 'Foto não encontrada.');
  else if (fotos.length === 1) req.flash('erro', 'O anúncio precisa ter pelo menos uma foto.');
  else {
    executar('DELETE FROM fotos WHERE id = ?', foto.id);
    apagarArquivos([foto.arquivo]);
    req.flash('sucesso', 'Foto removida.');
  }
  res.redirect(`/meus-anuncios/${req.anuncio.id}/editar#fotos`);
});

router.post('/meus-anuncios/:id/fotos/:fotoId/capa', exigirAnunciante, carregarMeu, (req, res) => {
  const fotos = todos('SELECT * FROM fotos WHERE anuncio_id = ? ORDER BY ordem, id', req.anuncio.id);
  const escolhida = fotos.find((f) => f.id === Number(req.params.fotoId));
  if (escolhida) {
    transacao(() => {
      [escolhida, ...fotos.filter((f) => f.id !== escolhida.id)].forEach((f, i) => {
        executar('UPDATE fotos SET ordem = ? WHERE id = ?', i, f.id);
      });
    });
    req.flash('sucesso', 'Foto de capa atualizada.');
  }
  res.redirect(`/meus-anuncios/${req.anuncio.id}/editar#fotos`);
});

const TRANSICOES = {
  pausar: { de: ['ativo'], para: 'pausado', msg: 'Anúncio pausado. Ele não aparece nas buscas até ser reativado.' },
  reativar: { de: ['pausado'], para: 'ativo', msg: 'Anúncio reativado.' },
  encerrar: { de: ['aguardando', 'ativo', 'pausado', 'rejeitado'], para: 'encerrado', msg: 'Anúncio encerrado.' },
};

router.post('/meus-anuncios/:id/:acao', exigirAnunciante, carregarMeu, (req, res) => {
  const regra = TRANSICOES[req.params.acao];
  if (!regra || !regra.de.includes(req.anuncio.status)) {
    req.flash('erro', 'Ação não permitida para o status atual do anúncio.');
    return res.redirect('/meus-anuncios');
  }
  transacao(() => {
    executar("UPDATE anuncios SET status = ?, atualizado_em = datetime('now', 'localtime') WHERE id = ?", regra.para, req.anuncio.id);
    if (regra.para === 'encerrado') {
      const pendentes = todos("SELECT id, comprador_id FROM propostas WHERE anuncio_id = ? AND status = 'pendente'", req.anuncio.id);
      for (const p of pendentes) {
        executar("UPDATE propostas SET status = 'recusada', respondido_em = datetime('now', 'localtime') WHERE id = ?", p.id);
        notificar(p.comprador_id, `O anúncio "${req.anuncio.titulo}" foi encerrado e sua proposta foi recusada.`, '/minhas-compras');
      }
    }
  });
  req.flash('sucesso', regra.msg);
  res.redirect('/meus-anuncios');
});

module.exports = router;
