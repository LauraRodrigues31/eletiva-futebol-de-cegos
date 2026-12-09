import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  volumeAmbiente,
  filtroAmbiente,
  guizoParadoToca,
  guizoRolandoToca,
  ganhoRolando,
  pontoNaBorda,
  batidasDasTraves,
  posicaoApito,
} from '../src/logic/sons.js';
import { posicaoGol, limitesAreaVirtual } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const quase = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test('todo som do CONFIG aponta para um arquivo da pasta de áudios', async () => {
  const { readdir } = await import('node:fs/promises');
  const arquivos = await readdir(new URL('../src/assets/audios/', import.meta.url));
  for (const [nome, s] of Object.entries(CONFIG.sons.arquivos)) {
    assert.ok(arquivos.includes(s.arquivo), `${nome}: ${s.arquivo}`);
  }
});

test('a torcida fica quase em silêncio durante a jogada e volta na pausa', () => {
  const a = CONFIG.sons.ambiente;
  for (const fase of ['tutorial', 'fase2', 'fase3']) {
    assert.equal(volumeAmbiente(fase, 'jogada', CONFIG), a.jogada);
    assert.equal(volumeAmbiente(fase, 'pausa', CONFIG), a.pausa);
  }
  assert.ok(a.jogada < a.pausa);
  assert.equal(volumeAmbiente('entrada-campo', 'jogada', CONFIG), a.entrada);
  assert.equal(volumeAmbiente('vestiario', 'pausa', CONFIG), a.vestiario);
  assert.equal(volumeAmbiente('resultado', 'pausa', CONFIG), a.resultado);
});

test('no vestiário o estádio soa abafado, como atrás da parede', () => {
  assert.equal(filtroAmbiente('vestiario', CONFIG), CONFIG.sons.ambiente.filtroVestiario);
  assert.equal(filtroAmbiente('tutorial', CONFIG), null);
});

test('no túnel do tempo o estádio começa longe: baixo e abafado', () => {
  const t = CONFIG.tunel.ambiente;
  assert.equal(volumeAmbiente('tunel', 'pausa', CONFIG), t.volumeInicial);
  assert.equal(volumeAmbiente('tunel', 'escuta', CONFIG), t.volumeInicial);
  assert.equal(filtroAmbiente('tunel', CONFIG), t.filtroInicial);
});

test('guizo parado só com a bola esperando, fora do passeio da fase 3', () => {
  assert.equal(guizoParadoToca('tutorial', 'esperando', 'fixa'), true);
  assert.equal(guizoParadoToca('fase2', 'esperando', 'sorteada'), true);
  assert.equal(guizoParadoToca('fase3', 'esperando', 'passeio'), false);
  assert.equal(guizoParadoToca('tutorial', 'rolando', 'fixa'), false);
  assert.equal(guizoParadoToca('fim-tutorial', 'esperando', 'fixa'), false);
  assert.equal(guizoParadoToca('tutorial', null, 'fixa'), false);
});

test('guizo rolando depois do chute e com a bola andando na fase 3', () => {
  assert.equal(guizoRolandoToca('tutorial', 'rolando', 'fixa'), true);
  assert.equal(guizoRolandoToca('fase2', 'decidida', 'sorteada'), true);
  assert.equal(guizoRolandoToca('fase3', 'esperando', 'passeio'), true);
  assert.equal(guizoRolandoToca('fase2', 'parada', 'sorteada'), false);
  assert.equal(guizoRolandoToca('resultado', 'rolando', 'fixa'), false);
});

test('o volume do guizo rolando cresce com a velocidade, com piso e teto', () => {
  const { minimo, velocidadeCheia } = CONFIG.sons.rolando;
  quase(ganhoRolando(0, CONFIG), minimo);
  quase(ganhoRolando(velocidadeCheia, CONFIG), 1);
  quase(ganhoRolando(velocidadeCheia * 5, CONFIG), 1);
  assert.ok(ganhoRolando(1, CONFIG) > minimo && ganhoRolando(1, CONFIG) < 1);
});

test('a mão bate na banda no ponto da borda mais perto da cabeça', () => {
  const { minX, maxX, minZ } = limitesAreaVirtual(CONFIG);
  assert.deepEqual(pontoNaBorda({ x: maxX - 0.2, z: 0 }, CONFIG), { x: maxX, z: 0, y: 0.5 });
  assert.deepEqual(pontoNaBorda({ x: 0.5, z: minZ + 0.1 }, CONFIG), { x: 0.5, z: minZ, y: 0.5 });
  assert.deepEqual(pontoNaBorda({ x: minX - 1, z: 0.3 }, CONFIG), { x: minX, z: 0.3, y: 0.5 });
});

test('o chamador bate nas duas traves do gol do jogador', () => {
  const gol = posicaoGol(CONFIG);
  const [esq, dir] = batidasDasTraves(CONFIG);
  assert.equal(esq.lado, 'left');
  assert.equal(dir.lado, 'right');
  quase(esq.x, -CONFIG.gol.largura / 2);
  quase(dir.x, CONFIG.gol.largura / 2);
  assert.equal(esq.z, gol.z);
});

test('o apito vem do árbitro mais perto do gol do jogador', () => {
  const p = posicaoApito(CONFIG);
  const gol = posicaoGol(CONFIG);
  assert.ok(Math.abs(p.z - gol.z) < CONFIG.campo.comprimento / 2);
  assert.equal(p.y, 1.6);
});

test('o guizo rolando toca enquanto a bola entra rolando na fase 2', () => {
  assert.equal(guizoRolandoToca('fase2', 'entrando', 'sorteada'), true);
  assert.equal(guizoRolandoToca('fase2', 'aguardando-entrada', 'sorteada'), false);
  assert.equal(guizoParadoToca('fase2', 'entrando', 'sorteada'), false);
});

test('o guizo parado cresce bem mais quando a pessoa chega perto', () => {
  const geral = CONFIG.sons.distanciaReferencia;
  assert.ok(CONFIG.sons.arquivos.guizoParado.distanciaReferencia < geral);
});

test('o volume geral abaixa tudo sem zerar', () => {
  assert.ok(CONFIG.sons.volumeGeral > 0 && CONFIG.sons.volumeGeral <= 1);
});
