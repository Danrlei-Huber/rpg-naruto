import test from 'node:test';
import assert from 'node:assert/strict';
import { escapar, opcoes } from '../../js/ui/html.js';

test('escapar neutraliza HTML', () => {
  assert.equal(escapar('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(escapar("O'Neil & Cia"), 'O&#39;Neil &amp; Cia');
  assert.equal(escapar(null), '');
  assert.equal(escapar(undefined), '');
  assert.equal(escapar(42), '42');
});

test('opcoes gera <option> com selecionado e opção vazia', () => {
  const lista = [{ id: 'a', nome: 'Alfa' }, { id: 'b', nome: 'B<eta>' }];
  const html = opcoes(lista, 'b', { vazio: '— escolha —' });
  assert.equal(html,
    '<option value="">— escolha —</option>'
    + '<option value="a">Alfa</option>'
    + '<option value="b" selected>B&lt;eta&gt;</option>');
});

test('opcoes aceita outras chaves de valor/rótulo', () => {
  const html = opcoes([{ rank: 'S', texto: 'Rank S' }], 'S', { valor: 'rank', rotulo: 'texto' });
  assert.equal(html, '<option value="S" selected>Rank S</option>');
});
