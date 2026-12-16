import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { duracaoDaCobranca, alturaDoTexto } from '../src/logic/cobranca.js';
import { toquesEntre, posicaoDoToque } from '../src/logic/apresentacao-sons.js';
import { batidasDasTraves } from '../src/logic/sons.js';

const { roteiro } = CONFIG.cobranca;
const em = (onde) => roteiro.find((p) => p.onde === onde).emMs;

test('o roteiro segue a ordem da cobrança: trave esquerda, trave direita, apito', () => {
  assert.deepEqual(
    roteiro.map((p) => p.onde),
    ['trave-esquerda', 'trave-direita', 'apito'],
  );
  for (let i = 1; i < roteiro.length; i++) assert.ok(roteiro[i].emMs >= roteiro[i - 1].emMs);
});

test('sem instruções e sem luz: nem pulso de anéis nem textos', () => {
  assert.equal(roteiro.some((p) => p.onde === 'pulso'), false);
  assert.equal(CONFIG.cobranca.pulso.ativo, false);
  assert.equal(CONFIG.cobranca.textos, undefined);
});

test('as traves batem uma de cada vez, e o apito fecha o roteiro e libera a bola', () => {
  assert.equal(em('trave-esquerda'), 0);
  assert.ok(em('trave-direita') > em('trave-esquerda'));
  assert.ok(em('apito') > em('trave-direita'));
  assert.equal(duracaoDaCobranca(roteiro), em('apito'));
  assert.equal(duracaoDaCobranca(roteiro), 3000);
});

test('quadro a quadro, cada passo do roteiro dispara uma vez só', () => {
  const disparos = [];
  let anterior = -1;
  for (let t = 0; t <= duracaoDaCobranca(roteiro) + 100; t += 16.7) {
    disparos.push(...toquesEntre(roteiro, anterior, t));
    anterior = t;
  }
  assert.deepEqual(disparos, roteiro.map((p) => p.onde));
});

test('as batidas vêm das traves do gol do jogador', () => {
  const [esquerda, direita] = batidasDasTraves(CONFIG);
  assert.deepEqual(posicaoDoToque('trave-esquerda', null, CONFIG), esquerda);
  assert.deepEqual(posicaoDoToque('trave-direita', null, CONFIG), direita);
});

test('a altura do painel cresce com o número de linhas', () => {
  const medidas = { tamanhoFonte: 40, entrelinha: 1.3, respiroPx: 36, pxPorMetro: 1024 };
  assert.ok(alturaDoTexto('a\nb\nc', medidas) > alturaDoTexto('a', medidas));
});
