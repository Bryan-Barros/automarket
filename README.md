# AutoMarket

Marketplace de compra e venda de carros e motos. Projeto final da disciplina, roda localmente em `http://localhost:3000`.

O escopo completo está em [ESCOPO.md](ESCOPO.md).

## Requisitos

- [Node.js](https://nodejs.org) **22.13 ou superior** (recomendado: versão LTS mais recente)

## Como rodar

```bash
npm install
npm run fotos
npm run seed
npm start
```

Depois abra **http://localhost:3000** no navegador.

- `npm run fotos` baixa uma foto real de cada um dos 110 modelos do catálogo (Wikipédia / Wikimedia Commons, só imagens de licença livre) para `uploads/reais` e guarda autor e licença em `dados/creditos-fotos.json`. Precisa de internet e leva alguns minutos. Se cair no meio, é só rodar de novo: ele continua de onde parou. Para baixar tudo de novo, use `npm run fotos -- --tudo`.
- `npm run seed` cria o banco com **186 anúncios de exemplo** (121 carros e 65 motos de modelos reais, com preços aproximados), 11 anunciantes, 3 compradores, propostas, perguntas, avaliações e denúncias. Ele **apaga e recria** o banco toda vez que é executado. Modelos sem foto real usam uma imagem ilustrativa.
- Os créditos das fotos aparecem em cada anúncio e na página **/creditos** (link no rodapé).

### Senha das contas de teste

Por padrão o seed gera uma senha aleatória e mostra no terminal. Para usar sempre a mesma:

1. Copie o arquivo `.env.example` e renomeie a cópia para `.env`
2. Troque o valor de `SENHA_SEED` pela senha que quiser
3. Rode `npm run seed` de novo

O arquivo `.env` não vai para o Git.

## Contas de teste

O botão amarelo **Perfil de demonstração**, no canto inferior direito, entra direto em qualquer uma das contas abaixo, sem senha, para facilitar a apresentação. Para desligar esse atalho, coloque `MODO_DEMO=0` no arquivo `.env`.

| Perfil | E-mail |
|---|---|
| Gestor | gestor@automarket.local |
| Vendedor | rota@automarket.local |
| Comprador | ana@automarket.local |

## Estrutura de pastas

O código é organizado **por página** (divisão vertical): cada pasta em `src/paginas` tem as rotas e a tela daquela página.

```
automarket/
├── server.js                     inicia o servidor e registra as páginas
├── src/
│   ├── banco/                    conexão, tabelas, catálogo de veículos, seed e download de fotos
│   ├── compartilhado/            o que várias páginas usam: login, upload, helpers, topo e rodapé
│   └── paginas/
│       ├── publico/              inicio, busca, anuncio, loja, acesso (entrar/cadastro), creditos
│       ├── conta/                perfil, notificacoes
│       ├── comprador/            favoritos, minhas-compras
│       ├── anunciante/           meus-anuncios, perguntas, vendas
│       └── gestor/               painel, aprovacoes, usuarios, categorias, denuncias, registro
├── public/                       CSS, JavaScript do navegador e ícones
├── uploads/                      fotos enviadas nos anúncios
└── dados/                        arquivo do banco SQLite
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Inicia o servidor |
| `npm run dev` | Inicia e reinicia sozinho quando um arquivo `.js` muda |
| `npm run fotos` | Baixa as fotos reais dos modelos |
| `npm run seed` | Recria o banco com dados de exemplo |
