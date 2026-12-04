import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { textoContador, textoResultado, textoFinal } from '../src/logic/placar.js';

test('contador mostra a tentativa atual e o total', () => {
  assert.equal(textoContador(1, 3), 'Tentativa 1 de 3');
  assert.equal(textoContador(3, 3), 'Tentativa 3 de 3');
});

test('com o nome da fase, o contador diz em que fase está', () => {
  assert.equal(textoContador(2, 3, 'Fase 2'), 'Fase 2 · Tentativa 2 de 3');
  assert.equal(textoContador(0, 0, 'Fase 2'), '');
});

test('sem tentativas na fase, o contador fica vazio', () => {
  assert.equal(textoContador(0, 0), '');
});

test('gol mostra "GOL!" e todo erro mostra "Não foi gol"', () => {
  assert.equal(textoResultado('goal', CONFIG.placar), 'GOL!');
  assert.equal(textoResultado('miss', CONFIG.placar), 'Não foi gol');
  assert.equal(textoResultado(null, CONFIG.placar), 'Não foi gol');
});

test('a tela final diz quantos gols, no singular e no plural', () => {
  assert.equal(textoFinal(0, 3), 'Você fez 0 gols em 3 pênaltis');
  assert.equal(textoFinal(1, 3), 'Você fez 1 gol em 3 pênaltis');
  assert.equal(textoFinal(3, 3), 'Você fez 3 gols em 3 pênaltis');
  assert.equal(textoFinal(1, 1), 'Você fez 1 gol em 1 pênalti');
});
