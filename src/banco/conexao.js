const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const pastaDados = path.join(__dirname, '..', '..', 'dados');
fs.mkdirSync(pastaDados, { recursive: true });

const db = new DatabaseSync(path.join(pastaDados, 'automarket.db'));
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

const limpar = (params) => params.map((p) => (p === undefined ? null : p));

const um = (sql, ...params) => db.prepare(sql).get(...limpar(params));
const todos = (sql, ...params) => db.prepare(sql).all(...limpar(params));
const executar = (sql, ...params) => db.prepare(sql).run(...limpar(params));

let profundidade = 0;

function transacao(fn) {
  if (profundidade > 0) return fn();
  profundidade++;
  db.exec('BEGIN');
  try {
    const resultado = fn();
    db.exec('COMMIT');
    return resultado;
  } catch (erro) {
    db.exec('ROLLBACK');
    throw erro;
  } finally {
    profundidade--;
  }
}

module.exports = { db, um, todos, executar, transacao };
