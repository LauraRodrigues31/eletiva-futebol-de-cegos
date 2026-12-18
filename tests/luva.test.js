import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rgbDoHex, pesosDoPixel, recolorirLuva } from '../src/logic/luva.js';

const CORES = { dorso: '#1f9d55', palma: '#f4f4f4', detalhe: '#ffd21f' };

const recolorir = (r, g, b) => Array.from(recolorirLuva(new Uint8ClampedArray([r, g, b, 255]), CORES)).slice(0, 3);
const perto = (a, b, tolerancia = 6) => a.every((v, i) => Math.abs(v - b[i]) <= tolerancia);

test('hex vira rgb de 0 a 255', () => {
  assert.deepEqual(rgbDoHex('#1f9d55'), [31, 157, 85]);
  assert.deepEqual(rgbDoHex('ffffff'), [255, 255, 255]);
});

test('os pesos de cada pixel somam 1', () => {
  for (const [r, g, b] of [[0, 0, 0], [40, 40, 45], [128, 128, 140], [240, 240, 235], [220, 230, 30], [255, 255, 255]]) {
    const p = pesosDoPixel(r, g, b);
    assert.ok(Math.abs(p.escuro + p.branco + p.detalhe - 1) < 1e-9);
    for (const k of ['escuro', 'branco', 'detalhe']) assert.ok(p[k] >= 0 && p[k] <= 1, k);
  }
});

test('preto e cinza escuro viram dorso; branco vira palma; neon vira detalhe', () => {
  assert.ok(pesosDoPixel(50, 50, 55).escuro > 0.99);
  assert.ok(pesosDoPixel(245, 245, 240).branco > 0.99);
  assert.ok(pesosDoPixel(220, 235, 30).detalhe > 0.99);
});

test('o cinza do dorso no brilho de referência fica com a cor do dorso', () => {
  assert.ok(perto(recolorir(89, 89, 89), rgbDoHex(CORES.dorso)));
});

test('a sombra continua: um dorso mais escuro sai mais escuro', () => {
  const claro = recolorir(89, 89, 89);
  const escuro = recolorir(30, 30, 30);
  assert.ok(escuro.every((v, i) => v < claro[i]));
});

test('preto puro continua preto, e o alfa não muda', () => {
  const dados = recolorirLuva(new Uint8ClampedArray([0, 0, 0, 200]), CORES);
  assert.deepEqual(Array.from(dados), [0, 0, 0, 200]);
});

test('branco da palma e neon do detalhe seguem as cores pedidas', () => {
  assert.ok(perto(recolorir(235, 235, 235), rgbDoHex(CORES.palma), 10));
  assert.ok(perto(recolorir(217, 230, 20), rgbDoHex(CORES.detalhe), 25));
});
