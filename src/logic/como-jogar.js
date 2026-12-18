import { suave } from './ondas.js';

const PARTES = Object.freeze({ preparar: 'grip', chutar: 'gatilho' });

export function etapaDoComoJogar({ fase, pausa, estadoBola, proximidade, preparado, tentativa, liberado = true }, config) {
  if (!config.comoJogar.fases.includes(fase) || pausa || estadoBola !== 'esperando' || !liberado) return null;
  if (tentativa > config.comoJogar.tentativas) return null;
  if (!preparado && proximidade !== 'perto') return 'andar';
  return preparado ? 'chutar' : 'preparar';
}

export function parteDaEtapa(etapa) {
  return PARTES[etapa] ?? null;
}

export function ladoDoControle(maos) {
  return maos === 'esquerda' ? 'esquerdo' : 'direito';
}

export function setaLigada(config) {
  return config.comoJogar.seta.ativa !== false;
}

export function controleVisivel(etapa, noOculos, config) {
  if (!parteDaEtapa(etapa)) return false;
  return noOculos || !config.comoJogar.controle.soNoOculos;
}

export function centroDoPainel(meiaAltura, alturaTexto, { margem, centroNoVr }) {
  if (meiaAltura == null) return centroNoVr;
  return -meiaAltura + margem + alturaTexto / 2;
}

export function alturasDaDemo(meiaAltura, alturaTexto, meiaAlturaControle, config) {
  const texto = centroDoPainel(meiaAltura, alturaTexto, config.comoJogar.painel);
  const controle = texto + alturaTexto / 2 + config.comoJogar.controle.folga + meiaAlturaControle;
  return { texto, controle };
}

export function cicloDaSeta(config) {
  const { crescerMs, segurarMs, sumirMs } = config.comoJogar.seta;
  return crescerMs + segurarMs + sumirMs;
}

const desacelerar = (p) => 1 - (1 - p) ** 3;

export function folgaDaBola(config) {
  const s = config.comoJogar.seta;
  return config.ondas.anel.raioFinal + formaDaSeta(s).alcance + s.respiroOndas;
}

export function setaNoChao(pe, bola, decorridoMs, config) {
  const s = config.comoJogar.seta;
  const dx = bola.x - pe.x;
  const dz = bola.z - pe.z;
  const distancia = Math.hypot(dx, dz);
  const total = distancia - s.afastamentoPe - folgaDaBola(config);
  if (total < s.minimo) return null;

  const ux = dx / distancia;
  const uz = dz / distancia;
  const ciclo = cicloDaSeta(config);
  const t = ((decorridoMs % ciclo) + ciclo) % ciclo;
  const crescendo = Math.min(1, t / s.crescerMs);
  const apagando = Math.max(0, (t - s.crescerMs - s.segurarMs) / s.sumirMs);

  return {
    origem: { x: pe.x + ux * s.afastamentoPe, z: pe.z + uz * s.afastamentoPe },
    angulo: Math.atan2(-dz, dx),
    comprimento: total * desacelerar(crescendo),
    opacidade: s.opacidade * (1 - suave(apagando)),
  };
}

const ALCANCE = 2.2;
const DIAGONAL = Math.SQRT1_2;

export function formaDaSeta({ espessura, braco }) {
  const alcance = espessura * ALCANCE;
  const pontaX = braco * DIAGONAL;
  return { espessura, braco, alcance, pontaX, pontaY: pontaX, recuoCabeca: pontaX + alcance, meiaAltura: pontaX + alcance };
}

function distanciaAoSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function alfaDoTraco(distancia, espessura) {
  return Math.exp(-((distancia / espessura) ** 2));
}

export function alfaDaCabeca(x, y, forma) {
  const { pontaX, pontaY, recuoCabeca, espessura } = forma;
  const d = Math.min(
    distanciaAoSegmento(x, y, -recuoCabeca, 0, 0, 0),
    distanciaAoSegmento(x, y, 0, 0, -pontaX, pontaY),
    distanciaAoSegmento(x, y, 0, 0, -pontaX, -pontaY),
  );
  return alfaDoTraco(d, espessura);
}

export function partesDaSeta(comprimento, forma) {
  const minimo = forma.recuoCabeca;
  if (comprimento >= minimo) return { meio: comprimento - minimo, escala: 1 };
  return { meio: 0, escala: Math.max(0, comprimento / minimo) };
}

export function tempoDoAperto(decorridoMs, duracaoS, periodoMs) {
  const periodo = Math.max(periodoMs, duracaoS * 1000);
  const t = ((decorridoMs % periodo) + periodo) % periodo;
  return Math.min(t / 1000, duracaoS);
}
