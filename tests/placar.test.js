import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { textoContador, textoFinal, textoDaConfirmacao } from '../src/logic/placar.js';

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

test('a confirmação mostra o placar e a próxima fase, como a fala', () => {
  const fim = textoDaConfirmacao('fim-tutorial', 1, 1, CONFIG);
  const [titulo, placar] = fim.split('\n');
  assert.equal(titulo, 'Fim do treino');
  assert.equal(placar, 'Você fez 1 gol em 1 chute');
  assert.doesNotMatch(fim, /"voy"/);
  assert.match(fim, /FASE 2/);
  assert.match(fim, /Duas bolas/);
  assert.match(fim, /5 segundos/);
  assert.match(fim, /guizo rolando/);
  const fase2 = textoDaConfirmacao('fim-fase2', 0, 2, CONFIG);
  assert.ok(fase2.startsWith('Fim da fase 2\nVocê fez 0 gols em 2 chutes\n\n'));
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

test('com a próxima fase falada, a tela de confirmação mostra só o título e o placar', () => {
  const completo = textoDaConfirmacao('fim-tutorial', 2, 3, CONFIG);
  const falado = textoDaConfirmacao('fim-tutorial', 2, 3, CONFIG, { semProxima: true });
  assert.equal(falado, `${CONFIG.placar.titulos['fim-tutorial']}\n${textoFinal(2, 3)}`);
  assert.ok(completo.split('\n').length > falado.split('\n').length);
});
