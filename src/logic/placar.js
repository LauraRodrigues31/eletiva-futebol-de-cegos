export function textoContador(tentativa, total) {
  if (!total) return '';
  return `${tentativa}/${total}`;
}

export function textoDaProximaFase(estado, config, { falada = false } = {}) {
  if (falada) return '';
  return (config.placar.proximaFase[estado] ?? []).join('\n');
}

export function textoFinal(gols, total) {
  const palavraGol = gols === 1 ? 'gol' : 'gols';
  const palavraChute = total === 1 ? 'chute' : 'chutes';
  return `Você fez ${gols} ${palavraGol} em ${total} ${palavraChute}`;
}
