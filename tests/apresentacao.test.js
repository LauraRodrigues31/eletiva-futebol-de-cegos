import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { ESTADOS, FASES_JOGAVEIS } from '../src/logic/state-machine.js';
import { nomeDaFase, apresentacaoDaFase, textoDaVenda } from '../src/logic/apresentacao.js';

test('cada fase jogável tem nome; treino e fase 2 têm cartão de apresentação', () => {
  for (const fase of FASES_JOGAVEIS) assert.ok(nomeDaFase(fase), fase);
  for (const fase of [ESTADOS.TUTORIAL, ESTADOS.FASE2]) {
    const texto = apresentacaoDaFase(fase, 3);
    assert.ok(texto.includes('3 chutes'), fase);
    assert.ok(texto.includes('vendado'), fase);
  }
});

test('os cartões dizem o que muda em cada fase', () => {
  assert.match(apresentacaoDaFase(ESTADOS.TUTORIAL, 3), /não vale pontos/);
  assert.match(apresentacaoDaFase(ESTADOS.FASE2, 3), /FASE 2: BOLA EM MOVIMENTO/);
  assert.match(apresentacaoDaFase(ESTADOS.FASE2, 3), /anda sozinha/);
});

test('a fase 3 não tem cartão de entrada: quem fala é o roteiro da cobrança', () => {
  assert.equal(apresentacaoDaFase(ESTADOS.FASE3, 3), '');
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

test('no passeio a bola anda mais devagar perto da pessoa', () => {
  assert.ok(CONFIG.bola.fatorPertoPasseio > 0 && CONFIG.bola.fatorPertoPasseio < 1);
});

test('a mira não tem ajudas visuais nem acende o gol em nenhuma fase', async () => {
  const { guiaDaTentativa } = await import('../src/logic/mira.js');
  for (const fase of [ESTADOS.TUTORIAL, ESTADOS.FASE2, ESTADOS.FASE3, null]) {
    for (const n of [1, 2, 3]) {
      assert.deepEqual(guiaDaTentativa(fase, n, CONFIG), { cor: false, seta: false }, `${fase} ${n}`);
    }
  }
});

test('a bússola é só do computador', () => {
  assert.equal(CONFIG.bussola.soNoComputador, true);
});

test('a legenda do momento diz o que acontece, nunca onde está a bola', async () => {
  const { textoDoMomento } = await import('../src/logic/apresentacao.js');
  const base = { faseJogavel: true, pausa: false, estadoBola: 'esperando', modo: 'fixa', proximidade: 'longe', preparado: false };
  assert.match(textoDoMomento(base), /Procure a bola pelo guizo/);
  assert.match(textoDoMomento({ ...base, modo: 'passeio' }), /andando/);
  assert.match(textoDoMomento({ ...base, proximidade: 'perto' }), /E prepara/);
  assert.match(textoDoMomento({ ...base, proximidade: 'perto', preparado: true }), /mire pelo som/i);
  assert.doesNotMatch(textoDoMomento({ ...base, proximidade: 'perto', preparado: true }), /Chute preparado/);
  assert.match(textoDoMomento({ ...base, modo: 'passeio', proximidade: 'perto', preparado: true }), /^Chute preparado/);
  assert.equal(textoDoMomento({ ...base, estadoBola: 'rolando' }), '');
  assert.equal(textoDoMomento({ ...base, pausa: true }), '');
  assert.equal(textoDoMomento({ ...base, faseJogavel: false }), '');
  for (const modo of ['fixa', 'passeio']) {
    assert.doesNotMatch(textoDoMomento({ ...base, modo }), /esquerda|direita|frente|atrás|\d/);
  }
});

test('no pênalti a legenda não avisa nada, nem com a bola no pé', async () => {
  const { textoDoMomento } = await import('../src/logic/apresentacao.js');
  const base = { faseJogavel: true, pausa: false, estadoBola: 'esperando', modo: 'penalti', proximidade: 'longe', preparado: false };
  assert.equal(textoDoMomento(base), '');
  assert.equal(textoDoMomento({ ...base, proximidade: 'perto' }), '');
  assert.equal(textoDoMomento({ ...base, proximidade: 'perto', preparado: true }), '');
  assert.equal(textoDoMomento({ ...base, estadoBola: 'preparando' }), '');
});
