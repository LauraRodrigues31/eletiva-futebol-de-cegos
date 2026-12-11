const SEM_ONDAS = Object.freeze({ ativa: false, opacidade: 0 });

export function forcaDaTentativa(porTentativa, tentativa) {
  if (!Array.isArray(porTentativa) || porTentativa.length === 0) return 1;
  const i = Math.min(porTentativa.length, Math.max(1, tentativa ?? 1)) - 1;
  return porTentativa[i];
}

export function efeitoDaFase(fases, estado, tentativa = 1) {
  const fase = fases?.[estado];
  if (!fase || !fase.ativa) return SEM_ONDAS;
  const bruta = (fase.opacidade ?? 1) * forcaDaTentativa(fase.porTentativa, tentativa);
  const opacidade = Math.min(1, Math.max(0, bruta));
  return { ativa: true, opacidade };
}

export function ondasDaFase(estado, config, tentativa = 1) {
  return efeitoDaFase(config.ondas?.fases, estado, tentativa);
}

const DEPOIS_DO_CHUTE = ['rolando', 'decidida', 'parada'];

export function bolaChutada(estadoBola) {
  return DEPOIS_DO_CHUTE.includes(estadoBola);
}

export function suave(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

function ondaNaFase(fase, { raioInicial, raioFinal, entrada }) {
  const acender = entrada > 0 ? suave(fase / entrada) : 1;
  const avanco = 1 - (1 - fase) * (1 - fase);
  return {
    fase,
    raio: raioInicial + (raioFinal - raioInicial) * avanco,
    opacidade: acender * (1 - suave(fase)),
  };
}

export function arcosNoTempo(tempoMs, config) {
  const { periodo, arcos } = config;
  const base = tempoMs / periodo;
  const lista = [];
  for (let i = 0; i < arcos; i++) {
    const bruta = (base + i / arcos) % 1;
    lista.push(ondaNaFase(bruta < 0 ? bruta + 1 : bruta, config));
  }
  return lista;
}

export function duracaoDoPulso({ duracaoMs, aneis, atrasoMs }) {
  return duracaoMs + Math.max(0, aneis - 1) * atrasoMs;
}

export function aneisDoPulso(tempoMs, config) {
  const { duracaoMs, aneis, atrasoMs } = config;
  const lista = [];
  for (let i = 0; i < aneis; i++) {
    const fase = (tempoMs - i * atrasoMs) / duracaoMs;
    lista.push(fase >= 0 && fase < 1 ? ondaNaFase(fase, config) : null);
  }
  return lista;
}

const LARGURA_DO_TRACO = 2.5;
const PONTA_CHEIA = 0.35;

export function alfaDoAnel(x, y, espessura) {
  const r = Math.hypot(x, y);
  if (r > 1 || r === 0) return 0;
  const centro = 1 - espessura;
  const desvio = (r - centro) / (espessura / LARGURA_DO_TRACO);
  return Math.exp(-desvio * desvio);
}

export function alfaDaOnda(x, y, { espessura, abertura }) {
  const traco = alfaDoAnel(x, y, espessura);
  if (traco === 0) return 0;
  const meia = abertura / 2;
  const angulo = (Math.atan2(Math.abs(y), Math.abs(x)) * 180) / Math.PI;
  const cheia = meia * PONTA_CHEIA;
  const pontas = 1 - suave((angulo - cheia) / (meia - cheia));
  return traco * pontas;
}
