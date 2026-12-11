import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { segundosRestantes, avisoDoChute } from '../src/logic/aviso-chute.js';

const { cores } = CONFIG.chute.aviso;

test('os segundos que faltam são arredondados para cima', () => {
  assert.equal(segundosRestantes(3000), 3);
  assert.equal(segundosRestantes(2001), 3);
  assert.equal(segundosRestantes(2000), 2);
  assert.equal(segundosRestantes(1), 1);
});

test('sem preparo e sem prazo, não há aviso', () => {
  assert.equal(avisoDoChute('fase2', null, null, CONFIG), null);
  assert.equal(avisoDoChute('fase2', null, undefined, CONFIG), null);
  assert.equal(avisoDoChute('fase2', null, 0, CONFIG), null);
});

test('chute preparado sem prazo mostra só o aviso, na cor normal', () => {
  assert.deepEqual(avisoDoChute('fase2', 'right', null, CONFIG), { texto: 'Chute preparado', cor: cores.normal });
  assert.deepEqual(avisoDoChute('fase2', 'keyboard', null, CONFIG), { texto: 'Chute preparado', cor: cores.normal });
});

test('com prazo, a segunda linha conta os segundos', () => {
  assert.deepEqual(avisoDoChute('fase2', 'keyboard', 3000, CONFIG), {
    texto: 'Chute preparado\n3 s para chutar',
    cor: cores.normal,
  });
  assert.equal(avisoDoChute('fase2', 'keyboard', 1500, CONFIG).texto, 'Chute preparado\n2 s para chutar');
});

test('no último segundo o aviso fica vermelho', () => {
  assert.equal(avisoDoChute('fase2', 'keyboard', 1001, CONFIG).cor, cores.normal);
  assert.deepEqual(avisoDoChute('fase2', 'keyboard', 1000, CONFIG), {
    texto: 'Chute preparado\n1 s para chutar',
    cor: cores.urgente,
  });
  assert.equal(avisoDoChute('fase2', 'keyboard', 1, CONFIG).cor, cores.urgente);
});

test('preparo desfeito com o prazo correndo pede para voltar à bola', () => {
  assert.deepEqual(avisoDoChute('fase2', null, 2500, CONFIG), { texto: 'Volte à bola\n3 s para chutar', cor: cores.normal });
});

test('só a fase 2 tem aviso: no treino e no pênalti nada aparece, nem com o chute preparado', () => {
  for (const fase of ['tutorial', 'fase3', null]) {
    assert.equal(avisoDoChute(fase, 'keyboard', null, CONFIG), null, fase);
    assert.equal(avisoDoChute(fase, 'right', null, CONFIG), null, fase);
  }
  assert.deepEqual(avisoDoChute('fase2', 'keyboard', null, CONFIG), { texto: 'Chute preparado', cor: cores.normal });
});

test('as fases com aviso seguem o config', () => {
  const config = { ...CONFIG, chute: { ...CONFIG.chute, aviso: { ...CONFIG.chute.aviso, fases: ['fase3'] } } };
  assert.equal(avisoDoChute('fase2', 'keyboard', null, config), null);
  assert.deepEqual(avisoDoChute('fase3', 'keyboard', null, config), { texto: 'Chute preparado', cor: cores.normal });
});

test('textos e cores seguem o config', () => {
  const config = {
    ...CONFIG,
    chute: {
      ...CONFIG.chute,
      aviso: { fases: ['fase2'], preparado: 'Pronto', desfeito: 'Volte', segundos: 'faltam {s}', urgenteMs: 2000, cores: { normal: 'a', urgente: 'b' } },
    },
  };
  assert.deepEqual(avisoDoChute('fase2', 'left', 1800, config), { texto: 'Pronto\nfaltam 2', cor: 'b' });
});
