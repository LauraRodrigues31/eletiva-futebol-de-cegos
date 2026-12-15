import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutCabines, cabineDoJogador, atualizarAlcanceVenda } from '../src/logic/vestiario.js';
import { dentroDaArea, limitesArea } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const { cabines } = CONFIG.vestiario;

test('10 cabines, 5 por fileira, centralizadas em x = 0', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(todas.length, 10);
  for (const fileira of [0, 1]) {
    const xs = todas.filter((c) => c.fileira === fileira).map((c) => c.x);
    assert.deepEqual(xs, [-1.8, -0.9, 0, 0.9, 1.8]);
  }
});

test('as duas fileiras ficam uma de frente para a outra', () => {
  const todas = layoutCabines(CONFIG);
  const frente = todas.filter((c) => c.fileira === 0);
  const fundo = todas.filter((c) => c.fileira === 1);
  assert.ok(frente.every((c) => c.sentido === 1 && c.rotacaoY === 0));
  assert.ok(fundo.every((c) => c.sentido === -1 && Math.abs(c.rotacaoY - Math.PI) < 1e-9));
  assert.ok(frente[0].borda < fundo[0].borda);
});

test('só uma cabine é do jogador, e ela leva o nome do jogador', () => {
  const doJogador = layoutCabines(CONFIG).filter((c) => c.ehDoJogador);
  assert.equal(doJogador.length, 1);
  assert.equal(doJogador[0].indice, cabines.doJogador);
  assert.equal(doJogador[0].nome, cabines.nomeJogador);
  assert.deepEqual(cabineDoJogador(CONFIG), doJogador[0]);
});

test('o Ricardinho fica ao lado da cabine do jogador, na mesma fileira', () => {
  const jogador = cabineDoJogador(CONFIG);
  const ricardinho = layoutCabines(CONFIG).find((c) => c.nome === 'RICARDINHO');
  assert.ok(ricardinho);
  assert.equal(ricardinho.fileira, jogador.fileira);
  assert.ok(Math.abs(Math.abs(ricardinho.x - jogador.x) - cabines.espacamento) < 1e-9);
});

test('nomes e números não se repetem', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(new Set(todas.map((c) => c.nome)).size, todas.length);
  assert.equal(new Set(todas.map((c) => c.numero)).size, todas.length);
});

test('cada par de chuteiras tem uma combinação de cores própria', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(new Set(todas.map((c) => c.chuteira.cabedal)).size, todas.length);
});

test('a fileira do fundo fica fora da área 3×3; a da frente começa diante da marca', () => {
  const { minZ, maxZ } = limitesArea(CONFIG);
  const [frente, fundo] = cabines.fileiras;
  assert.ok(fundo.borda > maxZ);
  assert.ok(frente.borda < 0 && frente.borda > minZ);
});

test('a venda do jogador fica dentro da área física (dá para alcançar andando)', () => {
  assert.ok(dentroDaArea(cabineDoJogador(CONFIG).posVenda, CONFIG));
});

test('a venda do jogador fica à frente da marca, ao alcance sem sair dela', () => {
  const { posVenda } = cabineDoJogador(CONFIG);
  assert.equal(posVenda.x, 0);
  assert.ok(posVenda.z < 0);
  assert.equal(posVenda.y, cabines.assento.altura);
  assert.ok(Math.hypot(posVenda.x, posVenda.z) < CONFIG.vestiario.alcance.entrar);
});

test('todas as vendas ficam sobre o assento da própria cabine', () => {
  for (const c of layoutCabines(CONFIG)) {
    const dentro = (c.borda - c.posVenda.z) * c.sentido;
    assert.ok(dentro > 0 && dentro < cabines.assento.profundidade);
  }
});

test('o jogador continua com a camisa 9', () => {
  assert.equal(cabineDoJogador(CONFIG).numero, 9);
});

test('alcance da venda com histerese (0,9 m para entrar, 1,1 m para sair)', () => {
  assert.deepEqual(atualizarAlcanceVenda('longe', 0.89, CONFIG), { estado: 'perto', evento: 'reached' });
  assert.deepEqual(atualizarAlcanceVenda('longe', 1.0, CONFIG), { estado: 'longe', evento: null });
  assert.deepEqual(atualizarAlcanceVenda('perto', 1.0, CONFIG), { estado: 'perto', evento: null });
  assert.deepEqual(atualizarAlcanceVenda('perto', 1.11, CONFIG), { estado: 'longe', evento: 'left' });
});

test('cada cabine de atleta leva o id da fala dele; a do jogador não tem fala', () => {
  const todas = layoutCabines(CONFIG);
  for (const c of todas) {
    if (c.ehDoJogador) assert.equal(c.fala, null);
    else assert.match(c.fala, /^atleta_[a-z_]+$/);
  }
  assert.equal(todas[0].fala, 'atleta_mizael');
  assert.equal(new Set(todas.map((c) => c.fala).filter(Boolean)).size, 9);
});
