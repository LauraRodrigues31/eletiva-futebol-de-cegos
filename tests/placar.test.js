import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { textoContador, textoResultado, textoFinal, textoDaConfirmacao } from '../src/logic/placar.js';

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

test('a confirmação mostra o placar e explica a próxima fase', () => {
  const fim = textoDaConfirmacao('fim-tutorial', 1, 3, CONFIG);
  const [titulo, placar] = fim.split('\n');
  assert.equal(titulo, 'Fim do treino');
  assert.equal(placar, 'Você fez 1 gol em 3 pênaltis');
  assert.match(fim, /FASE 2/);
  assert.match(fim, /guizo rolando/);
  const fase2 = textoDaConfirmacao('fim-fase2', 0, 3, CONFIG);
  assert.ok(fase2.startsWith('Fim da fase 2\nVocê fez 0 gols em 3 pênaltis\n\nPRÓXIMA: FASE 3, PÊNALTI'));
});

test('o botão da confirmação é "Entendido"', () => {
  assert.equal(CONFIG.placar.botaoContinuar, 'Entendido');
});

test('com a próxima fase falada, a tela de confirmação mostra só o título e o placar', () => {
  const completo = textoDaConfirmacao('fim-tutorial', 2, 3, CONFIG);
  const falado = textoDaConfirmacao('fim-tutorial', 2, 3, CONFIG, { semProxima: true });
  assert.equal(falado, `${CONFIG.placar.titulos['fim-tutorial']}\n${textoFinal(2, 3)}`);
  assert.ok(completo.split('\n').length > falado.split('\n').length);
});
