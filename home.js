// Interações da página inicial (PT e EN). Os textos fixos ficam no HTML.
{
const $ = (id) => document.getElementById(id);
const en = document.documentElement.lang === 'en';
const raiz = en ? '../' : '';
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque = matchMedia('(hover:none) and (pointer:coarse)').matches;
const T = en ? {
  copiado: 'Email copied', copie: 'Copy the address above', pausar: 'Pause video', tocar: 'Play video',
  teclado: 'The match needs a keyboard. Open this page on a computer to play.', volei: 'Volleyball match',
  rack: 'Feeds the network points', ligado: 'Connected to RACK-01',
} : {
  copiado: 'E-mail copiado', copie: 'Copie o endereço acima', pausar: 'Pausar vídeo', tocar: 'Tocar vídeo',
  teclado: 'A partida usa teclado. Abra no computador para jogar.', volei: 'Partida de vôlei',
  rack: 'Alimenta os pontos de rede', ligado: 'Ligado ao RACK-01',
};
const marca = (grupo, botao) => { for (const b of grupo.children) b.setAttribute('aria-pressed', b === botao); };
// Grupo de botões em que só um fica marcado.
const escolhe = (id, muda) => {
  $(id).onclick = (e) => {
    const b = e.target.closest('button');
    if (b) { marca($(id), b); muda(b.dataset.v); }
  };
};

document.querySelectorAll('[data-set-lang]').forEach((a) => a.addEventListener('click', () => localStorage.setItem('portfolioLang', a.dataset.setLang)));

// Menu: destaca a parte da página que está na tela.
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const visor = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const alvo = e.target.dataset.menu;
  links.forEach((a) => (alvo && a.getAttribute('href') === `#${alvo}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section').forEach((s) => visor.observe(s));

// Vídeos de fundo: tocam só quando aparecem, e a pessoa pode parar.
let parado = calmo;
const naTela = new Set();
const fundos = [$('video-topo'), $('video-volei')];
const atualiza = () => fundos.forEach((v) => (naTela.has(v) && !parado && v.isConnected ? v.play().catch(() => {}) : v.pause()));
const rotulo = () => { $('pausa').textContent = parado ? T.tocar : T.pausar; };
const cena = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target))); atualiza(); });
fundos.forEach((v) => cena.observe(v));
$('pausa').hidden = false;
$('pausa').onclick = () => { parado = !parado; rotulo(); atualiza(); };
rotulo();

// Filtro de projetos.
$('filtro').hidden = false;
escolhe('filtro', (v) => document.querySelectorAll('[data-c]').forEach((c) => { c.hidden = v !== 'todos' && c.dataset.c !== v; }));

// Vôlei: o jogo só é baixado quando a pessoa clica.
let nivel = 'facil';
const joga = () => {
  $('quadra').innerHTML = `<iframe src="${raiz}jogos/volei/index.html#${nivel},${en ? 'en' : 'pt'}" title="${T.volei}" allow="autoplay; fullscreen; gamepad"></iframe>`;
  $('controles').hidden = false;
};
if (toque) $('aviso-volei').textContent = T.teclado;
else {
  $('nivel').hidden = false;
  $('jogar').hidden = false;
  escolhe('nivel', (v) => { nivel = v; if (!$('controles').hidden) joga(); });
  $('jogar').onclick = joga;
  $('recomecar').onclick = joga;
  $('tela-cheia').onclick = () => $('quadra').requestFullscreen?.().then(() => $('quadra').firstElementChild.focus()).catch(() => {});
}

// Baralho da Turma.
$('abrir-baralho').onclick = () => { $('celular').innerHTML = `<iframe src="${raiz}jogos/baralho-da-turma/index.html" title="Baralho da Turma"></iframe>`; };

// Monster Café: a porta abre, e cada monstro leva ao seu lugar na casa.
const casa = $('casa'), porta = $('porta'), monstros = $('monstros'), fala = $('fala');
const vai = (b, suave) => {
  marca(monstros, b);
  fala.innerHTML = `<b>${b.dataset.nome}</b>${b.dataset.fala}`;
  casa.scrollTo({ top: (b.dataset.y / 4120) * casa.scrollHeight, behavior: suave && !calmo ? 'smooth' : 'auto' });
};
const abre = () => { porta.classList.add('abre'); porta.tabIndex = -1; porta.setAttribute('aria-hidden', 'true'); };
porta.hidden = false;
porta.onclick = () => { abre(); vai(monstros.firstElementChild, true); casa.focus({ preventScroll: true }); };
monstros.onclick = (e) => { const b = e.target.closest('button'); if (b) { abre(); vai(b, true); } };

// Contato.
$('copiar').hidden = false;
const copiar = $('copiar').textContent;
$('copiar').onclick = async () => {
  try { await navigator.clipboard.writeText('victor.hugofdantas@gmail.com'); $('copiar').textContent = T.copiado; } catch { $('copiar').textContent = T.copie; }
  setTimeout(() => { $('copiar').textContent = copiar; }, 2500);
};

// Miniatura da loja: uma projeção só, que vai da planta (k=0) ao 3D (k=1).
const COR = { rede: '#00e5a0', caixa: '#ffc22e', cozinha: '#ff8a5c', camera: '#7fb4ff' };
const SALA = en ? { salao: 'Dining room', caixa: 'Checkout', cozinha: 'Kitchen', tecnica: 'IT room' } : { salao: 'Salão', caixa: 'Caixa', cozinha: 'Cozinha', tecnica: 'Sala técnica' };
const NOME = en
  ? { rack: 'Network rack', ap: 'Access point', pdv: 'Point of sale', totem: 'Order kiosk', kds: 'Kitchen display', imp: 'Order printer', cam: 'Camera' }
  : { rack: 'Rack de rede', ap: 'Access point', pdv: 'Ponto de venda', totem: 'Totem de pedido', kds: 'Tela da cozinha', imp: 'Impressora de pedidos', cam: 'Câmera' };
// Piso: x, y, largura, fundo, cor.
const PISO = [[0, 0, 9, 7, '#232c3d'], [5, 7, 4, 3, '#232c3d'], [0, 7, 5, 3, '#2a3347'], [9, 0, 5, 6, '#2a3347'], [9, 6, 5, 4, '#1d3440']];
const PAREDE = [[0, 0, 14, 0], [0, 0, 0, 10], [14, 0, 14, 10], [0, 10, 14, 10], [9, 0, 9, 2], [9, 3.4, 9, 10], [9, 6, 11, 6], [12.2, 6, 14, 6], [0, 7, 1.2, 7], [2.6, 7, 5, 7], [5, 7, 5, 10]];
// Equipamento: id, nome, camada, sala, x, y, largura, fundo, altura, elevação.
const ITENS = [
  ['RACK-01', 'rack', 'rede', 'tecnica', 12.6, 8.6, .9, .9, 2, 0],
  ['AP-01', 'ap', 'rede', 'salao', 4.5, 3.4, .5, .5, .25, 2.3],
  ['PDV-01', 'pdv', 'caixa', 'caixa', 1.2, 8.7, .8, .6, 1.2, 0],
  ['PDV-02', 'pdv', 'caixa', 'caixa', 3.3, 8.7, .8, .6, 1.2, 0],
  ['TOTEM-01', 'totem', 'caixa', 'salao', 7.6, 5.4, .5, .5, 1.8, 0],
  ['KDS-01', 'kds', 'cozinha', 'cozinha', 11.2, 1, .9, .3, 1.5, 0],
  ['IMP-01', 'imp', 'cozinha', 'cozinha', 13, 3.6, .6, .6, .9, 0],
  ['CAM-01', 'cam', 'camera', 'salao', .5, .5, .35, .35, .35, 2.2],
  ['CAM-02', 'cam', 'camera', 'cozinha', 13.4, .5, .35, .35, .35, 2.2],
];
const loja = $('loja');
let k = 1, alvo = 1, giro = .72, camada = 'todas', sel = 2, quadro = 0;
const projeta = (x, y, z = 0) => {
  const a = giro * k, c = Math.cos(a), s = Math.sin(a), u = x - 7, v = y - 5, achata = 1 - .45 * k, escala = 37 + 4 * (1 - k);
  return [350 + (u * c - v * s) * escala, 232 + 38 * k + ((u * s + v * c) * achata - z * .82 * k) * escala];
};
const pontos = (lista) => lista.map((p) => projeta(...p).map((n) => n.toFixed(1)).join()).join(' ');
const profundidade = (x, y) => (x - 7) * Math.sin(giro * k) + (y - 5) * Math.cos(giro * k);
const face = (lista, cor, sombra) => {
  const p = pontos(lista);
  return `<polygon points="${p}" fill="${cor}"/>${sombra ? `<polygon points="${p}" fill="#000" opacity="${sombra}"/>` : ''}`;
};
const desenha = () => {
  const letra = loja.clientWidth && loja.clientWidth < 480 ? 27 : 16;
  let fundo = PISO.map(([x, y, l, f, cor]) => face([[x, y], [x + l, y], [x + l, y + f], [x, y + f]], cor)).join('');
  if (camada === 'rede') {
    const [, , , , rx, ry] = ITENS[0];
    fundo += ITENS.slice(1).map((i) => `<polyline points="${pontos([[rx, ry], [rx, i[5]], [i[4], i[5]]])}" fill="none" stroke="${COR.rede}" stroke-width="2" stroke-dasharray="5 5"/>`).join('');
  }
  const pecas = PAREDE.map(([x0, y0, x1, y1]) => [profundidade((x0 + x1) / 2, (y0 + y1) / 2),
    `<polygon points="${pontos([[x0, y0], [x1, y1], [x1, y1, 2.4], [x0, y0, 2.4]])}" fill="#c9d8f0" fill-opacity="${.13 * k}" stroke="#c9d8f0" stroke-width="${3 - 1.8 * k}" stroke-linejoin="round" pointer-events="none"/>`]);
  ITENS.forEach(([id, nome, c, sala, x, y, l, f, alt, z0], n) => {
    const viva = camada === 'todas' || camada === 'rede' || camada === c;
    const x0 = x - l / 2, x1 = x + l / 2, y0 = y - f / 2, y1 = y + f / 2, z1 = z0 + alt, a = giro * k;
    const fx = Math.sin(a) >= 0 ? x1 : x0, fy = Math.cos(a) >= 0 ? y1 : y0, topo = projeta(x, y, z1);
    let g = face([[fx, y0, z0], [fx, y1, z0], [fx, y1, z1], [fx, y0, z1]], COR[c], .45)
      + face([[x0, fy, z0], [x1, fy, z0], [x1, fy, z1], [x0, fy, z1]], COR[c], .25)
      + face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], COR[c]);
    if (n === sel) g += `<circle cx="${topo[0]}" cy="${topo[1]}" r="21" fill="none" stroke="#fff" stroke-width="2"/><text x="${topo[0]}" y="${topo[1] - 29}" fill="#fff" font-size="${letra + 1}" text-anchor="middle" paint-order="stroke" stroke="#10151f" stroke-width="5">${id}</text>`;
    pecas.push([profundidade(x, y) + .3, `<g role="button" tabindex="0" data-n="${n}" aria-label="${id}, ${NOME[nome]}, ${SALA[sala]}" opacity="${viva ? 1 : .18}"><circle cx="${topo[0]}" cy="${topo[1]}" r="22" fill="transparent"/>${g}</g>`]);
  });
  const nomes = [['salao', 3.4, 4.6], ['caixa', 2.3, 9.75], ['cozinha', 11, 2.6], ['tecnica', 11.3 - 1.5 * k, 7.4 - .6 * k]].map(([sala, x, y]) => {
    const p = projeta(x, y);
    return `<text x="${p[0]}" y="${p[1]}" fill="#c3cfe6" font-size="${letra}" text-anchor="middle" paint-order="stroke" stroke="#1a2230" stroke-width="5" pointer-events="none">${SALA[sala]}</text>`;
  }).join('');
  loja.innerHTML = fundo + pecas.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join('') + nomes;
};
const ficha = () => {
  const [id, nome, , sala] = ITENS[sel];
  $('ficha').innerHTML = `<b>${id}</b><span>${NOME[nome]}</span><span>${SALA[sala]}</span><span>${id === 'RACK-01' ? T.rack : T.ligado}</span>`;
};
const passo = () => {
  k += (alvo - k) * .16;
  if (Math.abs(alvo - k) < .004 || calmo) { k = alvo; quadro = 0; } else quadro = requestAnimationFrame(passo);
  desenha();
};
escolhe('vista', (v) => { alvo = v === '3d' ? 1 : 0; if (!quadro) quadro = requestAnimationFrame(passo); });
escolhe('camadas', (v) => {
  camada = v;
  const primeiro = ITENS.findIndex((i) => i[2] === v);
  if (primeiro >= 0) { sel = primeiro; ficha(); }
  desenha();
});
const seleciona = (n) => { sel = n; ficha(); desenha(); loja.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true }); };
let arrasto = null;
loja.onpointerdown = (e) => { arrasto = { x: e.clientX, giro, moveu: false, n: e.target.closest('[data-n]')?.dataset.n }; };
addEventListener('pointermove', (e) => {
  if (!arrasto) return;
  const d = e.clientX - arrasto.x;
  if (Math.abs(d) > 5) arrasto.moveu = true;
  if (arrasto.moveu && alvo) { giro = arrasto.giro + d * .006; desenha(); }
});
addEventListener('pointerup', () => { if (arrasto && !arrasto.moveu && arrasto.n != null) seleciona(+arrasto.n); arrasto = null; });
addEventListener('pointercancel', () => { arrasto = null; });
loja.onkeydown = (e) => {
  const g = e.target.closest('[data-n]');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); seleciona(+g.dataset.n); }
};
addEventListener('resize', desenha);
$('planta').hidden = false;
ficha();
desenha();
}
