import test from 'node:test';
import assert from 'node:assert/strict';
import { ESTADOS_NEGATIVOS, estaSaudavel, alternarEstado, obterEstado } from '../../js/data/estados.js';
import { novaFicha, migrar } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import { render } from '../../js/ui/secoes/ficha.js';

test('estados negativos são os prejudiciais do sistema', () => {
  assert.deepEqual([...ESTADOS_NEGATIVOS].sort(),
    ['cegueira', 'estrategia-falha', 'exausto', 'exposto', 'fragilizado', 'quebrado', 'sangrando']);
  assert.notEqual(obterEstado('saudavel').efeito, '—');
});

test('Saudável vale sem estados negativos, mesmo com positivos', () => {
  assert.equal(estaSaudavel([]), true);
  assert.equal(estaSaudavel(['fortalecido', 'preservado']), true);
  assert.equal(estaSaudavel(['fortalecido', 'sangrando']), false);
});

test('marcar Saudável limpa só os negativos; Saudável nunca é guardado', () => {
  assert.deepEqual(alternarEstado(['sangrando', 'fortalecido', 'exausto'], 'saudavel', true), ['fortalecido']);
  assert.deepEqual(alternarEstado(['saudavel'], 'sangrando', true), ['sangrando']);
  assert.deepEqual(alternarEstado(['sangrando'], 'sangrando', false), []);
  assert.deepEqual(alternarEstado(['fortalecido'], 'saudavel', false), ['fortalecido']);
});

test('ficha nova aparece Saudável (marcado e travado); com negativo, desmarcado e clicável', () => {
  let html = render(novaFicha(), dados);
  assert.match(html, /data-estado="saudavel" checked disabled/);
  html = render(novaFicha({ estados: ['cegueira'] }), dados);
  assert.match(html, /data-estado="saudavel">/);
  assert.match(html, /estado estado--negativo"[^>]*>\s*<input type="checkbox" class="estado__caixa" data-estado="cegueira" checked/);
});

test('fichas antigas com "saudavel" guardado são limpas na importação', () => {
  assert.deepEqual(migrar({ versao: 1, nome: 'a', atributos: {}, estados: ['saudavel', 'exposto'] }).estados, ['exposto']);
});

test('todo estado tem resumo curto para o cartão', () => {
  for (const id of ['saudavel', ...ESTADOS_NEGATIVOS, 'fortalecido', 'confiante']) {
    const r = obterEstado(id).resumo;
    assert.ok(r && r.length <= 45, `${id}: ${r}`);
  }
});
