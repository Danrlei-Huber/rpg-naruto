import test from 'node:test';
import assert from 'node:assert/strict';
import {
  modificadorDeEstado, vantagemDeEstado, aplicarClasse, aplicarBonusDoCla, adicionarTecnicasDoCla, limitar,
  normalizarRecursos,
} from '../../js/core/rules.js';
import { novaFicha } from '../../js/core/schema.js';

test('modificadorDeEstado soma +3 por estado que penaliza o atributo', () => {
  assert.deepEqual(modificadorDeEstado('genjutsu', []), { total: 0, estados: [] });
  assert.deepEqual(modificadorDeEstado('genjutsu', ['quebrado']), { total: 3, estados: ['quebrado'] });
  assert.deepEqual(modificadorDeEstado('taijutsu', ['fragilizado', 'cegueira']), { total: 3, estados: ['fragilizado'] });
  assert.deepEqual(modificadorDeEstado('vigor', ['fragilizado', 'cegueira', 'quebrado']), { total: 0, estados: [] });
  assert.deepEqual(modificadorDeEstado('ninjutsu', ['id-inexistente']), { total: 0, estados: [] });
});

test('vantagemDeEstado: confiante = vantagem, cegueira = desvantagem, ambos se anulam', () => {
  assert.equal(vantagemDeEstado([]), 'nenhum');
  assert.equal(vantagemDeEstado(['confiante']), 'vantagem');
  assert.equal(vantagemDeEstado(['cegueira', 'sangrando']), 'desvantagem');
  assert.equal(vantagemDeEstado(['confiante', 'cegueira']), 'nenhum');
  assert.equal(vantagemDeEstado(['preservado']), 'nenhum');
  assert.equal(vantagemDeEstado(['exposto']), 'nenhum');
});

test('vantagemDeEstado: Estratégia Forte + Fortalecido + Preservado dão Confiante', () => {
  assert.equal(vantagemDeEstado(['estrategia-forte', 'fortalecido', 'preservado']), 'vantagem');
  assert.equal(vantagemDeEstado(['estrategia-forte', 'fortalecido']), 'nenhum');
});

test('aplicarClasse preenche atributos, recursos e ataque básico e não muta a entrada', () => {
  const original = novaFicha();
  const f = aplicarClasse(original, 'iniciado-genjutsu');
  assert.equal(f.classe, 'iniciado-genjutsu');
  assert.equal(f.atributos.genjutsu, 4);
  assert.equal(f.atributos.taijutsu, 1);
  assert.deepEqual(f.recursos.chakra, { atual: 5, max: 5 });
  assert.deepEqual(f.recursos.vida, { atual: 3, max: 3 });
  assert.equal(f.ataqueBasico, 1);
  assert.equal(original.classe, '');
  assert.equal(original.atributos.genjutsu, 1);
});

test('aplicarClasse lança para classe desconhecida', () => {
  assert.throws(() => aplicarClasse(novaFicha(), 'ninja-lendario'), /Classe desconhecida/);
});

test('aplicarBonusDoCla soma atributos (sem teto) e recursos em max e atual', () => {
  const base = novaFicha();
  base.atributos.vigor = 19;
  base.recursos.chakra = { atual: 2, max: 3 };
  const f = aplicarBonusDoCla(base, 'senju');
  assert.equal(f.atributos.vigor, 21);
  assert.equal(f.atributos.ninjutsu, 3);
  assert.equal(f.atributos.taijutsu, 3);
  assert.deepEqual(f.recursos.chakra, { atual: 12, max: 13 });
  assert.equal(base.atributos.vigor, 19);
});

test('aplicarBonusDoCla em clã sem bônus devolve cópia igual', () => {
  const base = novaFicha();
  const f = aplicarBonusDoCla(base, 'uchiha');
  assert.deepEqual(f, base);
  assert.notEqual(f, base);
});

test('adicionarTecnicasDoCla acrescenta cópias com id novo', () => {
  const base = novaFicha();
  const f = adicionarTecnicasDoCla(base, 'inuzuka');
  assert.equal(f.tecnicas.length, 1);
  assert.equal(f.tecnicas[0].nome, 'Ataque Giratório Inuzuka');
  assert.match(f.tecnicas[0].id, /^t_/);
  assert.equal(base.tecnicas.length, 0);
  const g = adicionarTecnicasDoCla(f, 'inuzuka');
  assert.equal(g.tecnicas.length, 2);
  assert.notEqual(g.tecnicas[0].id, g.tecnicas[1].id);
});

test('adicionarTecnicasDoCla em clã sem técnicas ou inexistente não muda nada', () => {
  const base = novaFicha();
  assert.equal(adicionarTecnicasDoCla(base, 'uchiha').tecnicas.length, 0);
  assert.equal(adicionarTecnicasDoCla(base, 'nao-existe').tecnicas.length, 0);
});

test('limitar', () => {
  assert.equal(limitar(25, 0, 20), 20);
  assert.equal(limitar(-1, 0, 20), 0);
  assert.equal(limitar(7, 0, 20), 7);
});

test('normalizarRecursos rebaixa atual quando max diminui e impede negativos', () => {
  const base = novaFicha();
  base.recursos.vida = { atual: 9, max: 4 };
  base.recursos.chakra = { atual: -2, max: 3 };
  base.recursos.estamina = { atual: 1, max: -5 };
  const f = normalizarRecursos(base);
  assert.deepEqual(f.recursos.vida, { atual: 4, max: 4 });
  assert.deepEqual(f.recursos.chakra, { atual: 0, max: 3 });
  assert.deepEqual(f.recursos.estamina, { atual: 0, max: 0 });
  assert.equal(base.recursos.vida.atual, 9);
});
