import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { posicaoGol } from '../src/logic/area.js';
import {
  distanciaAndada,
  erroDeMira,
  pontosDaTentativa,
  metricasDaTentativa,
  fichaTecnica,
} from '../src/logic/metricas.js';

const gol = posicaoGol(CONFIG);
const amostra = (t, x, z) => ({ t, head: { x, y: 1.6, z }, look: { x: 0, z: -1 }, ball: { x: 0, y: 0.1, z: -2 } });

function chuteNaDirecao(de, graus) {
  const paraGol = Math.atan2(gol.x - de.x, -(gol.z - de.z));
  const a = paraGol + (graus * Math.PI) / 180;
  return { position: { x: de.x, y: 0.1, z: de.z }, direction: { x: Math.sin(a), y: 0, z: -Math.cos(a) } };
}

test('distância andada soma os trechos no chão, em metros reais', () => {
  const path = [amostra(0, 0, 0), amostra(100, 0, -2), amostra(200, 2, -2)];
  assert.equal(distanciaAndada(path, CONFIG), 2);
  assert.equal(distanciaAndada(path, { ...CONFIG, escala: 1 }), 4);
  assert.equal(distanciaAndada([], CONFIG), 0);
  assert.equal(distanciaAndada([amostra(0, 1, 1)], CONFIG), 0);
});

test('distância andada ignora a altura da cabeça', () => {
  const path = [amostra(0, 0, 0), { ...amostra(100, 0, 0), head: { x: 0, y: 0.5, z: 0 } }];
  assert.equal(distanciaAndada(path, CONFIG), 0);
});

test('erro de mira: 0 no meio do gol, de qualquer ponto da área', () => {
  for (const de of [{ x: 0, z: -2 }, { x: 2, z: 1 }, { x: -1.5, z: -0.5 }]) {
    assert.equal(erroDeMira(chuteNaDirecao(de, 0), CONFIG), 0, JSON.stringify(de));
  }
});

test('erro de mira: o ângulo, para a esquerda ou para a direita', () => {
  const de = { x: 1, z: 0 };
  assert.equal(erroDeMira(chuteNaDirecao(de, 20), CONFIG), 20);
  assert.equal(erroDeMira(chuteNaDirecao(de, -20), CONFIG), 20);
  assert.equal(erroDeMira(chuteNaDirecao(de, 180), CONFIG), 180);
});

test('erro de mira sem chute é null', () => {
  assert.equal(erroDeMira(null, CONFIG), null);
  assert.equal(erroDeMira({ hand: 'right' }, CONFIG), null);
});

test('pontos: gol 100, tempo até 50, mira até 50', () => {
  assert.equal(pontosDaTentativa({ goal: true, timeToBallMs: 0, aimErrorDeg: 0 }, 'fase2', CONFIG), 200);
  assert.equal(pontosDaTentativa({ goal: true, timeToBallMs: 15000, aimErrorDeg: 15 }, 'fase2', CONFIG), 150);
  assert.equal(pontosDaTentativa({ goal: false, timeToBallMs: 30000, aimErrorDeg: 30 }, 'fase3', CONFIG), 0);
  assert.equal(pontosDaTentativa({ goal: false, timeToBallMs: 60000, aimErrorDeg: 90 }, 'fase3', CONFIG), 0);
});

test('pontos: sem tempo ou sem mira, essa parte vale 0', () => {
  assert.equal(pontosDaTentativa({ goal: false, timeToBallMs: null, aimErrorDeg: null }, 'fase2', CONFIG), 0);
  assert.equal(pontosDaTentativa({ goal: true, timeToBallMs: null, aimErrorDeg: 0 }, 'fase2', CONFIG), 150);
});

test('pontos: o tutorial não vale', () => {
  assert.equal(pontosDaTentativa({ goal: true, timeToBallMs: 0, aimErrorDeg: 0 }, 'tutorial', CONFIG), 0);
});

test('pontos mudam com o config', () => {
  const outro = { ...CONFIG, pontuacao: { ...CONFIG.pontuacao, gol: 10, fases: ['tutorial'] } };
  assert.equal(pontosDaTentativa({ goal: true, timeToBallMs: null, aimErrorDeg: null }, 'tutorial', outro), 10);
});

function registro(fase, tentativa, gol, tempo, graus) {
  return {
    phase: fase,
    attempt: tentativa,
    result: gol ? 'goal' : 'miss',
    reason: gol ? null : 'fora',
    timeToBallMs: tempo,
    kick: chuteNaDirecao({ x: 0, z: 0 }, graus),
    path: [amostra(0, 0, 1), amostra(100, 0, -1)],
  };
}

test('métricas da tentativa', () => {
  assert.deepEqual(metricasDaTentativa(registro('fase2', 1, true, 6000, 6), CONFIG), {
    timeToBallMs: 6000,
    aimErrorDeg: 6,
    distanceWalkedM: 1,
    goal: true,
    points: 100 + 40 + 40,
  });
});

test('ficha técnica: lista todas as tentativas e soma só as que valem', () => {
  const regs = [
    registro('tutorial', 1, true, 3000, 0),
    registro('fase2', 1, true, 6000, 6),
    registro('fase2', 2, false, 12000, 15),
    registro('fase3', 1, false, null, 3),
  ];
  const f = fichaTecnica(regs, CONFIG);
  assert.equal(f.attempts.length, 4);
  assert.equal(f.attempts[0].points, 0);
  assert.deepEqual(f.total, {
    points: 180 + (30 + 25) + 45,
    maxPoints: 600,
    goals: 1,
    attempts: 3,
    avgTimeToBallMs: 9000,
    avgAimErrorDeg: 8,
    distanceWalkedM: 3,
  });
});

test('ficha técnica usa as métricas já calculadas do registro', () => {
  const r = { ...registro('fase2', 1, true, 6000, 6), metrics: { timeToBallMs: 1, aimErrorDeg: 2, distanceWalkedM: 3, goal: true, points: 7 } };
  assert.equal(fichaTecnica([r], CONFIG).total.points, 7);
});

test('ficha técnica vazia', () => {
  const f = fichaTecnica([], CONFIG);
  assert.deepEqual(f.attempts, []);
  assert.equal(f.total.points, 0);
  assert.equal(f.total.avgTimeToBallMs, null);
});
