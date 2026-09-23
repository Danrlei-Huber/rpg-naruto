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
