import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { placarDaFicha, textoDaFicha, alturaDoTexto } from '../src/logic/ficha.js';
import { fichaTecnica } from '../src/logic/metricas.js';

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

test('a ficha começa pelo título e diz o placar com singular e plural', () => {
  assert.ok(textoDaFicha({ gols: 2, total: 5 }, CONFIG.ficha).startsWith('FICHA DA PENEIRA\n'));
  assert.match(textoDaFicha({ gols: 2, total: 5 }, CONFIG.ficha), /Você fez 2 gols em 5 chutes\./);
  assert.match(textoDaFicha({ gols: 1, total: 5 }, CONFIG.ficha), /Você fez 1 gol em 5 chutes\./);
  assert.match(textoDaFicha({ gols: 0, total: 5 }, CONFIG.ficha), /Você fez 0 gols em 5 chutes\./);
});

test('a ficha diz que valeram 5 chutes e não promete três minutos de treino', () => {
  const texto = textoDaFicha({ gols: 2, total: 5 }, CONFIG.ficha);
  assert.match(texto, /5 chutes das fases 2 e 3/);
  assert.doesNotMatch(texto, /três minutos/);
});

test('o texto é o mesmo para qualquer placar, tirando a linha do placar', () => {
  const semPlacar = (t) => t.split('\n').filter((l) => !l.startsWith('Você fez')).join('\n');
  const base = semPlacar(textoDaFicha({ gols: 0, total: 6 }, CONFIG.ficha));
  for (const gols of [1, 3, 6]) {
    assert.equal(semPlacar(textoDaFicha({ gols, total: 6 }, CONFIG.ficha)), base, `${gols} gols`);
  }
});

test('a ficha fala de treino e diz o limite da experiência', () => {
  const texto = textoDaFicha({ gols: 3, total: 6 }, CONFIG.ficha);
  assert.match(texto, /treino/);
  assert.match(texto, /não como é ser cego/);
  assert.match(texto, /Futebol de Cegos: O Jogo Mais Difícil/);
  assert.ok(!texto.includes('{placar}'));
});

test('a ficha nunca usa as palavras proibidas', () => {
  const texto = textoDaFicha({ gols: 3, total: 6 }, CONFIG.ficha).toLowerCase();
  for (const palavra of PROIBIDAS) {
    assert.ok(!new RegExp(`(^|[^\\p{L}])${palavra}([^\\p{L}]|$)`, 'u').test(texto), palavra);
  }
  assert.ok(!CONFIG.ficha.botao.toLowerCase().includes('normal'));
});

test('o placar da ficha vem só das fases que valem ponto', () => {
  const registro = (phase, result) => ({ phase, attempt: 1, result, path: [], timeToBallMs: 1000 });
  const registros = [
    registro('tutorial', 'goal'),
    registro('tutorial', 'goal'),
    registro('fase2', 'goal'),
    registro('fase2', 'miss'),
    registro('fase3', 'goal'),
  ];
  assert.deepEqual(placarDaFicha(fichaTecnica(registros, CONFIG).total), { gols: 2, total: 3 });
});

test('sem registro, o placar da ficha é zero', () => {
  assert.deepEqual(placarDaFicha(undefined), { gols: 0, total: 0 });
});

test('a altura do painel cresce com o número de linhas', () => {
  assert.ok(alturaDoTexto('a\nb\nc', 38) > alturaDoTexto('a', 38));
});

test('com a mensagem falada, a ficha mostra só o título e o placar, e o painel encolhe', () => {
  const completo = textoDaFicha({ gols: 2, total: 5 }, CONFIG.ficha);
  const falado = textoDaFicha({ gols: 2, total: 5 }, CONFIG.ficha, { soPlacar: true });
  assert.equal(falado, 'FICHA DA PENEIRA\n\nVocê fez 2 gols em 5 chutes.');
  assert.ok(alturaDoTexto(falado, CONFIG.ficha.tamanhoFonte) < alturaDoTexto(completo, CONFIG.ficha.tamanhoFonte));
});
