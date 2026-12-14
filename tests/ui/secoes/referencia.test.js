import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render, normalizar, SECOES_REFERENCIA } from '../../../js/ui/secoes/referencia.js';
import { render as renderFicha } from '../../../js/ui/secoes/ficha.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';
import { MODELOS_CRIACAO, REGRAS_MESA } from '../../../js/data/regras.js';

const rx = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const html = render(novaFicha(), dados);

test('referência: identidade', () => { assert.equal(id, 'referencia'); assert.equal(titulo, 'Referência'); });

test('sete seções na ordem combinada, cada uma com âncora, link no índice e botão de copiar link', () => {
  assert.deepEqual(SECOES_REFERENCIA.map((s) => s.id), ['combate', 'estados', 'criacao', 'itens', 'personagem', 'mundo', 'mesa']);
  let ultimo = -1;
  for (const s of SECOES_REFERENCIA) {
    const pos = html.indexOf(`id="ref-${s.id}"`);
    assert.ok(pos > ultimo, `ordem: ${s.id}`);
    ultimo = pos;
    assert.match(html, new RegExp(`href="#referencia/${s.id}"`));
    assert.match(html, new RegExp(`data-acao="copiar-link" data-sec="${s.id}"`));
  }
});

test('conteúdo: estados, materiais, armas, classes, vilas, clãs, modelos e regras da mesa', () => {
  for (const e of dados.ESTADOS) { assert.match(html, rx(e.nome), e.id); assert.match(html, rx(e.condicao), e.id); }
  for (const m of dados.MATERIAIS) assert.match(html, rx(m.nome), m.nome);
  for (const r of dados.RANKS_MATERIAL) assert.match(html, new RegExp(`data-acao="filtrar-rank" data-rank="${r}"`));
  for (const a of dados.ARMAS_BASICAS) assert.match(html, rx(a.nome));
  for (const c of dados.CLASSES) assert.match(html, rx(c.nome));
  for (const v of dados.VILAS) { assert.match(html, rx(v.nome)); assert.match(html, new RegExp(`#e-${v.id}"`)); }
  for (const c of dados.CLAS) assert.match(html, rx(c.nome), c.id);
  for (const m of MODELOS_CRIACAO) assert.match(html, rx(m.campos[0][1]));
  assert.equal(REGRAS_MESA.length, 6);
  assert.match(html, /Iniciativa/);
  assert.match(html, /750 mil pessoas/);
  assert.match(html, /id="ref-busca" type="search"/);
  assert.match(html, /data-acao="imprimir-referencia"/);
  assert.doesNotMatch(html, /data-bind=/);
});

test('busca ignora acentos e maiúsculas; itens trazem texto normalizado', () => {
  assert.equal(normalizar('Estratégia FALHA'), 'estrategia falha');
  assert.equal(normalizar('Seinarukesshō'), 'seinarukessho');
  assert.match(html, /data-busca="[^"]*estrategia falha/);
  assert.doesNotMatch(html, /data-busca="[^"]*[A-ZÀ-ÖØ-öø-ÿ]/);
});

test('a Ficha leva para as regras dos estados', () => {
  assert.match(renderFicha(novaFicha(), dados), /href="#referencia\/estados"/);
});
