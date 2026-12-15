import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/ficha.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade da seção', () => {
  assert.equal(id, 'ficha');
  assert.equal(titulo, 'Ficha');
});

test('render tem campos ligados para nome, nível, classe, 7 atributos, 3 recursos, ataque básico', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /data-bind="nome"/);
  assert.match(html, /data-bind="nivel"/);
  assert.match(html, /<select[^>]*data-bind="classe"/);
  for (const a of ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor']) {
    assert.match(html, new RegExp(`data-bind="atributos\\.${a}"`), a);
    assert.doesNotMatch(html, new RegExp(`data-bind="atributos\\.${a}"[^>]*max=`), a);
    assert.match(html, new RegExp(`data-acao="rolar" data-atributo="${a}"`), a);
  }
  for (const r of ['vida', 'chakra', 'estamina']) {
    assert.match(html, new RegExp(`data-bind="recursos\\.${r}\\.atual"`), r);
    assert.match(html, new RegExp(`data-bind="recursos\\.${r}\\.max"`), r);
    assert.match(html, new RegExp(`data-acao="rec-menos" data-recurso="${r}"`), r);
  }
  assert.match(html, /data-bind="ataqueBasico"/);
});

test('render lista os 15 estados como checkboxes, marcando os ativos', () => {
  const f = novaFicha({ estados: ['sangrando'] });
  const html = render(f, dados);
  assert.equal((html.match(/data-estado="/g) ?? []).length, 15);
  assert.match(html, /data-estado="sangrando" checked/);
  assert.doesNotMatch(html, /data-estado="exausto" checked/);
});

test('render escapa o nome do personagem e mostra opções de classe', () => {
  const f = novaFicha({ nome: '<b>x</b>' });
  const html = render(f, dados);
  assert.doesNotMatch(html, /<b>x<\/b>/);
  assert.match(html, /Iniciado em Taijutsu/);
});

test('barra de recurso reflete a proporção atual/max', () => {
  const f = novaFicha();
  f.recursos.vida = { atual: 2, max: 8 };
  assert.match(render(f, dados), /barra--vida[\s\S]*?style="width:25%"/);
});
