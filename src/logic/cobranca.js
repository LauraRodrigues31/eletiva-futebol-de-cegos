export function duracaoDaCobranca(roteiro) {
  return roteiro.reduce((maior, { emMs }) => Math.max(maior, emMs), 0);
}

export function alturaDoTexto(texto, { tamanhoFonte, entrelinha, respiroPx, pxPorMetro }) {
  const linhas = texto.split('\n').length;
  return (linhas * tamanhoFonte * entrelinha + respiroPx * 2) / pxPorMetro;
}
