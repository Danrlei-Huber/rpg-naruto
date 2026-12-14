import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { efeitoRolagem, tipoDeEfeito, ROTULOS_RESULTADO } from '../../js/ui/efeitos.js';
import { novaFicha, novaTecnica, migrar } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import * as tecnicas from '../../js/ui/secoes/tecnicas.js';

const sprite = readFileSync(new URL('../../assets/efeitos.svg', import.meta.url), 'utf8');

test('tipoDeEfeito: crítico tem prioridade sobre sucesso/falha', () => {
  assert.equal(tipoDeEfeito({ sucesso: true, critico: null }), 'sucesso');
  assert.equal(tipoDeEfeito({ sucesso: false, critico: null }), 'falha');
  assert.equal(tipoDeEfeito({ sucesso: true, critico: 'positivo' }), 'critico-positivo');
  assert.equal(tipoDeEfeito({ sucesso: false, critico: 'negativo' }), 'critico-negativo');
});

test('cada efeito é decorativo, tem rótulo e só usa camadas que existem no sprite', () => {
  for (const r of [{ sucesso: true }, { sucesso: false }, { sucesso: true, critico: 'positivo' }, { sucesso: false, critico: 'negativo' }]) {
    const html = efeitoRolagem(r);
    assert.match(html, /aria-hidden="true"/);
    assert.ok(ROTULOS_RESULTADO[tipoDeEfeito(r)]);
    const camadas = [...html.matchAll(/efeitos\.svg#([\w-]+)/g)].map((m) => m[1]);
    assert.ok(camadas.length >= 2);
    for (const c of camadas) assert.match(sprite, new RegExp(`<symbol id="${c}"`), c);
  }
});

test('técnica: campo elemento opcional, saneado na importação', () => {
  assert.equal(novaTecnica().elemento, '');
  const f = migrar({ versao: 1, nome: 'a', atributos: {}, tecnicas: [{ nome: 'x', elemento: 'katon' }, { nome: 'y', elemento: 'lava' }, { nome: 'z' }] });
  assert.deepEqual(f.tecnicas.map((t) => t.elemento), ['katon', '', '']);
});

test('cartão de técnica mostra ícone do elemento (ou do tipo) e o seletor de elemento', () => {
  const f = novaFicha();
  f.tecnicas = [novaTecnica({ tipo: 'ninjutsu', elemento: 'suiton' }), novaTecnica({ tipo: 'arma' })];
  const html = tecnicas.render(f, dados);
  assert.match(html, /tecnica__icone--suiton/);
  assert.match(html, /tecnica__icone--arma/);
  assert.match(html, /data-bind="tecnicas\.0\.elemento"/);
  assert.match(html, /<option value="suiton" selected>/);
});
