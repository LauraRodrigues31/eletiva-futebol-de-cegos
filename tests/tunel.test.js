import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { existeSintetico } from '../src/logic/sintese.js';
import {
  medidasDaSala,
  comprimentoDoTrecho,
  inicioDosTrechos,
  pontoDaRoda,
  pontoDoTrecho,
  caixaDaSala,
  posicaoDoGrupo,
  valorNoTempo,
  eventosEntre,
  momentoDo,
  prontoEm,
  luzesDoTrecho,
  anguloAte,
  atualizarOlhar,
  raioNaEsfera,
  raioNaCaixa,
  pertoDaBoca,
  atualizarQuietude,
  detectarSacudida,
  seguirAngulo,
  escalaDeLeitura,
  opacidadeDaPiscada,
  ambienteDoTunel,
  ganhoDoAbaixar,
  ajusteDaVoz,
  vozSecaNaUrl,
  duracaoDaFala,
  linhasDaFicha,
  minutosDaPeneira,
  textoDaPonte,
  textoDoTrecho,
  fontesVisiveis,
  temFontePendente,
  sonsDoTrecho,
  midiaValida,
  proximoMarcoDaSaida,
  trechoInicial,
  instanteNaFala,
  momentosDaFala,
} from '../src/logic/tunel.js';

const T = CONFIG.tunel;
const perto = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// O que cada montagem de src/visual/tunel-memorias.js oferece ao roteiro: alvos (para 'esperar'),
// ações ('acao'), canais de luz além de espaco/placa, e âncoras para as mídias reais.
// Ao criar um alvo, uma ação ou uma âncora numa montagem, acrescente aqui também.
const ESPACOS = {
  patio: { alvos: ['lata'], acoes: ['lataRola'], luz: [], ancoras: ['muro'] },
  ginasio: { alvos: ['radio', 'bolaJogo'], acoes: ['placar', 'faixa', 'jogadores', 'cores', 'gol'], luz: ['radio'], ancoras: ['parede'] },
  campo: { alvos: [], acoes: ['shh', 'cobrar', 'replay', 'torcida'], luz: ['refletor', 'placar'], ancoras: ['telaoCampo', 'telaoCampoDir'] },
  roda: { alvos: ['medalha0', 'medalha1', 'medalha2', 'medalha3', 'medalha4'], acoes: ['medalha', 'ovacao'], luz: [], ancoras: ['parede', 'parede2', 'paredeDir', 'paredeDir2'] },
  palco: { alvos: ['telao'], acoes: ['acenderTelao'], luz: ['telao'], ancoras: ['telao'] },
  paris: { alvos: [], acoes: ['chuva', 'bronze', 'torcida'], luz: ['torre', 'placar'], ancoras: ['telaoParis', 'retratoParis'] },
  obra: { alvos: [], acoes: [], luz: ['fita'], ancoras: ['tapume'] },
  saida: { alvos: [], acoes: [], luz: [], ancoras: [] },
};
const INTERACOES = { sacudir: true, olhar: true, silencio: false, iluminar: false, voz: false }; // true: precisa de alvo

// ---------- geometria ----------

test('a sala usa as medidas do trecho, com o padrão onde faltam', () => {
  assert.deepEqual(medidasDaSala({}, T), T.sala);
  const m = medidasDaSala({ sala: { largura: 14 } }, T);
  assert.equal(m.largura, 14);
  assert.equal(m.profundidade, T.sala.profundidade);
  assert.equal(comprimentoDoTrecho({}, T), T.sala.profundidade + T.corredor.comprimento);
  assert.equal(comprimentoDoTrecho({ comprimento: 3 }, T), 3);
});

test('início dos trechos soma os comprimentos', () => {
  const tunel = { ...T, sala: { ...T.sala, profundidade: 7 }, corredor: { ...T.corredor, comprimento: 3 } };
  assert.deepEqual(inicioDosTrechos([{}, { comprimento: 4 }, {}, {}], tunel), [0, -10, -14, -24]);
  assert.deepEqual(inicioDosTrechos([], tunel), []);
});

test('o grupo põe o ponto do trecho na origem e o -z local na frente', () => {
  const origem = { x: 1.3, z: -0.7 };
  const frente = { x: Math.sin(0.4), z: -Math.cos(0.4) };
  for (const zLocal of [0, -6, -19.5]) {
    const g = posicaoDoGrupo({ origem, frente }, zLocal);
    const mundoX = g.x + Math.sin(g.rotY) * zLocal;
    const mundoZ = g.z + Math.cos(g.rotY) * zLocal;
    assert.ok(perto(mundoX, origem.x) && perto(mundoZ, origem.z), `z ${zLocal}`);
    assert.ok(perto(-Math.sin(g.rotY), frente.x) && perto(-Math.cos(g.rotY), frente.z));
  }
});

test('a roda põe as medalhas em volta da pessoa, à mesma distância, e gira', () => {
  const roda = { raio: 2, y: 1.5, angulos: [-90, 0, 90] };
  const meio = pontoDaRoda(roda, 1);
  assert.ok(perto(meio.x, 0) && perto(meio.frente, 2));
  assert.ok(perto(pontoDaRoda(roda, 0).x, -2) && perto(pontoDaRoda(roda, 2).x, 2));
  const girado = pontoDaRoda(roda, 1, 90);
  assert.ok(perto(girado.x, 2) && perto(girado.frente, 0, 1e-12));
  for (let k = 0; k < 3; k++) {
    const p = pontoDaRoda(roda, k, 17);
    assert.ok(perto(Math.hypot(p.x, p.frente), 2));
  }
});

test('pontos: pessoa, bola, pontos do config, medalhas, gol e atletas da saída', () => {
  const zs = inicioDosTrechos(T.trechos, T);
  const i = T.trechos.findIndex((t) => t.id === 'atenas04');
  assert.deepEqual(pontoDoTrecho(i, 'pessoa', CONFIG), { x: 0, y: 1.2, z: zs[i] });
  assert.equal(pontoDoTrecho(i, 'bola', CONFIG).z, zs[i] - T.bola.frente);
  const [x, y, frente] = T.trechos[i].pontos.marca;
  assert.deepEqual(pontoDoTrecho(i, 'marca', CONFIG), { x, y, z: zs[i] - frente });
  const esq = pontoDoTrecho(i, 'traveEsq', CONFIG);
  const dir = pontoDoTrecho(i, 'traveDir', CONFIG);
  assert.ok(esq.x < 0 && dir.x > 0);
  assert.ok(Math.abs(esq.x) < medidasDaSala(T.trechos[i], T).largura / 2, 'o gol cabe na sala');
  assert.ok(pontoDoTrecho(i, 'gol', CONFIG).z < esq.z, 'o gol (a rede) fica atrás da linha');

  const ouros = T.trechos.findIndex((t) => t.id === 'ouros');
  assert.ok(pontoDoTrecho(ouros, 'medalha2', CONFIG));
  assert.equal(pontoDoTrecho(0, 'medalha2', CONFIG), null, 'só há medalha onde há roda');
  assert.equal(pontoDoTrecho(0, 'gol', CONFIG), null, 'gol só onde há gol');
  assert.equal(pontoDoTrecho(0, 'nada', CONFIG), null);
  assert.equal(pontoDoTrecho(99, 'bola', CONFIG), null);

  const saida = T.trechos.length - 1;
  assert.ok(pontoDoTrecho(saida, 'peAtleta9', CONFIG));
  assert.ok(pontoDoTrecho(saida, 'cabecaAtleta9', CONFIG));
  assert.ok(pontoDoTrecho(saida, 'goleiro', CONFIG));
  assert.ok(pontoDoTrecho(saida, 'gol', CONFIG));
  assert.equal(pontoDoTrecho(saida, 'atleta99', CONFIG), null);
  assert.equal(pontoDoTrecho(i, 'atleta9', CONFIG), null);
});

test('a caixa da sala envolve a pessoa, com o "atrás" medido para trás', () => {
  const zs = inicioDosTrechos(T.trechos, T);
  T.trechos.forEach((t, i) => {
    const c = caixaDaSala(i, CONFIG);
    const m = medidasDaSala(t, T);
    assert.ok(c.min.x < 0 && c.max.x > 0 && c.min.y === 0, t.id);
    assert.ok(perto(c.max.z, zs[i] + m.atras) && perto(c.max.z - c.min.z, m.profundidade), t.id);
  });
});

// ---------- roteiro ----------

test('valorNoTempo interpola e segura as pontas', () => {
  const q = [[100, 0], [300, 1], [400, 0.5]];
  assert.equal(valorNoTempo(q, 0), 0);
  assert.equal(valorNoTempo(q, 200), 0.5);
  assert.equal(valorNoTempo(q, 350), 0.75);
  assert.equal(valorNoTempo(q, 9999), 0.5);
  assert.equal(valorNoTempo([], 50), 0);
  assert.equal(valorNoTempo([[0, 1]], 50), 1);
  assert.equal(valorNoTempo([[0, 0], [100, 0], [100, 1]], 100), 0);
});

test('eventosEntre: aberto embaixo, fechado em cima, nenhum perdido em quadros seguidos', () => {
  const roteiro = [{ emMs: 0 }, { emMs: 400 }, { emMs: 650 }, { emMs: 2600 }];
  assert.deepEqual(eventosEntre(roteiro, -1, 0).map((e) => e.emMs), [0]);
  assert.deepEqual(eventosEntre(roteiro, 0, 400).map((e) => e.emMs), [400]);
  assert.deepEqual(eventosEntre(roteiro, 400, 649).map((e) => e.emMs), []);
  let de = -1;
  const vistos = [];
  for (let t = 0; t <= 10000; t += 16) {
    vistos.push(...eventosEntre(roteiro, de, t));
    de = t;
  }
  assert.equal(vistos.length, roteiro.length);
});

test('pronto e momentoDo acham o primeiro evento do tipo, ou Infinity', () => {
  assert.equal(prontoEm([{ emMs: 10, tipo: 'som' }, { emMs: 2600, tipo: 'pronto' }]), 2600);
  assert.equal(prontoEm([]), Infinity);
  assert.equal(momentoDo(T.saida.depois, 'clarao'), 8800);
});

test('luzes do trecho: espaço e placa apagados por padrão, mais os canais do trecho', () => {
  assert.deepEqual(luzesDoTrecho({}), { espaco: [[0, 0]], placa: [[0, 0]] });
  const l = luzesDoTrecho({ luz: { placa: [[0, 1]], radio: [[0, 0.5]] } });
  assert.deepEqual(l.placa, [[0, 1]]);
  assert.deepEqual(l.radio, [[0, 0.5]]);
  assert.deepEqual(l.espaco, [[0, 0]]);
});

test('os sons da memória incluem os do roteiro e os das ações', () => {
  const sons = sonsDoTrecho({
    roteiro: [
      { tipo: 'som', som: 'chuva' },
      { tipo: 'acao', acao: 'shh' },
      { tipo: 'acao', acao: 'medalha' },
      { tipo: 'esperar', interacao: 'sacudir' },
    ],
    midias: [{}],
  });
  for (const n of ['chuva', 'shh1', 'shh9', 'golpe', 'lata', 'papel']) assert.ok(sons.includes(n), n);
  assert.deepEqual(sonsDoTrecho({}), []);
});

// ---------- olhar, apontar e gestos ----------

test('olhar sustentado enche dentro do cone e esvazia fora', () => {
  const cfg = T.olhar;
  const passos = Math.ceil(cfg.tempoMs / 10);
  let e = { acumuladoMs: 0 };
  for (let i = 0; i < passos; i++) e = atualizarOlhar(e, 5, 10, cfg);
  assert.equal(e.disparou, true);
  e = { acumuladoMs: 0 };
  for (let i = 0; i < passos - 1; i++) e = atualizarOlhar(e, 5, 10, cfg);
  e = atualizarOlhar(e, 40, 10, cfg);
  assert.equal(e.disparou, false);
  for (let i = 0; i < 1000; i++) e = atualizarOlhar(e, 40, 10, cfg);
  assert.equal(e.acumuladoMs, 0);
  assert.equal(e.progresso, 0);
});

test('ângulo até o alvo', () => {
  assert.ok(perto(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 1.6, z: 0 }, { x: 0, y: 1.6, z: -3 }), 0, 1e-6));
  assert.ok(perto(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }), 90, 1e-6));
  assert.equal(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), 180);
});

test('raio na esfera: acerta à frente, erra de lado e atrás, e dentro é distância 0', () => {
  const o = { x: 0, y: 0, z: 0 };
  const frente = { x: 0, y: 0, z: -2 };
  assert.ok(perto(raioNaEsfera(o, frente, { x: 0, y: 0, z: -5 }, 1), 4));
  assert.equal(raioNaEsfera(o, frente, { x: 3, y: 0, z: -5 }, 1), null);
  assert.equal(raioNaEsfera(o, frente, { x: 0, y: 0, z: 5 }, 1), null);
  assert.equal(raioNaEsfera(o, frente, { x: 0, y: 0, z: -0.5 }, 1), 0);
  assert.equal(raioNaEsfera(o, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -5 }, 1), null);
});

test('raio na caixa: de dentro, acha a parede, o chão ou o teto apontado', () => {
  const caixa = { min: { x: -3, y: 0, z: -10 }, max: { x: 3, y: 3, z: 1 } };
  const o = { x: 0, y: 1.6, z: 0 };
  const direita = raioNaCaixa(o, { x: 1, y: 0, z: 0 }, caixa);
  assert.ok(perto(direita.distancia, 3) && perto(direita.ponto.x, 3));
  const chao = raioNaCaixa(o, { x: 0, y: -1, z: 0 }, caixa);
  assert.ok(perto(chao.ponto.y, 0) && perto(chao.distancia, 1.6));
  const frente = raioNaCaixa(o, { x: 0, y: 0, z: -1 }, caixa);
  assert.ok(perto(frente.ponto.z, -10));
  assert.equal(raioNaCaixa(o, { x: 0, y: 0, z: 0 }, caixa), null);
});

test('shh: o controle perto da boca conta, longe ou na testa não', () => {
  const cabeca = { x: 0, y: 1.6, z: 0 };
  const frente = { x: 0, y: 0, z: -1 };
  const d = T.silencio.distanciaBoca;
  assert.equal(pertoDaBoca({ x: 0, y: 1.52, z: -0.12 }, cabeca, frente, d), true);
  assert.equal(pertoDaBoca({ x: 0.3, y: 1.1, z: -0.4 }, cabeca, frente, d), false);
  assert.equal(pertoDaBoca({ x: 0, y: 1.95, z: -0.05 }, cabeca, frente, d), false);
});

test('ficar parado pede silêncio só depois do tempo inteiro sem mexer a cabeça', () => {
  const cfg = T.silencio;
  let acc = 0;
  let r;
  for (let t = 0; t < cfg.quietoMs - 20; t += 20) {
    r = atualizarQuietude(acc, 1, 20, cfg);
    acc = r.acumuladoMs;
  }
  assert.equal(r.disparou, false);
  r = atualizarQuietude(acc, cfg.quietoGrausPorSegundo * 3, 20, cfg);
  assert.equal(r.acumuladoMs, 0, 'mexer a cabeça zera');
  acc = 0;
  for (let t = 0; t <= cfg.quietoMs; t += 20) {
    r = atualizarQuietude(acc, 1, 20, cfg);
    acc = r.acumuladoMs;
  }
  assert.equal(r.disparou, true);
});

test('sacudir: só acima da velocidade e no máximo uma vez por intervalo', () => {
  const cfg = T.pegar;
  assert.equal(detectarSacudida(NaN, cfg.sacudirVelocidade / 2, 1000, cfg).sacudiu, false);
  const a = detectarSacudida(NaN, cfg.sacudirVelocidade * 2, 1000, cfg);
  assert.equal(a.sacudiu, true);
  assert.equal(a.ultimaMs, 1000);
  assert.equal(detectarSacudida(a.ultimaMs, cfg.sacudirVelocidade * 2, 1000 + cfg.sacudirIntervaloMs / 2, cfg).sacudiu, false);
  assert.equal(detectarSacudida(a.ultimaMs, cfg.sacudirVelocidade * 2, 1000 + cfg.sacudirIntervaloMs, cfg).sacudiu, true);
});

test('foto segurada: cabe no olhar, a uma distância de leitura, sem crescer', () => {
  const cfg = T.pegar;
  assert.ok(cfg.distancia >= 1, 'longe do rosto');
  const graus = (m) => (2 * Math.atan(m / 2 / cfg.distancia) * 180) / Math.PI;
  for (const [largura, altura] of [[3.2, 1.8], [2.71, 1.8], [0.68, 1.46], [1.4, 1]]) {
    const e = escalaDeLeitura({ largura, altura }, cfg);
    const [gl, ga] = [graus(largura * e), graus(altura * e)];
    assert.ok(gl <= cfg.larguraGraus + 1e-6 && ga <= cfg.alturaGraus + 1e-6, `${largura} × ${altura}`);
    assert.ok(perto(gl, cfg.larguraGraus, 1e-6) || perto(ga, cfg.alturaGraus, 1e-6), 'ocupa o limite');
  }
  assert.equal(escalaDeLeitura({ largura: 0.2, altura: 0.2 }, cfg), 1);
});

test('a legenda segue o olhar pelo caminho mais curto, sem passar do alvo', () => {
  const a = seguirAngulo(0, 1, 2, 100);
  assert.ok(a > 0 && a < 1);
  let x = 0;
  for (let i = 0; i < 500; i++) x = seguirAngulo(x, 1, 2, 16);
  assert.ok(perto(x, 1, 1e-6));
  const b = seguirAngulo(Math.PI - 0.1, -Math.PI + 0.1, 2, 100);
  assert.ok(b > Math.PI - 0.1, 'atravessa o ±180° em vez de dar a volta');
});

// ---------- tempo e som ----------

test('piscada fecha, fica no escuro e abre', () => {
  const p = T.piscada;
  assert.equal(opacidadeDaPiscada(0, p).opacidade, 0);
  assert.equal(opacidadeDaPiscada(p.fecharMs + 1, p).opacidade, 1);
  assert.equal(opacidadeDaPiscada(p.fecharMs + 1, p).escuro, true);
  assert.equal(opacidadeDaPiscada(p.fecharMs - 1, p).escuro, false);
  const total = p.fecharMs + p.escuroMs + p.abrirMs;
  assert.equal(opacidadeDaPiscada(total, p).opacidade, 0);
  assert.equal(opacidadeDaPiscada(total, p).fim, true);
  assert.equal(opacidadeDaPiscada(total - 1, p).fim, false);
});

test('o estádio ao longe vai do abafado ao aberto, sem voltar', () => {
  const n = T.trechos.length;
  const lista = T.trechos.map((_, i) => ambienteDoTunel(i, n, CONFIG));
  assert.equal(lista[0].volume, T.ambiente.volumeInicial);
  assert.equal(lista[0].filtro, T.ambiente.filtroInicial);
  assert.equal(lista[n - 1].filtro, null);
  assert.ok(perto(lista[n - 1].volume, T.ambiente.volumeFinal));
  for (let i = 1; i < n; i++) {
    assert.ok(lista[i].volume >= lista[i - 1].volume);
    if (lista[i].filtro !== null) assert.ok(lista[i].filtro > lista[i - 1].filtro);
  }
});

test('abaixar para a voz: −9 dB é cerca de um terço, e desligado é 1', () => {
  assert.equal(ganhoDoAbaixar(false, 9), 1);
  assert.ok(perto(ganhoDoAbaixar(true, 9), 0.3548, 1e-3));
  assert.equal(ganhoDoAbaixar(true, -9), ganhoDoAbaixar(true, 9));
});

test('voz tratada: mais baixa, com filtro e eco; seca (?voz=seca) volta ao que era', () => {
  const t = ajusteDaVoz(CONFIG);
  const V = CONFIG.tunel.som.voz;
  assert.equal(t.volume, V.volume);
  assert.ok(t.volume > 0 && t.volume <= 1);
  assert.ok(t.eco > 0 && t.eco <= 1);
  assert.ok(t.passaAlta > 0 && t.passaAlta < 300);
  assert.ok(t.agudos.db < 0);
  assert.equal(t.abaixarDb, CONFIG.tunel.som.abaixarDb);
  const s = ajusteDaVoz(CONFIG, true);
  assert.deepEqual(s, { volume: 1, eco: 0, abaixarDb: V.abaixarSecaDb, passaAlta: 0, agudos: { freq: 6000, db: 0 } });
  assert.ok(s.abaixarDb > t.abaixarDb, 'tratada, o fundo abaixa menos');
  assert.equal(vozSecaNaUrl('?debug=1&estado=tunel&voz=seca'), true);
  assert.equal(vozSecaNaUrl('?debug=1&estado=tunel'), false);
  assert.equal(vozSecaNaUrl(undefined), false);
});

test('a fala dura pelo número de palavras, com um mínimo', () => {
  const cfg = { msPorPalavra: 400, minimoMs: 2000 };
  assert.equal(duracaoDaFala('', cfg), 2000);
  assert.equal(duracaoDaFala(null, cfg), 2000);
  assert.equal(duracaoDaFala('um dois', cfg), 2000);
  assert.equal(duracaoDaFala('  um  dois três quatro cinco seis ', cfg), 2400);
});

// ---------- conteúdo e saída ----------

test('a ficha mostra os pontos de verdade, ou que não houve chute', () => {
  const titulo = linhasDaFicha(null)[0];
  assert.deepEqual(linhasDaFicha(null), [titulo, 'sem chutes registrados']);
  assert.deepEqual(linhasDaFicha({ points: 0, maxPoints: 1200, goals: 0, attempts: 0 }), [titulo, 'sem chutes registrados']);
  assert.deepEqual(linhasDaFicha({ points: 450, maxPoints: 1200, goals: 1, attempts: 6 }), [titulo, '450 de 1200 pontos', '1 gol em 6 chutes']);
  assert.equal(linhasDaFicha({ points: 0, maxPoints: 1200, goals: 2, attempts: 6 })[2], '2 gols em 6 chutes');
});

test('a ponte só fala em minutos quando eles foram medidos', () => {
  assert.equal(textoDaPonte(CONFIG, NaN), T.ponte.texto);
  assert.equal(textoDaPonte(CONFIG, 0), T.ponte.texto);
  assert.ok(textoDaPonte(CONFIG, 6).startsWith('Você fez 6 minutos'));
  assert.ok(Number.isNaN(minutosDaPeneira([])));
  assert.ok(Number.isNaN(minutosDaPeneira([{ startedAt: 0, durationMs: 20000 }])));
  assert.equal(minutosDaPeneira([{ startedAt: 1000, durationMs: 5000 }, { startedAt: 300000, durationMs: 61000 }]), 6);
});

test('texto com fonte pendente só aparece com exibir: true', () => {
  const trecho = { texto: 'A e B', textoConferido: 'B', fontes: [{ nome: 'x', conferido: false }, { nome: 'y', conferido: true }] };
  assert.equal(temFontePendente(trecho), true);
  assert.equal(textoDoTrecho(trecho), 'B');
  assert.deepEqual(fontesVisiveis(trecho), ['y']);
  assert.equal(textoDoTrecho({ ...trecho, exibir: true }), 'A e B');
  assert.equal(textoDoTrecho({ texto: 'C', fontes: [{ nome: 'z', conferido: true }] }), 'C');
});

test('mídia real só entra com arquivo, crédito, licença e um tipo conhecido', () => {
  const boa = { tipo: 'foto', src: 'assets/tunel/x.jpg', credito: 'Fulano/Agência Brasil', licenca: 'CC BY 3.0 BR', em: 'muro' };
  assert.equal(midiaValida(boa), true);
  assert.equal(midiaValida({ ...boa, tipo: 'video' }), true);
  assert.equal(midiaValida({ ...boa, tipo: 'manchete' }), true);
  assert.equal(midiaValida({ ...boa, credito: '' }), false);
  assert.equal(midiaValida({ ...boa, licenca: undefined }), false);
  assert.equal(midiaValida({ ...boa, src: '' }), false);
  assert.equal(midiaValida({ ...boa, tipo: 'gif' }), false);
  assert.equal(midiaValida(null), false);
});

test('o Enter da operadora percorre os marcos da saída até o fim', () => {
  let fase = 'saidaAntes';
  const vistos = [];
  while (fase) {
    vistos.push(fase);
    fase = proximoMarcoDaSaida(fase);
  }
  assert.deepEqual(vistos, ['saidaAntes', 'espera', 'saidaDepois', 'clarao', 'final']);
});

test('trecho da URL fica dentro do túnel', () => {
  assert.equal(trechoInicial(NaN, 8), 0);
  assert.equal(trechoInicial(4, 8), 4);
  assert.equal(trechoInicial(40, 8), 7);
  assert.equal(trechoInicial(-2, 8), 0);
});

// ---------- o config do túnel ----------

test('config: todo trecho é completo, com espaço conhecido e id único', () => {
  const ids = new Set();
  for (const t of T.trechos) {
    assert.ok(t.id && t.ano && t.lugar, JSON.stringify(t).slice(0, 80));
    assert.ok(!ids.has(t.id), t.id);
    ids.add(t.id);
    assert.ok(ESPACOS[t.espaco], `${t.id}: espaço "${t.espaco}" não existe`);
    if (t.cor) assert.match(t.cor, /^#[0-9a-f]{6}$/i, t.id);
    assert.ok(textoDoTrecho(t), `${t.id}: nenhum texto para mostrar`);
    assert.ok(Array.isArray(t.fontes) && t.fontes.length > 0, `${t.id}: sem fonte`);
  }
  assert.equal(T.trechos.at(-1).espaco, 'saida', 'a saída é a última memória');
  assert.equal(T.trechos.filter((t) => t.espaco === 'saida').length, 1);
});

test('config: nenhum dado sem conferência vai para a sala sem querer', () => {
  for (const t of T.trechos) {
    if (!temFontePendente(t)) continue;
    assert.ok(t.exibir === true || typeof t.textoConferido === 'string', `${t.id}: fonte pendente sem textoConferido`);
  }
});

test('config: cada roteiro tem um pronto, e todo lugar, alvo, ação e luz existe', () => {
  T.trechos.forEach((t, i) => {
    if (t.espaco === 'saida') return;
    const roteiro = t.roteiro ?? [];
    const espaco = ESPACOS[t.espaco];
    assert.equal(roteiro.filter((e) => e.tipo === 'pronto').length, 1, `${t.id}: pronto`);
    const pronto = prontoEm(roteiro);
    for (const e of roteiro) {
      assert.ok(Number.isFinite(e.emMs) && e.emMs >= 0 && e.emMs <= pronto, `${t.id}: ${e.tipo} em ${e.emMs}`);
      if (e.onde) assert.ok(pontoDoTrecho(i, e.onde, CONFIG), `${t.id}: lugar "${e.onde}" não existe`);
      if (e.tipo === 'acao') assert.ok(espaco.acoes.includes(e.acao), `${t.id}: ação "${e.acao}" não existe em ${t.espaco}`);
      if (e.tipo === 'epoca') assert.ok(T.som.epocas[e.epoca], `${t.id}: época "${e.epoca}"`);
      if (e.tipo === 'narracao') assert.ok(t.narracao, `${t.id}: narração sem id`);
      if (e.tipo === 'esperar') {
        assert.ok(e.interacao in INTERACOES, `${t.id}: interação "${e.interacao}"`);
        assert.ok(e.maxMs > 0, `${t.id}: esperar sem maxMs prende a pessoa`);
        if (e.interacao !== 'voz') assert.ok(e.dica, `${t.id}: esperar sem dica`); // esperar a voz não pede nada à pessoa
        if (INTERACOES[e.interacao]) assert.ok(espaco.alvos.includes(e.alvo), `${t.id}: alvo "${e.alvo}" não existe em ${t.espaco}`);
      }
    }
    for (const canal of Object.keys(t.luz ?? {})) {
      assert.ok(['espaco', 'placa', ...espaco.luz].includes(canal), `${t.id}: luz "${canal}" não existe em ${t.espaco}`);
    }
  });
});

test('config: nada no mesmo instante de um esperar (o relógio para nele)', () => {
  for (const t of T.trechos) {
    const roteiro = t.roteiro ?? [];
    for (const e of roteiro.filter((x) => x.tipo === 'esperar')) {
      const juntos = roteiro.filter((x) => x !== e && x.emMs === e.emMs);
      assert.deepEqual(juntos, [], `${t.id}: eventos em ${e.emMs} junto do esperar`);
    }
  }
});

test('config: todo som usado tem arquivo ou é feito no código', () => {
  const usados = new Set();
  for (const t of T.trechos) for (const n of sonsDoTrecho(t)) usados.add(n);
  for (const e of [...T.saida.antes, ...T.saida.depois]) if (e.som) usados.add(e.som);
  for (const nome of usados) {
    // Gravações opcionais (CONFIG.sons.opcionais) tocam quando o arquivo está na pasta.
    assert.ok(CONFIG.sons.arquivos[nome] || CONFIG.sons.opcionais[nome] || existeSintetico(nome), `som "${nome}" não existe`);
  }
});

test('config: o "ou" de uma gravação opcional é um som que sempre existe', () => {
  for (const t of T.trechos) {
    for (const e of (t.roteiro ?? []).filter((x) => x.ou)) {
      assert.ok(CONFIG.sons.opcionais[e.som], `${t.id}: "${e.som}" não é gravação opcional`);
      assert.ok(CONFIG.sons.arquivos[e.ou] || existeSintetico(e.ou), `${t.id}: "${e.ou}" não existe`);
    }
  }
});

test('config: gravação opcional não repete o nome de um arquivo obrigatório', () => {
  for (const nome of Object.keys(CONFIG.sons.opcionais)) assert.equal(CONFIG.sons.arquivos[nome], undefined, nome);
});

test('config: as mídias reais são válidas e ficam numa âncora da montagem', () => {
  for (const t of T.trechos) {
    for (const m of t.midias ?? []) {
      assert.ok(midiaValida(m), `${t.id}: mídia sem fonte, crédito ou licença: ${m.src}`);
      // 'curva': o vídeo imersivo em volta da pessoa, que não usa âncora.
      if (m.em !== 'curva') assert.ok(ESPACOS[t.espaco].ancoras.includes(m.em), `${t.id}: âncora "${m.em}" não existe em ${t.espaco}`);
    }
  }
});

test('config: a saída usa lugares que existem e tem uma venda e um final', () => {
  const saida = T.trechos.length - 1;
  for (const e of [...T.saida.antes, ...T.saida.depois]) {
    for (const onde of [e.onde, e.ate, e.em].filter(Boolean)) {
      assert.ok(pontoDoTrecho(saida, onde, CONFIG), `saída: "${onde}" não existe`);
    }
    if (e.tipo === 'texto' && e.chave) assert.ok(T.saida.textos[e.chave], e.chave);
  }
  assert.equal(T.saida.depois.filter((e) => e.tipo === 'final').length, 1);
  assert.equal(T.saida.antes.filter((e) => e.tipo === 'venda').length, 1);
  assert.equal(T.saida.antes.filter((e) => e.tipo === 'ficha').length, 1);
});

test('config: um atleta da saída, e só um, recebe a venda, e é o que está sem', () => {
  const recebem = T.saida.atletas.filter((a) => a.recebeVenda);
  assert.equal(recebem.length, 1);
  assert.equal(recebem[0].venda, false);
});

// ---------- momentos presos à fala ----------

test('o momento cai na fala pela posição da frase no texto', () => {
  const texto = 'Natal, 1978. Em 1984, São Paulo.';
  assert.equal(instanteNaFala(texto, 'Natal', 10000), 0);
  assert.equal(instanteNaFala(texto, 'Em 1984', 10000), Math.round((10000 * texto.indexOf('Em 1984')) / texto.length));
  assert.equal(instanteNaFala(texto, 'Paris', 10000), null);
  assert.equal(instanteNaFala('', 'x', 1000), null);
});

test('momentos da fala: sem "fala", são da narração do trecho', () => {
  const trecho = { narracao: 'n2', naFala: [{ frase: 'a' }, { frase: 'b', fala: 'n0' }] };
  assert.deepEqual(momentosDaFala(trecho, 'n2').map((m) => m.frase), ['a']);
  assert.deepEqual(momentosDaFala(trecho, 'n0').map((m) => m.frase), ['b']);
  assert.deepEqual(momentosDaFala({}, 'n2'), []);
});

test('config: todo momento da fala acha a sua frase, e a ação existe', () => {
  for (const t of T.trechos) {
    if (!t.naFala) continue;
    // As falas do trecho: a narração dele e as falas extras do roteiro (com id e texto).
    const falas = { [t.narracao]: textoDoTrecho(t) };
    for (const e of t.roteiro ?? []) if (e.tipo === 'narracao' && e.id && e.texto) falas[e.id] = e.texto;
    for (const m of t.naFala) {
      const texto = falas[m.fala ?? t.narracao];
      assert.ok(texto, `${t.id}: fala "${m.fala}" não existe`);
      assert.ok(texto.includes(m.frase), `${t.id}: a frase "${m.frase}" não está na fala`);
      if (m.tipo === 'acao') assert.ok(ESPACOS[t.espaco].acoes.includes(m.acao), `${t.id}: ação "${m.acao}" não existe em ${t.espaco}`);
      assert.notEqual(m.tipo, 'esperar', `${t.id}: momento da fala não prende a pessoa`);
    }
  }
});

test('config: a foto com "aparece" acha a sua frase na narração', () => {
  for (const t of T.trechos) {
    const falas = { [t.narracao]: textoDoTrecho(t) };
    for (const e of t.roteiro ?? []) if (e.tipo === 'narracao' && e.id && e.texto) falas[e.id] = e.texto;
    for (const m of t.midias ?? []) {
      if (!m.aparece) continue;
      const texto = falas[m.fala ?? t.narracao];
      assert.ok(texto && texto.includes(m.aparece), `${t.id}: "${m.aparece}" não está na fala (${m.src})`);
    }
  }
});
