import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  SOM_DO_TOQUE,
  duracaoTotal,
  momentoNoRoteiro,
  toquesEntre,
  posicaoDoToque,
  posicaoDaBolaDemo,
  momentoDaTorcida,
  escalaDaOnda,
  posicoesDaTorcida,
} from '../src/logic/apresentacao-sons.js';
import { volumeAmbiente, batidasDasTraves, posicaoApito } from '../src/logic/sons.js';

const R = CONFIG.apresentacaoSons;
const etapa = (id) => R.etapas.find((e) => e.id === id);
// Pessoa no centro da área, olhando para o gol (-z): a direita é +x.
const REF = { origem: { x: 0, z: 0 }, frente: { x: 0, z: -1 }, lado: { x: 1, z: 0 } };

test('o roteiro segue o mapa sonoro: em volta, perto, longe, atrás, dos lados e o silêncio', () => {
  assert.deepEqual(
    R.etapas.map((e) => e.id),
    ['estadio', 'guizo', 'rolando', 'chamador', 'apito', 'banda', 'silencio'],
  );
  for (const e of R.etapas) assert.ok(e.texto.length > 0, e.id);
});

test('cada frase diz de onde vem o som', () => {
  assert.match(etapa('estadio').texto, /Em volta/);
  assert.match(etapa('guizo').texto, /frente, perto/);
  assert.match(etapa('chamador').texto, /frente, longe/);
  assert.match(etapa('apito').texto, /Atrás de você, à direita/);
  assert.match(etapa('banda').texto, /Dos lados/);
});

test('as frases cabem no painel sem quebrar a linha', () => {
  for (const e of R.etapas) {
    for (const linha of e.texto.split('\n')) assert.ok(linha.length <= 40, `${e.id}: "${linha}"`);
  }
});

test('o roteiro começa em espera, passa por cada etapa com silêncio entre elas e termina', () => {
  assert.deepEqual(momentoNoRoteiro(R, 0), { tipo: 'espera' });
  let t = R.esperaInicialMs;
  R.etapas.forEach((e, i) => {
    const m = momentoNoRoteiro(R, t + 10);
    assert.equal(m.tipo, 'etapa');
    assert.equal(m.etapa.id, e.id);
    assert.equal(m.t, 10);
    t += e.duracaoMs;
    if (i < R.etapas.length - 1) {
      assert.deepEqual(momentoNoRoteiro(R, t + 10), { tipo: 'pausa', indice: i });
      t += R.pausaEntreMs;
    }
  });
  assert.equal(t, duracaoTotal(R));
  assert.equal(momentoNoRoteiro(R, duracaoTotal(R)), null);
});

test('todos os toques cabem na etapa e têm som', () => {
  for (const e of R.etapas) {
    for (const { emMs, onde } of e.toques ?? []) {
      assert.ok(emMs > 0 && emMs < e.duracaoMs, `${e.id} ${emMs}`);
      assert.ok(SOM_DO_TOQUE[onde], onde);
      assert.ok(CONFIG.sons.arquivos[SOM_DO_TOQUE[onde]], SOM_DO_TOQUE[onde]);
    }
  }
});

test('o chamador bate esquerda e direita, cada batida uma vez só', () => {
  const todas = [];
  for (let t = 0; t < 6000; t += 16) todas.push(...toquesEntre(etapa('chamador').toques, t, t + 16));
  assert.deepEqual(todas, ['trave-esquerda', 'trave-direita', 'trave-esquerda', 'trave-direita']);
  assert.deepEqual(toquesEntre(undefined, 0, 1000), []);
});

test('cada toque soa do lugar dele no mapa', () => {
  const [esquerda, direita] = batidasDasTraves(CONFIG);
  assert.deepEqual(posicaoDoToque('trave-esquerda', REF, CONFIG), esquerda);
  assert.deepEqual(posicaoDoToque('trave-direita', REF, CONFIG), direita);
  const apito = posicaoDoToque('arbitro', REF, CONFIG);
  assert.deepEqual(apito, posicaoApito(CONFIG));
  assert.ok(apito.x > 0 && apito.z > 0, 'o apito vem de trás e da direita');
  const meia = (CONFIG.area.largura / 2) * CONFIG.escala;
  assert.equal(posicaoDoToque('banda-direita', REF, CONFIG).x, meia);
  assert.equal(posicaoDoToque('banda-esquerda', REF, CONFIG).x, -meia);
});

test('a banda acompanha para onde a pessoa estava virada', () => {
  const virada = { origem: { x: 1, z: 1 }, frente: { x: 1, z: 0 }, lado: { x: 0, z: 1 } };
  const p = posicaoDoToque('banda-direita', virada, CONFIG);
  assert.equal(p.x, 1);
  assert.ok(p.z > 1);
});

test('a bola de demonstração fica à frente; rolando, vai de um lado ao outro e volta', () => {
  assert.deepEqual(posicaoDaBolaDemo('guizo', 1000, 5000, R), { frente: R.distancia, lado: 0 });
  const p = (t) => posicaoDaBolaDemo('rolando', t, 5000, R).lado;
  assert.equal(p(0), -R.larguraRolando);
  assert.equal(p(2500), R.larguraRolando);
  assert.equal(p(5000), -R.larguraRolando);
  assert.ok(p(1000) > p(500), 'indo para a direita');
});

test('a torcida fica alta no estádio e no começo do silêncio, e baixa para ouvir os outros sons', () => {
  const em = (id, t) => momentoDaTorcida({ tipo: 'etapa', etapa: etapa(id), t }, R.torcidaAltaMs);
  assert.equal(momentoDaTorcida({ tipo: 'espera' }, R.torcidaAltaMs), 'pausa');
  assert.equal(em('estadio', 100), 'pausa');
  assert.equal(em('silencio', 100), 'pausa');
  assert.equal(em('silencio', R.torcidaAltaMs + 1), 'escuta');
  for (const id of ['guizo', 'rolando', 'chamador', 'apito', 'banda']) assert.equal(em(id, 100), 'escuta', id);
  assert.equal(momentoDaTorcida({ tipo: 'pausa', indice: 0 }, R.torcidaAltaMs), 'escuta');
  const a = CONFIG.sons.ambiente;
  assert.equal(volumeAmbiente('entrada-campo', 'escuta', CONFIG), a.escuta);
  assert.equal(volumeAmbiente('entrada-campo', 'pausa', CONFIG), a.entrada);
  assert.ok(a.escuta < a.entrada);
});

test('as ondas dos sons longe são maiores, e as da torcida ficam em volta da pessoa', () => {
  const cabeca = { x: 0, z: 0 };
  assert.equal(escalaDaOnda({ x: 1, z: 0 }, cabeca, R.escalaOndaPorMetro), 1);
  assert.ok(escalaDaOnda(posicaoApito(CONFIG), cabeca, R.escalaOndaPorMetro) > 2);
  const torcida = posicoesDaTorcida(REF, R.torcida);
  assert.equal(torcida.length, 4);
  for (const p of torcida) assert.ok(Math.abs(Math.hypot(p.x, p.z) - R.torcida.distancia) < 1e-9);
  assert.ok(torcida.some((p) => p.z > 0) && torcida.some((p) => p.z < 0) && torcida.some((p) => p.x > 0) && torcida.some((p) => p.x < 0));
});
