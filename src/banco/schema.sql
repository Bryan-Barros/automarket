CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL CHECK (perfil IN ('comprador', 'anunciante', 'gestor')),
  telefone TEXT,
  cidade TEXT,
  uf TEXT,
  nome_loja TEXT,
  sobre TEXT,
  bloqueado INTEGER NOT NULL DEFAULT 0,
  motivo_bloqueio TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  tipo_veiculo TEXT NOT NULL CHECK (tipo_veiculo IN ('carro', 'moto')),
  pai_id INTEGER REFERENCES categorias(id),
  ativa INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS anuncios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anunciante_id INTEGER NOT NULL REFERENCES usuarios(id),
  categoria_id INTEGER NOT NULL REFERENCES categorias(id),
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  preco REAL NOT NULL CHECK (preco > 0),
  quantidade INTEGER NOT NULL DEFAULT 1,
  negociavel INTEGER NOT NULL DEFAULT 1,
  aceita_troca INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'aguardando'
    CHECK (status IN ('aguardando', 'ativo', 'pausado', 'vendido', 'rejeitado', 'encerrado')),
  motivo_rejeicao TEXT,
  visualizacoes INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  atualizado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS veiculos (
  anuncio_id INTEGER PRIMARY KEY REFERENCES anuncios(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('carro', 'moto')),
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  versao TEXT,
  ano_fabricacao INTEGER NOT NULL,
  ano_modelo INTEGER NOT NULL,
  quilometragem INTEGER NOT NULL,
  combustivel TEXT NOT NULL,
  cambio TEXT NOT NULL,
  cor TEXT NOT NULL,
  portas INTEGER,
  cilindrada INTEGER,
  final_placa INTEGER,
  unico_dono INTEGER NOT NULL DEFAULT 0,
  laudo_cautelar INTEGER NOT NULL DEFAULT 0,
  ipva_pago INTEGER NOT NULL DEFAULT 0,
  cidade TEXT NOT NULL,
  uf TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anuncio_id INTEGER NOT NULL REFERENCES anuncios(id) ON DELETE CASCADE,
  arquivo TEXT NOT NULL,
  ordem INTEGER NOT NULL DEFAULT 0,
  credito TEXT,
  fonte TEXT
);

CREATE TABLE IF NOT EXISTS favoritos (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  anuncio_id INTEGER NOT NULL REFERENCES anuncios(id) ON DELETE CASCADE,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  PRIMARY KEY (usuario_id, anuncio_id)
);

CREATE TABLE IF NOT EXISTS propostas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anuncio_id INTEGER NOT NULL REFERENCES anuncios(id),
  comprador_id INTEGER NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('compra', 'proposta')),
  valor REAL NOT NULL CHECK (valor > 0),
  forma_pagamento TEXT NOT NULL,
  mensagem TEXT,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aceita', 'recusada', 'cancelada')),
  comissao REAL NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  respondido_em TEXT
);

CREATE TABLE IF NOT EXISTS perguntas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anuncio_id INTEGER NOT NULL REFERENCES anuncios(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  pergunta TEXT NOT NULL,
  resposta TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  respondido_em TEXT
);

CREATE TABLE IF NOT EXISTS avaliacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proposta_id INTEGER NOT NULL UNIQUE REFERENCES propostas(id),
  comprador_id INTEGER NOT NULL REFERENCES usuarios(id),
  anunciante_id INTEGER NOT NULL REFERENCES usuarios(id),
  nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS denuncias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  denunciante_id INTEGER NOT NULL REFERENCES usuarios(id),
  anuncio_id INTEGER REFERENCES anuncios(id),
  usuario_id INTEGER REFERENCES usuarios(id),
  motivo TEXT NOT NULL,
  descricao TEXT,
  status TEXT NOT NULL DEFAULT 'aberta' CHECK (status IN ('aberta', 'procedente', 'improcedente')),
  resolucao TEXT,
  gestor_id INTEGER REFERENCES usuarios(id),
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  resolvido_em TEXT
);

CREATE TABLE IF NOT EXISTS registro_acoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gestor_id INTEGER NOT NULL REFERENCES usuarios(id),
  acao TEXT NOT NULL,
  alvo_tipo TEXT NOT NULL,
  alvo_id INTEGER NOT NULL,
  detalhe TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS notificacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  mensagem TEXT NOT NULL,
  link TEXT,
  lida INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_anuncios_status ON anuncios(status);
CREATE INDEX IF NOT EXISTS idx_anuncios_anunciante ON anuncios(anunciante_id);
CREATE INDEX IF NOT EXISTS idx_veiculos_marca ON veiculos(marca);
CREATE INDEX IF NOT EXISTS idx_fotos_anuncio ON fotos(anuncio_id, ordem);
CREATE INDEX IF NOT EXISTS idx_propostas_anuncio ON propostas(anuncio_id);
CREATE INDEX IF NOT EXISTS idx_propostas_comprador ON propostas(comprador_id);
CREATE INDEX IF NOT EXISTS idx_perguntas_anuncio ON perguntas(anuncio_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario ON notificacoes(usuario_id, lida);
