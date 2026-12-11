import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARTES_CONTROLE, parteDaMalha } from '../src/logic/controle-cores.js';

test('acha a peça pelo userData.parte, que vem dos extras do glTF', () => {
  assert.equal(parteDaMalha({ name: 'qualquer', userData: { parte: 'gatilho' } }), 'gatilho');
});

test('sem userData, acha a peça pelo nome do nó, tirando o lado', () => {
  assert.equal(parteDaMalha({ name: 'direito_botao_a' }), 'botao_a');
  assert.equal(parteDaMalha({ name: 'esquerdo_botao_menu' }), 'botao_menu');
  assert.equal(parteDaMalha({ name: 'esquerdo_corpo', userData: {} }), 'corpo');
});

test('âncoras, raízes e nomes desconhecidos não são peças', () => {
  for (const name of ['direito_gatilho_rotulo', 'controle_direito', 'direito_ponta_laser', 'Scene', '']) {
    assert.equal(parteDaMalha({ name }), null, name);
  }
  assert.equal(parteDaMalha({ name: 'x', userData: { parte: 'volante' } }), null);
  assert.equal(parteDaMalha(null), null);
  assert.equal(parteDaMalha(undefined), null);
});

test('as duas mãos juntas cobrem as 10 peças', () => {
  const esquerdo = ['corpo', 'gatilho', 'grip', 'analogico', 'botao_x', 'botao_y', 'botao_menu'];
  const direito = ['corpo', 'gatilho', 'grip', 'analogico', 'botao_a', 'botao_b', 'botao_meta'];
  assert.deepEqual(new Set([...esquerdo, ...direito]), new Set(PARTES_CONTROLE));
});
