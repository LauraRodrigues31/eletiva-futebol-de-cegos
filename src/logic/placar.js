export function textoContador(tentativa, total, nomeDaFase = null) {
  if (!total) return '';
  const contador = `Tentativa ${tentativa} de ${total}`;
  return nomeDaFase ? `${nomeDaFase} · ${contador}` : contador;
}

export function textoResultado(result, { gol, erro }) {
  return result === 'goal' ? gol : erro;
}

export function textoDaConfirmacao(estado, gols, total, config, { semProxima = false } = {}) {
  const proxima = semProxima ? [] : config.placar.proximaFase[estado] ?? [];
  const linhas = [config.placar.titulos[estado], textoFinal(gols, total)];
  if (proxima.length) linhas.push('', ...proxima);
  return linhas.join('\n');
}

export function textoFinal(gols, total) {
  const palavraGol = gols === 1 ? 'gol' : 'gols';
  const palavraPenalti = total === 1 ? 'pênalti' : 'pênaltis';
  return `Você fez ${gols} ${palavraGol} em ${total} ${palavraPenalti}`;
}
