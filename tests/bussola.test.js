import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rumo, anguloDoAlvo, ladoDoAlvo, precisaDaSeta, passoDaSeta, alfaDaSeta, LADOS } from '../src/logic/bussola.js';
import { CONFIG } from '../src/config.js';

const perto = (a, b) => Math.abs(a - b) < 1e-9;

test('rumo: 0 olhando para o gol, positivo para a direita', () => {
  assert.ok(perto(rumo({ x: 0, z: -1 }), 0));
  assert.ok(perto(rumo({ x: 1, z: 0 }), 90));
  assert.ok(perto(rumo({ x: -1, z: 0 }), -90));
  assert.ok(perto(Math.abs(rumo({ x: 0, z: 1 })), 180));
});

test('o alvo aparece do lado certo', () => {
  const gol = { x: 0, z: -8 };
  const cabeca = { x: 0, z: 0 };
  assert.ok(perto(anguloDoAlvo(cabeca, { x: 0, z: -1 }, gol), 0));
  assert.ok(anguloDoAlvo(cabeca, { x: -1, z: 0 }, gol) > 0, 'olhando para a esquerda, o gol fica à direita');
  assert.ok(anguloDoAlvo(cabeca, { x: 1, z: 0 }, gol) < 0);
});

test('o alvo cai em um dos quatro lados da tela, por quadrante de 90°', () => {
  assert.equal(ladoDoAlvo(0), 'cima');
  assert.equal(ladoDoAlvo(30), 'cima');
  assert.equal(ladoDoAlvo(-45), 'cima');
  assert.equal(ladoDoAlvo(45), 'cima');
  assert.equal(ladoDoAlvo(46), 'direita');
  assert.equal(ladoDoAlvo(135), 'direita');
  assert.equal(ladoDoAlvo(-46), 'esquerda');
  assert.equal(ladoDoAlvo(-135), 'esquerda');
  assert.equal(ladoDoAlvo(136), 'baixo');
  assert.equal(ladoDoAlvo(-170), 'baixo');
  assert.equal(ladoDoAlvo(180), 'baixo');
});

test('ângulos fora de -180 a 180 dão a volta', () => {
  assert.equal(ladoDoAlvo(360), 'cima');
  assert.equal(ladoDoAlvo(270), 'esquerda');
  assert.equal(ladoDoAlvo(-270), 'direita');
});

test('só um lado por vez, e sempre um dos quatro', () => {
  for (let a = -180; a <= 180; a += 7) assert.ok(LADOS.includes(ladoDoAlvo(a)), `a=${a}`);
});

test('perto da fronteira, o lado só troca depois da histerese', () => {
  assert.equal(ladoDoAlvo(50, 'cima', 8), 'cima', 'passou 5° da fronteira: continua em cima');
  assert.equal(ladoDoAlvo(54, 'cima', 8), 'direita');
  assert.equal(ladoDoAlvo(40, 'direita', 8), 'direita');
  assert.equal(ladoDoAlvo(36, 'direita', 8), 'cima');
  assert.equal(ladoDoAlvo(-140, 'esquerda', 8), 'esquerda');
  assert.equal(ladoDoAlvo(178, 'esquerda', 8), 'baixo', 'longe demais do lado anterior troca direto');
  assert.equal(ladoDoAlvo(50, null, 8), 'direita', 'sem lado anterior vale o quadrante');
});

test('a seta aponta para a bola, não para o gol', () => {
  const cabeca = { x: 0, z: 0 };
  const olhandoParaOGol = { x: 0, z: -1 };
  assert.equal(ladoDoAlvo(anguloDoAlvo(cabeca, olhandoParaOGol, { x: 0, z: -3 })), 'cima');
  assert.equal(ladoDoAlvo(anguloDoAlvo(cabeca, olhandoParaOGol, { x: 3, z: 0 })), 'direita');
  assert.equal(ladoDoAlvo(anguloDoAlvo(cabeca, olhandoParaOGol, { x: -3, z: 0.5 })), 'esquerda');
  assert.equal(ladoDoAlvo(anguloDoAlvo(cabeca, olhandoParaOGol, { x: 0.5, z: 3 })), 'baixo');
  assert.equal(ladoDoAlvo(anguloDoAlvo({ x: 2, z: 2 }, { x: 1, z: 0 }, { x: 5, z: 2 })), 'cima', 'vale de qualquer ponto');
});

test('a seta acende aos poucos e para no máximo', () => {
  let e = { lado: null, nivel: 0 };
  e = passoDaSeta(e, 'cima', 16, 300);
  assert.deepEqual(e, { lado: 'cima', nivel: 0 }, 'primeiro só escolhe o lado');
  e = passoDaSeta(e, 'cima', 150, 300);
  assert.equal(e.nivel, 0.5);
  e = passoDaSeta(e, 'cima', 1000, 300);
  assert.deepEqual(e, { lado: 'cima', nivel: 1 });
});

test('ao trocar de lado, a seta antiga apaga antes de a nova acender', () => {
  let e = { lado: 'cima', nivel: 1 };
  e = passoDaSeta(e, 'direita', 150, 300);
  assert.deepEqual(e, { lado: 'cima', nivel: 0.5 }, 'ainda é a de cima, apagando');
  e = passoDaSeta(e, 'direita', 150, 300);
  assert.deepEqual(e, { lado: 'direita', nivel: 0 }, 'apagou: troca de lado');
  e = passoDaSeta(e, 'direita', 75, 300);
  assert.deepEqual(e, { lado: 'direita', nivel: 0.25 });
});

test('sem alvo, a seta apaga e fica apagada', () => {
  let e = passoDaSeta({ lado: 'baixo', nivel: 1 }, null, 300, 300);
  assert.deepEqual(e, { lado: null, nivel: 0 });
  e = passoDaSeta(e, null, 300, 300);
  assert.deepEqual(e, { lado: null, nivel: 0 });
  assert.deepEqual(passoDaSeta({ lado: 'cima', nivel: 0.2 }, 'cima', 10, 0), { lado: 'cima', nivel: 1 }, 'transição 0 = instantânea');
});

const S = { proporcao: CONFIG.bussola.seta.largura / CONFIG.bussola.seta.altura, espessura: CONFIG.bussola.seta.espessura };
const noBraco = (s) => [(0.7 * s) / 1, 0.5 - s];

test('a seta é forte no vértice e no meio dos braços, e some fora do traço', () => {
  assert.ok(perto(alfaDaSeta(0, 0.5, S), 1));
  const [u, v] = noBraco(0.3);
  assert.ok(alfaDaSeta(u, v, S) > 0.95);
  assert.ok(alfaDaSeta(u, v + 0.3, S) < 0.1, 'acima do braço');
  assert.ok(alfaDaSeta(u, v - 0.3, S) < 0.1, 'abaixo do braço');
  assert.ok(alfaDaSeta(0, -0.6, S) < 0.01, 'embaixo do vértice, entre os braços');
});

test('o traço da seta é suave: cai aos poucos a partir do miolo', () => {
  const [u, v] = noBraco(0.2);
  const queda = [0, 0.05, 0.1, 0.15, 0.2].map((d) => alfaDaSeta(u, v + d, S));
  for (let i = 1; i < queda.length; i++) assert.ok(queda[i] < queda[i - 1]);
  assert.ok(queda[1] > 0.5 && queda[4] < 0.5);
});

test('as pontas dos braços se apagam, como as das ondas', () => {
  const alfa = (s) => alfaDaSeta(...noBraco(s), S);
  assert.ok(perto(alfa(0.5), 1, 1e-6));
  assert.ok(alfa(0.8) < alfa(0.6));
  assert.ok(alfa(1) < 1e-6);
  assert.equal(alfaDaSeta(1, -1, S), 0, 'no canto do quadro não há nada');
});

test('a seta é simétrica e cabe no quadro', () => {
  for (const [x, y] of [[0.3, 0.1], [0.5, -0.2], [0.05, 0.45]]) {
    assert.ok(perto(alfaDaSeta(x, y, S), alfaDaSeta(-x, y, S)));
  }
  for (let x = -1; x <= 1; x += 0.05) {
    assert.ok(alfaDaSeta(x, 1, S) < 0.05 && alfaDaSeta(x, -1, S) < 0.05, `borda cortaria o traço em x=${x}`);
  }
});

test('a seta só guia enquanto a bola espera e o chute não foi preparado', () => {
  assert.equal(precisaDaSeta({ estadoBola: 'esperando', preparado: null }), true);
  assert.equal(precisaDaSeta({ estadoBola: 'esperando', preparado: 'keyboard' }), false, 'bola selecionada');
  assert.equal(precisaDaSeta({ estadoBola: 'esperando', preparado: 'right' }), false);
  for (const estadoBola of ['rolando', 'decidida', 'parada', 'aguardando-entrada', 'entrando', undefined]) {
    assert.equal(precisaDaSeta({ estadoBola, preparado: null }), false, estadoBola);
  }
});
