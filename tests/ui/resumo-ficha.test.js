import test from 'node:test';
import assert from 'node:assert/strict';
import { novaFicha, novaTecnica } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import { rotuloFicha, subtituloFicha, contarTecnicas, ocupacaoInventario, badgeSecao } from '../../js/ui/resumo-ficha.js';

test('rotuloFicha: nome ou "Sem nome"', () => {
  assert.equal(rotuloFicha(novaFicha({ nome: '  Takashi ' })), 'Takashi');
  assert.equal(rotuloFicha(novaFicha()), 'Sem nome');
});

test('subtituloFicha: nível e nome da classe', () => {
  const f = novaFicha({ nivel: 3, classe: dados.CLASSES[0].id });
  assert.equal(subtituloFicha(f, dados), `Nível 3 · ${dados.CLASSES[0].nome}`);
});

test('subtituloFicha: sem classe usa o cargo; sem os dois, só o nível', () => {
  const f = novaFicha({ nivel: 2 });
  assert.equal(subtituloFicha(f, dados), 'Nível 2');
  f.perfil.cargo = 'Genin';
  assert.equal(subtituloFicha(f, dados), 'Nível 2 · Genin');
});

test('contarTecnicas', () => {
  const f = novaFicha();
  assert.equal(contarTecnicas(f), 0);
  f.tecnicas = [novaTecnica(), novaTecnica()];
  assert.equal(contarTecnicas(f), 2);
});

test('ocupacaoInventario conta espaços preenchidos (ignora brancos)', () => {
  const f = novaFicha();
  assert.deepEqual(ocupacaoInventario(f), { ocupados: 0, total: 14 });
  f.inventario.costas[0] = 'Kunai';
  f.inventario.cintura[1] = '   ';
  f.inventario.pernas[1] = 'Pergaminho';
  assert.deepEqual(ocupacaoInventario(f), { ocupados: 2, total: 14 });
});

test('badgeSecao: técnicas e inventário; vazio nas outras', () => {
  const f = novaFicha();
  f.tecnicas = [novaTecnica()];
  f.inventario.costas[0] = 'Kunai';
  assert.equal(badgeSecao('tecnicas', f), '1');
  assert.equal(badgeSecao('inventario', f), '1/14');
  assert.equal(badgeSecao('ficha', f), '');
});

test('badgeSecao: técnicas zeradas não mostram badge', () => {
  assert.equal(badgeSecao('tecnicas', novaFicha()), '');
});

test('nomeClasse: nome da classe ou "Sem classe"', async () => {
  const { nomeClasse } = await import('../../js/ui/resumo-ficha.js');
  assert.equal(nomeClasse(novaFicha({ classe: dados.CLASSES[1].id }), dados), dados.CLASSES[1].nome);
  assert.equal(nomeClasse(novaFicha(), dados), 'Sem classe');
  assert.equal(nomeClasse(novaFicha({ classe: 'inexistente' }), dados), 'Sem classe');
});
