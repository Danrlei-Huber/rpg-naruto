import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('index.html referencia app.js como módulo com caminho relativo', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<script type="module" src="\.\/js\/app\.js"><\/script>/);
  assert.match(html, /<main id="conteudo"[^>]*>/);
  assert.match(html, /<dialog id="dialogo">/);
  assert.doesNotMatch(html, /src="\/|href="\//, 'caminhos absolutos quebram no GitHub Pages');
});

test('index.html tem metadados Open Graph para preview em Discord e redes', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<meta name="description" content="[^"]{20,}">/);
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, /<meta property="og:description" content="[^"]{20,}">/);
  assert.match(html, /<meta property="og:type" content="website">/);
  assert.match(html, /<meta property="og:url" content="https:\/\/danrlei-huber\.github\.io\/rpg-naruto\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/danrlei-huber\.github\.io\/rpg-naruto\/assets\/og-image\.png">/);
  assert.match(html, /<meta property="og:image:width" content="1200">/);
  assert.match(html, /<meta property="og:image:height" content="630">/);
  assert.match(html, /<meta property="og:locale" content="pt_BR">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(html, /<meta name="theme-color" content="#f28c28">/);
});

test('a imagem de capa existe e é um PNG', async () => {
  const png = await readFile(new URL('../assets/og-image.png', import.meta.url));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
});
