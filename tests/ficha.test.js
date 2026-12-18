import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { textoDaFicha, alturaDoTexto } from '../src/logic/ficha.js';

const PROIBIDAS = [
  'superação',
  'herói',
  'heroína',
  'exemplo',
  'coitado',
  'coitada',
  'inspirador',
  'inspiradora',
  'portador',
  'portadora',
  'normal',
  'imagine viver assim',
];

test('com a mensagem falada, nenhum texto aparece no resultado', () => {
  assert.equal(textoDaFicha(CONFIG.ficha, { falada: true }), '');
});

test('sem a voz, aparece só a mensagem, sem o título da ficha nem o placar', () => {
  const texto = textoDaFicha(CONFIG.ficha);
  assert.ok(texto.startsWith('Você teve alguns minutos de treino.'));
  assert.doesNotMatch(texto, /ficha|Você fez|placar/i);
  assert.doesNotMatch(texto, /três minutos/);
});

test('a ficha fala de treino e diz o limite da experiência', () => {
  const texto = textoDaFicha(CONFIG.ficha);
  assert.match(texto, /treino/);
  assert.match(texto, /não como é ser cego/);
  assert.match(texto, /Futebol de Cegos: O Jogo Mais Difícil/);
});

test('a ficha nunca usa as palavras proibidas', () => {
  const texto = textoDaFicha(CONFIG.ficha).toLowerCase();
  for (const palavra of PROIBIDAS) {
    assert.ok(!new RegExp(`(^|[^\\p{L}])${palavra}([^\\p{L}]|$)`, 'u').test(texto), palavra);
  }
});

test('a altura do painel cresce com o número de linhas', () => {
  assert.ok(alturaDoTexto('a\nb\nc', 38) > alturaDoTexto('a', 38));
});
