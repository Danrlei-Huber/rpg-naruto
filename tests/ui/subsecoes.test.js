import test from 'node:test';
import assert from 'node:assert/strict';
import { novaFicha } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import * as ficha from '../../js/ui/secoes/ficha.js';
import * as perfil from '../../js/ui/secoes/perfil.js';
import * as inventario from '../../js/ui/secoes/inventario.js';
import * as progresso from '../../js/ui/secoes/progresso.js';
import * as tecnicas from '../../js/ui/secoes/tecnicas.js';
import * as diario from '../../js/ui/secoes/diario.js';
import * as referencia from '../../js/ui/secoes/referencia.js';

const ESPERADO = {
  ficha: ['atributos', 'recursos', 'estado'],
  perfil: ['retrato', 'perfil', 'cla'],
  inventario: ['costas', 'cintura', 'pernas'],
  progresso: ['missoes', 'elementos', 'invocacoes', 'bijuu', 'habilidades'],
  referencia: ['combate', 'estados', 'criacao', 'itens', 'personagem', 'mundo', 'mesa'],
};

test('subseções declaradas por seção', () => {
  for (const s of [ficha, perfil, inventario, progresso, referencia]) {
    assert.deepEqual(s.subsecoes.map((x) => x.id), ESPERADO[s.id], s.id);
    for (const x of s.subsecoes) assert.ok(x.titulo, `${s.id}/${x.id} sem título`);
  }
  assert.equal(tecnicas.subsecoes, undefined);
  assert.equal(diario.subsecoes, undefined);
});

test('toda subseção declarada tem âncora data-subsecao no HTML renderizado', () => {
  for (const s of [ficha, perfil, inventario, progresso, referencia]) {
    const html = s.render(novaFicha(), dados);
    for (const x of s.subsecoes) {
      const n = html.split(`data-subsecao="${x.id}"`).length - 1;
      assert.equal(n, 1, `${s.id}/${x.id}: ${n} âncoras`);
    }
  }
});
