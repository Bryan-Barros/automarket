# AutoMarket: escopo do marketplace

Marketplace de **carros e motos** (novos e seminovos) no estilo Mercado Livre, que roda em `http://localhost:3000`.

## Tecnologia

| Item | Escolha |
|---|---|
| Linguagem | JavaScript (Node.js 22.13 ou superior) |
| Servidor | Express 5 |
| Telas | EJS (HTML renderizado no servidor) + CSS e JS próprios |
| Banco de dados | SQLite (módulo nativo `node:sqlite`, arquivo `dados/automarket.db`) |
| Senhas | bcrypt (nunca guardadas em texto) |
| Fotos | Upload com multer, salvas na pasta `uploads/` |

## Respostas do roteiro

**1. O que é vendido? Item único ou estoque?**
Veículos (carros e motos). Cada anúncio é **um item único**: quantidade sempre 1. Quando a venda é confirmada, o anúncio passa para "vendido".

**2. Atributos do nicho (por anúncio)**
Tipo (carro/moto), marca, modelo, versão, ano de fabricação, ano do modelo, quilometragem, combustível, câmbio, cor, portas (carros), cilindrada (motos), final da placa, único dono, laudo cautelar aprovado, IPVA pago, cidade e UF.

**3. Categorias**
Duas categorias principais com subcategorias, gerenciadas pelo gestor:
- **Carros:** Hatch, Sedã, SUV, Picape, Esportivo, Elétrico e híbrido
- **Motos:** Street, Esportiva, Trail, Scooter, Custom

**4. Como a compra acontece?**
Sem carrinho (cada veículo é único). O comprador logado escolhe:
- **Comprar pelo preço anunciado**, ou
- **Fazer proposta** de valor menor (só se o anúncio aceitar negociação; mínimo de 50% do preço).

Ele informa a forma de pagamento (à vista, financiamento ou troca, se o anunciante aceitar). O **anunciante aceita ou recusa**. Ao aceitar, o anúncio vira "vendido", as outras propostas são recusadas automaticamente e os contatos das duas partes são liberados. O **pagamento é simulado**. Depois da compra, o comprador avalia o anunciante (1 a 5 estrelas + comentário).

**5. Quem aprova o quê e o que o gestor pode bloquear?**
- **Todo anúncio passa por aprovação** antes de ir ao ar. Editar um anúncio publicado faz ele voltar para a fila.
- O gestor aprova ou rejeita **com justificativa** (o anunciante vê o motivo e pode corrigir).
- O gestor **bloqueia e desbloqueia usuários**: o bloqueado não entra no sistema, seus anúncios somem das buscas e suas negociações pendentes são canceladas.
- O gestor trata **denúncias** de anúncios e de anunciantes (arquivar, remover o anúncio ou bloquear o usuário).
- Toda ação do gestor fica no **registro de ações**.

**6. Circula dinheiro para a plataforma?**
Sim: **comissão de 3%** sobre cada venda concluída, registrada na negociação e somada no painel do gestor ("Receita da plataforma").

**7. O que diferencia de um classificado genérico?**
- Ficha técnica padronizada para todo veículo e filtros por ano, km, câmbio, combustível, estado, laudo e único dono.
- Selos de **laudo cautelar**, **único dono** e **IPVA pago**.
- **Simulador de financiamento** (tabela Price) na página do anúncio.
- Reputação do vendedor (nota média e vendas concluídas).
- Na fila de aprovação, o gestor vê **o preço comparado à média do mesmo modelo**, o que ajuda a detectar golpes.

## Os três perfis

| Perfil | O que faz |
|---|---|
| **Visitante** | Navega, busca, filtra, ordena e vê anúncios e lojas sem login |
| **Comprador** | + pergunta, favorita, compra ou faz proposta, cancela, avalia e denuncia |
| **Anunciante** | Tudo do comprador + cria/edita/pausa/reativa/encerra os próprios anúncios, responde perguntas, aceita/recusa propostas e tem página de loja |
| **Gestor** | Conta criada pelo sistema (não se cadastra). Painel, aprovações, usuários, categorias, denúncias e registro de ações |

Status do anúncio: aguardando aprovação → ativo ⇄ pausado → vendido / encerrado; ou rejeitado (pode corrigir e reenviar).

## Informações guardadas (tabelas)

| Tabela | Conteúdo |
|---|---|
| `usuarios` | Perfil, dados de contato, loja, bloqueio |
| `categorias` | Categorias e subcategorias (`pai_id`) |
| `anuncios` | Título, descrição, preço, quantidade, negociável, troca, status |
| `veiculos` | Atributos do nicho (1 para 1 com o anúncio) |
| `fotos` | Imagens do anúncio, em ordem (a primeira é a capa) |
| `favoritos` | Anúncios salvos por usuário |
| `propostas` | Compras e propostas: valor, forma de pagamento, status, comissão, data |
| `perguntas` | Perguntas e respostas públicas no anúncio |
| `avaliacoes` | Nota e comentário do comprador sobre o anunciante |
| `denuncias` | Denúncias e a decisão do gestor |
| `registro_acoes` | Histórico do que o gestor aprovou, rejeitou, bloqueou etc. |
| `notificacoes` | Avisos para os usuários (extra) |

## Dados de demonstração

186 anúncios de **modelos reais** vendidos no Brasil (marca, modelo, versão, motor, câmbio e combustível conferem com o mercado), espalhados por 11 anunciantes em 10 estados. Os **preços são aproximados**, calculados a partir de um valor de referência do modelo novo com desconto por idade e quilometragem, e não vêm da Tabela FIPE. As fotos reais vêm do Wikimedia Commons, com autor e licença creditados.

## Extras implementados

Notificações, simulador de financiamento, relatório de vendas exportável em CSV, página de loja com avaliações, veículos semelhantes, página de créditos das fotos.

## Privacidade (LGPD)

Coletamos só o necessário para operar (nome, e-mail, cidade/UF e, opcionalmente, telefone). Não pedimos CPF nem documentos. Telefone e e-mail só aparecem para a outra parte **depois que uma negociação é aceita**. O cadastro exige aceite dos termos. As senhas são guardadas com hash.

## Fora do escopo

Pagamento real, publicação na internet e aplicativo de celular.
