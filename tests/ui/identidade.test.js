import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emblema, retrato, vilaDoPersonagem } from '../../js/ui/icones.js';
import { calcularRecorte } from '../../js/core/retrato.js';
import { novaFicha, migrar, retratoValido, RETRATO_MAX_CARACTERES } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import { obterVila } from '../../js/data/vilas.js';
import * as ficha from '../../js/ui/secoes/ficha.js';
import * as perfil from '../../js/ui/secoes/perfil.js';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('calcularRecorte: quadrado central', () => {
  assert.deepEqual(calcularRecorte(400, 200), { sx: 100, sy: 0, lado: 200 });
  assert.deepEqual(calcularRecorte(300, 500), { sx: 0, sy: 100, lado: 300 });
  assert.deepEqual(calcularRecorte(256, 256), { sx: 0, sy: 0, lado: 256 });
});

test('retratoValido aceita só data URL de imagem raster com tamanho limitado', () => {
  assert.ok(retratoValido(PNG));
  assert.ok(retratoValido('data:image/webp;base64,UklGRg=='));
  assert.ok(!retratoValido(''));
  assert.ok(!retratoValido('javascript:alert(1)'));
  assert.ok(!retratoValido('data:image/svg+xml;base64,PHN2Zz4='));
  assert.ok(!retratoValido('https://exemplo.com/a.png'));
  assert.ok(!retratoValido(`data:image/png;base64,${'A'.repeat(RETRATO_MAX_CARACTERES)}`));
});

test('migrar descarta retrato inválido e mantém o válido; fichas antigas ganham retrato vazio', () => {
  assert.equal(novaFicha().perfil.retrato, '');
  assert.equal(migrar({ versao: 1, nome: 'a', atributos: {} }).perfil.retrato, '');
  assert.equal(migrar({ versao: 1, nome: 'a', atributos: {}, perfil: { retrato: 'javascript:x' } }).perfil.retrato, '');
  assert.equal(migrar({ versao: 1, nome: 'a', atributos: {}, perfil: { retrato: PNG } }).perfil.retrato, PNG);
});

test('toda vila tem cor e emblema no sprite', () => {
  const sprite = readFileSync(new URL('../../assets/emblemas.svg', import.meta.url), 'utf8');
  for (const v of dados.VILAS) {
    assert.match(v.cor, /^#[0-9a-f]{6}$/i, v.id);
    assert.match(sprite, new RegExp(`<symbol id="e-${v.id}"`), v.id);
    assert.match(emblema(v), new RegExp(`emblemas\\.svg#e-${v.id}"`));
  }
  assert.equal(emblema(undefined), '');
});

test('vilaDoPersonagem usa a vila atual e cai para a de origem', () => {
  const f = novaFicha();
  assert.equal(vilaDoPersonagem(f), undefined);
  f.perfil.vilaOrigem = 'kiri';
  assert.equal(vilaDoPersonagem(f).id, 'kiri');
  f.perfil.vilaAtual = 'suna';
  assert.equal(vilaDoPersonagem(f).id, 'suna');
});

test('retrato: imagem escapada quando existe, silhueta na cor da vila quando não', () => {
  assert.match(retrato(PNG, null), /<img class="retrato" src="data:image\/png/);
  assert.match(retrato('', obterVila('kumo')), /retrato--silhueta" style="--cor-vila:#e3c33a"/);
  assert.match(retrato('', null), /#i-silhueta"/);
  assert.doesNotMatch(retrato('"><script>', null), /<script>/);
});

test('ficha mostra retrato e emblema; perfil tem envio e remoção de retrato', () => {
  const f = novaFicha();
  f.perfil.vilaAtual = 'konoha';
  const h = ficha.render(f, dados);
  assert.match(h, /retrato--silhueta/);
  assert.match(h, /#e-konoha"/);
  let p = perfil.render(f, dados);
  assert.match(p, /type="file" accept="image\/\*" data-acao="enviar-retrato"/);
  assert.doesNotMatch(p, /remover-retrato/);
  f.perfil.retrato = PNG;
  p = perfil.render(f, dados);
  assert.match(p, /data-acao="remover-retrato"/);
  assert.match(p, /<img class="retrato retrato--perfil"/);
});
