import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modoFatia, fimDaFatia, duracaoTexto, textoFimFatia, ULTIMA_FASE_DA_FATIA } from '../src/logic/fatia.js';

test('modoFatia liga só com fatia=1', () => {
  assert.equal(modoFatia('?fatia=1'), true);
  assert.equal(modoFatia('?debug=1&fatia=1'), true);
  assert.equal(modoFatia('?fatia=0'), false);
  assert.equal(modoFatia(''), false);
  assert.equal(modoFatia(undefined), false);
});

test('a fatia termina no phase-end da fase 2, e só nele', () => {
  assert.equal(ULTIMA_FASE_DA_FATIA, 'fase2');
  assert.equal(fimDaFatia('fase2', 'phase-end'), true);
  assert.equal(fimDaFatia('tutorial', 'phase-end'), false);
  assert.equal(fimDaFatia('fase3', 'phase-end'), false);
  assert.equal(fimDaFatia('fase2', 'continue'), false);
});

test('duracaoTexto arredonda para segundos', () => {
  assert.equal(duracaoTexto(0), '0 s');
  assert.equal(duracaoTexto(42_400), '42 s');
  assert.equal(duracaoTexto(60_000), '1 min 0 s');
  assert.equal(duracaoTexto(252_600), '4 min 13 s');
  assert.equal(duracaoTexto(-5), '0 s');
  assert.equal(duracaoTexto(undefined), '0 s');
});

test('textoFimFatia traz placar da fase 2, duração e o que fazer', () => {
  const texto = textoFimFatia({ gols: 1, total: 3, duracaoMs: 252_600 });
  assert.match(texto, /FIM DA FATIA/);
  assert.match(texto, /1 gol em 3 pênaltis da fase 2/);
  assert.match(texto, /Duração: 4 min 13 s/);
  assert.match(texto, /gatilho ou Enter/);
  assert.match(textoFimFatia({ gols: 2, total: 3, duracaoMs: 0 }), /2 gols em 3 pênaltis/);
  assert.match(textoFimFatia({}), /0 gols em 0 pênaltis/);
});
