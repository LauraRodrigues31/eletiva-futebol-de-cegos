import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  volumeAmbiente,
  filtroAmbiente,
  guizoParadoToca,
  guizoRolandoToca,
  ganhoRolando,
  volumeDoSom,
  pontoNaBorda,
  pontoNaBandaDireita,
  batidasDasTraves,
  posicaoApito,
  chamadorAutomatico,
  maoNaBandaToca,
} from '../src/logic/sons.js';
import { posicaoGol, limitesAreaVirtual } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const quase = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test('todo som do CONFIG aponta para um arquivo da pasta de áudios', async () => {
  const { existsSync } = await import('node:fs');
  for (const [nome, s] of Object.entries(CONFIG.sons.arquivos)) {
    assert.ok(existsSync(new URL(`../${CONFIG.sons.pasta}${s.arquivo}`, import.meta.url)), `${nome}: ${s.arquivo}`);
  }
});

test('os sons do campo ficam em campo/ e as gravações do túnel em tunel/', () => {
  for (const [nome, s] of Object.entries(CONFIG.sons.arquivos)) {
    const pasta = /^(narracao\d+|voy\d+|tunel_)/.test(nome) ? 'tunel/' : 'campo/';
    assert.ok(s.arquivo.startsWith(pasta), `${nome}: ${s.arquivo}`);
  }
});

test('a mão na banda de demonstração bate na banda direita, na altura da pessoa', () => {
  const { maxX, minZ, maxZ } = limitesAreaVirtual(CONFIG);
  assert.deepEqual(pontoNaBandaDireita({ x: -1, z: 0.5 }, CONFIG), { x: maxX, y: 0.5, z: 0.5 });
  assert.equal(pontoNaBandaDireita({ x: 0, z: 999 }, CONFIG).z, maxZ);
  assert.equal(pontoNaBandaDireita({ x: 0, z: -999 }, CONFIG).z, minZ);
});

test('a ambiência do estádio só toca no vestiário, enquanto a pessoa põe a venda', () => {
  assert.equal(volumeAmbiente('vestiario', CONFIG), CONFIG.sons.ambiente.vestiario);
  assert.ok(CONFIG.sons.ambiente.vestiario > 0);
  for (const estado of ['entrada-campo', 'tutorial', 'fim-tutorial', 'fase2', 'fase3', 'resultado']) {
    assert.equal(volumeAmbiente(estado, CONFIG), 0, estado);
  }
});

test('no vestiário o estádio soa abafado, como atrás da parede', () => {
  assert.equal(filtroAmbiente('vestiario', CONFIG), CONFIG.sons.ambiente.filtroVestiario);
  assert.equal(filtroAmbiente('tutorial', CONFIG), null);
});

test('no túnel do tempo o estádio começa longe: baixo e abafado', () => {
  const t = CONFIG.tunel.ambiente;
  assert.equal(volumeAmbiente('tunel', CONFIG), t.volumeInicial);
  assert.equal(volumeAmbiente('tunel', CONFIG, true), t.volumeInicial);
  assert.equal(filtroAmbiente('tunel', CONFIG), t.filtroInicial);
});

test('com a venda posta, a arena soa aberta e cheia até a chegada ao campo', () => {
  assert.equal(volumeAmbiente('vestiario', CONFIG, true), CONFIG.sons.ambiente.rumoAoCampo);
  assert.ok(CONFIG.sons.ambiente.rumoAoCampo > CONFIG.sons.ambiente.vestiario);
  assert.equal(filtroAmbiente('vestiario', CONFIG, true), null);
  assert.equal(volumeAmbiente('tutorial', CONFIG, true), 0);
});

test('entre a venda posta e a chegada ao campo passam 5 s', () => {
  assert.equal(CONFIG.venda.pausaNoEscuro, 5000);
});

test('a bola parada não faz barulho em nenhuma fase', () => {
  assert.deepEqual(CONFIG.sons.guizoParadoModos, []);
  assert.equal(guizoParadoToca('tutorial', 'esperando', 'fixa', CONFIG), false);
  assert.equal(guizoParadoToca('fase3', 'esperando', 'penalti', CONFIG), false);
  assert.equal(guizoParadoToca('fase3', 'preparando', 'penalti', CONFIG), false);
  assert.equal(guizoParadoToca('fase2', 'esperando', 'passeio', CONFIG), false);
});

test('se um modo voltar a ter guizo parado, ele toca só com a bola esperando numa fase jogável', () => {
  const comGuizo = { ...CONFIG, sons: { ...CONFIG.sons, guizoParadoModos: ['fixa'] } };
  assert.equal(guizoParadoToca('tutorial', 'esperando', 'fixa', comGuizo), true);
  assert.equal(guizoParadoToca('fase3', 'esperando', 'penalti', comGuizo), false);
  assert.equal(guizoParadoToca('tutorial', 'rolando', 'fixa', comGuizo), false);
  assert.equal(guizoParadoToca('fim-tutorial', 'esperando', 'fixa', comGuizo), false);
  assert.equal(guizoParadoToca('tutorial', null, 'fixa', comGuizo), false);
});

test('guizo rolando depois do chute e com a bola andando na fase 2', () => {
  assert.equal(guizoRolandoToca('tutorial', 'rolando', 'fixa'), true);
  assert.equal(guizoRolandoToca('fase3', 'decidida', 'penalti'), true);
  assert.equal(guizoRolandoToca('fase2', 'esperando', 'passeio'), true);
  assert.equal(guizoRolandoToca('fase3', 'parada', 'penalti'), false);
  assert.equal(guizoRolandoToca('fase3', 'preparando', 'penalti'), false);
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

test('o chamador bate sozinho no treino e na fase 2, mas não no pênalti', () => {
  assert.equal(chamadorAutomatico('fixa', CONFIG), true);
  assert.equal(chamadorAutomatico('passeio', CONFIG), true);
  assert.equal(chamadorAutomatico('penalti', CONFIG), false);
});

test('o guizo parado cresce bem mais quando a pessoa chega perto', () => {
  const geral = CONFIG.sons.distanciaReferencia;
  assert.ok(CONFIG.sons.arquivos.guizoParado.distanciaReferencia < geral);
});

test('o volume geral abaixa tudo sem zerar', () => {
  assert.ok(CONFIG.sons.volumeGeral > 0 && CONFIG.sons.volumeGeral <= 1);
});

test('os efeitos tocam mais alto; a ambiência e a comemoração da torcida, não', () => {
  const { arquivos, volumeEfeitos } = CONFIG.sons;
  assert.ok(volumeEfeitos > 1);
  for (const nome of ['apito', 'trave', 'guizoParado', 'guizoRolando', 'chute', 'chuteReplay', 'maoLateral']) {
    quase(volumeDoSom(nome, CONFIG), arquivos[nome].volume * volumeEfeitos);
  }
  quase(volumeDoSom('torcida', CONFIG), arquivos.torcida.volume);
  quase(volumeDoSom('ambiente', CONFIG), arquivos.ambiente.volume);
});

test('a mão na banda não toca no vestiário, só no campo', () => {
  assert.equal(maoNaBandaToca('vestiario', CONFIG), false);
  for (const estado of ['tutorial', 'fase2', 'fase3']) assert.equal(maoNaBandaToca(estado, CONFIG), true, estado);
});
