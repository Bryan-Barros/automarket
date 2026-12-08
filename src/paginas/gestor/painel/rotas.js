const express = require('express');
const { um, todos } = require('../../../banco/conexao');
const { exigirGestor } = require('../../../compartilhado/middlewares');
const { STATUS_ANUNCIO, COMISSAO } = require('../../../compartilhado/config');

const router = express.Router();

const VENDAS_SQL = `
  SELECT p.id, p.respondido_em, p.valor, p.comissao, p.tipo, p.forma_pagamento,
         a.id AS anuncio_id, a.titulo, v.tipo AS tipo_veiculo, c.nome AS categoria,
         COALESCE(ua.nome_loja, ua.nome) AS anunciante, uc.nome AS comprador
    FROM propostas p
    JOIN anuncios a ON a.id = p.anuncio_id
    JOIN veiculos v ON v.anuncio_id = a.id
    JOIN categorias c ON c.id = a.categoria_id
    JOIN usuarios ua ON ua.id = a.anunciante_id
    JOIN usuarios uc ON uc.id = p.comprador_id
   WHERE p.status = 'aceita'
   ORDER BY p.respondido_em DESC`;

router.get('/gestor', exigirGestor, (req, res) => {
  const usuarios = um(
    `SELECT COUNT(CASE WHEN perfil <> 'gestor' THEN 1 END) AS total,
            COUNT(CASE WHEN perfil = 'comprador' THEN 1 END) AS compradores,
            COUNT(CASE WHEN perfil = 'anunciante' THEN 1 END) AS anunciantes,
            COUNT(CASE WHEN bloqueado = 1 THEN 1 END) AS bloqueados,
            COUNT(CASE WHEN perfil <> 'gestor' AND criado_em >= datetime('now', 'localtime', '-30 days') THEN 1 END) AS novos
       FROM usuarios`
  );

  const contagem = Object.fromEntries(todos('SELECT status, COUNT(*) AS total FROM anuncios GROUP BY status').map((c) => [c.status, c.total]));
  const anuncios = Object.keys(STATUS_ANUNCIO).map((status) => ({ status, total: contagem[status] || 0 }));
  const totalAnuncios = anuncios.reduce((soma, a) => soma + a.total, 0);

  const vendas = um(
    `SELECT COUNT(*) AS total, COALESCE(SUM(valor), 0) AS valor, COALESCE(SUM(comissao), 0) AS comissao,
            COALESCE(AVG(valor), 0) AS ticket
       FROM propostas WHERE status = 'aceita'`
  );

  const propostas = um(
    `SELECT COUNT(*) AS total,
            COUNT(CASE WHEN status = 'pendente' THEN 1 END) AS pendentes,
            COUNT(CASE WHEN status = 'aceita' THEN 1 END) AS aceitas
       FROM propostas`
  );

  const porMes = todos(
    `SELECT strftime('%Y-%m', respondido_em) AS mes, COUNT(*) AS total, SUM(valor) AS valor
       FROM propostas WHERE status = 'aceita' AND respondido_em >= date('now', 'localtime', 'start of month', '-5 months')
      GROUP BY mes ORDER BY mes`
  );
  const meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const dado = porMes.find((m) => m.mes === chave);
    meses.push({
      rotulo: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
      total: dado ? dado.total : 0,
      valor: dado ? dado.valor : 0,
    });
  }
  const maiorMes = Math.max(1, ...meses.map((m) => m.valor));

  const categorias = todos(
    `SELECT c.nome, cp.nome AS pai, COUNT(a.id) AS ativos,
            (SELECT COUNT(*) FROM anuncios a2 WHERE a2.categoria_id = c.id AND a2.status = 'vendido') AS vendidos
       FROM categorias c
       JOIN categorias cp ON cp.id = c.pai_id
       LEFT JOIN anuncios a ON a.categoria_id = c.id AND a.status = 'ativo'
      GROUP BY c.id ORDER BY ativos DESC, vendidos DESC LIMIT 6`
  );
  const maiorCategoria = Math.max(1, ...categorias.map((c) => c.ativos));

  const anunciantes = todos(
    `SELECT u.id, COALESCE(u.nome_loja, u.nome) AS nome, COUNT(p.id) AS vendas, COALESCE(SUM(p.valor), 0) AS valor,
            (SELECT ROUND(AVG(nota), 1) FROM avaliacoes WHERE anunciante_id = u.id) AS nota
       FROM usuarios u
       JOIN anuncios a ON a.anunciante_id = u.id
       JOIN propostas p ON p.anuncio_id = a.id AND p.status = 'aceita'
      GROUP BY u.id ORDER BY valor DESC LIMIT 5`
  );

  const ultimasVendas = todos(`${VENDAS_SQL} LIMIT 6`);

  res.render('paginas/gestor/painel/painel', {
    titulo: 'Painel do gestor',
    usuarios,
    anuncios,
    totalAnuncios,
    vendas,
    propostas,
    meses,
    maiorMes,
    categorias,
    maiorCategoria,
    anunciantes,
    ultimasVendas,
    taxa: COMISSAO,
  });
});

router.get('/gestor/relatorio-vendas.csv', exigirGestor, (req, res) => {
  const linhas = todos(VENDAS_SQL);
  const campo = (valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`;
  const numero = (valor) => Number(valor || 0).toFixed(2).replace('.', ',');
  const cabecalho = ['ID', 'Data', 'Anúncio', 'Tipo', 'Categoria', 'Anunciante', 'Comprador', 'Modalidade', 'Pagamento', 'Valor (R$)', 'Comissão (R$)'];
  const corpo = linhas.map((l) => [
    l.id, l.respondido_em, campo(l.titulo), l.tipo_veiculo, campo(l.categoria), campo(l.anunciante), campo(l.comprador),
    l.tipo, l.forma_pagamento, numero(l.valor), numero(l.comissao),
  ].join(';'));

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="vendas-automarket-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send('﻿' + [cabecalho.join(';'), ...corpo].join('\n'));
});

module.exports = router;
