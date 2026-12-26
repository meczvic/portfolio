// Interações da página inicial (PT e EN). Os textos fixos ficam no HTML.
{
const $ = (id) => document.getElementById(id);
const en = document.documentElement.lang === 'en';
const raiz = en ? '../' : '';
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque = matchMedia('(hover:none) and (pointer:coarse)').matches;
const L = (pt, ing) => (en ? ing : pt);
const T = {
  copiado: L('E-mail copiado', 'Email copied'), copie: L('Copie o endereço acima', 'Copy the address above'),
  teclado: L('A partida usa teclado. Abra no computador para jogar.', 'The match needs a keyboard. Open this page on a computer to play.'),
  volei: L('Partida de vôlei', 'Volleyball match'),
  rack: L('Alimenta os pontos de rede', 'Feeds the network points'), ligado: L('Ligado ao RACK-01', 'Connected to RACK-01'),
};
const marca = (grupo, botao) => { for (const b of grupo.children) b.setAttribute('aria-pressed', b === botao); };
// Grupo de botões em que só um fica marcado.
const escolhe = (id, muda) => {
  $(id).onclick = (e) => {
    const b = e.target.closest('button');
    if (b) { marca($(id), b); muda(b.dataset.v); }
  };
};

document.querySelectorAll('[data-set-lang]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('portfolioLang', a.dataset.setLang); } catch { /* sem armazenamento */ } }));

// Menu: destaca a parte da página que está na tela.
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const visor = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const alvo = e.target.dataset.menu;
  links.forEach((a) => (alvo && a.getAttribute('href') === `#${alvo}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section').forEach((s) => visor.observe(s));

// Abertura: 2.750 pontos, cada um vale 100 registros.
{
  const N = 2750, tela = $('pontos'), g = tela.getContext('2d');
  const VERDE = '#00e5a0', AMARELO = '#ffc22e', AZUL = '#5aa2ff', CINZA = '#7d7d95';
  const sorte = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const base = Array.from({ length: N }, () => [sorte(), sorte(), sorte()]);
  const px = new Float32Array(N), py = new Float32Array(N), tx = new Float32Array(N), ty = new Float32Array(N);
  let W = 0, H = 0, cor = [], forma = 'solto', roda = 0, visivel = true, mouse = null, lado = 2;
  const FORMAS = {
    solto: () => base.map(([a, b, c]) => [a * W, b * H, c < .5 ? CINZA : c < .75 ? VERDE : c < .9 ? AZUL : AMARELO]),
    // 25 linhas de 110 pontos, com colunas e a última marcando a situação.
    tabela: () => base.map(([, , c], i) => {
      const lin = Math.floor(i / 110), col = i % 110, bloco = col < 12 ? 0 : col < 52 ? 1 : col < 88 ? 2 : 3;
      const situacao = [VERDE, VERDE, AZUL, VERDE, AMARELO, VERDE, AZUL][lin * 5 % 7];
      return [(col + bloco * 5 + 1) / 127 * W, (lin + (lin ? 1.6 : .6)) / 27 * H, lin === 0 ? '#e8e8f0' : bloco === 3 ? situacao : bloco === 0 ? '#c5c5d6' : c < .12 ? '#0a0a0f' : CINZA];
    }),
    // Três colunas de cartões: aberto, em andamento e resolvido.
    fila: () => {
      const cart = [4, 6, 12], cores = [AMARELO, AZUL, VERDE], lista = [];
      cart.forEach((q, c) => { for (let k = 0; k < q; k++) lista.push([c, k]); });
      const por = 125;
      return base.map((_, i) => {
        const [c, k] = lista[Math.floor(i / por)], n = i % por, x = n % 25, y = Math.floor(n / 25);
        return [(c + .06 + x / 25 * .84) / 3 * W, (k + .14 + y / 5 * .74) / 12 * H, x < 2 ? cores[c] : y === 0 || x > 18 ? '#c5c5d6' : CINZA];
      });
    },
    // Um centro, sete polos e as pontas ligadas a eles.
    rede: () => base.map(([a, b, c], i) => {
      const m = Math.min(W, H) / 2, cx = W / 2, cy = H / 2, ex = W / H > 1 ? 1.25 : 1;
      const p = i % 7, ang = p / 7 * 6.283 - 1.2, hx = cx + Math.cos(ang) * m * .56 * ex, hy = cy + Math.sin(ang) * m * .56;
      const disco = (x, y, r) => [x + Math.cos(b * 6.283) * Math.sqrt(a) * r, y + Math.sin(b * 6.283) * Math.sqrt(a) * r];
      if (c < .1) return [...disco(cx, cy, m * .12), '#e8e8f0'];
      if (c < .24) return [cx + (hx - cx) * a, cy + (hy - cy) * a, CINZA];
      if (c < .42) return [...disco(hx, hy, m * .062), p === 4 ? AMARELO : VERDE];
      const f = Math.floor(b * 9), fa = ang + (f - 4) * .42, fx = hx + Math.cos(fa) * m * .34, fy = hy + Math.sin(fa) * m * .34;
      if (c < .7) return [hx + (fx - hx) * a, hy + (fy - hy) * a, '#55556a'];
      return [fx + (c - .85) * m * .16, fy + (a - .5) * m * .05, p === 4 && f > 5 ? AMARELO : AZUL];
    }),
  };
  const pinta = () => {
    g.clearRect(0, 0, W, H);
    let ultima = '';
    for (let i = 0; i < N; i++) {
      if (cor[i] !== ultima) g.fillStyle = ultima = cor[i];
      g.fillRect(px[i], py[i], lado, lado);
    }
  };
  const anda = () => {
    let mexe = false;
    for (let i = 0; i < N; i++) {
      let x = tx[i], y = ty[i];
      if (mouse) {
        const dx = px[i] - mouse[0], dy = py[i] - mouse[1], d = dx * dx + dy * dy;
        if (d < 4900) { const f = (70 - Math.sqrt(d)) / Math.sqrt(d + 1); x += dx * f; y += dy * f; }
      }
      const v = .05 + base[i][2] * .07, ax = (x - px[i]) * v, ay = (y - py[i]) * v;
      px[i] += ax; py[i] += ay;
      if (Math.abs(ax) + Math.abs(ay) > .02) mexe = true;
    }
    pinta();
    roda = mexe && visivel ? requestAnimationFrame(anda) : 0;
  };
  const liga = () => { if (!roda && visivel) roda = requestAnimationFrame(anda); };
  const organiza = (v, direto) => {
    forma = v;
    const alvo = FORMAS[v]();
    cor = alvo.map((p) => p[2]);
    alvo.forEach((p, i) => { tx[i] = p[0]; ty[i] = p[1]; if (direto || calmo) { px[i] = p[0]; py[i] = p[1]; } });
    if (direto || calmo) pinta(); else liga();
  };
  const mede = () => {
    const r = tela.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || (r.width === W && r.height === H)) return;
    W = r.width; H = r.height; lado = W < 420 ? 1.6 : 2.3;
    tela.width = W * d; tela.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    organiza(forma, true);
  };
  new ResizeObserver(mede).observe(tela);
  mede();
  new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; if (visivel) liga(); }).observe(tela);
  let escolheu = false;
  escolhe('forma', (v) => { escolheu = true; organiza(v); });
  if (calmo) organiza('tabela'); else {
    setTimeout(() => { if (!escolheu) organiza('tabela'); }, 900);
    if (!toque) {
      tela.onpointermove = (e) => { const r = tela.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; liga(); };
      tela.onpointerleave = () => { mouse = null; liga(); };
    }
  }
}

// Hughes Web: quadro de chamados fictícios.
{
  const FASES = [L('Aberto', 'Open'), L('Em atendimento', 'In progress'), L('Resolvido', 'Resolved')];
  const INICIO = [
    ['1042', L('Escola 014', 'School 014'), L('Sem internet', 'No internet'), 0],
    ['1043', L('Escola 027', 'School 027'), L('Access point fora do ar', 'Access point offline'), 0],
    ['1044', L('Escola 031', 'School 031'), L('Lentidão na rede', 'Slow network'), 0],
    ['1039', L('Escola 008', 'School 008'), L('Troca de switch', 'Switch replacement'), 1],
    ['1040', L('Escola 052', 'School 052'), L('Provedor acionado', 'Provider contacted'), 1],
    ['1036', L('Escola 019', 'School 019'), L('Cabo refeito', 'Cable redone'), 2],
  ];
  let itens;
  const mostra = (foco) => {
    $('quadro').innerHTML = FASES.map((f, n) => {
      const da = itens.filter((i) => i[3] === n);
      return `<div class="fase f${n}"><h4>${f} <span>${da.length}</span></h4>${da.map(([id, escola, motivo]) => (n < 2
        ? `<button type="button" data-id="${id}" aria-label="${escola}, ${motivo}. ${L('Avançar para', 'Move to')} ${FASES[n + 1]}"><b>${escola}</b>${motivo}</button>`
        : `<div class="feito" data-id="${id}" tabindex="-1"><b>${escola}</b>${motivo}</div>`)).join('')}</div>`;
    }).join('');
    const ok = itens.filter((i) => i[3] === 2).length;
    $('quadro-saida').textContent = ok === itens.length ? L('Fila zerada. Todos os chamados foram resolvidos.', 'Queue cleared. Every ticket is resolved.') : L(`${ok} de ${itens.length} chamados resolvidos`, `${ok} of ${itens.length} tickets resolved`);
    if (foco) { const c = $('quadro').querySelector(`[data-id="${foco}"]`); c.classList.add('chegou'); c.focus({ preventScroll: true }); }
  };
  const zera = () => { itens = INICIO.map((i) => [...i]); mostra(); };
  $('quadro').onclick = (e) => { const b = e.target.closest('button'); if (b) { itens.find((i) => i[0] === b.dataset.id)[3]++; mostra(b.dataset.id); } };
  $('quadro-zera').onclick = zera;
  zera();
}

// Adega ERP: venda que baixa o estoque.
{
  const moeda = (n) => n.toLocaleString(L('pt-BR', 'en-US'), { style: 'currency', currency: 'BRL' });
  const PRODUTOS = [[L('Vinho tinto', 'Red wine'), 45, 6], [L('Cerveja lata', 'Canned beer'), 5, 24], [L('Gin', 'Gin'), 89, 3], [L('Água com gás', 'Sparkling water'), 4, 12]];
  let estoque, carrinho, caixa;
  const mostra = () => {
    const foco = document.activeElement?.dataset?.p;
    $('produtos').innerHTML = PRODUTOS.map(([nome, preco], n) => `<button type="button" data-p="${n}" ${estoque[n] - carrinho[n] ? '' : 'aria-disabled="true"'}><b>${nome}</b><span>${moeda(preco)}</span><span>${L('Estoque', 'Stock')} ${estoque[n]}</span>${carrinho[n] ? `<i>${carrinho[n]}</i>` : ''}</button>`).join('');
    if (foco) $('produtos').children[foco].focus({ preventScroll: true });
    const total = carrinho.reduce((s, q, n) => s + q * PRODUTOS[n][1], 0);
    $('pdv-total').innerHTML = `Total <b>${moeda(total)}</b>`;
    return total;
  };
  const zera = () => { estoque = PRODUTOS.map((p) => p[2]); carrinho = PRODUTOS.map(() => 0); caixa = 0; mostra(); $('pdv-saida').textContent = L('Toque nos produtos para colocar na venda.', 'Tap the products to add them to the sale.'); };
  $('produtos').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const n = +b.dataset.p;
    if (carrinho[n] < estoque[n]) carrinho[n]++; else $('pdv-saida').textContent = L(`Sem estoque de ${PRODUTOS[n][0]}.`, `${PRODUTOS[n][0]} is out of stock.`);
    mostra();
  };
  $('pdv-fecha').onclick = () => {
    const total = mostra(), pecas = carrinho.reduce((a, b) => a + b, 0);
    if (!pecas) { $('pdv-saida').textContent = L('Coloque pelo menos um produto na venda.', 'Add at least one product to the sale.'); return; }
    estoque = estoque.map((q, n) => q - carrinho[n]); carrinho = PRODUTOS.map(() => 0); caixa += total; mostra();
    $('pdv-saida').textContent = L(`Venda registrada. Estoque baixado e ${moeda(caixa)} no caixa.`, `Sale recorded. Stock updated and ${moeda(caixa)} in the register.`);
  };
  $('pdv-zera').onclick = zera;
  zera();
}

// Extração: o texto da página vira registro.
{
  const DADOS = [['1042', L('Escola 014', 'School 014'), L('Aberto', 'Open')], ['1039', L('Escola 008', 'School 008'), L('Em atendimento', 'In progress')], ['1036', L('Escola 019', 'School 019'), L('Resolvido', 'Resolved')], ['1031', L('Escola 052', 'School 052'), L('Resolvido', 'Resolved')]];
  const cru = ([a, b, c]) => `<div class="cru">&lt;td&gt;${a}&lt;/td&gt;&lt;td&gt; ${b}&amp;nbsp;&lt;/td&gt;&lt;td class="st"&gt;${c}</div>`;
  const limpo = ([a, b, c]) => `<div class="limpo"><b>${a}</b><span>${b}</span><span>${c}</span></div>`;
  let lidos = 0, relogio = 0;
  const botao = $('robo'), rotulo = botao.textContent;
  const mostra = () => {
    $('linhas').innerHTML = DADOS.map((d, i) => (i < lidos ? limpo(d) : cru(d))).join('');
    $('robo-saida').textContent = lidos === DADOS.length ? L('Pronto: 4 registros no banco', 'Done: 4 records in the database') : lidos ? L(`Lendo ${lidos} de 4`, `Reading ${lidos} of 4`) : L('4 linhas para ler', '4 rows to read');
  };
  botao.onclick = () => {
    if (relogio) return;
    if (lidos === DADOS.length) { lidos = 0; botao.textContent = rotulo; mostra(); return; }
    relogio = setInterval(() => {
      lidos++; mostra();
      if (lidos === DADOS.length) { clearInterval(relogio); relogio = 0; botao.textContent = L('Voltar ao início', 'Start over'); }
    }, calmo ? 60 : 480);
  };
  mostra();
}

// Bot de chamados: perguntas prontas, respostas fictícias.
{
  const FALAS = [
    [L('Chamado 1042', 'Ticket 1042'), L('Escola 014, sem internet. Aberto, aguardando o provedor.', 'School 014, no internet. Open, waiting for the provider.')],
    [L('Abertos agora', 'Open now'), L('3 chamados abertos: 1042, 1043 e 1044.', '3 open tickets: 1042, 1043 and 1044.')],
    [L('Quem pode usar?', 'Who can use it?'), L('Só usuários da lista autorizada. Os outros não recebem dados.', 'Only users on the authorized list. Anyone else gets no data.')],
  ];
  const caixa = $('conversa');
  const diz = (texto, meu) => { const p = document.createElement('p'); p.textContent = texto; if (meu) p.className = 'eu'; caixa.append(p); caixa.scrollTop = caixa.scrollHeight; };
  $('perguntas').innerHTML = FALAS.map((f, n) => `<button type="button" data-n="${n}">${f[0]}</button>`).join('');
  $('perguntas').onclick = (e) => { const b = e.target.closest('button'); if (b) { const f = FALAS[b.dataset.n]; diz(f[0], true); setTimeout(() => diz(f[1]), calmo ? 0 : 450); } };
  diz(L('Olá! Qual chamado você quer consultar?', 'Hi! Which ticket do you want to look up?'));
}

// Tecnologias: acende os projetos feitos com a escolhida.
{
  const P = [
    ['projectops', 'ProjectOps', 'React,TypeScript,Vite,PostgreSQL,Supabase,RLS'],
    ['hughes-web', 'Hughes Web', 'React,TypeScript,Vite,PostgreSQL,Supabase'],
    ['inventario', L('Inventário TI', 'IT Inventory'), 'React,TypeScript,PostgreSQL,Supabase,RLS,PWA'],
    ['adega', L('Adega ERP', 'Wine Shop ERP'), 'Next.js,TypeScript,PostgreSQL,Supabase,RLS'],
    ['extracao', L('Extração de dados', 'Data extraction'), 'Python,Playwright,Supabase'],
    ['bot', L('Bot de chamados', 'Ticket bot'), 'Python'],
    ['acionamento', L('Acionamento de Técnicos', 'Technician Dispatch'), 'React,TypeScript,Supabase'],
    ['lives', L('Painel de lives', 'Livestream panel'), 'React,Node.js,SQLite'],
    ['atlas', 'Project Atlas', 'Next.js,FastAPI,Supabase'],
    ['volei', L('Vôlei', 'Volleyball'), 'Godot'],
  ].map(([id, nome, t]) => [id, nome, t.split(',')]);
  const TECS = ['React', 'TypeScript', 'Next.js', 'Vite', 'Node.js', 'Python', 'FastAPI', 'Playwright', 'Supabase', 'PostgreSQL', 'RLS', 'SQLite', 'PWA', 'Godot'];
  $('tecs').innerHTML = TECS.map((t) => `<button type="button" data-v="${t}" aria-pressed="${t === 'Supabase'}">${t}</button>`).join('');
  $('acesos').innerHTML = P.map(([id, nome]) => `<a href="#${id}">${nome}</a>`).join('');
  const acende = (t) => {
    let q = 0;
    P.forEach(([, , ts], i) => { const on = ts.includes(t); q += on; $('acesos').children[i].classList.toggle('on', on); });
    $('tecs-saida').textContent = `${t}: ${q} ${q === 1 ? L('projeto', 'project') : L('projetos', 'projects')}`;
  };
  escolhe('tecs', acende);
  acende('Supabase');
}

// Monster Café: personagens.
{
  const M = [
    ['boo', 'Boo', L('o fantasma', 'the ghost'), L('Tímido. Pede desculpa por tudo.', 'Shy. Apologizes for everything.')],
    ['luna', 'Luna', L('a barista', 'the barista'), L('Fala rápido e se anima no meio da frase.', 'Talks fast and gets excited mid-sentence.')],
    ['boro', 'Boro', L('o padeiro', 'the baker'), L('Usa poucas palavras e oferece comida.', 'Uses few words and offers food.')],
    ['grimm', 'Grimm', L('o chef', 'the chef'), L('Curto e exato.', 'Brief and exact.')],
    ['mochi', 'Mochi', L('a geleia', 'the jelly'), L('Só faz perguntas.', 'Only asks questions.')],
    ['miso', 'Miso', L('o gato de três olhos', 'the three-eyed cat'), L('Fala pouco e quase sempre tem razão.', 'Says little and is almost always right.')],
  ];
  $('monstros').innerHTML = M.map(([id, nome], n) => `<button type="button" data-v="${n}" aria-pressed="${!n}" aria-label="${nome}"><img src="${raiz}assets/monster-cafe/${id}.webp" alt="" loading="lazy"></button>`).join('');
  const fala = (n) => { $('fala').innerHTML = `<b>${M[n][1]}, ${M[n][2]}.</b> ${M[n][3]}`; };
  escolhe('monstros', fala);
  fala(0);
}

// Vôlei: prévia em vídeo; o jogo só é baixado quando a pessoa clica.
const previa = $('previa');
let parado = calmo;
const olho = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting && !parado) previa.play().catch(() => {}); else previa.pause(); });
olho.observe(previa);
$('pausa').hidden = calmo;
$('pausa').onclick = () => {
  parado = !parado;
  if (parado) previa.pause(); else previa.play().catch(() => {});
  $('pausa').textContent = parado ? L('Tocar vídeo', 'Play video') : L('Pausar vídeo', 'Pause video');
};
let nivel = 'facil';
const joga = () => {
  olho.disconnect();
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
