export function textoContador(tentativa, total) {
  if (!total) return '';
  return `${tentativa}/${total}`;
}

export function textoDaConfirmacao(estado, gols, total, config, { semProxima = false } = {}) {
  const proxima = semProxima ? [] : config.placar.proximaFase[estado] ?? [];
  const linhas = [config.placar.titulos[estado], textoFinal(gols, total)];
  if (proxima.length) linhas.push('', ...proxima);
  return linhas.join('\n');
}

export function textoFinal(gols, total) {
  const palavraGol = gols === 1 ? 'gol' : 'gols';
  const palavraChute = total === 1 ? 'chute' : 'chutes';
  return `Você fez ${gols} ${palavraGol} em ${total} ${palavraChute}`;
}
