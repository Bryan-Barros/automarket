const { um, todos } = require('../banco/conexao');

const CAMPOS_CARD = `
  a.id, a.titulo, a.preco, a.negociavel, a.status, a.criado_em, a.anunciante_id,
  v.tipo, v.marca, v.modelo, v.ano_fabricacao, v.ano_modelo, v.quilometragem,
  v.cambio, v.combustivel, v.cidade, v.uf, v.laudo_cautelar, v.unico_dono,
  (SELECT arquivo FROM fotos f WHERE f.anuncio_id = a.id ORDER BY f.ordem, f.id LIMIT 1) AS capa,
  COALESCE(u.nome_loja, u.nome) AS anunciante_nome
`;

const BASE_CARD = `
  FROM anuncios a
  JOIN veiculos v ON v.anuncio_id = a.id
  JOIN usuarios u ON u.id = a.anunciante_id
`;

const PUBLICO = `a.status = 'ativo' AND u.bloqueado = 0`;

function anuncioCompleto(id) {
  return um(
    `SELECT a.*, v.*, a.id AS id,
            c.nome AS categoria_nome, c.pai_id AS categoria_pai_id,
            cp.nome AS categoria_pai_nome,
            u.nome AS anunciante_nome, u.nome_loja, u.cidade AS anunciante_cidade,
            u.uf AS anunciante_uf, u.criado_em AS anunciante_desde, u.bloqueado AS anunciante_bloqueado,
            u.telefone AS anunciante_telefone, u.email AS anunciante_email
       FROM anuncios a
       JOIN veiculos v ON v.anuncio_id = a.id
       JOIN categorias c ON c.id = a.categoria_id
       LEFT JOIN categorias cp ON cp.id = c.pai_id
       JOIN usuarios u ON u.id = a.anunciante_id
      WHERE a.id = ?`,
    id
  );
}

function reputacao(anuncianteId) {
  return um(
    `SELECT ROUND(AVG(nota), 1) AS media, COUNT(*) AS total,
            (SELECT COUNT(*) FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
              WHERE a.anunciante_id = ? AND p.status = 'aceita') AS vendas
       FROM avaliacoes WHERE anunciante_id = ?`,
    anuncianteId,
    anuncianteId
  );
}

function categoriasAgrupadas(somenteAtivas = true) {
  const filtro = somenteAtivas ? 'WHERE ativa = 1' : '';
  const lista = todos(`SELECT * FROM categorias ${filtro} ORDER BY tipo_veiculo, nome`);
  const pais = lista.filter((c) => !c.pai_id);
  return pais.map((pai) => ({ ...pai, filhas: lista.filter((c) => c.pai_id === pai.id) }));
}

module.exports = { CAMPOS_CARD, BASE_CARD, PUBLICO, anuncioCompleto, reputacao, categoriasAgrupadas };
