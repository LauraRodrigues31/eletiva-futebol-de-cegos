import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  modoDaBola,
  avisaQuandoPerto,
  areaDeSorteio,
  sortearPosicaoBola,
  passoPasseio,
  prazoDoChute,
  prazoDesdeDe,
  contarPrazo,
} from '../src/logic/fases.js';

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
  assert.equal(modoDaBola('fase2'), 'passeio');
  assert.equal(modoDaBola('fase3'), 'penalti');
  assert.equal(modoDaBola('vestiario'), null);
  assert.equal(modoDaBola('resultado'), null);
});

test('só o pênalti não avisa quando a pessoa chega na bola', () => {
  assert.equal(avisaQuandoPerto('fixa'), true);
  assert.equal(avisaQuandoPerto('passeio'), true);
  assert.equal(avisaQuandoPerto('penalti'), false);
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
  assert.ok(Math.abs(distancia(r.pos, { x: 0, z: 0 }) - CONFIG.bola.velocidadePasseio) < 1e-9);
  assert.ok(Math.abs(r.pos.x / r.pos.z - 0.75) < 1e-9, 'segue a direção do alvo');
});

test('passeio não passa do alvo', () => {
  const r = passoPasseio({ x: 0, z: 0 }, { x: 0.1, z: 0 }, 1, CONFIG);
  assert.deepEqual(r, { pos: { x: 0.1, z: 0 }, chegou: true });
});

test('passeio muda com a velocidade do config', () => {
  const rapido = { ...CONFIG, bola: { ...CONFIG.bola, velocidadePasseio: 1 } };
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

test('passoPasseio aceita outra velocidade', () => {
  const r = passoPasseio({ x: 0, z: 0 }, { x: 10, z: 0 }, 1, CONFIG, 2);
  assert.ok(Math.abs(r.pos.x - 2) < 1e-9);
  assert.equal(r.chegou, false);
});

test('a fase 2 tem 5 s para chutar depois do preparo; o treino não tem prazo', () => {
  assert.equal(prazoDoChute('fase2', CONFIG), 5000);
  assert.equal(prazoDesdeDe('fase2', CONFIG), 'preparo');
  assert.equal(prazoDoChute('tutorial', CONFIG), null);
  assert.equal(prazoDoChute(null, CONFIG), null);
});

test('o pênalti tem 4 s para chutar, contados a partir do apito', () => {
  assert.equal(prazoDoChute('fase3', CONFIG), 4000);
  assert.equal(prazoDesdeDe('fase3', CONFIG), 'liberacao');
  assert.equal(prazoDesdeDe('tutorial', CONFIG), 'preparo');
});

test('o prazo segue o config', () => {
  const config = { ...CONFIG, chute: { ...CONFIG.chute, prazoMs: { tutorial: 5000 } } };
  assert.equal(prazoDoChute('tutorial', config), 5000);
  assert.equal(prazoDoChute('fase2', config), null);
  const semPrazo = { ...CONFIG, chute: { ...CONFIG.chute, prazoMs: undefined } };
  assert.equal(prazoDoChute('fase2', semPrazo), null);
});

test('contar o prazo desconta o tempo do quadro e avisa ao chegar em zero', () => {
  assert.deepEqual(contarPrazo(3000, 16), { restante: 2984, esgotou: false });
  assert.deepEqual(contarPrazo(10, 10), { restante: 0, esgotou: true });
  assert.deepEqual(contarPrazo(10, 50), { restante: 0, esgotou: true });
});

test('sem prazo correndo, contar não faz nada', () => {
  assert.deepEqual(contarPrazo(null, 16), { restante: null, esgotou: false });
});

test('3 s em quadros de 20 ms esgotam o prazo uma vez só, no fim', () => {
  let restante = 3000;
  let quadros = 0;
  let esgotou = false;
  while (!esgotou) {
    ({ restante, esgotou } = contarPrazo(restante, 20));
    quadros += 1;
  }
  assert.equal(quadros, 150);
});
