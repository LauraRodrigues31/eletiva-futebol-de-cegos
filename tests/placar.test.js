import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { textoContador, textoFinal, textoDaProximaFase } from '../src/logic/placar.js';

test('contador mostra a tentativa atual e o total no formato X/Y', () => {
  assert.equal(textoContador(1, 1), '1/1');
  assert.equal(textoContador(1, 2), '1/2');
  assert.equal(textoContador(3, 3), '3/3');
});

test('sem tentativas na fase, o contador fica vazio', () => {
  assert.equal(textoContador(0, 0), '');
});

test('a tela final diz quantos gols, no singular e no plural', () => {
  assert.equal(textoFinal(0, 3), 'Você fez 0 gols em 3 chutes');
  assert.equal(textoFinal(1, 3), 'Você fez 1 gol em 3 chutes');
  assert.equal(textoFinal(3, 3), 'Você fez 3 gols em 3 chutes');
  assert.equal(textoFinal(1, 1), 'Você fez 1 gol em 1 chute');
});

test('sem a voz, a tela entre as fases explica só a próxima fase, sem título nem placar', () => {
  const fim = textoDaProximaFase('fim-tutorial', CONFIG);
  assert.doesNotMatch(fim, /Fim do treino|Você fez/);
  assert.doesNotMatch(fim, /"voy"/);
  assert.match(fim, /FASE 2/);
  assert.match(fim, /Duas bolas/);
  assert.match(fim, /não há tempo limite/);
  assert.doesNotMatch(fim, /segundos|contagem/);
  assert.match(fim, /guizo rolando/);
  const fase2 = textoDaProximaFase('fim-fase2', CONFIG);
  assert.doesNotMatch(fase2, /Fim da fase 2|Você fez/);
  assert.ok(fase2.indexOf('4 segundos') < fase2.indexOf('PRÓXIMA: FASE 3, PÊNALTI'));
  assert.match(fase2, /Três pênaltis/);
  assert.match(fase2, /a partir do apito/);
  assert.match(fase2, /alguns passos à sua frente/);
});

test('nenhum texto de plano B fala em tirar a venda ou recolocar a bola', () => {
  const textos = [...Object.values(CONFIG.placar.proximaFase).flat(), ...CONFIG.ficha.linhas].join('\n');
  assert.doesNotMatch(textos, /[Ee]spiar|[Rr]ecolocar|tirar a venda/);
});

test('as telas entre as fases e a ficha não têm botão: seguem sozinhas', () => {
  assert.equal(CONFIG.placar.botaoContinuar, undefined);
  assert.equal(CONFIG.ficha.botao, undefined);
  assert.ok(CONFIG.falas.avancoDepoisDaFalaMs > 0);
  assert.ok(CONFIG.falas.avancoSemFalaMs >= 8000);
});

test('com a próxima fase falada, nenhum texto aparece entre as fases', () => {
  for (const estado of ['fim-tutorial', 'fim-fase2']) {
    assert.equal(textoDaProximaFase(estado, CONFIG, { falada: true }), '');
  }
});
