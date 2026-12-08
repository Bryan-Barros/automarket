const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');

const helpers = require('./src/compartilhado/helpers');
const config = require('./src/compartilhado/config');
const { carregarUsuario } = require('./src/compartilhado/middlewares');
const { pastaUploads } = require('./src/compartilhado/upload');

const app = express();
const PORTA = Number(process.env.PORTA) || 3000;

const segredo = process.env.SESSION_SECRET && !process.env.SESSION_SECRET.startsWith('<')
  ? process.env.SESSION_SECRET
  : crypto.randomBytes(32).toString('hex');

app.set('view engine', 'ejs');
app.set('views', [path.join(__dirname, 'src')]);

app.locals.h = helpers;
app.locals.config = config;
app.locals.nomeSite = 'AutoMarket';

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(pastaUploads));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: segredo,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 },
}));
app.use(carregarUsuario);

const paginas = [
  'publico/inicio',
  'publico/busca',
  'publico/anuncio',
  'publico/loja',
  'publico/acesso',
  'publico/creditos',
  'conta/perfil',
  'conta/notificacoes',
  'comprador/favoritos',
  'comprador/minhas-compras',
  'anunciante/meus-anuncios',
  'anunciante/perguntas',
  'anunciante/vendas',
  'gestor/painel',
  'gestor/aprovacoes',
  'gestor/usuarios',
  'gestor/categorias',
  'gestor/denuncias',
  'gestor/registro',
];

for (const pagina of paginas) {
  app.use(require(`./src/paginas/${pagina}/rotas`));
}

app.use((req, res) => {
  res.status(404).render('compartilhado/views/erro', {
    titulo: 'Página não encontrada',
    mensagem: 'O endereço que você acessou não existe ou foi removido.',
  });
});

app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(500).render('compartilhado/views/erro', {
    titulo: 'Algo deu errado',
    mensagem: 'Ocorreu um erro inesperado. Tente novamente em instantes.',
  });
});

app.listen(PORTA, () => {
  console.log(`AutoMarket rodando em http://localhost:${PORTA}`);
});
