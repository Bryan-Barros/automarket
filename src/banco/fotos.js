const fs = require('node:fs');
const path = require('node:path');
const { CARROS, MOTOS } = require('./catalogo');

const raiz = path.join(__dirname, '..', '..');
const pastaFotos = path.join(raiz, 'uploads', 'reais');
const arquivoCreditos = path.join(raiz, 'dados', 'creditos-fotos.json');
const contato = process.env.CONTATO_WIKIMEDIA && !process.env.CONTATO_WIKIMEDIA.startsWith('<') ? `; ${process.env.CONTATO_WIKIMEDIA}` : '';
const CABECALHO = { 'User-Agent': `AutoMarket-TrabalhoAcademico/1.1 (marketplace local para estudo${contato})` };
const LARGURA = 960;
const PAUSA_PEDIDO = 600;
const PAUSA_MODELO = 1500;

class LimiteAtingido extends Error {}

const TITULOS = {
  'Volkswagen|Polo': 'Volkswagen Polo', 'Volkswagen|Gol': 'Volkswagen Gol', 'Chevrolet|Onix': 'Chevrolet Onix',
  'Chevrolet|Onix Plus': 'Chevrolet Onix', 'Hyundai|HB20': 'Hyundai HB20', 'Hyundai|HB20S': 'Hyundai HB20',
  'Fiat|Argo': 'Fiat Argo', 'Fiat|Mobi': 'Fiat Mobi', 'Renault|Kwid': 'Renault Kwid', 'Peugeot|208': 'Peugeot 208',
  'Toyota|Yaris': 'Toyota Yaris', 'Honda|City Hatchback': 'Honda City', 'Honda|City': 'Honda City', 'Honda|Fit': 'Honda Fit',
  'Citroën|C3': 'Citroën C3', 'Toyota|Corolla': 'Toyota Corolla', 'Honda|Civic': 'Honda Civic',
  'Volkswagen|Virtus': 'Volkswagen Virtus', 'Volkswagen|Jetta': 'Volkswagen Jetta', 'Fiat|Cronos': 'Fiat Cronos',
  'Nissan|Versa': 'Nissan Versa', 'Nissan|Sentra': 'Nissan Sentra', 'BMW|320i': 'BMW 3 Series',
  'Mercedes-Benz|C 200': 'Mercedes-Benz C-Class', 'Audi|A3 Sedan': 'Audi A3', 'Jeep|Compass': 'Jeep Compass',
  'Jeep|Renegade': 'Jeep Renegade', 'Jeep|Commander': 'Jeep Commander (2021)', 'Volkswagen|T-Cross': 'Volkswagen T-Cross',
  'Volkswagen|Nivus': 'Volkswagen Nivus', 'Volkswagen|Taos': 'Volkswagen Taos', 'Hyundai|Creta': 'Hyundai Creta',
  'Chevrolet|Tracker': 'Chevrolet Tracker', 'Toyota|Corolla Cross': 'Toyota Corolla Cross', 'Toyota|SW4': 'Toyota Fortuner',
  'Honda|HR-V': 'Honda HR-V', 'Nissan|Kicks': 'Nissan Kicks', 'Fiat|Pulse': 'Fiat Pulse', 'Fiat|Fastback': 'Fiat Fastback',
  'Renault|Duster': 'Renault Duster', 'BMW|X1': 'BMW X1', 'Fiat|Strada': 'Fiat Strada', 'Fiat|Toro': 'Fiat Toro',
  'Volkswagen|Saveiro': 'Volkswagen Saveiro', 'Volkswagen|Amarok': 'Volkswagen Amarok', 'Toyota|Hilux': 'Toyota Hilux',
  'Chevrolet|S10': 'Chevrolet S10', 'Ford|Ranger': 'Ford Ranger', 'Ram|Rampage': 'Ram Rampage',
  'Chevrolet|Montana': 'Chevrolet Montana', 'Mitsubishi|L200 Triton': 'Mitsubishi Triton', 'Ford|Mustang': 'Ford Mustang',
  'Chevrolet|Camaro': 'Chevrolet Camaro', 'Porsche|911': 'Porsche 911', 'BMW|M2': 'BMW M2', 'Audi|TT': 'Audi TT',
  'Mini|Cooper': 'Mini Hatch', 'Volkswagen|Golf': 'Volkswagen Golf GTI', 'BYD|Dolphin': 'BYD Dolphin',
  'BYD|Dolphin Mini': 'BYD Seagull', 'BYD|Seal': 'BYD Seal', 'BYD|Song Plus': 'BYD Song Plus', 'BYD|Yuan Plus': 'BYD Atto 3',
  'GWM|Haval H6': 'Haval H6', 'Renault|Kwid E-Tech': 'Dacia Spring', 'Volvo|XC40': 'Volvo XC40',
  'Honda|CG 160': 'Honda CG 160', 'Honda|CB 300F': 'Honda CB 300F', 'Honda|CB 500F': 'Honda CB500F', 'Honda|CB 650R': 'Honda CB650R',
  'Yamaha|Fazer FZ25': 'Yamaha Fazer 250', 'Yamaha|Factor 150': 'Yamaha Factor', 'Yamaha|MT-03': 'Yamaha MT-03',
  'Yamaha|MT-07': 'Yamaha MT-07', 'Yamaha|MT-09': 'Yamaha MT-09', 'Kawasaki|Z400': 'Kawasaki Z400', 'Kawasaki|Z900': 'Kawasaki Z900',
  'BMW|G 310 R': 'BMW G310R', 'Triumph|Trident 660': 'Triumph Trident 660', 'Royal Enfield|Hunter 350': 'Royal Enfield Hunter 350',
  'Kawasaki|Ninja 400': 'Kawasaki Ninja 400', 'Yamaha|YZF-R3': 'Yamaha YZF-R3', 'Honda|CBR 650R': 'Honda CBR650R',
  'Kawasaki|Ninja ZX-6R': 'Kawasaki Ninja ZX-6R', 'BMW|S 1000 RR': 'BMW S1000RR', 'Ducati|Panigale V2': 'Ducati Panigale V2',
  'Honda|XRE 300': 'Honda XRE 300', 'Honda|XRE 300 Sahara': 'Honda XRE 300', 'Honda|NXR 160 Bros': 'Honda NXR Bros',
  'Honda|XRE 190': 'Honda XRE 190', 'Honda|NC 750X': 'Honda NC750X', 'Yamaha|Lander 250': 'Yamaha XTZ 250 Lander',
  'Yamaha|Ténéré 700': 'Yamaha Ténéré 700', 'BMW|G 310 GS': 'BMW G310GS', 'BMW|F 850 GS': 'BMW F850GS',
  'BMW|R 1250 GS': 'BMW R1250GS', 'Triumph|Tiger 900': 'Triumph Tiger 900', 'Royal Enfield|Himalayan 450': 'Royal Enfield Himalayan',
  'Honda|PCX 160': 'Honda PCX', 'Honda|Elite 125': 'Honda Elite', 'Honda|ADV 160': 'Honda ADV160', 'Honda|Biz 125': 'Honda Biz',
  'Yamaha|NMax 160': 'Yamaha NMAX', 'Yamaha|XMax 250': 'Yamaha XMAX', 'Harley-Davidson|Iron 883': 'Harley-Davidson Sportster',
  'Harley-Davidson|Fat Boy 114': 'Harley-Davidson Fat Boy', 'Royal Enfield|Meteor 350': 'Royal Enfield Meteor 350',
  'Royal Enfield|Classic 350': 'Royal Enfield Classic', 'Triumph|Bonneville T120': 'Triumph Bonneville T120',
  'Kawasaki|Vulcan S': 'Kawasaki Vulcan S',
};

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const semHtml = (t) => String(t || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function pedir(url) {
  const esperas = [5, 15, 30, 60, 90];
  for (let tentativa = 0; ; tentativa++) {
    await esperar(PAUSA_PEDIDO);
    const resposta = await fetch(url, { headers: CABECALHO });
    if (resposta.ok) return resposta;
    if (![429, 503].includes(resposta.status)) throw new Error(`HTTP ${resposta.status}`);
    if (tentativa >= esperas.length) throw new LimiteAtingido('a Wikimedia continua limitando os pedidos');
    const segundos = Math.max(Number(resposta.headers.get('retry-after')) || 0, esperas[tentativa]);
    process.stdout.write(`      limite da Wikimedia, aguardando ${segundos}s...\n`);
    await esperar(segundos * 1000);
  }
}

async function json(url) {
  return (await pedir(url)).json();
}

async function imagemDoArtigo(idioma, titulo) {
  const url = `https://${idioma}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=${encodeURIComponent(titulo)}`;
  const dados = await json(url);
  const pagina = Object.values(dados.query?.pages || {})[0];
  return pagina && !('missing' in pagina) ? pagina.pageimage || null : null;
}

async function buscarArtigo(idioma, termo) {
  const url = `https://${idioma}.wikipedia.org/w/api.php?action=query&format=json&list=search&srlimit=1&srsearch=${encodeURIComponent(termo)}`;
  const dados = await json(url);
  return dados.query?.search?.[0]?.title || null;
}

async function dadosDoArquivo(nome) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=${LARGURA}&titles=${encodeURIComponent('File:' + nome)}`;
  const dados = await json(url);
  const pagina = Object.values(dados.query?.pages || {})[0];
  const info = pagina?.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata || {};
  const licenca = semHtml(meta.LicenseShortName?.value);
  if (!licenca || /non-free|fair use/i.test(licenca)) return null;
  if (!/image\/(jpeg|png|webp)/.test(info.mime)) return null;
  return {
    url: info.thumburl || info.url,
    autor: semHtml(meta.Artist?.value) || 'Autor desconhecido',
    licenca,
    fonte: info.descriptionurl,
  };
}

async function encontrarFoto(marca, modelo, tipo) {
  const chave = `${marca}|${modelo}`;
  const tentativas = [
    ['pt', `${marca} ${modelo}`],
    ['en', TITULOS[chave]],
    ['pt', TITULOS[chave]],
    ['en', `${marca} ${modelo}`],
  ].filter(([, t]) => t);

  for (const [idioma, titulo] of tentativas) {
    const nome = await imagemDoArtigo(idioma, titulo);
    if (!nome) continue;
    const dados = await dadosDoArquivo(nome);
    if (dados) return dados;
  }

  const titulo = await buscarArtigo('en', `${marca} ${modelo} ${tipo === 'moto' ? 'motorcycle' : 'car'}`);
  if (titulo) {
    const nome = await imagemDoArtigo('en', titulo);
    if (nome) return dadosDoArquivo(nome);
  }
  return null;
}

async function baixar(url, destino) {
  const resposta = await pedir(url);
  fs.writeFileSync(destino, Buffer.from(await resposta.arrayBuffer()));
}

async function principal() {
  fs.mkdirSync(pastaFotos, { recursive: true });
  let creditos = {};
  try {
    creditos = JSON.parse(fs.readFileSync(arquivoCreditos, 'utf8'));
  } catch {
    creditos = {};
  }
  const refazer = process.argv.includes('--tudo');

  const modelos = new Map();
  for (const [marca, modelo] of CARROS) modelos.set(`${marca}|${modelo}`, { marca, modelo, tipo: 'carro' });
  for (const [marca, modelo] of MOTOS) modelos.set(`${marca}|${modelo}`, { marca, modelo, tipo: 'moto' });

  for (const [chave, dados] of Object.entries(creditos)) {
    if (modelos.has(chave)) continue;
    fs.rmSync(path.join(raiz, 'uploads', dados.arquivo), { force: true });
    delete creditos[chave];
    console.log(`Removida a foto de ${chave.replace('|', ' ')} (modelo fora do catálogo)`);
  }
  fs.writeFileSync(arquivoCreditos, JSON.stringify(creditos, null, 2));

  const falhas = [];
  let parouPorLimite = false;
  let i = 0;
  for (const [chave, { marca, modelo, tipo }] of modelos) {
    i++;
    const rotulo = `[${String(i).padStart(3)}/${modelos.size}] ${marca} ${modelo}`;
    const atual = creditos[chave];
    if (!refazer && atual && fs.existsSync(path.join(raiz, 'uploads', atual.arquivo))) {
      console.log(`${rotulo} · já baixada`);
      continue;
    }
    try {
      const foto = await encontrarFoto(marca, modelo, tipo);
      if (!foto) throw new Error('nenhuma foto com licença livre encontrada');
      const extensao = foto.url.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1]?.toLowerCase().replace('jpeg', 'jpg') || 'jpg';
      const arquivo = `reais/${slug(`${marca} ${modelo}`)}.${extensao}`;
      await baixar(foto.url, path.join(raiz, 'uploads', arquivo));
      creditos[chave] = { arquivo, autor: foto.autor, licenca: foto.licenca, fonte: foto.fonte };
      fs.writeFileSync(arquivoCreditos, JSON.stringify(creditos, null, 2));
      console.log(`${rotulo} · ok (${foto.licenca})`);
    } catch (erro) {
      if (erro instanceof LimiteAtingido) {
        console.log(`${rotulo} · parado: ${erro.message}`);
        parouPorLimite = true;
        break;
      }
      falhas.push(`${marca} ${modelo}: ${erro.message}`);
      console.log(`${rotulo} · falhou (${erro.message})`);
    }
    await esperar(PAUSA_MODELO);
  }

  const total = Object.keys(creditos).length;
  console.log(`\n${total} de ${modelos.size} modelos com foto real. Créditos salvos em dados/creditos-fotos.json`);
  if (parouPorLimite) {
    console.log('\nA Wikimedia pediu uma pausa. Espere uns 10 minutos e rode "npm run fotos" de novo: ele continua de onde parou.');
  }
  if (falhas.length) {
    console.log('\nSem foto (vão usar a imagem ilustrativa):');
    for (const f of falhas) console.log(`  - ${f}`);
  }
  console.log('\nAgora rode "npm run seed" para recriar o banco com as fotos.\n');
}

principal().catch((erro) => {
  console.error('\nNão foi possível concluir:', erro.message);
  console.error('Verifique sua conexão com a internet e tente de novo. O que já foi baixado continua salvo.');
  process.exit(1);
});
