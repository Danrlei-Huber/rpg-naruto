import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render, descreverBonus } from '../../../js/ui/secoes/perfil.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'perfil'); assert.equal(titulo, 'Perfil'); });

test('render liga todos os campos do perfil da ficha original', () => {
  const html = render(novaFicha(), dados);
  for (const c of ['kekkeiGenkai', 'altura', 'idade', 'dataNascimento', 'cargo', 'moradia', 'salario', 'historia']) {
    assert.match(html, new RegExp(`data-bind="perfil\\.${c}"`), c);
  }
  assert.match(html, /<select[^>]*data-bind="perfil\.vilaOrigem"/);
  assert.match(html, /<select[^>]*data-bind="perfil\.vilaAtual"/);
  assert.match(html, /<select[^>]*data-bind="perfil\.cla"/);
  assert.match(html, /<textarea[^>]*data-bind="perfil\.historia"/);
});

test('select de clã agrupa por vila e inclui a opção livre', () => {
  const html = render(novaFicha(), dados);
  assert.equal((html.match(/<optgroup label="/g) ?? []).length, 9); // 8 vilas + "Outro"
  assert.match(html, /<option value="senju">Senju<\/option>/);
  assert.match(html, /<option value="outro">Família menor \/ outro<\/option>/);
});

test('painel do clã mostra descrição, bônus e botões conforme o clã', () => {
  const senju = novaFicha(); senju.perfil.cla = 'senju';
  const h1 = render(senju, dados);
  assert.match(h1, /Vigor \+2, Ninjutsu \+2, Taijutsu \+2, Chakra \+10/);
  assert.match(h1, /data-acao="aplicar-bonus-cla"/);
  assert.doesNotMatch(h1, /data-acao="adicionar-tecnicas-cla"/);

  const inu = novaFicha(); inu.perfil.cla = 'inuzuka';
  const h2 = render(inu, dados);
  assert.match(h2, /Ataque Giratório Inuzuka/);
  assert.match(h2, /data-acao="adicionar-tecnicas-cla"/);
  assert.doesNotMatch(h2, /data-acao="aplicar-bonus-cla"/);

  const sem = render(novaFicha(), dados);
  assert.doesNotMatch(sem, /data-acao="aplicar-bonus-cla"/);
});

test('descreverBonus formata atributos e recursos', () => {
  assert.equal(descreverBonus({ atributos: { vigor: 2 }, recursos: { chakra: 10 } }), 'Vigor +2, Chakra +10');
  assert.equal(descreverBonus({ atributos: { destreza: 5 } }), 'Destreza +5');
  assert.equal(descreverBonus(undefined), '');
});
