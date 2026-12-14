import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { icone } from '../../js/ui/icones.js';
import { novaFicha, novaTecnica } from '../../js/core/schema.js';
import { dados } from '../../js/data/index.js';
import * as ficha from '../../js/ui/secoes/ficha.js';
import * as perfil from '../../js/ui/secoes/perfil.js';
import * as inventario from '../../js/ui/secoes/inventario.js';
import * as progresso from '../../js/ui/secoes/progresso.js';
import * as tecnicas from '../../js/ui/secoes/tecnicas.js';
import * as diario from '../../js/ui/secoes/diario.js';
import * as referencia from '../../js/ui/secoes/referencia.js';

const sprite = readFileSync(new URL('../../assets/icones.svg', import.meta.url), 'utf8');
const idsNoSprite = new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
const referencias = (html) => [...html.matchAll(/icones\.svg(?:\?v=\d+)?#([\w-]+)/g)].map((m) => m[1]);

test('icone: decorativo por padrão, com rótulo quando pedido', () => {
  assert.match(icone('vida'), /aria-hidden="true"/);
  assert.match(icone('vida'), /#i-vida"/);
  assert.match(icone('dado', { rotulo: 'Rolar' }), /role="img" aria-label="Rolar"/);
});

test('todo ícone referenciado pelas seções e pelo index.html existe no sprite', () => {
  const secoes = [ficha, perfil, inventario, progresso, tecnicas, diario, referencia];
  const f = novaFicha({ estados: dados.ESTADOS.map((e) => e.id) });
  f.tecnicas = ['ninjutsu', 'taijutsu', 'genjutsu', 'arma'].map((tipo) => novaTecnica({ tipo }));
  const htmls = [...secoes.map((s) => s.render(f, dados)), readFileSync(new URL('../../index.html', import.meta.url), 'utf8')];
  const usados = new Set([
    ...htmls.flatMap(referencias),
    ...secoes.map((s) => `i-${s.id}`), // ícones das abas
  ]);
  assert.ok(usados.size > 30, `poucos ícones usados: ${usados.size}`);
  for (const id of usados) assert.ok(idsNoSprite.has(id), `ícone ausente no sprite: ${id}`);
});

test('sprite cobre atributos, recursos, elementos e estados', () => {
  const nomes = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor',
    'vida', 'chakra', 'estamina', ...dados.ELEMENTOS.map((e) => e.id), ...dados.ESTADOS.map((e) => e.id), 'arma', 'dado'];
  for (const n of nomes) assert.ok(idsNoSprite.has(`i-${n}`), n);
});

test('todo SVG de assets é XML válido (comentário com "--" invalida o arquivo inteiro)', () => {
  for (const nome of ['icones.svg', 'emblemas.svg', 'efeitos.svg', 'padrao-nuvens.svg']) {
    const svg = readFileSync(new URL(`../../assets/${nome}`, import.meta.url), 'utf8');
    for (const [, corpo] of svg.matchAll(/<!--([\s\S]*?)-->/g)) assert.ok(!corpo.includes('--'), `${nome}: "--" em comentário`);
    assert.equal((svg.match(/<symbol\b/g) ?? []).length, (svg.match(/<\/symbol>/g) ?? []).length, nome);
  }
});

test('todo ícone usado pelo menu lateral existe no sprite', () => {
  const fonte = ['menu.js', 'player.js'].map((f) => readFileSync(new URL(`../../js/ui/${f}`, import.meta.url), 'utf8')).join('\n');
  const nomes = [...fonte.matchAll(/icone\('([\w-]+)'/g)].map((m) => m[1]);
  nomes.push('nova', 'duplicar', 'importar', 'exportar', 'excluir'); // ações, via icone(a.id)
  assert.ok(['recolher', 'seletor', 'chevron', 'musica', 'pausa'].every((n) => nomes.includes(n)));
  for (const n of nomes) assert.ok(idsNoSprite.has(`i-${n}`), `ícone ausente no sprite: i-${n}`);
});

test('o sprite é referenciado com a mesma versão no JS e no index.html', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const versoes = new Set([...html.matchAll(/icones\.svg(\?v=\d+)?#/g)].map((m) => m[1] ?? ''));
  assert.deepEqual([...versoes], [icone('vida').match(/icones\.svg(\?v=\d+)?#/)[1] ?? '']);
});

test('SVGs de assets têm um único </svg>, no fim (o Live Server injeta script antes do primeiro </svg>)', () => {
  for (const nome of ['icones.svg', 'emblemas.svg', 'efeitos.svg', 'padrao-nuvens.svg']) {
    const svg = readFileSync(new URL(`../../assets/${nome}`, import.meta.url), 'utf8');
    assert.equal(svg.split('</svg>').length - 1, 1, `${nome}: </svg> fora do fim (ex.: num comentário)`);
    assert.match(svg.trimEnd(), /<\/svg>$/, nome);
  }
});
