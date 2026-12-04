import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caberNoQuadro, quebrarLinhas, ENTRELINHA } from '../src/logic/texto.js';

// Cada letra mede meia fonte: dá para prever a largura sem canvas.
const medir = (s, t) => s.length * t * 0.5;

test('texto que cabe fica do tamanho pedido', () => {
  const r = caberNoQuadro(medir, 'GOL!', 100, 600, 200);
  assert.equal(r.tamanho, 100);
  assert.deepEqual(r.linhas, ['GOL!']);
});

test('"Não foi gol" num quadro baixo diminui em vez de cortar', () => {
  const largura = 500;
  const altura = 180;
  const r = caberNoQuadro(medir, 'Não foi gol', 110, largura, altura);
  assert.ok(r.tamanho < 110);
  assert.ok(r.linhas.length * r.tamanho * ENTRELINHA <= altura);
  assert.ok(r.linhas.every((l) => medir(l, r.tamanho) <= largura));
});

test('palavra comprida demais para a largura também diminui', () => {
  const r = caberNoQuadro(medir, 'Paralímpicos', 100, 300, 1000);
  assert.ok(medir('Paralímpicos', r.tamanho) <= 300);
});

test('há um tamanho mínimo: não some', () => {
  const r = caberNoQuadro(medir, 'texto muito grande para um quadro minúsculo', 100, 10, 10);
  assert.ok(r.tamanho >= 8);
});

test('a quebra respeita as linhas do texto', () => {
  const m = (s) => s.length * 10;
  assert.deepEqual(quebrarLinhas(m, 'a b\nc', 1000), ['a b', 'c']);
  assert.deepEqual(quebrarLinhas(m, 'aaa bbb', 50), ['aaa', 'bbb']);
});
