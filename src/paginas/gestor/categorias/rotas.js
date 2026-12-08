const express = require('express');
const { um, todos, executar } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');
const { registrarAcao } = require('../../../compartilhado/servicos');

const router = express.Router();

router.get('/gestor/categorias', exigirGestor, (req, res) => {
  const lista = todos(
    `SELECT c.*,
            (SELECT COUNT(*) FROM anuncios a WHERE a.categoria_id = c.id) AS anuncios,
            (SELECT COUNT(*) FROM anuncios a WHERE a.categoria_id = c.id AND a.status = 'ativo') AS ativos
       FROM categorias c ORDER BY c.tipo_veiculo, c.nome`
  );
  const pais = lista.filter((c) => !c.pai_id).map((pai) => ({ ...pai, filhas: lista.filter((c) => c.pai_id === pai.id) }));
  res.render('paginas/gestor/categorias/categorias', { titulo: 'Categorias', pais });
});

router.post('/gestor/categorias', exigirGestor, (req, res) => {
  const nome = (req.body.nome || '').trim();
  const pai = req.body.pai_id ? um('SELECT * FROM categorias WHERE id = ? AND pai_id IS NULL', Number(req.body.pai_id)) : null;
  const tipo = pai ? pai.tipo_veiculo : req.body.tipo_veiculo;

  if (nome.length < 2 || nome.length > 40) {
    req.flash('erro', 'O nome deve ter entre 2 e 40 caracteres.');
  } else if (!['carro', 'moto'].includes(tipo)) {
    req.flash('erro', 'Escolha o tipo de veículo ou a categoria principal.');
  } else if (um('SELECT 1 FROM categorias WHERE LOWER(nome) = LOWER(?) AND COALESCE(pai_id, 0) = ?', nome, pai ? pai.id : 0)) {
    req.flash('erro', 'Já existe uma categoria com este nome neste nível.');
  } else {
    const r = executar('INSERT INTO categorias (nome, tipo_veiculo, pai_id) VALUES (?, ?, ?)', nome, tipo, pai ? pai.id : null);
    registrarAcao(req.usuario.id, 'criar_categoria', 'categoria', Number(r.lastInsertRowid), pai ? `${pai.nome} › ${nome}` : nome);
    req.flash('sucesso', `Categoria "${nome}" criada.`);
  }
  res.redirect('/gestor/categorias');
});

router.post('/gestor/categorias/:id/editar', exigirGestor, (req, res) => {
  const categoria = um('SELECT * FROM categorias WHERE id = ?', Number(req.params.id));
  const nome = (req.body.nome || '').trim();
  if (!categoria || nome.length < 2 || nome.length > 40) {
    req.flash('erro', 'Não foi possível renomear a categoria.');
  } else {
    executar('UPDATE categorias SET nome = ? WHERE id = ?', nome, categoria.id);
    registrarAcao(req.usuario.id, 'editar_categoria', 'categoria', categoria.id, `${categoria.nome} → ${nome}`);
    req.flash('sucesso', 'Categoria atualizada.');
  }
  res.redirect('/gestor/categorias');
});

router.post('/gestor/categorias/:id/alternar', exigirGestor, (req, res) => {
  const categoria = um('SELECT * FROM categorias WHERE id = ?', Number(req.params.id));
  if (categoria) {
    const nova = categoria.ativa ? 0 : 1;
    executar('UPDATE categorias SET ativa = ? WHERE id = ?', nova, categoria.id);
    if (!categoria.pai_id) executar('UPDATE categorias SET ativa = ? WHERE pai_id = ?', nova, categoria.id);
    registrarAcao(req.usuario.id, nova ? 'ativar_categoria' : 'desativar_categoria', 'categoria', categoria.id, categoria.nome);
    req.flash('sucesso', `Categoria "${categoria.nome}" ${nova ? 'ativada' : 'desativada'}.`);
  }
  res.redirect('/gestor/categorias');
});

module.exports = router;
