import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { ESTADOS, FASES_JOGAVEIS } from '../src/logic/state-machine.js';
import { nomeDaFase, apresentacaoDaFase, textoDaVenda } from '../src/logic/apresentacao.js';

test('cada fase jogável tem nome e cartão de apresentação', () => {
  for (const fase of FASES_JOGAVEIS) {
    assert.ok(nomeDaFase(fase), fase);
    const texto = apresentacaoDaFase(fase, 3);
    assert.ok(texto.includes('3 chutes'), fase);
    assert.ok(texto.includes('vendado'), fase);
  }
});

test('os cartões dizem o que muda em cada fase', () => {
  assert.match(apresentacaoDaFase(ESTADOS.TUTORIAL, 3), /não vale pontos/);
  assert.match(apresentacaoDaFase(ESTADOS.FASE2, 3), /sai do seu pé/);
  assert.match(apresentacaoDaFase(ESTADOS.FASE3, 3), /anda sozinha/);
});

test('fora das fases jogáveis não há nome nem cartão', () => {
  for (const estado of [ESTADOS.VESTIARIO, ESTADOS.FIM_TUTORIAL, ESTADOS.RESULTADO, 'inexistente']) {
    assert.equal(nomeDaFase(estado), null, estado);
    assert.equal(apresentacaoDaFase(estado, 3), '', estado);
  }
});

test('o indicador da venda diz se está vendado ou espiando', () => {
  assert.match(textoDaVenda(true), /^Vendado/);
  assert.match(textoDaVenda(false), /^Espiando/);
});

test('por padrão a venda escurece de verdade', () => {
  assert.equal(CONFIG.venda.visaoLivre, false);
});

test('na fase 3 a bola anda mais devagar perto da pessoa', () => {
  assert.ok(CONFIG.bola.fatorPertoFase3 > 0 && CONFIG.bola.fatorPertoFase3 < 1);
});

test('as ajudas da mira somem ao longo do treino e não existem nas fases que valem pontos', async () => {
  const { guiaDaTentativa } = await import('../src/logic/mira.js');
  const [t1, t2, t3] = [1, 2, 3].map((n) => guiaDaTentativa(ESTADOS.TUTORIAL, n, CONFIG));
  assert.ok(!t1.cor && !t1.seta && t1.gol === 1);
  assert.ok(!t2.cor && !t2.seta && t2.gol > 0 && t2.gol < 1);
  assert.deepEqual(t3, { cor: false, seta: false, gol: 0 });
  assert.deepEqual(guiaDaTentativa(ESTADOS.TUTORIAL, 9, CONFIG), t3);
  for (const fase of [ESTADOS.FASE2, ESTADOS.FASE3, null]) {
    assert.deepEqual(guiaDaTentativa(fase, 1, CONFIG), { cor: false, seta: false, gol: 0 }, String(fase));
  }
});

test('a bússola é só do computador', () => {
  assert.equal(CONFIG.bussola.soNoComputador, true);
});

test('a legenda do momento diz o que acontece, nunca onde está a bola', async () => {
  const { textoDoMomento } = await import('../src/logic/apresentacao.js');
  const base = { faseJogavel: true, pausa: false, estadoBola: 'esperando', modo: 'sorteada', proximidade: 'longe', preparado: false };
  assert.match(textoDoMomento({ ...base, estadoBola: 'aguardando-entrada' }), /sair do seu pé/);
  assert.match(textoDoMomento({ ...base, estadoBola: 'entrando' }), /rolando/);
  assert.match(textoDoMomento(base), /Procure a bola pelo guizo/);
  assert.match(textoDoMomento({ ...base, modo: 'passeio' }), /andando/);
  assert.match(textoDoMomento({ ...base, proximidade: 'perto' }), /E prepara/);
  assert.match(textoDoMomento({ ...base, proximidade: 'perto', preparado: true }), /mire pelo som/);
  assert.equal(textoDoMomento({ ...base, estadoBola: 'rolando' }), '');
  assert.equal(textoDoMomento({ ...base, pausa: true }), '');
  assert.equal(textoDoMomento({ ...base, faseJogavel: false }), '');
  for (const estadoBola of ['aguardando-entrada', 'entrando', 'esperando']) {
    assert.doesNotMatch(textoDoMomento({ ...base, estadoBola }), /esquerda|direita|frente|atrás|\d/);
  }
});

test('na fase 2 a bola entra rolando; nas outras, aparece no lugar', () => {
  assert.deepEqual(CONFIG.bola.entrada.modos, ['sorteada']);
  assert.ok(CONFIG.bola.entrada.esperaPrimeiraMs > CONFIG.bola.entrada.esperaMs);
});
