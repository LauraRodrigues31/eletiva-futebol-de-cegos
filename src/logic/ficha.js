const PX_POR_METRO = 1024;
const ENTRELINHA = 1.3;
const RESPIRO_PX = 48;

export function textoDaFicha(fichaConfig, { falada = false } = {}) {
  return falada ? '' : fichaConfig.linhas.join('\n');
}

export function alturaDoTexto(texto, tamanhoFonte) {
  const linhas = String(texto).split('\n').length;
  return (linhas * tamanhoFonte * ENTRELINHA + RESPIRO_PX * 2) / PX_POR_METRO;
}
