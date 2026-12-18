import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  etapaDoComoJogar,
  parteDaEtapa,
  ladoDoControle,
  setaLigada,
  controleVisivel,
  centroDoPainel,
  alturasDaDemo,
  cicloDaSeta,
  setaNoChao,
  folgaDaBola,
  formaDaSeta,
  alfaDoTraco,
  alfaDaCabeca,
  partesDaSeta,
  tempoDoAperto,
} from '../src/logic/como-jogar.js';

const s = CONFIG.comoJogar.seta;
const jogada = { fase: 'tutorial', tentativa: 1, pausa: false, estadoBola: 'esperando', proximidade: 'longe', preparado: false };
const folga = folgaDaBola(CONFIG);
const perto = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('longe da bola, anda; perto, prepara; preparado, chuta', () => {
  assert.equal(etapaDoComoJogar(jogada, CONFIG), 'andar');
  assert.equal(etapaDoComoJogar({ ...jogada, proximidade: 'perto' }, CONFIG), 'preparar');
  assert.equal(etapaDoComoJogar({ ...jogada, proximidade: 'perto', preparado: true }, CONFIG), 'chutar');
});

test('com o preparo segurado (introdução do treino tocando), o controle não aparece', () => {
  for (const extra of [{}, { proximidade: 'perto' }]) {
    assert.equal(etapaDoComoJogar({ ...jogada, ...extra, liberado: false }, CONFIG), null);
  }
  assert.equal(etapaDoComoJogar({ ...jogada, proximidade: 'perto', liberado: true }, CONFIG), 'preparar');
});

test('a seta e o controle só aparecem no primeiro chute', () => {
  for (const tentativa of [2, 3]) {
    assert.equal(etapaDoComoJogar({ ...jogada, tentativa }, CONFIG), null, `tentativa ${tentativa}`);
    assert.equal(etapaDoComoJogar({ ...jogada, tentativa, proximidade: 'perto' }, CONFIG), null);
    assert.equal(etapaDoComoJogar({ ...jogada, tentativa, proximidade: 'perto', preparado: true }, CONFIG), null);
  }
});

test('fora do treino, na pausa e com a bola fora de espera não mostra nada', () => {
  for (const fase of ['fase2', 'fase3', 'vestiario', 'fim-tutorial', null]) {
    assert.equal(etapaDoComoJogar({ ...jogada, fase }, CONFIG), null, String(fase));
  }
  assert.equal(etapaDoComoJogar({ ...jogada, pausa: true }, CONFIG), null);
  for (const estadoBola of ['rolando', 'decidida', 'parada', 'preparando']) {
    assert.equal(etapaDoComoJogar({ ...jogada, estadoBola }, CONFIG), null, estadoBola);
  }
});

test('as fases seguem o config', () => {
  const config = { ...CONFIG, comoJogar: { ...CONFIG.comoJogar, fases: ['fase2'] } };
  assert.equal(etapaDoComoJogar({ ...jogada, fase: 'fase2' }, config), 'andar');
  assert.equal(etapaDoComoJogar(jogada, config), null);
});

test('preparar mostra o grip e chutar mostra o gatilho, como no kicker', () => {
  assert.equal(parteDaEtapa('preparar'), 'grip');
  assert.equal(parteDaEtapa('chutar'), 'gatilho');
  assert.equal(parteDaEtapa('andar'), null);
  assert.equal(parteDaEtapa(null), null);
});

test('mostra a mão direita, a não ser que só a esquerda chute', () => {
  assert.equal(ladoDoControle('ambas'), 'direito');
  assert.equal(ladoDoControle('direita'), 'direito');
  assert.equal(ladoDoControle('esquerda'), 'esquerdo');
});

test('a seta no chão está desligada, mas volta pelo config', () => {
  assert.equal(setaLigada(CONFIG), false);
  const ligada = { ...CONFIG, comoJogar: { ...CONFIG.comoJogar, seta: { ...s, ativa: true } } };
  assert.equal(setaLigada(ligada), true);
});

test('o controle do Quest só aparece no óculos, e só ao preparar ou chutar', () => {
  assert.equal(controleVisivel('preparar', true, CONFIG), true);
  assert.equal(controleVisivel('chutar', true, CONFIG), true);
  assert.equal(controleVisivel('preparar', false, CONFIG), false);
  assert.equal(controleVisivel('chutar', false, CONFIG), false);
  assert.equal(controleVisivel('andar', true, CONFIG), false);
  assert.equal(controleVisivel(null, true, CONFIG), false);
  const tambemNoPc = { ...CONFIG, comoJogar: { ...CONFIG.comoJogar, controle: { ...CONFIG.comoJogar.controle, soNoOculos: false } } };
  assert.equal(controleVisivel('preparar', false, tambemNoPc), true);
});

test('na tela o painel encosta na borda de baixo; no óculos fica numa altura fixa', () => {
  const p = CONFIG.comoJogar.painel;
  perto(centroDoPainel(0.5, 0.06, p), -0.5 + p.margem + 0.03);
  perto(centroDoPainel(0.5, 0.06, p) - 0.03, -0.5 + p.margem);
  assert.equal(centroDoPainel(null, 0.06, p), p.centroNoVr);
});

test('o controle fica logo acima do texto, com a folga do config', () => {
  const { folga } = CONFIG.comoJogar.controle;
  const { texto, controle } = alturasDaDemo(0.5, 0.06, 0.12, CONFIG);
  perto(texto, centroDoPainel(0.5, 0.06, CONFIG.comoJogar.painel));
  perto(controle - 0.12, texto + 0.03 + folga);
  const noVr = alturasDaDemo(null, 0.06, 0.12, CONFIG);
  perto(noVr.texto, CONFIG.comoJogar.painel.centroNoVr);
  perto(noVr.controle - 0.12, noVr.texto + 0.03 + folga);
});

test('a seta nasce no pé, aponta para a bola e para antes dela', () => {
  const pe = { x: 1, z: 2 };
  const bola = { x: 1, z: -2 };
  const fim = setaNoChao(pe, bola, s.crescerMs, CONFIG);
  perto(fim.origem.x, 1);
  perto(fim.origem.z, 2 - s.afastamentoPe);
  perto(fim.comprimento, 4 - s.afastamentoPe - folga);
  const ponta = { x: fim.origem.x + Math.cos(fim.angulo) * fim.comprimento, z: fim.origem.z - Math.sin(fim.angulo) * fim.comprimento };
  perto(ponta.x, bola.x);
  perto(ponta.z, bola.z + folga);
});

test('o ângulo leva o +x local até a bola em qualquer direção', () => {
  for (const bola of [{ x: 3, z: 0 }, { x: -3, z: 0 }, { x: 0, z: 3 }, { x: 2, z: -2 }]) {
    const { angulo } = setaNoChao({ x: 0, z: 0 }, bola, 0, CONFIG);
    const d = Math.hypot(bola.x, bola.z);
    perto(Math.cos(angulo), bola.x / d);
    perto(-Math.sin(angulo), bola.z / d);
  }
});

test('a seta cresce do pé até a bola, segura, apaga e recomeça', () => {
  const pe = { x: 0, z: 0 };
  const bola = { x: 0, z: -3 };
  const total = 3 - s.afastamentoPe - folga;
  assert.equal(setaNoChao(pe, bola, 0, CONFIG).comprimento, 0);
  const meio = setaNoChao(pe, bola, s.crescerMs / 2, CONFIG).comprimento;
  assert.ok(meio > total / 2 && meio < total, 'desacelera no fim');
  perto(setaNoChao(pe, bola, s.crescerMs + s.segurarMs, CONFIG).comprimento, total);
  perto(setaNoChao(pe, bola, s.crescerMs + s.segurarMs, CONFIG).opacidade, s.opacidade);
  const apagando = setaNoChao(pe, bola, s.crescerMs + s.segurarMs + s.sumirMs / 2, CONFIG).opacidade;
  assert.ok(apagando > 0 && apagando < s.opacidade);
  perto(setaNoChao(pe, bola, cicloDaSeta(CONFIG) - 1e-6, CONFIG).opacidade, 0, 1e-6);
  assert.equal(setaNoChao(pe, bola, cicloDaSeta(CONFIG), CONFIG).comprimento, 0);
  assert.deepEqual(setaNoChao(pe, bola, 300, CONFIG), setaNoChao(pe, bola, 300 + 5 * cicloDaSeta(CONFIG), CONFIG));
});

test('o comprimento só cresce durante o ciclo', () => {
  let anterior = -1;
  for (let t = 0; t < cicloDaSeta(CONFIG); t += 20) {
    const { comprimento } = setaNoChao({ x: 0, z: 0 }, { x: 0, z: -4 }, t, CONFIG);
    assert.ok(comprimento >= anterior, `t = ${t}`);
    anterior = comprimento;
  }
});

test('a seta para antes das ondas da bola: nem o brilho da ponta entra nelas', () => {
  const forma = formaDaSeta(s);
  const { origem, angulo, comprimento } = setaNoChao({ x: 0, z: 0 }, { x: 0, z: -5 }, s.crescerMs, CONFIG);
  const ponta = { x: origem.x + Math.cos(angulo) * comprimento, z: origem.z - Math.sin(angulo) * comprimento };
  const ateABola = Math.hypot(ponta.x, ponta.z + 5);
  assert.ok(ateABola - forma.alcance >= CONFIG.ondas.anel.raioFinal, `${ateABola}`);
  perto(ateABola, CONFIG.ondas.anel.raioFinal + forma.alcance + s.respiroOndas);
});

test('a folga segue o tamanho das ondas', () => {
  const ondas = { ...CONFIG.ondas, anel: { ...CONFIG.ondas.anel, raioFinal: 1 } };
  perto(folgaDaBola({ ...CONFIG, ondas }) - folga, 1 - CONFIG.ondas.anel.raioFinal);
});

test('perto demais da bola não há seta', () => {
  const limite = s.afastamentoPe + folga + s.minimo;
  assert.equal(setaNoChao({ x: 0, z: 0 }, { x: 0, z: -(limite - 0.01) }, 0, CONFIG), null);
  assert.equal(setaNoChao({ x: 0, z: 0 }, { x: 0, z: 0 }, 0, CONFIG), null);
  assert.ok(setaNoChao({ x: 0, z: 0 }, { x: 0, z: -(limite + 0.01) }, 0, CONFIG));
});

const forma = formaDaSeta(s);

test('a forma da seta: braços a 45° e traço que some no alcance', () => {
  perto(forma.pontaX, s.braco * Math.SQRT1_2);
  perto(forma.pontaY, forma.pontaX);
  perto(forma.recuoCabeca, forma.pontaX + forma.alcance);
  assert.ok(alfaDoTraco(forma.alcance, s.espessura) < 0.01);
});

test('o traço é forte no miolo e suave para os lados, como as ondas', () => {
  assert.equal(alfaDoTraco(0, s.espessura), 1);
  let anterior = 1;
  for (let d = 0.01; d <= forma.alcance; d += 0.01) {
    const a = alfaDoTraco(d, s.espessura);
    assert.ok(a < anterior, `d = ${d}`);
    anterior = a;
  }
});

test('a cabeça é uma linha com dois braços abertos, no formato da imagem', () => {
  assert.equal(alfaDaCabeca(0, 0, forma), 1);
  assert.equal(alfaDaCabeca(-forma.recuoCabeca / 2, 0, forma), 1);
  assert.equal(alfaDaCabeca(-forma.pontaX, forma.pontaY, forma), 1);
  assert.equal(alfaDaCabeca(-forma.pontaX, -forma.pontaY, forma), 1);
  assert.equal(alfaDaCabeca(-forma.pontaX / 2, forma.pontaY / 2, forma), 1);
  assert.ok(alfaDaCabeca(-forma.pontaX, forma.pontaY / 2, forma) < 0.05, 'aberta entre o braço e a linha');
  assert.ok(alfaDaCabeca(forma.alcance, 0, forma) < 0.01, 'nada além da ponta');
  assert.ok(alfaDaCabeca(-forma.pontaX, forma.pontaY + forma.alcance, forma) < 0.01, 'nada além do braço');
});

test('a cabeça é simétrica e as pontas dos braços são redondas', () => {
  for (const [x, y] of [[-0.1, 0.05], [-0.2, 0.18], [-0.25, 0.3]]) {
    perto(alfaDaCabeca(x, y, forma), alfaDaCabeca(x, -y, forma));
  }
  const raio = s.espessura;
  const ponta = { x: -forma.pontaX, y: forma.pontaY };
  const alfas = [0, 1, 2, 3].map((i) => {
    const a = (Math.PI / 4) * 3 + (i * Math.PI) / 8 - Math.PI / 4;
    return alfaDaCabeca(ponta.x + Math.cos(a) * raio, ponta.y + Math.sin(a) * raio, forma);
  });
  for (const a of alfas) perto(a, alfaDoTraco(raio, s.espessura), 1e-9);
});

test('as peças emendam sem degrau: a borda da cabeça tem o perfil do meio', () => {
  for (let y = 0; y <= forma.alcance; y += 0.02) {
    perto(alfaDaCabeca(-forma.recuoCabeca, y, forma), alfaDoTraco(y, s.espessura), 0.01);
  }
});

test('o meio estica; seta menor que a cabeça encolhe inteira', () => {
  assert.deepEqual(partesDaSeta(2, forma), { meio: 2 - forma.recuoCabeca, escala: 1 });
  assert.deepEqual(partesDaSeta(forma.recuoCabeca, forma), { meio: 0, escala: 1 });
  assert.deepEqual(partesDaSeta(forma.recuoCabeca / 2, forma), { meio: 0, escala: 0.5 });
  assert.deepEqual(partesDaSeta(0, forma), { meio: 0, escala: 0 });
});

test('o aperto toca o clipe inteiro e espera até completar o período', () => {
  assert.equal(tempoDoAperto(0, 0.7, 1500), 0);
  perto(tempoDoAperto(350, 0.7, 1500), 0.35);
  assert.equal(tempoDoAperto(700, 0.7, 1500), 0.7);
  assert.equal(tempoDoAperto(1200, 0.7, 1500), 0.7);
  assert.equal(tempoDoAperto(1500, 0.7, 1500), 0);
  perto(tempoDoAperto(1500 * 4 + 100, 0.7, 1500), 0.1);
});

test('período menor que o clipe não corta o aperto', () => {
  assert.equal(tempoDoAperto(650, 0.7, 300), 0.65);
  assert.equal(tempoDoAperto(700, 0.7, 300), 0);
});
