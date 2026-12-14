import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHEMA_VERSAO, ATRIBUTOS, RECURSOS, TIPOS_TECNICA, gerarId, novaFicha, novaTecnica, validar, migrar,
  ROTULOS_ATRIBUTO, ROTULOS_RECURSO, ROTULOS_TIPO_TECNICA,
} from '../../js/core/schema.js';

test('novaFicha devolve o modelo padrão da versão atual', () => {
  const f = novaFicha();
  assert.equal(f.versao, SCHEMA_VERSAO);
  assert.match(f.id, /^f_[a-z0-9]{6,}$/);
  assert.equal(f.nome, '');
  assert.equal(f.nivel, 1);
  assert.equal(f.classe, '');
  assert.deepEqual(Object.keys(f.atributos), ATRIBUTOS);
  for (const a of ATRIBUTOS) assert.equal(f.atributos[a], 1);
  assert.deepEqual(Object.keys(f.recursos), RECURSOS);
  assert.deepEqual(f.recursos.vida, { atual: 5, max: 5 });
  assert.deepEqual(f.recursos.chakra, { atual: 1, max: 1 });
  assert.deepEqual(f.recursos.estamina, { atual: 1, max: 1 });
  assert.equal(f.ataqueBasico, 1);
  assert.deepEqual(f.estados, []);
  assert.deepEqual(f.elementos, { suiton: false, doton: false, katon: false, futon: false, raiton: false, senjutsu: false });
  assert.deepEqual(f.missoes, { S: 0, A: 0, B: 0, C: 0, D: 0 });
  assert.equal(f.inventario.ryous, 0);
  assert.equal(f.inventario.costas.length, 8);
  assert.equal(f.inventario.cintura.length, 4);
  assert.equal(f.inventario.pernas.length, 2);
  assert.deepEqual(f.tecnicas, []);
  assert.equal(f.diario, '');
  assert.equal(f.perfil.cla, '');
  assert.ok(!Number.isNaN(Date.parse(f.criadoEm)));
});

test('novaFicha aceita sobrescrita e gera ids diferentes', () => {
  const a = novaFicha({ nome: 'Kaito' });
  const b = novaFicha();
  assert.equal(a.nome, 'Kaito');
  assert.notEqual(a.id, b.id);
});

test('duas fichas novas não compartilham objetos internos', () => {
  const a = novaFicha();
  const b = novaFicha();
  a.inventario.costas[0] = 'kunai';
  assert.equal(b.inventario.costas[0], '');
});

test('novaTecnica tem os campos do sistema', () => {
  const t = novaTecnica({ nome: 'Tigre Diurno', tipo: 'taijutsu' });
  assert.match(t.id, /^t_/);
  assert.deepEqual(Object.keys(t).sort(),
    ['aoUsar', 'custo', 'dano', 'elemento', 'exigencias', 'id', 'nivel', 'nome', 'rank', 'tipo'].sort());
  assert.equal(t.tipo, 'taijutsu');
  assert.equal(t.nivel, 1);
  assert.equal(t.rank, 'D');
  assert.ok(TIPOS_TECNICA.includes(t.tipo));
});

test('gerarId usa o prefixo', () => {
  assert.match(gerarId('x'), /^x_/);
});

test('validar aceita ficha nova e rejeita lixo', () => {
  assert.deepEqual(validar(novaFicha()), { ok: true });
  assert.equal(validar(null).ok, false);
  assert.equal(validar('texto').ok, false);
  assert.equal(validar({}).ok, false);
  assert.equal(validar({ versao: 'um', nome: '', atributos: {} }).ok, false);
  assert.equal(validar({ versao: 1, nome: 3, atributos: {} }).ok, false);
  assert.equal(validar({ versao: 1, nome: 'ok', atributos: null }).ok, false);
  assert.match(validar({}).erro, /versao/);
});

test('migrar preenche campos ausentes e mantém os existentes', () => {
  const antiga = { versao: 1, id: 'f_abc123', nome: 'Rin', atributos: { ninjutsu: 7 } };
  const f = migrar(antiga);
  assert.equal(f.nome, 'Rin');
  assert.equal(f.id, 'f_abc123');
  assert.equal(f.atributos.ninjutsu, 7);
  assert.equal(f.atributos.vigor, 1);
  assert.deepEqual(f.recursos.chakra, { atual: 1, max: 1 });
  assert.equal(f.inventario.costas.length, 8);
  assert.equal(f.versao, SCHEMA_VERSAO);
});

test('migrar recusa versão futura', () => {
  assert.throws(() => migrar({ versao: 99, nome: '', atributos: {} }), /versão 99.*não suportada/i);
});

test('migrar não muta o objeto de entrada', () => {
  const entrada = { versao: 1, nome: 'A', atributos: {} };
  migrar(entrada);
  assert.deepEqual(entrada, { versao: 1, nome: 'A', atributos: {} });
});

test('rótulos cobrem todos os atributos, recursos e tipos', () => {
  assert.deepEqual(Object.keys(ROTULOS_ATRIBUTO), ATRIBUTOS);
  assert.equal(ROTULOS_ATRIBUTO.percepcao, 'Percepção');
  assert.deepEqual(Object.keys(ROTULOS_RECURSO), RECURSOS);
  assert.deepEqual(Object.keys(ROTULOS_TIPO_TECNICA), TIPOS_TECNICA);
});

test('migrar substitui sub-objetos de tipo errado pelo padrão em vez de lançar', () => {
  const f = migrar({ versao: 1, nome: 'a', atributos: {}, perfil: 'x', recursos: 7, inventario: null, tecnicas: 'x', estados: 5 });
  assert.equal(f.perfil.kekkeiGenkai, '');
  assert.deepEqual(f.recursos.vida, { atual: 5, max: 5 });
  assert.equal(f.inventario.costas.length, 8);
  assert.deepEqual(f.tecnicas, []);
  assert.deepEqual(f.estados, []);
});

test('migrar coage campos numéricos vindos como texto ou lixo', () => {
  const f = migrar({
    versao: 1, nome: 'a',
    atributos: { ninjutsu: 'abc', taijutsu: '7', vigor: 99 },
    recursos: { chakra: { atual: '3', max: '3' }, vida: { atual: 'x', max: null } },
    nivel: '2', ataqueBasico: null, missoes: { S: '1', D: 'q' }, inventario: { ryous: '50' },
    tecnicas: [{ nome: 'X', nivel: '3' }],
    estados: ['quebrado', 7, null],
  });
  assert.equal(f.atributos.ninjutsu, 1);
  assert.equal(f.atributos.taijutsu, 7);
  assert.equal(f.atributos.vigor, 20);
  assert.deepEqual(f.recursos.chakra, { atual: 3, max: 3 });
  assert.deepEqual(f.recursos.vida, { atual: 5, max: 5 });
  assert.equal(f.nivel, 2);
  assert.equal(f.ataqueBasico, 1);
  assert.equal(f.missoes.S, 1);
  assert.equal(f.missoes.D, 0);
  assert.equal(f.inventario.ryous, 50);
  assert.equal(f.tecnicas[0].nivel, 3);
  assert.equal(typeof f.tecnicas[0].id, 'string');
  assert.deepEqual(f.estados, ['quebrado']);
});
