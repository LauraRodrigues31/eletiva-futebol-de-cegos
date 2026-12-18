export function textoContador(tentativa, total) {
  if (!total) return '';
  return `${tentativa}/${total}`;
}

export function textoDaProximaFase(estado, config, { falada = false } = {}) {
  if (falada) return '';
  return (config.placar.proximaFase[estado] ?? []).join('\n');
}
