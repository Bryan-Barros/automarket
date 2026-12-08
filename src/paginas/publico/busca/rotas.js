const express = require('express');
const { um, todos } = require('../../../banco/conexao');
const { CAMPOS_CARD, BASE_CARD, PUBLICO, categoriasAgrupadas } = require('../../../compartilhado/consultas');
const { POR_PAGINA, UFS, COMBUSTIVEIS, CAMBIOS } = require('../../../compartilhado/config');
const { numero, inteiroOuNulo } = require('../../../compartilhado/helpers');

const router = express.Router();

const ORDENS = {
  recentes: 'a.criado_em DESC, a.id DESC',
  menor_preco: 'a.preco ASC',
  maior_preco: 'a.preco DESC',
  menor_km: 'v.quilometragem ASC',
  mais_novo: 'v.ano_modelo DESC, a.preco DESC',
};

router.get('/busca', (req, res) => {
  const q = req.query;
  const filtros = {
    q: (q.q || '').trim(),
    tipo: ['carro', 'moto'].includes(q.tipo) ? q.tipo : '',
    categoria: inteiroOuNulo(q.categoria) || '',
    marca: (q.marca || '').trim(),
    preco_min: numero(q.preco_min) ?? '',
    preco_max: numero(q.preco_max) ?? '',
    ano_min: inteiroOuNulo(q.ano_min) ?? '',
    ano_max: inteiroOuNulo(q.ano_max) ?? '',
    km_max: inteiroOuNulo(q.km_max) ?? '',
    combustivel: COMBUSTIVEIS.includes(q.combustivel) ? q.combustivel : '',
    cambio: CAMBIOS.includes(q.cambio) ? q.cambio : '',
    uf: UFS.includes(q.uf) ? q.uf : '',
    laudo: q.laudo === '1' ? '1' : '',
    unico_dono: q.unico_dono === '1' ? '1' : '',
    negociavel: q.negociavel === '1' ? '1' : '',
    ordem: ORDENS[q.ordem] ? q.ordem : 'recentes',
  };

  const condicoes = [PUBLICO];
  const params = [];

  if (filtros.q) {
    for (const palavra of filtros.q.split(/\s+/).slice(0, 5)) {
      condicoes.push(`(a.titulo LIKE ? OR v.marca LIKE ? OR v.modelo LIKE ? OR v.versao LIKE ? OR a.descricao LIKE ?)`);
      const termo = `%${palavra}%`;
      params.push(termo, termo, termo, termo, termo);
    }
  }
  if (filtros.tipo) { condicoes.push('v.tipo = ?'); params.push(filtros.tipo); }
  if (filtros.categoria) {
    condicoes.push('(a.categoria_id = ? OR a.categoria_id IN (SELECT id FROM categorias WHERE pai_id = ?))');
    params.push(filtros.categoria, filtros.categoria);
  }
  if (filtros.marca) { condicoes.push('v.marca = ?'); params.push(filtros.marca); }
  if (filtros.preco_min !== '') { condicoes.push('a.preco >= ?'); params.push(filtros.preco_min); }
  if (filtros.preco_max !== '') { condicoes.push('a.preco <= ?'); params.push(filtros.preco_max); }
  if (filtros.ano_min !== '') { condicoes.push('v.ano_modelo >= ?'); params.push(filtros.ano_min); }
  if (filtros.ano_max !== '') { condicoes.push('v.ano_modelo <= ?'); params.push(filtros.ano_max); }
  if (filtros.km_max !== '') { condicoes.push('v.quilometragem <= ?'); params.push(filtros.km_max); }
  if (filtros.combustivel) { condicoes.push('v.combustivel = ?'); params.push(filtros.combustivel); }
  if (filtros.cambio) { condicoes.push('v.cambio = ?'); params.push(filtros.cambio); }
  if (filtros.uf) { condicoes.push('v.uf = ?'); params.push(filtros.uf); }
  if (filtros.laudo) condicoes.push('v.laudo_cautelar = 1');
  if (filtros.unico_dono) condicoes.push('v.unico_dono = 1');
  if (filtros.negociavel) condicoes.push('a.negociavel = 1');

  const where = condicoes.join(' AND ');
  const total = um(`SELECT COUNT(*) AS n ${BASE_CARD} WHERE ${where}`, ...params).n;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(Math.max(1, inteiroOuNulo(q.pagina) || 1), totalPaginas);

  const anuncios = todos(
    `SELECT ${CAMPOS_CARD} ${BASE_CARD} WHERE ${where} ORDER BY ${ORDENS[filtros.ordem]} LIMIT ? OFFSET ?`,
    ...params, POR_PAGINA, (pagina - 1) * POR_PAGINA
  );

  const marcas = todos(
    `SELECT v.marca, COUNT(*) AS total ${BASE_CARD} WHERE ${PUBLICO} ${filtros.tipo ? 'AND v.tipo = ?' : ''}
     GROUP BY v.marca ORDER BY v.marca`,
    ...(filtros.tipo ? [filtros.tipo] : [])
  );

  const categorias = categoriasAgrupadas().filter((c) => !filtros.tipo || c.tipo_veiculo === filtros.tipo);

  const ativos = Object.entries(filtros).filter(([chave, valor]) => valor !== '' && !['ordem', 'q'].includes(chave)).length;

  res.render('paginas/publico/busca/busca', {
    titulo: filtros.q ? `Busca: ${filtros.q}` : 'Buscar veículos',
    termoBusca: filtros.q,
    filtros,
    anuncios,
    total,
    pagina,
    totalPaginas,
    marcas,
    categorias,
    ativos,
    ufs: UFS,
    combustiveis: COMBUSTIVEIS,
    cambios: CAMBIOS,
  });
});

module.exports = router;
