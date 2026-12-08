import { suave } from './ondas.js';

const embrulhar = (graus) => ((((graus + 180) % 360) + 360) % 360) - 180;

export const LADOS = Object.freeze(['cima', 'direita', 'baixo', 'esquerda']);

export function rumo(direcao) {
  return (Math.atan2(direcao.x, -direcao.z) * 180) / Math.PI;
}

export function anguloDoAlvo(cabeca, direcao, alvo) {
  return embrulhar(rumo({ x: alvo.x - cabeca.x, z: alvo.z - cabeca.z }) - rumo(direcao));
}

export function ladoDoAlvo(angulo, anterior = null, histerese = 0) {
  const a = embrulhar(angulo);
  const atual = LADOS.indexOf(anterior);
  if (atual >= 0 && Math.abs(embrulhar(a - atual * 90)) <= 45 + histerese) return anterior;
  if (Math.abs(a) <= 45) return 'cima';
  if (Math.abs(a) > 135) return 'baixo';
  return a > 0 ? 'direita' : 'esquerda';
}

export function precisaDaSeta({ estadoBola, preparado }) {
  return estadoBola === 'esperando' && !preparado;
}

export function passoDaSeta({ lado, nivel }, alvo, dtMs, transicaoMs) {
  const passo = transicaoMs > 0 ? dtMs / transicaoMs : 1;
  if (alvo !== lado) {
    const descendo = Math.max(0, nivel - passo);
    return descendo > 0 ? { lado, nivel: descendo } : { lado: alvo, nivel: 0 };
  }
  if (lado === null) return { lado, nivel: 0 };
  return { lado, nivel: Math.min(1, nivel + passo) };
}

const VERTICE = 0.5;
const ABERTURA = 0.7;
const PONTA_CHEIA = 0.6;

function pertoDoSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return { distancia: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
}

export function alfaDaSeta(x, y, { proporcao, espessura }) {
  const u = Math.abs(x) * proporcao;
  const braco = ABERTURA * proporcao;
  const { distancia, t } = pertoDoSegmento(u, y, 0, VERTICE, braco, -VERTICE);
  const traco = Math.exp(-((distancia / espessura) ** 2));
  const pontas = 1 - suave((t - PONTA_CHEIA) / (1 - PONTA_CHEIA));
  return traco * pontas;
}
