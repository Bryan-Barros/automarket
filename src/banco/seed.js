const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const raiz = path.join(__dirname, '..', '..');
const pastaDados = path.join(raiz, 'dados');
const pastaUploads = path.join(raiz, 'uploads');
const arquivoCreditos = path.join(pastaDados, 'creditos-fotos.json');

for (const arquivo of ['automarket.db', 'automarket.db-wal', 'automarket.db-shm']) {
  fs.rmSync(path.join(pastaDados, arquivo), { force: true });
}
fs.mkdirSync(pastaUploads, { recursive: true });
for (const arquivo of fs.readdirSync(pastaUploads)) {
  if (arquivo !== '.gitkeep' && arquivo !== 'reais') fs.rmSync(path.join(pastaUploads, arquivo), { force: true, recursive: true });
}

const bcrypt = require('bcryptjs');
const { executar, transacao } = require('./conexao');
const { gerarBase } = require('./catalogo');
const { gerarImagem } = require('./imagens-demo');

const senhaInformada = process.env.SENHA_SEED && !process.env.SENHA_SEED.startsWith('<') ? process.env.SENHA_SEED : null;
const senha = senhaInformada || crypto.randomBytes(6).toString('base64url');
const hash = bcrypt.hashSync(senha, 10);

let creditos = {};
try {
  creditos = JSON.parse(fs.readFileSync(arquivoCreditos, 'utf8'));
} catch {
  creditos = {};
}

function sqlData(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function converterLink(link) {
  if (!link) return null;
  const fixos = {
    vendas: '/vendas',
    aprovacoes: '/gestor/aprovacoes',
    compras: '/minhas-compras',
    perguntas: '/perguntas-recebidas',
    'meus-anuncios': '/meus-anuncios',
  };
  if (fixos[link]) return fixos[link];
  const [, rota, id] = link.match(/^([a-z]+)-(\d+)$/) || [];
  return rota ? `/${rota}/${id}` : null;
}

const desenhos = new Set();
function desenho(v, variante) {
  const arquivo = `demo-${v.tipo}-${v.forma}-${v.cor}-${variante}.svg`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (!desenhos.has(arquivo)) {
    fs.writeFileSync(path.join(pastaUploads, arquivo), gerarImagem({ tipo: v.tipo, forma: v.forma, cor: v.cor, variante }));
    desenhos.add(arquivo);
  }
  return arquivo;
}

const S = gerarBase();
let comFotoReal = 0;

transacao(() => {
  for (const u of S.usuarios) {
    executar(
      `INSERT INTO usuarios (id, nome, email, senha_hash, perfil, cidade, uf, nome_loja, sobre, criado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      u.id, u.nome, u.email, hash, u.perfil, u.cidade || null, u.uf || null, u.loja || null, u.sobre || null, sqlData(u.criado)
    );
  }

  for (const c of S.categorias) {
    executar('INSERT INTO categorias (id, nome, tipo_veiculo, pai_id, ativa) VALUES (?, ?, ?, ?, ?)', c.id, c.nome, c.tipo, c.pai, c.ativa ? 1 : 0);
  }

  for (const a of S.anuncios) {
    const v = a.v;
    executar(
      `INSERT INTO anuncios (id, anunciante_id, categoria_id, titulo, descricao, preco, negociavel, aceita_troca, status,
                             motivo_rejeicao, visualizacoes, criado_em, atualizado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a.id, a.vend, a.cat, a.titulo, a.desc, a.preco, a.neg ? 1 : 0, a.troca ? 1 : 0, a.status,
      a.motivo, a.views, sqlData(a.criado), sqlData(a.atual)
    );
    executar(
      `INSERT INTO veiculos (anuncio_id, tipo, marca, modelo, versao, ano_fabricacao, ano_modelo, quilometragem, combustivel,
                             cambio, cor, portas, cilindrada, final_placa, unico_dono, laudo_cautelar, ipva_pago, cidade, uf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a.id, v.tipo, v.marca, v.modelo, v.versao || null, v.fab, v.mod, v.km, v.comb, v.cambio, v.cor,
      v.portas, v.cil, v.placa, v.unico ? 1 : 0, v.laudo ? 1 : 0, v.ipva ? 1 : 0, v.cidade, v.uf
    );

    const real = creditos[`${v.marca}|${v.modelo}`];
    const existe = real && fs.existsSync(path.join(pastaUploads, real.arquivo));
    if (existe) {
      executar(
        'INSERT INTO fotos (anuncio_id, arquivo, ordem, credito, fonte) VALUES (?, ?, 0, ?, ?)',
        a.id, real.arquivo, `${real.autor} · ${real.licenca} · Wikimedia Commons`, real.fonte
      );
      comFotoReal++;
    } else {
      executar('INSERT INTO fotos (anuncio_id, arquivo, ordem) VALUES (?, ?, 0)', a.id, desenho(v, a.id % 3));
    }
  }

  for (const f of S.favoritos) {
    executar('INSERT OR IGNORE INTO favoritos (usuario_id, anuncio_id, criado_em) VALUES (?, ?, ?)', f.u, f.a, sqlData(f.em));
  }
  for (const p of S.propostas) {
    executar(
      `INSERT INTO propostas (id, anuncio_id, comprador_id, tipo, valor, forma_pagamento, mensagem, status, comissao, criado_em, respondido_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p.id, p.a, p.c, p.tipo, p.valor, p.forma, p.msg, p.status, p.comissao, sqlData(p.criado), sqlData(p.resp)
    );
  }
  for (const q of S.perguntas) {
    executar(
      'INSERT INTO perguntas (anuncio_id, usuario_id, pergunta, resposta, criado_em, respondido_em) VALUES (?, ?, ?, ?, ?, ?)',
      q.a, q.u, q.txt, q.resp, sqlData(q.criado), sqlData(q.respEm)
    );
  }
  for (const av of S.avaliacoes) {
    executar(
      'INSERT INTO avaliacoes (proposta_id, comprador_id, anunciante_id, nota, comentario, criado_em) VALUES (?, ?, ?, ?, ?, ?)',
      av.p, av.c, av.vend, av.nota, av.com, sqlData(av.criado)
    );
  }
  for (const d of S.denuncias) {
    executar(
      `INSERT INTO denuncias (id, denunciante_id, anuncio_id, usuario_id, motivo, descricao, status, resolucao, gestor_id, criado_em, resolvido_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      d.id, d.por, d.a, d.u, d.motivo, d.desc, d.status, d.resol || null, d.gestor || null, sqlData(d.criado), sqlData(d.resolv)
    );
  }
  for (const r of S.registro) {
    executar(
      'INSERT INTO registro_acoes (gestor_id, acao, alvo_tipo, alvo_id, detalhe, criado_em) VALUES (?, ?, ?, ?, ?, ?)',
      r.g, r.acao, r.tipo, r.alvo, r.det, sqlData(r.em)
    );
  }
  for (const n of S.notif) {
    executar(
      'INSERT INTO notificacoes (usuario_id, mensagem, link, lida, criado_em) VALUES (?, ?, ?, ?, ?)',
      n.u, n.msg, converterLink(n.link), n.lida ? 1 : 0, sqlData(n.em)
    );
  }
});

const ativos = S.anuncios.filter((a) => a.status === 'ativo').length;
console.log(`\nBanco criado em dados/automarket.db com ${S.anuncios.length} anúncios (${ativos} no ar).`);
console.log(comFotoReal
  ? `${comFotoReal} anúncios com foto real.`
  : 'Nenhuma foto real encontrada. Rode "npm run fotos" e depois "npm run seed" de novo para usar fotos reais.');

const contas = [
  ['Gestor', 'gestor@automarket.local'],
  ['Vendedor', 'rota@automarket.local'],
  ['Comprador', 'ana@automarket.local'],
];
console.log('\nContas de teste (todas com a mesma senha):');
for (const [perfil, email] of contas) console.log(`  ${perfil.padEnd(30)} ${email}`);
console.log(senhaInformada
  ? '\nSenha: a definida em SENHA_SEED no arquivo .env'
  : `\nSenha gerada para esta execução: ${senha}\n(Para usar uma senha fixa, defina SENHA_SEED no arquivo .env e rode o seed de novo.)`);
console.log('\nAgora rode: npm start\n');