import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  duracaoTotal,
  momentoNoRoteiro,
  batidasEntre,
  posicaoDaBolaDemo,
  momentoDaTorcida,
} from '../src/logic/apresentacao-sons.js';
import { volumeAmbiente } from '../src/logic/sons.js';

const R = CONFIG.apresentacaoSons;

test('a ordem dos sons: guizo, rolando, chamador, silêncio', () => {
  assert.deepEqual(R.etapas.map((e) => e.id), ['guizo', 'rolando', 'chamador', 'silencio']);
  for (const e of R.etapas) assert.ok(e.texto.length > 0, e.id);
});

test('o roteiro começa em espera, passa por cada etapa com silêncio entre elas e termina', () => {
  assert.deepEqual(momentoNoRoteiro(R, 0), { tipo: 'espera' });
  let t = R.esperaInicialMs;
  R.etapas.forEach((etapa, i) => {
    const m = momentoNoRoteiro(R, t + 10);
    assert.equal(m.tipo, 'etapa');
    assert.equal(m.etapa.id, etapa.id);
    assert.equal(m.t, 10);
    t += etapa.duracaoMs;
    if (i < R.etapas.length - 1) {
      assert.deepEqual(momentoNoRoteiro(R, t + 10), { tipo: 'pausa', indice: i });
      t += R.pausaEntreMs;
    }
  });
  assert.equal(t, duracaoTotal(R));
  assert.equal(momentoNoRoteiro(R, duracaoTotal(R)), null);
});

test('o chamador bate esquerda e direita, cada batida uma vez só', () => {
  const todas = [];
  for (let t = 0; t < 6000; t += 16) todas.push(...batidasEntre(R.batidas, t, t + 16));
  assert.deepEqual(todas, ['left', 'right', 'left', 'right']);
  assert.deepEqual(batidasEntre(R.batidas, 0, 0), []);
});

test('a bola de demonstração fica à frente; rolando, vai de um lado ao outro e volta', () => {
  assert.deepEqual(posicaoDaBolaDemo('guizo', 1000, 5000, R), { frente: R.distancia, lado: 0 });
  const p = (t) => posicaoDaBolaDemo('rolando', t, 5000, R).lado;
  assert.equal(p(0), -R.larguraRolando);
  assert.equal(p(2500), R.larguraRolando);
  assert.equal(p(5000), -R.larguraRolando);
  assert.ok(p(1000) > p(500), 'indo para a direita');
});

test('a torcida fica baixa para ouvir cada som e só sobe no começo do silêncio', () => {
  const silencio = R.etapas.find((e) => e.id === 'silencio');
  assert.equal(momentoDaTorcida({ tipo: 'etapa', etapa: silencio, t: 100 }, R.torcidaAltaMs), 'pausa');
  assert.equal(momentoDaTorcida({ tipo: 'etapa', etapa: silencio, t: R.torcidaAltaMs + 1 }, R.torcidaAltaMs), 'escuta');
  assert.equal(momentoDaTorcida({ tipo: 'etapa', etapa: R.etapas[0], t: 100 }, R.torcidaAltaMs), 'escuta');
  assert.equal(momentoDaTorcida({ tipo: 'espera' }, R.torcidaAltaMs), 'escuta');
  const a = CONFIG.sons.ambiente;
  assert.equal(volumeAmbiente('entrada-campo', 'escuta', CONFIG), a.escuta);
  assert.equal(volumeAmbiente('entrada-campo', 'pausa', CONFIG), a.entrada);
  assert.ok(a.escuta < a.entrada);
});
