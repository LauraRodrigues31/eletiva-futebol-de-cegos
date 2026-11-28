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

export function arcosNoTempo(tempoMs, { periodo, arcos, raioInicial, raioFinal, entrada }) {
  const base = tempoMs / periodo;
  const lista = [];
  for (let i = 0; i < arcos; i++) {
    const bruta = (base + i / arcos) % 1;
    const fase = bruta < 0 ? bruta + 1 : bruta;
    const acender = entrada > 0 ? Math.min(1, fase / entrada) : 1;
    lista.push({
      raio: raioInicial + (raioFinal - raioInicial) * fase,
      opacidade: acender * (1 - fase),
    });
  }
  return lista;
}
