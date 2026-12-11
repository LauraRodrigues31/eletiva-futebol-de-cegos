import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aleatorio, normalizar, fecharLaco, GERADORES, gerarSom, existeSintetico } from '../src/logic/sintese.js';

const SR = 22050;

test('o aleatório é sempre o mesmo para a mesma semente e fica em [0, 1)', () => {
  const a = aleatorio(7);
  const b = aleatorio(7);
  const c = aleatorio(8);
  const sa = Array.from({ length: 50 }, a);
  assert.deepEqual(sa, Array.from({ length: 50 }, b));
  assert.notDeepEqual(sa, Array.from({ length: 50 }, c));
  assert.ok(sa.every((x) => x >= 0 && x < 1));
});

test('normalizar leva o pico ao valor pedido e deixa o silêncio em paz', () => {
  const l = [Float32Array.from([0.1, -0.5]), Float32Array.from([0.25])];
  normalizar(l, 0.8);
  assert.ok(Math.abs(l[0][1] + 0.8) < 1e-6);
  assert.ok(Math.abs(l[1][0] - 0.4) < 1e-6);
  const zero = [new Float32Array(4)];
  assert.deepEqual(normalizar(zero, 1), zero);
});

test('fecharLaco encurta pelo cruzamento e o começo emenda no fim', () => {
  const n = 1000;
  const c = Float32Array.from({ length: n }, (_, i) => i / n);
  const [s] = fecharLaco([c], 1000, 100);
  assert.equal(s.length, n - 100);
  assert.ok(Math.abs(s[0] - c[n - 100]) < 1e-6, 'a primeira amostra vem do trecho cortado do fim');
  assert.ok(Math.abs(s[s.length - 1] - c[n - 101]) < 1e-6);
});

test('todo gerador devolve canais dentro de [-1, 1], sem NaN e com som', () => {
  for (const [nome, gerar] of Object.entries(GERADORES)) {
    const { canais } = gerar(SR);
    assert.ok(canais.length >= 1 && canais.length <= 2, nome);
    for (const c of canais) {
      assert.ok(c.length > SR * 0.05, `${nome}: curto demais`);
      let pico = 0;
      for (const x of c) {
        assert.ok(Number.isFinite(x), `${nome}: NaN`);
        pico = Math.max(pico, Math.abs(x));
      }
      assert.ok(pico <= 1 && pico > 0.01, `${nome}: pico ${pico}`);
    }
  }
});

test('gerarSom: o mesmo nome dá o mesmo som; com número, outra semente', () => {
  const a = gerarSom('shh', SR).canais[0];
  const b = gerarSom('shh', SR).canais[0];
  const c = gerarSom('shh3', SR).canais[0];
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.equal(gerarSom('naoExiste', SR), null);
  assert.equal(gerarSom('', SR), null);
});

test('existeSintetico reconhece os nomes, com ou sem número', () => {
  assert.equal(existeSintetico('chuva'), true);
  assert.equal(existeSintetico('shh9'), true);
  assert.equal(existeSintetico('torcida'), false);
  assert.equal(existeSintetico('voy1'), false);
});
