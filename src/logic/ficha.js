import { textoFinal } from './placar.js';

const PX_POR_METRO = 1024;
const ENTRELINHA = 1.3;
const RESPIRO_PX = 48;

// Placar das fases que valem ponto, a partir do total de systems.tentativas.ficha().
export function placarDaFicha(total) {
  return { gols: total?.goals ?? 0, total: total?.attempts ?? 0 };
}

// Texto da ficha da peneira. Não depende do placar além do número: não elogia nem lamenta.
export function textoDaFicha({ gols, total }, fichaConfig, { soPlacar = false } = {}) {
  const placar = textoFinal(gols, total);
  const linhas = soPlacar ? fichaConfig.linhas.filter((linha) => linha.includes('{placar}')) : fichaConfig.linhas;
  const corpo = linhas.map((linha) => linha.replaceAll('{placar}', placar));
  return [fichaConfig.titulo, '', ...corpo].join('\n');
}

export function alturaDoTexto(texto, tamanhoFonte) {
  const linhas = String(texto).split('\n').length;
  return (linhas * tamanhoFonte * ENTRELINHA + RESPIRO_PX * 2) / PX_POR_METRO;
}
