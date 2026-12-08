const PALETA = {Branco:['#f4f5f7','#c3c9d1'],Preto:['#33363d','#0d0e10'],Prata:['#d7dbe0','#8a919b'],Cinza:['#858b94','#41464e'],Vermelho:['#de3d30','#8c1b13'],Azul:['#3374d6','#163a78'],Verde:['#2f9a5a','#145530'],Amarelo:['#f7c739','#b58708'],Marrom:['#8f5d3d','#4a2e1b'],Laranja:['#f28c2e','#a3500b'],Outra:['#6c5ce7','#382c9c']};
const CENAS = [['#eef1f5','#cfd5de','#b9c1cc',false],['#2b3039','#161a20','#0b0c0f',true],['#fbf1df','#e9d3ad','#d5b98c',false]];
function roda(x, y, r) {
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="#17191d"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#959ca6"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#c6cbd2"/>`;
  for (let i = 0; i < 5; i++) { const t = i * 1.2566; s += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(t) * r * .48).toFixed(1)}" y2="${(y + Math.sin(t) * r * .48).toFixed(1)}" stroke="#7b828c" stroke-width="${r * .12}" stroke-linecap="round"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="${r * .12}" fill="#4f555e"/>`;
}
const CARROCERIAS = {
  sedan:{r:56,y:380,w:[240,600],c:'M100,345 Q98,300 140,292 L270,280 Q330,210 410,205 L520,207 Q575,212 625,278 L720,292 Q752,300 750,345 L746,370 Q742,380 726,380 L670,380 A70,70 0 0 0 530,380 L310,380 A70,70 0 0 0 170,380 L120,380 Q100,378 100,360 Z',j:['M290,280 Q338,222 410,219 L460,219 L460,280 Z','M475,219 L518,221 Q562,226 602,280 L475,280 Z']},
  hatch:{r:56,y:380,w:[232,598],c:'M110,345 Q108,300 125,290 L150,225 Q160,205 200,203 L470,203 Q540,207 600,270 L715,290 Q748,300 746,345 L742,370 Q738,380 722,380 L668,380 A70,70 0 0 0 528,380 L302,380 A70,70 0 0 0 162,380 L128,380 Q110,378 110,360 Z',j:['M175,272 L190,226 Q196,216 215,216 L330,216 L330,272 Z','M345,216 L462,216 Q520,220 572,272 L345,272 Z']},
  suv:{r:62,y:385,w:[230,605],c:'M95,350 Q92,290 110,280 L125,195 Q132,175 165,173 L500,173 Q560,176 615,262 L725,282 Q755,292 755,345 L752,375 Q748,385 730,385 L680,385 A75,75 0 0 0 530,385 L305,385 A75,75 0 0 0 155,385 L115,385 Q95,383 95,365 Z',j:['M145,262 L156,196 Q160,188 172,188 L330,188 L330,262 Z','M345,188 L495,188 Q545,192 588,262 L345,262 Z']},
  picape:{r:62,y:385,w:[215,620],c:'M80,352 Q78,300 95,292 L95,262 L365,262 L380,180 Q386,168 405,168 L540,170 Q590,176 630,262 L735,282 Q762,292 762,345 L758,375 Q754,385 738,385 L695,385 A75,75 0 0 0 545,385 L290,385 A75,75 0 0 0 140,385 L100,385 Q80,383 80,365 Z',j:['M395,255 L402,184 Q405,180 412,180 L480,180 L480,255 Z','M495,180 L535,182 Q578,188 608,255 L495,255 Z']},
  esportivo:{r:54,y:380,w:[235,610],c:'M95,345 Q92,310 120,298 L260,285 Q340,228 420,222 L480,222 Q540,226 600,272 L735,292 Q760,300 758,340 L754,368 Q750,380 734,380 L678,380 A68,68 0 0 0 542,380 L303,380 A68,68 0 0 0 167,380 L115,380 Q95,378 95,360 Z',j:['M290,284 Q350,238 420,234 L478,234 Q528,238 572,284 Z']},
};
function desenhoCarro(forma, cor) {
  const [cl, es] = PALETA[cor] || PALETA.Outra, f = CARROCERIAS[forma] || CARROCERIAS.sedan;
  return `<defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cl}"/><stop offset="1" stop-color="${es}"/></linearGradient><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#62718a"/><stop offset="1" stop-color="#1d242d"/></linearGradient></defs>
  <ellipse cx="425" cy="${f.y + 50}" rx="340" ry="20" fill="#000" opacity=".25"/>
  <path d="${f.c}" fill="url(#l)" stroke="${es}" stroke-width="2"/>${f.j.map((j) => `<path d="${j}" fill="url(#v)"/>`).join('')}
  ${forma === 'picape' ? `<line x1="98" y1="266" x2="362" y2="266" stroke="${es}" stroke-width="6"/>` : ''}
  <line x1="${f.w[0] + 60}" y1="${f.y - 58}" x2="${f.w[1] + 90}" y2="${f.y - 58}" stroke="${es}" stroke-width="2" opacity=".45"/>
  <path d="M${f.w[1] + 108},${f.y - 82} l30,8 l0,17 l-30,-3 Z" fill="#ffe7a3"/><path d="M${f.w[0] - 125},${f.y - 80} l26,-6 l0,22 l-26,2 Z" fill="#d8352a"/>
  ${roda(f.w[0], f.y, f.r)}${roda(f.w[1], f.y, f.r)}`;
}
function desenhoMoto(estilo, cor) {
  const [cl, es] = PALETA[cor] || PALETA.Outra;
  const def = `<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cl}"/><stop offset="1" stop-color="${es}"/></linearGradient></defs><ellipse cx="415" cy="436" rx="270" ry="16" fill="#000" opacity=".25"/>`;
  if (estilo === 'scooter') return def + `${roda(255,388,48)}${roda(580,388,48)}
    <path d="M205,340 Q210,262 300,255 L415,255 Q432,300 470,318 L520,318 Q540,250 560,212 L588,212 Q606,300 594,352 L255,360 Q210,356 205,340 Z" fill="url(#t)" stroke="${es}" stroke-width="2"/>
    <path d="M262,256 Q322,230 420,246 L412,262 L272,266 Z" fill="#1c1e22"/><path d="M560,212 L598,192" stroke="#2b2e34" stroke-width="9" stroke-linecap="round"/><circle cx="590" cy="232" r="12" fill="#ffe7a3"/>`;
  const trail = estilo === 'trail', custom = estilo === 'custom', esp = estilo === 'esportiva';
  const rr = trail ? 76 : custom ? 66 : 70, y = 436 - rr, x1 = custom ? 215 : 240, x2 = custom ? 640 : 590;
  let s = def + roda(x1, y, rr) + roda(x2, y, rr);
  s += `<path d="M${x1},${y} L340,${y - 62} L470,${y - 62} L${x2},${y}" fill="none" stroke="#2b2e34" stroke-width="14" stroke-linejoin="round"/>
    <rect x="365" y="${y - 55}" width="80" height="55" rx="10" fill="#555b64"/>
    <path d="M330,${y - 30} L250,${y - 30} Q230,${y - 28} 222,${y - 40}" fill="none" stroke="#8c939d" stroke-width="12" stroke-linecap="round"/>
    <path d="M${x2},${y} L${custom ? 560 : 540},${y - (custom ? 170 : 150)}" stroke="#a9afb8" stroke-width="12" stroke-linecap="round"/>
    <path d="M395,${y - 105} Q440,${y - 145} 520,${y - 132} L535,${y - 98} Q470,${y - 78} 395,${y - 78} Z" fill="url(#t)" stroke="${es}" stroke-width="2"/>
    <path d="M${custom ? 300 : 285},${y - 98} Q320,${y - (custom ? 102 : 112)} 395,${y - 98} L395,${y - 78} Q330,${y - 75} 280,${y - 78} Z" fill="#1c1e22"/>`;
  if (esp) s += `<path d="M430,${y - 50} Q445,${y - 128} 540,${y - 138} L590,${y - 106} Q592,${y - 58} 520,${y - 30} Q470,${y - 22} 430,${y - 30} Z" fill="url(#t)" stroke="${es}" stroke-width="2"/><path d="M540,${y - 138} L572,${y - 160} L592,${y - 126} Z" fill="#2a3340"/><path d="M250,${y - 88} Q300,${y - 112} 385,${y - 98} L385,${y - 78} L262,${y - 70} Z" fill="url(#t)"/>`;
  else if (trail) s += `<path d="M560,${y - 150} L615,${y - 132} L578,${y - 120} Z" fill="url(#t)"/><path d="M548,${y - 180} L575,${y - 205} L585,${y - 165} Z" fill="#2a3340"/><path d="M${x2 - 40},${y - 92} Q${x2},${y - 104} ${x2 + 40},${y - 86}" fill="none" stroke="url(#t)" stroke-width="10"/><path d="M520,${y - 155} L575,${y - 170}" stroke="#2b2e34" stroke-width="9" stroke-linecap="round"/><circle cx="570" cy="${y - 140}" r="14" fill="#ffe7a3" stroke="#2b2e34" stroke-width="5"/>`;
  else s += `<path d="M520,${y - 148} L${custom ? 540 : 575},${y - (custom ? 182 : 162)}" stroke="#2b2e34" stroke-width="9" stroke-linecap="round"/><circle cx="${custom ? 575 : 560}" cy="${y - 128}" r="16" fill="#ffe7a3" stroke="#2b2e34" stroke-width="5"/>${custom ? `<path d="M160,${y - 40} Q190,${y - 92} 262,${y - 80} L300,${y - 58} Z" fill="url(#t)"/>` : `<path d="M248,${y - 80} Q262,${y - 98} 288,${y - 92} L300,${y - 70} L255,${y - 65} Z" fill="url(#t)"/>`}`;
  return s;
}
function gerarImagem({ tipo, forma, cor, variante = 0 }) {
  const [c1, c2, chao, escuro] = CENAS[variante % 3];
  const desenho = tipo === 'moto' ? desenhoMoto(forma, cor) : desenhoCarro(forma, cor);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 560" width="840" height="560"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".72" stop-color="${c2}"/><stop offset=".72" stop-color="${chao}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="840" height="560" fill="url(#f)"/><g${variante === 2 ? ' transform="translate(840,0) scale(-1,1)"' : ''}>${desenho}</g><text x="808" y="538" text-anchor="end" font-family="Segoe UI,Arial,sans-serif" font-size="15" fill="${escuro ? '#9aa1ab' : '#667085'}">Imagem ilustrativa</text></svg>`;
}

module.exports = { gerarImagem };
