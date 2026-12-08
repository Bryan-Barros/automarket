const CARROS = [
  ['Volkswagen','Polo','Highline 1.0 TSI','Hatch','hatch','Flex','Automático',4,125,2018,null],
  ['Volkswagen','Polo','Track 1.0 MPI','Hatch','hatch','Flex','Manual',4,92,2023,null],
  ['Volkswagen','Gol','1.0 MPI','Hatch','hatch','Flex','Manual',4,68,2016,2022],
  ['Chevrolet','Onix','LT 1.0 Turbo','Hatch','hatch','Flex','Automático',4,112,2020,null],
  ['Chevrolet','Onix','Premier 1.0 Turbo','Hatch','hatch','Flex','Automático',4,128,2020,null],
  ['Hyundai','HB20','Comfort 1.0','Hatch','hatch','Flex','Manual',4,90,2016,null],
  ['Hyundai','HB20','Platinum 1.0 TGDI','Hatch','hatch','Flex','Automático',4,126,2020,null],
  ['Fiat','Argo','Drive 1.3','Hatch','hatch','Flex','Manual',4,96,2018,null],
  ['Fiat','Mobi','Like 1.0','Hatch','hatch','Flex','Manual',4,76,2017,null],
  ['Renault','Kwid','Zen 1.0','Hatch','hatch','Flex','Manual',4,74,2018,null],
  ['Peugeot','208','Griffe 1.0 Turbo','Hatch','hatch','Flex','CVT',4,128,2021,null],
  ['Toyota','Yaris','XLS 1.5','Hatch','hatch','Flex','CVT',4,118,2019,2025],
  ['Honda','City Hatchback','Touring 1.5','Hatch','hatch','Flex','CVT',4,142,2022,null],
  ['Honda','Fit','EX 1.5','Hatch','hatch','Flex','CVT',4,92,2015,2021],
  ['Citroën','C3','Feel 1.0','Hatch','hatch','Flex','Manual',4,82,2023,null],
  ['Toyota','Corolla','XEi 2.0','Sedã','sedan','Flex','CVT',4,178,2018,null],
  ['Toyota','Corolla','Altis Hybrid 1.8','Sedã','sedan','Híbrido','CVT',4,205,2020,null],
  ['Honda','Civic','Touring 1.5 Turbo','Sedã','sedan','Gasolina','CVT',4,185,2017,2021],
  ['Honda','City','EXL 1.5','Sedã','sedan','Flex','CVT',4,140,2022,null],
  ['Chevrolet','Onix Plus','Premier 1.0 Turbo','Sedã','sedan','Flex','Automático',4,134,2020,null],
  ['Volkswagen','Virtus','Highline 1.0 TSI','Sedã','sedan','Flex','Automático',4,142,2018,null],
  ['Volkswagen','Jetta','GLI 2.0 TSI','Sedã','sedan','Gasolina','Automático',4,235,2019,null],
  ['Hyundai','HB20S','Platinum 1.0 TGDI','Sedã','sedan','Flex','Automático',4,130,2020,null],
  ['Fiat','Cronos','Precision 1.3','Sedã','sedan','Flex','CVT',4,116,2019,null],
  ['Nissan','Versa','Exclusive 1.6','Sedã','sedan','Flex','CVT',4,126,2021,null],
  ['Nissan','Sentra','Exclusive 2.0','Sedã','sedan','Gasolina','CVT',4,182,2023,null],
  ['BMW','320i','M Sport 2.0 Turbo','Sedã','sedan','Flex','Automático',4,345,2019,null],
  ['Mercedes-Benz','C 200','Avantgarde 1.5 Turbo','Sedã','sedan','Gasolina','Automático',4,345,2019,null],
  ['Audi','A3 Sedan','Performance 2.0 TFSI','Sedã','sedan','Gasolina','Automático',4,285,2020,null],
  ['Jeep','Compass','Longitude 1.3 T270','SUV','suv','Flex','Automático',4,198,2022,null],
  ['Jeep','Renegade','Longitude 1.3 T270','SUV','suv','Flex','Automático',4,152,2022,null],
  ['Jeep','Commander','Overland 2.0 Diesel 4x4','SUV','suv','Diesel','Automático',4,305,2022,null],
  ['Volkswagen','T-Cross','Highline 1.4 TSI','SUV','suv','Flex','Automático',4,178,2020,null],
  ['Volkswagen','Nivus','Highline 1.0 TSI','SUV','suv','Flex','Automático',4,152,2021,null],
  ['Volkswagen','Taos','Highline 1.4 TSI','SUV','suv','Flex','Automático',4,215,2021,null],
  ['Hyundai','Creta','Platinum 1.0 TGDI','SUV','suv','Flex','Automático',4,168,2022,null],
  ['Chevrolet','Tracker','Premier 1.2 Turbo','SUV','suv','Flex','Automático',4,162,2021,null],
  ['Toyota','Corolla Cross','XRE 2.0','SUV','suv','Flex','CVT',4,192,2022,null],
  ['Toyota','SW4','SRX 2.8 Diesel 4x4','SUV','suv','Diesel','Automático',4,425,2019,null],
  ['Honda','HR-V','EXL 1.5','SUV','suv','Flex','CVT',4,178,2023,null],
  ['Nissan','Kicks','Advance 1.6','SUV','suv','Flex','CVT',4,122,2018,2024],
  ['Fiat','Pulse','Impetus 1.0 Turbo','SUV','suv','Flex','CVT',4,142,2022,null],
  ['Fiat','Fastback','Limited Edition 1.3 Turbo','SUV','suv','Flex','Automático',4,168,2023,null],
  ['Renault','Duster','Iconic 1.3 Turbo','SUV','suv','Flex','CVT',4,142,2021,null],
  ['BMW','X1','sDrive20i M Sport','SUV','suv','Gasolina','Automático',4,330,2020,null],
  ['Fiat','Strada','Volcano 1.3 CD','Picape','picape','Flex','Manual',4,126,2021,null],
  ['Fiat','Toro','Volcano 2.2 Diesel 4x4','Picape','picape','Diesel','Automático',4,212,2022,null],
  ['Volkswagen','Saveiro','Robust 1.6 CS','Picape','picape','Flex','Manual',2,98,2017,2024],
  ['Volkswagen','Amarok','Highline V6 3.0','Picape','picape','Diesel','Automático',4,335,2018,null],
  ['Toyota','Hilux','SRV 2.8 Diesel 4x4','Picape','picape','Diesel','Automático',4,295,2017,null],
  ['Chevrolet','S10','LTZ 2.8 Diesel 4x4','Picape','picape','Diesel','Automático',4,285,2018,null],
  ['Ford','Ranger','XLS 2.2 Diesel 4x4','Picape','picape','Diesel','Automático',4,235,2018,2023],
  ['Ram','Rampage','Laramie 2.0 Turbo Diesel','Picape','picape','Diesel','Automático',4,265,2024,null],
  ['Chevrolet','Montana','Premier 1.2 Turbo','Picape','picape','Flex','Automático',4,148,2023,null],
  ['Mitsubishi','L200 Triton','Sport HPE-S 2.4 Diesel','Picape','picape','Diesel','Automático',4,262,2018,null],
  ['Ford','Mustang','GT Premium 5.0 V8','Esportivo','esportivo','Gasolina','Automático',2,535,2018,null],
  ['Chevrolet','Camaro','SS 6.2 V8','Esportivo','esportivo','Gasolina','Automático',2,500,2017,2023],
  ['Porsche','911','Carrera 3.0','Esportivo','esportivo','Gasolina','Automático',2,1100,2019,null],
  ['BMW','M2','Competition 3.0','Esportivo','esportivo','Gasolina','Automático',2,560,2019,null],
  ['Audi','TT','Coupé 2.0 TFSI','Esportivo','esportivo','Gasolina','Automático',2,330,2018,2023],
  ['Mini','Cooper','S 2.0 Turbo','Esportivo','hatch','Gasolina','Automático',2,255,2018,null],
  ['Volkswagen','Golf','GTI 2.0 TSI','Esportivo','hatch','Gasolina','Automático',4,250,2015,2019],
  ['BYD','Dolphin','GS 95 cv','Elétrico e híbrido','hatch','Elétrico','Automático',4,152,2023,null],
  ['BYD','Dolphin Mini','GS 75 cv','Elétrico e híbrido','hatch','Elétrico','Automático',4,120,2024,null],
  ['BYD','Seal','AWD Performance','Elétrico e híbrido','sedan','Elétrico','Automático',4,300,2023,null],
  ['BYD','Song Plus','DM-i 1.5 Híbrido','Elétrico e híbrido','suv','Híbrido','Automático',4,240,2023,null],
  ['BYD','Yuan Plus','EV 204 cv','Elétrico e híbrido','suv','Elétrico','Automático',4,235,2023,null],
  ['GWM','Haval H6','HEV 1.5 Turbo','Elétrico e híbrido','suv','Híbrido','Automático',4,235,2023,null],
  ['Renault','Kwid E-Tech','65 cv','Elétrico e híbrido','hatch','Elétrico','Automático',4,100,2023,null],
  ['Volvo','XC40','Recharge Pure Electric','Elétrico e híbrido','suv','Elétrico','Automático',4,300,2022,null],
];

const MOTOS = [
  ['Honda','CB 300F','Twister ABS','Street','street','Flex',293,25,2023,null],
  ['Honda','CB 500F','ABS','Street','street','Gasolina',471,41,2016,null],
  ['Honda','CB 650R','ABS','Street','street','Gasolina',649,62,2019,null],
  ['Yamaha','Fazer FZ25','ABS','Street','street','Flex',249,23,2018,null],
  ['Yamaha','MT-03','ABS','Street','street','Gasolina',321,35,2016,null],
  ['Yamaha','MT-07','ABS','Street','street','Gasolina',689,53,2016,null],
  ['Yamaha','MT-09','SP','Street','street','Gasolina',890,78,2021,null],
  ['Kawasaki','Z400','ABS','Street','street','Gasolina',399,37,2019,null],
  ['Kawasaki','Z900','ABS','Street','street','Gasolina',948,66,2018,null],
  ['BMW','G 310 R','','Street','street','Gasolina',313,34,2018,null],
  ['Triumph','Trident 660','','Street','street','Gasolina',660,56,2021,null],
  ['Royal Enfield','Hunter 350','','Street','street','Gasolina',349,22,2023,null],
  ['Kawasaki','Ninja 400','ABS','Esportiva','esportiva','Gasolina',399,39,2018,null],
  ['Yamaha','YZF-R3','ABS','Esportiva','esportiva','Gasolina',321,37,2016,null],
  ['Honda','CBR 650R','ABS','Esportiva','esportiva','Gasolina',649,66,2019,null],
  ['BMW','S 1000 RR','M Package','Esportiva','esportiva','Gasolina',999,145,2019,null],
  ['Ducati','Panigale V2','','Esportiva','esportiva','Gasolina',955,150,2020,null],
  ['Honda','XRE 300','Rally ABS','Trail','trail','Flex',291,29,2016,2023],
  ['Honda','XRE 300 Sahara','ABS','Trail','trail','Flex',293,33,2024,null],
  ['Honda','XRE 190','ABS','Trail','trail','Flex',184,23,2016,null],
  ['Honda','NC 750X','DCT','Trail','trail','Gasolina',745,62,2017,null],
  ['Yamaha','Lander 250','ABS','Trail','trail','Flex',249,27,2019,null],
  ['Yamaha','Ténéré 700','','Trail','trail','Gasolina',689,76,2022,null],
  ['BMW','G 310 GS','','Trail','trail','Gasolina',313,39,2018,null],
  ['BMW','F 850 GS','Adventure','Trail','trail','Gasolina',853,88,2019,null],
  ['BMW','R 1250 GS','Premium','Trail','trail','Gasolina',1254,118,2019,2024],
  ['Triumph','Tiger 900','GT Pro','Trail','trail','Gasolina',888,92,2020,null],
  ['Royal Enfield','Himalayan 450','','Trail','trail','Gasolina',452,34,2024,null],
  ['Honda','PCX 160','DLX ABS','Scooter','scooter','Gasolina',156,22,2023,null],
  ['Honda','ADV 160','','Scooter','scooter','Gasolina',156,26,2023,null],
  ['Honda','Biz 125','EX','Scooter','scooter','Flex',124,15,2016,null],
  ['Yamaha','NMax 160','ABS','Scooter','scooter','Gasolina',155,21,2017,null],
  ['Yamaha','XMax 250','ABS','Scooter','scooter','Gasolina',249,34,2019,null],
  ['Harley-Davidson','Iron 883','','Custom','custom','Gasolina',883,72,2016,2022],
  ['Harley-Davidson','Fat Boy 114','','Custom','custom','Gasolina',1868,135,2018,null],
  ['Royal Enfield','Meteor 350','Fireball','Custom','custom','Gasolina',349,25,2021,null],
  ['Royal Enfield','Classic 350','','Custom','custom','Gasolina',349,24,2022,null],
  ['Triumph','Bonneville T120','','Custom','custom','Gasolina',1200,82,2017,null],
  ['Kawasaki','Vulcan S','ABS','Custom','custom','Gasolina',649,51,2017,null],
];

const VENDEDORES = [
  [2,'Mariana Costa','rota','Rota Veículos','São Paulo','SP','Revenda de seminovos há mais de 15 anos. Todos os veículos com laudo cautelar e garantia de 3 meses de motor e câmbio.',420],
  [3,'Diego Ramos','motopoint','Moto Point Curitiba','Curitiba','PR','Especialistas em motos street, trail e scooters. Aceitamos sua moto na troca e financiamos em até 48x.',330],
  [4,'Carlos Mendes','carlos',null,'Belo Horizonte','MG',null,160],
  [5,'Ofertas Relâmpago','ofertas','Ofertas Relâmpago Autos','Goiânia','GO',null,6],
  [6,'Fernanda Duarte','premium','Premium Cars Rio','Rio de Janeiro','RJ','Importados, esportivos e SUVs premium. Showroom na Barra da Tijuca com atendimento com hora marcada.',510],
  [7,'Ricardo Nunes','autoprime','AutoPrime Campinas','Campinas','SP','Seminovos revisados com procedência. Financiamento com os principais bancos e avaliação do seu usado na hora.',280],
  [8,'Tiago Martins','garagem85','Garagem 85','Fortaleza','CE','Carros e motos com documentação conferida. Entregamos em todo o Ceará.',240],
  [9,'Bruno Kessler','novaera','Nova Era Multimarcas','Porto Alegre','RS','Multimarcas com mais de 80 veículos em estoque. Garantia de 90 dias em todos os seminovos.',390],
  [10,'Paulo Andrade','reidasmotos','Rei das Motos','Salvador','BA','A maior loja de motos seminovas da Bahia. Revisão completa antes da entrega.',300],
  [11,'Juliana Alves','juliana',null,'Recife','PE',null,90],
  [12,'Rafael Souza','rafael',null,'Florianópolis','SC',null,75],
];
const COMPRADORES = [[13,'Ana Ribeiro','ana','Campinas','SP',200],[14,'Lucas Ferreira','lucas','Rio de Janeiro','RJ',120],[15,'Beatriz Rocha','beatriz','Brasília','DF',60]];

const COMISSAO = 0.03, ANO_ATUAL = new Date().getFullYear();
const MOTIVOS_REJEICAO = ['Fotos não mostram o veículo anunciado','Preço muito abaixo do mercado (suspeita de golpe)','Informações da ficha técnica inconsistentes','Descrição com contato externo ou link','Veículo duplicado em outro anúncio'];

const brl0 = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const preco = (v) => brl0.format(v);
const km = (v) => `${new Intl.NumberFormat('pt-BR').format(v)} km`;
function diasAtras(d, h = 10) { const x = new Date(); x.setDate(x.getDate() - d); x.setHours(h, (d * 7) % 60, 0, 0); return x.toISOString(); }

function rng(semente) {
  let a = semente;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function gerarBase() {
  const r = rng(2026);
  const entre = (a, b) => Math.floor(r() * (b - a + 1)) + a;
  const pega = (l) => l[Math.floor(r() * l.length)];
  const chance = (p) => r() < p;
  const S = {usuarios:[],categorias:[],anuncios:[],favoritos:[],propostas:[],perguntas:[],avaliacoes:[],denuncias:[],registro:[],notif:[],sessao:null,seq:{}};
  const id = (t) => (S.seq[t] = (S.seq[t] || 0) + 1);

  S.usuarios.push({id:1,nome:'Gestor AutoMarket',email:'gestor@automarket.local',perfil:'gestor',cidade:'São Paulo',uf:'SP',criado:diasAtras(600)});
  for (const [i, nome, user, loja, cidade, uf, sobre, dias] of VENDEDORES) S.usuarios.push({id:i,nome,email:`${user}@automarket.local`,perfil:'anunciante',cidade,uf,loja,sobre,criado:diasAtras(dias)});
  for (const [i, nome, user, cidade, uf, dias] of COMPRADORES) S.usuarios.push({id:i,nome,email:`${user}@automarket.local`,perfil:'comprador',cidade,uf,criado:diasAtras(dias)});
  S.seq.usuarios = 15;

  const cat = {};
  const novaCat = (nome, tipo, pai = null) => { const c = {id:id('categorias'),nome,tipo,pai,ativa:true}; S.categorias.push(c); cat[nome] = c.id; };
  novaCat('Carros','carro'); ['Hatch','Sedã','SUV','Picape','Esportivo','Elétrico e híbrido'].forEach((n) => novaCat(n,'carro',cat.Carros));
  novaCat('Motos','moto'); ['Street','Esportiva','Trail','Scooter','Custom'].forEach((n) => novaCat(n,'moto',cat.Motos));

  const coresPeso = ['Branco','Branco','Branco','Prata','Prata','Preto','Preto','Cinza','Cinza','Vermelho','Azul','Verde','Amarelo','Laranja','Marrom'];
  const lojasMoto = [3,10,8,3,10,11,12,4], lojasCarro = [2,7,9,8,2,7,9,4,11,12], lojasLuxo = [6,6,2,9];

  function criarAnuncio(tipo, item, extra = {}) {
    let marca, modelo, versao, categoria, forma, comb, cambio, portas = null, cil = null, novo, ini, fim;
    if (tipo === 'carro') [marca, modelo, versao, categoria, forma, comb, cambio, portas, novo, ini, fim] = item;
    else { [marca, modelo, versao, categoria, forma, comb, cil, novo, ini, fim] = item; cambio = forma === 'scooter' ? 'CVT' : modelo === 'NC 750X' ? 'Automatizado' : 'Manual'; }
    const vend = extra.vend || pega(tipo === 'moto' ? lojasMoto : novo >= 300 ? lojasLuxo : lojasCarro);
    const v = S.usuarios.find((u) => u.id === vend);
    const ultimo = fim || ANO_ATUAL;
    const fab = extra.fab || entre(Math.max(ini, ultimo - 8), ultimo);
    const mod = fab < ultimo && chance(0.35) ? fab + 1 : (fab === ANO_ATUAL && !fim && chance(0.5) ? fab + 1 : fab);
    const idade = Math.max(0, ANO_ATUAL - fab);
    const kmAno = tipo === 'moto' ? entre(3000, 9000) : entre(7000, 16000);
    const quilometragem = idade === 0 ? (chance(0.4) ? 0 : entre(300, 4000)) : Math.round(idade * kmAno / 100) * 100 + entre(0, 99);
    const esperado = idade * (tipo === 'moto' ? 6000 : 12000);
    let valor = novo * 1000 * (idade === 0 ? (quilometragem === 0 ? 0.99 : 0.93) : (tipo === 'moto' ? 0.91 : 0.88) ** idade) * (1 - Math.max(-0.05, Math.min(0.12, (quilometragem - esperado) / 400000)));
    valor = Math.max(3900, Math.round(valor / 1000) * 1000 - 100);
    const loja = !!v.loja;
    const unico = idade <= 3 ? chance(0.7) : chance(0.3);
    const laudo = loja ? chance(0.8) : chance(0.3);
    const cor = pega(coresPeso);
    const sufixo = quilometragem === 0 ? '0 km' : unico && chance(0.5) ? 'único dono' : quilometragem < esperado * 0.6 ? 'baixa km' : laudo && chance(0.4) ? 'com laudo' : chance(0.3) ? 'revisado' : '';
    const titulo = extra.titulo || `${marca} ${modelo}${versao ? ' ' + versao : ''} ${mod}${sufixo ? ' ' + sufixo : ''}`;
    const a = {
      id:id('anuncios'), vend, cat:cat[categoria], titulo, preco:extra.preco || valor,
      neg:extra.neg ?? chance(0.75), troca:loja ? chance(0.6) : chance(0.2), status:'ativo', motivo:null, views:entre(30, 900),
      criado:null, atual:null,
      v:{tipo, forma, marca, modelo, versao, fab, mod, km:quilometragem, comb, cambio, cor, portas, cil, placa:entre(0, 9), unico, laudo, ipva:chance(0.85), cidade:v.cidade, uf:v.uf},
      fotos:[],
    };
    a.fotos = [{g:a.id % 3}];
    a.desc = extra.desc || descrever(a, loja, r);
    const dias = extra.dias ?? entre(0, 120);
    a.criado = diasAtras(dias, 9); a.atual = a.criado;
    S.anuncios.push(a);
    return a;
  }

  CARROS.forEach((c) => criarAnuncio('carro', c));
  MOTOS.forEach((m) => criarAnuncio('moto', m));
  while (S.anuncios.filter((a) => a.v.tipo === 'carro').length < 120) criarAnuncio('carro', pega(CARROS));
  while (S.anuncios.filter((a) => a.v.tipo === 'moto').length < 65) criarAnuncio('moto', pega(MOTOS));

  const golpe = criarAnuncio('carro', CARROS[15], {vend:5, fab:ANO_ATUAL - 2, preco:52900, neg:false, dias:3,
    titulo:`Toyota Corolla XEi 2.0 ${ANO_ATUAL - 2} OPORTUNIDADE ÚNICA hoje`,
    desc:'Preciso vender urgente, carro sem nenhum detalhe.\nPagamento antecipado via Pix para garantir a reserva.\nNão aceito visitas antes do pagamento.'});
  golpe.v.laudo = false; golpe.v.ipva = false;

  const embaralhados = S.anuncios.filter((a) => a.vend !== 5).sort(() => r() - 0.5);
  const definir = (n, status, extra) => embaralhados.splice(0, n).forEach((a) => { a.status = status; Object.assign(a, extra ? extra(a) : {}); });
  definir(14, 'vendido');
  definir(6, 'aguardando', () => ({views:0, criado:diasAtras(entre(0, 2), 9), atual:diasAtras(entre(0, 2), 9)}));
  definir(4, 'pausado');
  definir(3, 'rejeitado', () => ({motivo:pega(MOTIVOS_REJEICAO), views:0}));
  definir(2, 'encerrado');
  S.anuncios.filter((a) => a.status === 'rejeitado').forEach((a) => { a.desc += '\nChama no zap 31 9xxxx-xxxx para mais fotos.'; a.motivo = 'Descrição com contato externo (telefone). Retire o número e reenvie.'; });

  for (const a of S.anuncios) {
    if (['ativo','vendido','pausado','encerrado'].includes(a.status)) S.registro.push({id:id('registro'),g:1,acao:'aprovar_anuncio',tipo:'anuncio',alvo:a.id,det:a.titulo,em:a.criado});
    if (a.status === 'rejeitado') S.registro.push({id:id('registro'),g:1,acao:'rejeitar_anuncio',tipo:'anuncio',alvo:a.id,det:a.motivo,em:a.atual});
  }

  const compradores = [13,14,15];
  const comentarios = ['Atendimento excelente, veículo exatamente como no anúncio.','Negociação rápida e documentação em dia.','Vendedor honesto, recomendo.','Tudo certo, só demorou um pouco a transferência.','Muito bem cuidado, valeu cada centavo.'];
  S.anuncios.filter((a) => a.status === 'vendido').forEach((a, i) => {
    const dias = 5 + i * 12;
    const proposta = chance(0.6);
    const valor = proposta ? Math.round(a.preco * (0.92 + r() * 0.06) / 100) * 100 : a.preco;
    const p = {id:id('propostas'),a:a.id,c:pega(compradores),tipo:proposta ? 'proposta' : 'compra',valor,forma:pega(['a_vista','financiado','a_vista']),msg:null,status:'aceita',comissao:Math.round(valor * COMISSAO * 100) / 100,criado:diasAtras(dias + 1, 15),resp:diasAtras(dias, 17)};
    S.propostas.push(p);
    a.atual = p.resp;
    if (chance(0.8)) S.avaliacoes.push({id:id('avaliacoes'),p:p.id,c:p.c,vend:a.vend,nota:chance(0.7) ? 5 : 4,com:pega(comentarios),criado:diasAtras(Math.max(0, dias - 3), 19)});
  });

  const ativos = S.anuncios.filter((a) => a.status === 'ativo' && a.vend !== 5);
  const msgs = ['Tenho o valor à vista. Posso ver no sábado?','Consigo financiar com 40% de entrada.','Tenho um usado para dar na troca.',null];
  for (let i = 0; i < 9; i++) {
    const a = ativos[i * 7 % ativos.length];
    const tipo = a.neg && chance(0.7) ? 'proposta' : 'compra';
    S.propostas.push({id:id('propostas'),a:a.id,c:compradores[i % 3],tipo,valor:tipo === 'compra' ? a.preco : Math.round(a.preco * 0.93 / 100) * 100,forma:a.troca && chance(0.3) ? 'troca' : 'a_vista',msg:pega(msgs),status:'pendente',comissao:0,criado:diasAtras(entre(0, 4), 15),resp:null});
  }
  for (let i = 0; i < 4; i++) {
    const a = ativos[(i * 11 + 3) % ativos.length];
    S.propostas.push({id:id('propostas'),a:a.id,c:compradores[(i + 1) % 3],tipo:'proposta',valor:Math.round(a.preco * 0.8 / 100) * 100,forma:'a_vista',msg:'Faz por esse valor à vista?',status:'recusada',comissao:0,criado:diasAtras(12 + i, 15),resp:diasAtras(11 + i, 18)});
  }

  const qCarro = [['O carro tem alguma pintura ou retoque?','Não, pintura 100% original. O laudo cautelar está disponível.'],['Aceita financiamento com entrada de 30%?','Sim, trabalhamos com os principais bancos e fazemos a simulação na hora.'],['As revisões foram feitas na concessionária?','Todas na rede autorizada, com notas e manual carimbado.'],['Qual o consumo médio na cidade?','Nos meus registros, fica entre 10 e 12 km/l na cidade.'],['Os pneus são novos?','Foram trocados há menos de 10 mil km.'],['Tem chave reserva e manual?','Sim, acompanha chave reserva e manual do proprietário.']];
  const qMoto = [['A moto já caiu alguma vez?','Nunca caiu, está sem nenhum arranhão.'],['A relação foi trocada?','Kit relação novo, trocado na última revisão.'],['Aceita outra moto na troca?','Aceito, traga para avaliação.'],['Tem manual e chave reserva?','Sim, tudo original.']];
  for (let i = 0; i < 34; i++) {
    const a = ativos[(i * 5 + 1) % ativos.length];
    const [q, resp] = pega(a.v.tipo === 'moto' ? qMoto : qCarro);
    const respondida = chance(0.7), dias = entre(0, 20);
    S.perguntas.push({id:id('perguntas'),a:a.id,u:pega(compradores),txt:q,resp:respondida ? resp : null,criado:diasAtras(dias, 13),respEm:respondida ? diasAtras(dias, 16) : null});
  }
  for (const c of compradores) for (let i = 0; i < 6; i++) {
    const a = pega(ativos);
    if (!S.favoritos.some((f) => f.u === c && f.a === a.id)) S.favoritos.push({u:c,a:a.id,em:diasAtras(entre(0, 30))});
  }

  S.denuncias.push({id:id('denuncias'),por:14,a:golpe.id,u:5,motivo:'Anúncio falso ou golpe',desc:'Preço muito abaixo do mercado e o vendedor pede Pix antecipado antes de mostrar o carro.',status:'aberta',criado:diasAtras(1, 20)});
  S.denuncias.push({id:id('denuncias'),por:13,a:null,u:5,motivo:'Comportamento abusivo',desc:'Insistiu por mensagem para eu pagar uma "taxa de reserva".',status:'aberta',criado:diasAtras(0, 9)});
  const alvo = ativos.find((a) => a.vend === 4) || ativos[0];
  S.denuncias.push({id:id('denuncias'),por:13,a:alvo.id,u:alvo.vend,motivo:'Preço enganoso',desc:'Achei o preço alto para o ano.',status:'improcedente',resol:'Preço compatível com a tabela FIPE do modelo.',gestor:1,criado:diasAtras(12),resolv:diasAtras(11, 15)});
  S.registro.push({id:id('registro'),g:1,acao:'resolver_denuncia',tipo:'denuncia',alvo:3,det:'improcedente: Preço compatível com a tabela FIPE do modelo.',em:diasAtras(11, 15)});

  for (const p of S.propostas.filter((x) => x.status === 'pendente')) {
    const a = S.anuncios.find((x) => x.id === p.a);
    S.notif.push({id:id('notif'),u:a.vend,msg:p.tipo === 'compra' ? `Pedido de compra pelo preço anunciado em "${a.titulo}"` : `Nova proposta de ${preco(p.valor)} em "${a.titulo}"`,link:'vendas',lida:false,em:p.criado});
  }
  S.notif.push({id:id('notif'),u:1,msg:`${S.anuncios.filter((a) => a.status === 'aguardando').length + 0} anúncios aguardando aprovação`,link:'aprovacoes',lida:false,em:diasAtras(0, 8)});
  return S;
}

function descrever(a, loja, r) {
  const v = a.v, pega = (l) => l[Math.floor(r() * l.length)];
  const equip = {
    hatch:['central multimídia com Android Auto e Apple CarPlay','ar-condicionado','direção elétrica','câmera de ré','sensor de estacionamento','controle de cruzeiro','rodas de liga leve','6 airbags'],
    sedan:['bancos em couro','central multimídia','câmera de ré','piloto automático','ar digital','faróis de LED','chave presencial','porta-malas amplo'],
    suv:['teto solar','bancos em couro','piloto automático adaptativo','câmera 360°','frenagem autônoma de emergência','partida remota','rodas aro 18','painel digital'],
    picape:['capota marítima','protetor de caçamba','engate','santo antônio','tração 4x4 com reduzida','estribos laterais','multimídia com GPS','controle de descida'],
    esportivo:['escapamento esportivo','modos de condução','bancos esportivos','freios de alta performance','painel digital','som premium','controle de largada','suspensão adaptativa'],
    street:['freios ABS','painel digital','farol de LED','slider e protetor de motor','escapamento original','pneus novos'],
    esportiva:['freios ABS','quickshifter','modos de pilotagem','controle de tração','slider','ponteira esportiva'],
    trail:['freios ABS','protetor de mãos','bagageiro','farol auxiliar','protetor de cárter','para-brisa alto'],
    scooter:['freios ABS','chave presencial','porta-objetos sob o banco','tomada USB','painel digital','baú traseiro'],
    custom:['banco solo','guidão customizado','escapamento esportivo','alforjes de couro','pedaleiras avançadas','peças originais guardadas'],
  }[v.forma] || [];
  const itens = [...equip].sort(() => r() - 0.5).slice(0, 4);
  const tipo = v.tipo === 'moto' ? 'Moto' : 'Carro';
  const linhas = [
    `${v.marca} ${v.modelo}${v.versao ? ' ' + v.versao : ''} ${v.fab}/${v.mod}, ${v.km === 0 ? 'zero quilômetro' : `com ${km(v.km)}`}, câmbio ${v.cambio.toLowerCase()}.`,
    `Itens: ${itens.join(', ')}.`,
    [v.unico ? `${tipo} de único dono` : `${tipo} bem conservado`, v.laudo ? 'laudo cautelar aprovado' : null, v.ipva ? 'IPVA pago' : 'IPVA do ano a pagar'].filter(Boolean).join(', ') + '.',
    loja ? pega(['Garantia de 3 meses de motor e câmbio. Financiamento com os principais bancos.','Aceitamos seu usado na troca. Transferência por nossa conta.','Revisado na loja e pronto para transferir.']) : pega(['Vendo por mudança de cidade. Documentação em dia.','Uso particular, sempre na garagem.','Vendo para comprar um maior. Aceito proposta justa.']),
  ];
  return linhas.join('\n');
}


module.exports = { CARROS, MOTOS, VENDEDORES, COMPRADORES, gerarBase };
