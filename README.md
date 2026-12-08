# AutoMarket

Marketplace de compra e venda de carros e motos. Projeto final da disciplina, roda localmente em `http://localhost:3000`.

O escopo completo está em [ESCOPO.md](ESCOPO.md).

## Como testar (passo a passo)

Você não precisa de permissão nem de conta no GitHub. O site roda no seu próprio computador.

### 1. Instale os programas (uma vez só)

- [Node.js](https://nodejs.org), versão **LTS** (precisa ser 22.13 ou superior)
- [Git](https://git-scm.com)

Depois de instalar, reinicie o computador.

### 2. Baixe e rode o projeto

Abra um terminal (no Windows, o **Git Bash**, que vem junto com o Git) e rode um comando por vez:

```bash
git clone https://github.com/Bryan-Barros/automarket.git
cd automarket
npm install
npm run seed
npm start
```

| Comando | O que faz |
|---|---|
| `git clone ...` | Baixa o projeto, já com as fotos |
| `cd automarket` | Entra na pasta do projeto |
| `npm install` | Instala as bibliotecas (cerca de 1 minuto) |
| `npm run seed` | Cria o banco com os 186 anúncios de exemplo |
| `npm start` | Liga o site |

### 3. Abra o site

Acesse **http://localhost:3000** no navegador.

Para entrar, use o botão amarelo **Perfil de demonstração**, no canto inferior direito. Ele entra direto como gestor, vendedor ou comprador, sem senha.

Para desligar o site, clique no terminal e aperte **Ctrl + C**. Para ligar de novo depois, basta entrar na pasta e rodar `npm start`.

### 4. Para pegar atualizações

```bash
git pull
npm install
npm run seed
```

O `npm run seed` apaga e recria o banco: os testes que você fez (propostas, anúncios novos) voltam ao início.

### Problemas comuns

- **"npm não é reconhecido" / "command not found":** o Node.js não foi instalado ou o computador não foi reiniciado depois da instalação.
- **"Could not read package.json":** o terminal não está dentro da pasta `automarket`. Rode `cd automarket`.
- **A porta 3000 já está em uso:** outro programa (ou outro terminal com o site) já está usando a porta. Feche o outro terminal ou rode `PORTA=3001 npm start` e acesse `http://localhost:3001`.

## Sobre os dados

- O banco tem **186 anúncios de exemplo** (121 carros e 65 motos de modelos reais, com preços aproximados), 11 anunciantes, 3 compradores, propostas, perguntas, avaliações e denúncias.
- As fotos reais vêm do Wikimedia Commons (só imagens de licença livre) e já estão na pasta `uploads/reais`. Os créditos aparecem em cada anúncio e na página **/creditos** (link no rodapé).
- Para baixar as fotos de novo (só quem desenvolve): `npm run fotos`. Ele precisa de internet, salva os créditos em `dados/creditos-fotos.json` e continua de onde parou se for interrompido. Para refazer todas, use `npm run fotos -- --tudo`.

### Senha das contas de teste

Só é necessária para entrar pela tela "Entrar" (sem usar o botão de demonstração). Por padrão o seed gera uma senha aleatória e mostra no terminal. Para usar sempre a mesma:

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