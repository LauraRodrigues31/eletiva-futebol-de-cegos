import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rumo, posicaoNaFaixa, marcasVisiveis, anguloDoGol } from '../src/logic/bussola.js';

const perto = (a, b) => Math.abs(a - b) < 1e-9;

test('rumo: 0 olhando para o gol, positivo para a direita', () => {
  assert.ok(perto(rumo({ x: 0, z: -1 }), 0));
  assert.ok(perto(rumo({ x: 1, z: 0 }), 90));
  assert.ok(perto(rumo({ x: -1, z: 0 }), -90));
  assert.ok(perto(Math.abs(rumo({ x: 0, z: 1 })), 180));
});

test('o gol aparece do lado certo da faixa', () => {
  const gol = { x: 0, z: -8 };
  const cabeca = { x: 0, z: 0 };
  assert.ok(perto(anguloDoGol(cabeca, { x: 0, z: -1 }, gol), 0));
  assert.ok(anguloDoGol(cabeca, { x: -1, z: 0 }, gol) > 0, 'olhando para a esquerda, o gol fica à direita');
  assert.ok(anguloDoGol(cabeca, { x: 1, z: 0 }, gol) < 0);
});

test('fora da faixa, o marcador fica preso na borda', () => {
  assert.deepEqual(posicaoNaFaixa(0, 120), { x: 0, fora: false });
  assert.deepEqual(posicaoNaFaixa(30, 120), { x: 0.5, fora: false });
  assert.deepEqual(posicaoNaFaixa(170, 120), { x: 1, fora: true });
  assert.deepEqual(posicaoNaFaixa(-100, 120), { x: -1, fora: true });
  assert.deepEqual(posicaoNaFaixa(350, 120), posicaoNaFaixa(-10, 120));
});

test('as marcas correm quando a pessoa gira', () => {
  const a = marcasVisiveis(0, 120, 15);
  const b = marcasVisiveis(5, 120, 15);
  assert.equal(a.length, 9);
  assert.ok(a.every((m) => m.x >= -1 && m.x <= 1));
  assert.ok(a.some((m) => m.principal && perto(m.x, 0)));
  assert.ok(b.some((m) => m.principal && perto(m.x, -5 / 60)), 'girou 5° para a direita: a marca do gol corre para a esquerda');
});
