import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  limitesCampo,
  larguraAreaGoleiro,
  marcacoesCampo,
  bandasLaterais,
  linhasDosTercos,
  posicoesPessoas,
  bancosEMesa,
  olharPara,
  placasBanda,
} from '../src/logic/estadio.js';
import { posicaoGol, dentroDaArea } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const perto = (a, b) => Math.abs(a - b) < 1e-6;

test('gol com a medida oficial da IBSA', () => {
  assert.equal(CONFIG.gol.largura, 3.66);
  assert.equal(CONFIG.gol.altura, 2.14);
});

test('campo de 40 × 20 começando na linha do gol da frente', () => {
  const c = limitesCampo(CONFIG);
  assert.equal(c.minZ, posicaoGol(CONFIG).z);
  assert.ok(perto(c.maxZ - c.minZ, 40));
  assert.ok(perto(c.maxX - c.minX, 20));
  assert.ok(perto(c.centroZ, (c.minZ + c.maxZ) / 2));
});

test('área do goleiro: 1 m além de cada trave, 5,82 m de largura', () => {
  assert.equal(larguraAreaGoleiro(CONFIG), 5.82);
});

test('marcas do pênalti a 6 m e a 8 m de cada linha do gol', () => {
  const { pontos, limites } = marcacoesCampo(CONFIG);
  const distancias = (tipo) =>
    pontos
      .filter((p) => p.tipo === tipo)
      .map((p) => Math.min(Math.abs(p.z - limites.minZ), Math.abs(p.z - limites.maxZ)));
  assert.deepEqual(distancias('penalti'), [6, 6]);
  assert.deepEqual(distancias('segundoPenalti'), [8, 8]);
  assert.equal(pontos.filter((p) => p.tipo === 'centro').length, 1);
});

test('área de pênalti: quartos de círculo de 6 m centrados nas traves, voltados para o campo', () => {
  const { arcos, limites } = marcacoesCampo(CONFIG);
  const quartos = arcos.filter((a) => a.raio === CONFIG.estadio.areaPenalti.raio);
  assert.equal(quartos.length, 4);
  for (const a of quartos) {
    assert.ok(perto(Math.abs(a.centro.x), CONFIG.gol.largura / 2));
    assert.ok(perto(a.fim - a.inicio, Math.PI / 2));
    const meio = (a.inicio + a.fim) / 2;
    const px = a.centro.x + Math.cos(meio) * a.raio;
    const pz = a.centro.z + Math.sin(meio) * a.raio;
    assert.ok(pz > limites.minZ && pz < limites.maxZ, 'arco aponta para dentro do campo');
    assert.ok(Math.sign(px) === Math.sign(a.centro.x), 'arco abre para o lado da trave');
  }
});

test('todas as marcações ficam dentro do campo', () => {
  const { segmentos, pontos, limites: c } = marcacoesCampo(CONFIG);
  const dentro = (p) => p.x >= c.minX - 1e-9 && p.x <= c.maxX + 1e-9 && p.z >= c.minZ - 1e-9 && p.z <= c.maxZ + 1e-9;
  for (const s of segmentos) assert.ok(dentro(s.a) && dentro(s.b));
  for (const p of pontos) assert.ok(dentro(p));
});

test('terços de 12 / 16 / 12 m', () => {
  const c = limitesCampo(CONFIG);
  const [a, b] = linhasDosTercos(CONFIG);
  assert.ok(perto(a - c.minZ, 12));
  assert.ok(perto(b - a, 16));
  assert.ok(perto(c.maxZ - b, 12));
});

test('bandas cobrem as duas laterais inteiras, do lado de fora do campo', () => {
  const c = limitesCampo(CONFIG);
  const bandas = bandasLaterais(CONFIG);
  assert.equal(bandas.length, 2);
  for (const b of bandas) {
    assert.equal(b.minZ, c.minZ);
    assert.equal(b.maxZ, c.maxZ);
    assert.ok(Math.abs(b.x) > c.maxX);
    assert.equal(b.altura, 1);
  }
});

test('nenhuma pessoa dentro da área de jogo 3 × 3', () => {
  for (const p of posicoesPessoas(CONFIG)) {
    assert.ok(!dentroDaArea(p, CONFIG, -0.5), `${p.papel} em (${p.x}, ${p.z})`);
  }
});

test('goleiro da frente fica na área do goleiro, mas fora do vão do gol', () => {
  const c = limitesCampo(CONFIG);
  const goleiro = posicoesPessoas(CONFIG).find((p) => p.papel === 'goleiro' && Math.abs(p.z - c.minZ) < 3);
  assert.ok(goleiro);
  assert.ok(Math.abs(goleiro.x) > CONFIG.gol.largura / 2 + 2 * CONFIG.gol.raioTrave);
  assert.ok(Math.abs(goleiro.x) <= larguraAreaGoleiro(CONFIG) / 2);
  assert.ok(goleiro.z > c.minZ && goleiro.z <= c.minZ + CONFIG.estadio.areaGoleiro.profundidade);
});

test('um chamador atrás de cada gol, fora do campo', () => {
  const c = limitesCampo(CONFIG);
  const chamadores = posicoesPessoas(CONFIG).filter((p) => p.papel === 'chamador');
  assert.equal(chamadores.length, 2);
  assert.ok(chamadores.some((p) => p.z < c.minZ));
  assert.ok(chamadores.some((p) => p.z > c.maxZ));
  for (const p of chamadores) assert.equal(p.x, 0);
});

test('técnicos fora da banda, no terço do meio', () => {
  const c = limitesCampo(CONFIG);
  const [a, b] = linhasDosTercos(CONFIG);
  const tecnicos = posicoesPessoas(CONFIG).filter((p) => p.papel === 'tecnico');
  assert.equal(tecnicos.length, 2);
  for (const t of tecnicos) {
    assert.ok(t.x < c.minX);
    assert.ok(t.z > a && t.z < b);
  }
});

test('reservas sentados e vendados, um grupo por banco', () => {
  const reservas = posicoesPessoas(CONFIG).filter((p) => p.papel === 'reserva');
  assert.equal(reservas.length, 2 * CONFIG.estadio.pessoas.reservasPorBanco);
  for (const r of reservas) {
    assert.equal(r.pose, 'sentado');
    assert.equal(r.venda, true);
  }
  assert.equal(bancosEMesa(CONFIG).filter((b) => b.tipo === 'banco').length, 2);
});

test('olharPara: rotação em y que aponta o +z local para o alvo', () => {
  const rot = olharPara({ x: 0, z: 0 }, { x: 1, z: 0 });
  assert.ok(perto(Math.sin(rot), 1) && perto(Math.cos(rot), 0));
});

test('placas das bandas: 20 por lateral, encostadas de uma linha de fundo à outra', () => {
  const c = limitesCampo(CONFIG);
  const largura = CONFIG.estadio.banda.larguraPlaca;
  for (const lado of [-1, 1]) {
    const placas = placasBanda(CONFIG, 9).filter((p) => p.lado === lado);
    assert.equal(placas.length, 20);
    assert.ok(perto(placas[0].z - largura / 2, c.minZ));
    assert.ok(perto(placas.at(-1).z + largura / 2, c.maxZ));
    for (let i = 1; i < placas.length; i++) assert.ok(perto(placas[i].z - placas[i - 1].z, largura));
  }
});

test('placas das bandas: frente na linha lateral, virada para o campo', () => {
  const c = limitesCampo(CONFIG);
  for (const p of placasBanda(CONFIG, 9)) {
    assert.equal(Math.abs(p.x), c.maxX);
    assert.ok(perto(Math.sin(p.rotY), -Math.sign(p.x)));
    assert.ok(perto(Math.cos(p.rotY), 0));
  }
});

test('placas das bandas: os 9 modelos se repetem em ordem, da esquerda para a direita de quem olha a banda', () => {
  const ordem = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 1];
  const direita = placasBanda(CONFIG, 9).filter((p) => p.lado === 1).sort((a, b) => a.z - b.z);
  const esquerda = placasBanda(CONFIG, 9).filter((p) => p.lado === -1).sort((a, b) => b.z - a.z);
  assert.deepEqual(direita.slice(0, 11).map((p) => p.modelo), ordem);
  assert.deepEqual(esquerda.slice(0, 11).map((p) => p.modelo), ordem);
});

test('juntas das placas caem nas linhas dos terços', () => {
  const c = limitesCampo(CONFIG);
  const largura = CONFIG.estadio.banda.larguraPlaca;
  for (const z of linhasDosTercos(CONFIG)) {
    const resto = (z - c.minZ) / largura;
    assert.ok(perto(resto, Math.round(resto)));
  }
});
