import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.cwd());
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const mustExist = (p) => assert.ok(fs.existsSync(path.join(root, p)), `${p} must exist`);

for (const p of ['index.html','en/index.html','en/projectops.html','en/inventario-ti.html','en/hughes-web.html']) mustExist(p);

const pt = read('index.html');
for (const needle of ['AI-Assisted Engineering','Claude','GPT / Codex','Gemini','Antigravity','ProjectOps Control Center','href="en/index.html"']) {
  assert.ok(pt.includes(needle), `Portuguese home missing: ${needle}`);
}

const en = read('en/index.html');
assert.ok(en.includes('<html lang="en">'), 'English home must declare lang=en');
for (const needle of ['AI-Assisted Engineering','ProjectOps Control Center','href="projectops.html"','href="inventario-ti.html"','href="hughes-web.html"','href="../index.html"']) {
  assert.ok(en.includes(needle), `English home missing: ${needle}`);
}

const equivalents = {
  'en/projectops.html':'../projectops.html',
  'en/inventario-ti.html':'../inventario-ti.html',
  'en/hughes-web.html':'../hughes-web.html',
};
for (const [p,equivalent] of Object.entries(equivalents)) {
  const html = read(p);
  assert.ok(html.includes('<html lang="en">'), `${p} must declare lang=en`);
  assert.ok(html.includes('href="../styles.css'), `${p} must use shared root stylesheet`);
  assert.ok(html.includes(`href="${equivalent}"`), `${p} must link to Portuguese equivalent`);
  assert.ok(html.includes('href="index.html"'), `${p} must link back to English portfolio`);
}

// Jogos: páginas próprias em PT e EN, ligadas à página inicial e entre si.
for (const jogo of ['baralho-da-turma.html', 'monster-cafe.html']) {
  mustExist(jogo);
  mustExist(`en/${jogo}`);
  const [ptJogo, enJogo] = [read(jogo), read(`en/${jogo}`)];
  assert.ok(pt.includes(`href="${jogo}"`), `Portuguese home must link to ${jogo}`);
  assert.ok(en.includes(`href="${jogo}"`), `English home must link to ${jogo}`);
  assert.ok(ptJogo.includes('<html lang="pt-BR">') && ptJogo.includes(`href="en/${jogo}"`), `${jogo} must link to English equivalent`);
  assert.ok(enJogo.includes('<html lang="en">') && enJogo.includes(`href="../${jogo}"`), `en/${jogo} must link to Portuguese equivalent`);
}
assert.ok(pt.includes('id="jogos"') && en.includes('id="games"'), 'both homes must have the games section');

// Todo link, imagem, vídeo e âncora local das páginas precisa existir.
const pages = ['', 'en/'].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith('.html')).map((f) => d + f));
for (const p of pages) {
  for (const [, url] of read(p).matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:)/.test(url)) continue;
    const [file, anchor] = url.split('#');
    const target = file ? path.posix.join(path.posix.dirname(p), file.split('?')[0]) : p;
    mustExist(target);
    if (anchor) assert.ok(read(target).includes(`id="${anchor}"`), `${p}: missing anchor ${url}`);
  }
}

// O script da página inicial depende destes elementos nas duas línguas.
for (const [, id] of read('home.js').matchAll(/\$\('([^']+)'\)/g)) {
  for (const [name, html] of [['PT', pt], ['EN', en]]) assert.ok(html.includes(`id="${id}"`), `${name} home missing #${id} used by home.js`);
}

// Vôlei: os tamanhos usados na barra de carga acompanham os arquivos.
const volei = read('jogos/volei/index.html');
const total = ['motor.bin', 'jogo.bin'].reduce((n, f) => n + fs.statSync(path.join(root, 'jogos/volei', f)).size, 0);
assert.ok(volei.includes(`const TOTAL = ${total};`), `volei: TOTAL must be ${total}`);

console.log('portfolio structure: PASS');
