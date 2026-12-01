import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jogadasDoReplay, duracaoDaJogada, amostraNoTempo, outraJogada, textoDaJogada } from '../src/logic/replay.js';

const path = [
  { t: 0, head: { x: 0, y: 1.6, z: 0 }, look: { x: 0, z: -1 }, ball: { x: 0, y: 0.1, z: -2 } },
  { t: 100, head: { x: 1, y: 1.6, z: -1 }, look: { x: 1, z: 0 }, ball: { x: 0, y: 0.1, z: -2 } },
  { t: 300, head: { x: 1, y: 1.6, z: -3 }, look: { x: 1, z: 0 }, ball: { x: 0, y: 0.1, z: -6 } },
];

test('só entram no replay as jogadas com trajeto', () => {
  const regs = [{ path }, { path: [path[0]] }, { path: [] }, {}];
  assert.deepEqual(jogadasDoReplay(regs), [{ path }]);
});

test('duração = tempo da última amostra', () => {
  assert.equal(duracaoDaJogada({ path }), 300);
  assert.equal(duracaoDaJogada({ path: [] }), 0);
  assert.equal(duracaoDaJogada({}), 0);
});

test('amostra no tempo: nas amostras, entre elas e fora do intervalo', () => {
  assert.deepEqual(amostraNoTempo(path, 100).head, { x: 1, y: 1.6, z: -1 });
  const meio = amostraNoTempo(path, 50);
  assert.deepEqual(meio.head, { x: 0.5, y: 1.6, z: -0.5 });
  assert.deepEqual(amostraNoTempo(path, 200).ball, { x: 0, y: 0.1, z: -4 });
  assert.equal(amostraNoTempo(path, -10), path[0]);
  assert.equal(amostraNoTempo(path, 9999), path[2]);
  assert.equal(amostraNoTempo([], 10), null);
});

test('amostra no tempo aguenta bola ausente', () => {
  const sem = [{ ...path[0], ball: null }, { ...path[1], ball: null }];
  assert.equal(amostraNoTempo(sem, 50).ball, null);
});

test('trocar de jogada dá a volta nos dois sentidos', () => {
  assert.equal(outraJogada(0, 6, 1), 1);
  assert.equal(outraJogada(5, 6, 1), 0);
  assert.equal(outraJogada(0, 6, -1), 5);
  assert.equal(outraJogada(0, 0, 1), 0);
});

test('texto da jogada', () => {
  assert.equal(
    textoDaJogada({ phase: 'fase2', attempt: 2, result: 'goal', metrics: { points: 140 } }, 1, 6),
    'Replay 2 de 6\nFase 2, tentativa 2 · GOL · 140 pts'
  );
  assert.equal(
    textoDaJogada({ phase: 'tutorial', attempt: 1, result: 'miss', metrics: { points: 0 } }, 0, 1),
    'Replay 1 de 1\nTutorial, tentativa 1 · Não foi gol'
  );
});
