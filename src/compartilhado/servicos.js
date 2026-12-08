const { todos, executar, transacao } = require('../banco/conexao');

function notificar(usuarioId, mensagem, link = null) {
  executar('INSERT INTO notificacoes (usuario_id, mensagem, link) VALUES (?, ?, ?)', usuarioId, mensagem, link);
}

function registrarAcao(gestorId, acao, alvoTipo, alvoId, detalhe = null) {
  executar(
    'INSERT INTO registro_acoes (gestor_id, acao, alvo_tipo, alvo_id, detalhe) VALUES (?, ?, ?, ?, ?)',
    gestorId, acao, alvoTipo, alvoId, detalhe
  );
}

function bloquearUsuario(gestorId, alvo, motivo) {
  transacao(() => {
    executar('UPDATE usuarios SET bloqueado = 1, motivo_bloqueio = ? WHERE id = ?', motivo, alvo.id);
    const pendentes = todos(
      `SELECT p.id, p.comprador_id, a.titulo FROM propostas p JOIN anuncios a ON a.id = p.anuncio_id
        WHERE p.status = 'pendente' AND (a.anunciante_id = ? OR p.comprador_id = ?)`,
      alvo.id, alvo.id
    );
    for (const p of pendentes) {
      executar("UPDATE propostas SET status = 'cancelada', respondido_em = datetime('now', 'localtime') WHERE id = ?", p.id);
      if (p.comprador_id !== alvo.id) {
        notificar(p.comprador_id, `A negociação de "${p.titulo}" foi cancelada pela administração.`, '/minhas-compras');
      }
    }
    registrarAcao(gestorId, 'bloquear_usuario', 'usuario', alvo.id, `${alvo.nome}: ${motivo}`);
  });
}

module.exports = { notificar, registrarAcao, bloquearUsuario };
