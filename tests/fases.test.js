import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { modoDaBola, areaDeSorteio, sortearPosicaoBola, passoPasseio } from '../src/logic/fases.js';

function rngSemente(semente) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const sequencia = (...valores) => {
  let i = 0;
  return () => valores[i++ % valores.length];
};

const distancia = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('modo da bola por fase', () => {
  assert.equal(modoDaBola('tutorial'), 'fixa');
  assert.equal(modoDaBola('fase2'), 'sorteada');
  assert.equal(modoDaBola('fase3'), 'passeio');
  assert.equal(modoDaBola('vestiario'), null);
  assert.equal(modoDaBola('resultado'), null);
});

test('área de sorteio: área virtual encolhida pela margem vezes a escala', () => {
  assert.deepEqual(areaDeSorteio(CONFIG), { minX: -2, maxX: 2, minZ: -2, maxZ: 2 });
  const outra = { ...CONFIG, escala: 1, bola: { ...CONFIG.bola, sorteio: { ...CONFIG.bola.sorteio, margemBorda: 0.3 } } };
  const a = areaDeSorteio(outra);
  assert.ok(Math.abs(a.minX + 1.2) < 1e-9 && Math.abs(a.maxZ - 1.2) < 1e-9);
});

test('1000 sorteios: sempre dentro da área de sorteio e longe da cabeça', () => {
  const rng = rngSemente(42);
  const a = areaDeSorteio(CONFIG);
  const minima = CONFIG.bola.sorteio.distanciaMinima * CONFIG.escala;
  for (let i = 0; i < 1000; i++) {
    const cabeca = { x: (rng() - 0.5) * 6, z: (rng() - 0.5) * 6 };
    const p = sortearPosicaoBola(CONFIG, cabeca, rng);
    assert.ok(p.x >= a.minX && p.x <= a.maxX && p.z >= a.minZ && p.z <= a.maxZ, `fora da área: ${JSON.stringify(p)}`);
    assert.ok(distancia(p, cabeca) >= minima - 1e-9, `perto demais: ${JSON.stringify({ p, cabeca })}`);
  }
});

test('sorteio usa o gerador: 0 dá o canto mínimo, 1 o máximo', () => {
  assert.deepEqual(sortearPosicaoBola(CONFIG, { x: 10, z: 10 }, () => 0), { x: -2, z: -2 });
  assert.deepEqual(sortearPosicaoBola(CONFIG, { x: -10, z: -10 }, () => 1), { x: 2, z: 2 });
});

test('sorteio rejeita pontos perto demais e tenta de novo', () => {
  const p = sortearPosicaoBola(CONFIG, { x: 0, z: 0 }, sequencia(0.5, 0.5, 0, 0));
  assert.deepEqual(p, { x: -2, z: -2 });
});

test('se todos os sorteios falham, usa o canto mais longe da cabeça', () => {
  const p = sortearPosicaoBola(CONFIG, { x: 0.5, z: -0.5 }, () => 0.625);
  assert.deepEqual(p, { x: -2, z: 2 });
});

test('passeio anda na velocidade do config em direção ao alvo', () => {
  const r = passoPasseio({ x: 0, z: 0 }, { x: 3, z: 4 }, 1, CONFIG);
  assert.equal(r.chegou, false);
  assert.ok(Math.abs(distancia(r.pos, { x: 0, z: 0 }) - CONFIG.bola.velocidadeFase3) < 1e-9);
  assert.ok(Math.abs(r.pos.x / r.pos.z - 0.75) < 1e-9, 'segue a direção do alvo');
});

test('passeio não passa do alvo', () => {
  const r = passoPasseio({ x: 0, z: 0 }, { x: 0.1, z: 0 }, 1, CONFIG);
  assert.deepEqual(r, { pos: { x: 0.1, z: 0 }, chegou: true });
});

test('passeio muda com a velocidade do config', () => {
  const rapido = { ...CONFIG, bola: { ...CONFIG.bola, velocidadeFase3: 1 } };
  const r = passoPasseio({ x: 0, z: 0 }, { x: 0, z: -5 }, 0.5, rapido);
  assert.ok(Math.abs(r.pos.z + 0.5) < 1e-9);
});

test('passeio de 2 minutos nunca sai da área de sorteio', () => {
  const rng = rngSemente(7);
  const a = areaDeSorteio(CONFIG);
  let pos = sortearPosicaoBola(CONFIG, { x: 0, z: 0 }, rng);
  let alvo = sortearPosicaoBola(CONFIG, pos, rng);
  let chegadas = 0;
  for (let t = 0; t < 120; t += 0.02) {
    const r = passoPasseio(pos, alvo, 0.02, CONFIG);
    pos = r.pos;
    if (r.chegou) {
      chegadas++;
      alvo = sortearPosicaoBola(CONFIG, pos, rng);
    }
    assert.ok(pos.x >= a.minX - 1e-9 && pos.x <= a.maxX + 1e-9 && pos.z >= a.minZ - 1e-9 && pos.z <= a.maxZ + 1e-9);
  }
  assert.ok(chegadas >= 3, `a bola muda de rumo várias vezes (${chegadas})`);
});

test('passoPasseio aceita outra velocidade (a entrada rolando da fase 2)', () => {
  const r = passoPasseio({ x: 0, z: 0 }, { x: 10, z: 0 }, 1, CONFIG, 2);
  assert.ok(Math.abs(r.pos.x - 2) < 1e-9);
  assert.equal(r.chegou, false);
});
