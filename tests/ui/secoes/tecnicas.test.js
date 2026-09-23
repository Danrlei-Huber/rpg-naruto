import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/tecnicas.js';
import { novaFicha, novaTecnica } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'tecnicas'); assert.equal(titulo, 'Técnicas'); });

test('lista vazia mostra aviso e botão de adicionar', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /class="vazio"/);
  assert.match(html, /data-acao="add-tecnica"/);
});

test('cada técnica vira um cartão com todos os campos ligados por índice', () => {
  const f = novaFicha({ tecnicas: [novaTecnica({ nome: 'Tigre Diurno', tipo: 'taijutsu', rank: 'A' }), novaTecnica()] });
  const html = render(f, dados);
  for (const i of [0, 1]) {
    for (const c of ['nome', 'custo', 'dano', 'nivel', 'exigencias', 'aoUsar']) {
      assert.match(html, new RegExp(`data-bind="tecnicas\\.${i}\\.${c}"`), `${i}.${c}`);
    }
    assert.match(html, new RegExp(`<select[^>]*data-bind="tecnicas\\.${i}\\.tipo"`));
    assert.match(html, new RegExp(`<select[^>]*data-bind="tecnicas\\.${i}\\.rank"`));
  }
  assert.match(html, new RegExp(`data-acao="rm-tecnica" data-id="${f.tecnicas[0].id}"`));
  assert.match(html, /<option value="taijutsu" selected>Taijutsu<\/option>/);
  assert.match(html, /<option value="A" selected>A<\/option>/);
  assert.doesNotMatch(html, /class="vazio"/);
});

test('conteúdo do usuário é escapado', () => {
  const f = novaFicha({ tecnicas: [novaTecnica({ nome: '<script>alert(1)</script>', aoUsar: '<img src=x onerror=alert(1)>' })] });
  const html = render(f, dados);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;script&gt;/);
});
