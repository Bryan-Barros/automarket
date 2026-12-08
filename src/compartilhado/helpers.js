const { STATUS_ANUNCIO, STATUS_PROPOSTA, FORMAS_PAGAMENTO } = require('./config');

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const moedaCentavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const inteiro = new Intl.NumberFormat('pt-BR');

function preco(valor, centavos = false) {
  if (valor == null) return '-';
  return (centavos ? moedaCentavos : moeda).format(valor);
}

function km(valor) {
  return valor == null ? '-' : `${inteiro.format(valor)} km`;
}

function data(texto, comHora = false) {
  if (!texto) return '-';
  const d = new Date(texto.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return texto;
  const opcoes = comHora
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' };
  return d.toLocaleString('pt-BR', opcoes);
}

function estrelas(nota) {
  const n = Math.round(Number(nota) || 0);
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function numero(valor) {
  if (valor == null || valor === '') return null;
  let texto = String(valor).trim();
  if (texto.includes(',')) texto = texto.replace(/\./g, '').replace(',', '.');
  const n = Number(texto);
  return Number.isFinite(n) ? n : null;
}

function inteiroOuNulo(valor) {
  const n = numero(valor);
  return n == null ? null : Math.trunc(n);
}

function marcado(valor) {
  return valor === '1' || valor === 'on' || valor === 1 || valor === true ? 1 : 0;
}

function voltar(req, res, padrao = '/') {
  const origem = req.get('Referer');
  res.redirect(origem && origem.includes(req.get('host')) ? origem : padrao);
}

function urlComFiltros(query, mudancas) {
  const params = new URLSearchParams();
  for (const [chave, valor] of Object.entries({ ...query, ...mudancas })) {
    if (valor !== '' && valor != null) params.set(chave, valor);
  }
  const texto = params.toString();
  return texto ? `/busca?${texto}` : '/busca';
}

module.exports = {
  preco,
  km,
  data,
  estrelas,
  numero,
  inteiroOuNulo,
  marcado,
  voltar,
  urlComFiltros,
  rotuloStatus: (s) => STATUS_ANUNCIO[s] || s,
  rotuloProposta: (s) => STATUS_PROPOSTA[s] || s,
  rotuloPagamento: (s) => FORMAS_PAGAMENTO[s] || s,
};
