import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAS, CLA_LIVRE, obterCla, clasDaVila } from '../../js/data/clas.js';
import { VILAS } from '../../js/data/vilas.js';
import { RANKS } from '../../js/data/ranks.js';
import { dados } from '../../js/data/index.js';

const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
const TIPOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'arma'];

test('há 49 clãs com ids únicos e vila existente', () => {
  assert.equal(CLAS.length, 49);
  assert.equal(new Set(CLAS.map((c) => c.id)).size, 49);
  const vilas = new Set(VILAS.map((v) => v.id));
  for (const c of CLAS) assert.ok(vilas.has(c.vila), `${c.id} aponta para vila inexistente: ${c.vila}`);
});

test('contagem de clãs por vila bate com clas.txt', () => {
  const esperado = { konoha: 10, suna: 5, kumo: 5, iwa: 5, kiri: 7, janguru: 7, tani: 5, ame: 5 };
  for (const [vila, n] of Object.entries(esperado)) assert.equal(clasDaVila(vila).length, n, vila);
});

test('bônus e técnicas têm formato válido', () => {
  for (const c of CLAS) {
    if (c.bonus?.atributos) {
      for (const [a, v] of Object.entries(c.bonus.atributos)) {
        assert.ok(ATRIBUTOS.includes(a), `${c.id}: atributo ${a}`);
        assert.equal(typeof v, 'number');
      }
    }
    if (c.bonus?.recursos) {
      for (const r of Object.keys(c.bonus.recursos)) assert.ok(['vida', 'chakra', 'estamina'].includes(r), `${c.id}: ${r}`);
    }
    for (const t of c.tecnicas ?? []) {
      assert.ok(TIPOS.includes(t.tipo), `${c.id}: tipo ${t.tipo}`);
      assert.ok(RANKS.includes(t.rank), `${c.id}: rank ${t.rank}`);
      assert.equal(typeof t.nome, 'string');
      assert.equal(typeof t.nivel, 'number');
    }
  }
});

test('Senju tem bônus passivos; Inuzuka tem técnica inicial', () => {
  assert.deepEqual(obterCla('senju').bonus, {
    atributos: { vigor: 2, ninjutsu: 2, taijutsu: 2 }, recursos: { chakra: 10 },
  });
  const inu = obterCla('inuzuka');
  assert.equal(inu.tecnicas.length, 1);
  assert.equal(inu.tecnicas[0].nome, 'Ataque Giratório Inuzuka');
  assert.equal(inu.tecnicas[0].tipo, 'taijutsu');
  assert.equal(inu.tecnicas[0].custo, '1 de Estamina');
});

test('CLA_LIVRE existe e não está na lista', () => {
  assert.equal(CLA_LIVRE.id, 'outro');
  assert.equal(obterCla('outro'), CLA_LIVRE);
  assert.ok(!CLAS.includes(CLA_LIVRE));
});

test('índice de dados reexporta tudo', () => {
  assert.deepEqual(Object.keys(dados).sort(),
    ['CLASSES', 'CLAS', 'CLA_LIVRE', 'ELEMENTOS', 'ESTADOS', 'MATERIAIS', 'RANKS_MATERIAL', 'ARMAS_BASICAS', 'RANKS', 'VILAS'].sort());
});
