// Túnel do tempo: posições, roteiro, luz, olhar e piscada. Sem THREE nem DOM.
// Coordenadas locais do grupo do túnel: o eixo é -z e a pessoa fica no trecho i em (0, 0, z_i).

const GRAUS = 180 / Math.PI;
const SEM_FILTRO = 20000;

export function inicioDosTrechos(trechos, comprimentoPadrao) {
  const inicios = [];
  let z = 0;
  for (const trecho of trechos) {
    inicios.push(z);
    z -= trecho.comprimento ?? comprimentoPadrao;
  }
  return inicios;
}

export function ladoDoTrecho(indice) {
  return indice % 2 === 0 ? -1 : 1;
}

export function medidasDoTrecho(trecho, tunel) {
  return {
    largura: trecho.largura ?? tunel.largura,
    altura: trecho.altura ?? tunel.altura,
    comprimento: trecho.comprimento ?? tunel.comprimentoPadrao,
  };
}

export function medidasDoPainel(trecho, tunel) {
  return {
    largura: trecho.painel?.largura ?? tunel.painel.largura,
    altura: trecho.painel?.altura ?? tunel.painel.altura,
  };
}

// Quanto o centro do painel sai da parede para a borda de trás não entrar nela, com a inclinação.
function recuoDoPainel(trecho, tunel) {
  const { largura } = medidasDoPainel(trecho, tunel);
  return (largura / 2) * Math.sin(tunel.painel.inclinacaoGraus / GRAUS) + 0.02;
}

export function rotacaoDoPainel(indice, config) {
  return (-ladoDoTrecho(indice) * (90 - config.tunel.painel.inclinacaoGraus)) / GRAUS;
}

function atletaPorNumero(saida, numero) {
  return saida.atletas.find((a) => a.numero === numero) ?? null;
}

// Um ponto do trecho, em coordenadas locais do grupo. onde desconhecido → null.
export function pontoDoTrecho(indice, onde, config) {
  const tunel = config.tunel;
  const trecho = tunel.trechos[indice];
  if (!trecho || typeof onde !== 'string') return null;
  const z = inicioDosTrechos(tunel.trechos, tunel.comprimentoPadrao)[indice];
  const L = tunel.layout;
  const m = medidasDoTrecho(trecho, tunel);
  const lado = ladoDoTrecho(indice);
  const meia = m.largura / 2;
  const raio = config.bola.raio;
  const p = (x, y, dz) => ({ x, y, z: z - dz });

  if (onde === 'pessoa') return p(0, 0, 0);
  if (onde === 'bola') return p(0, raio, indice === 0 ? L.bolaInicio : L.bola);
  if (onde === 'chao') return p(0, 0.05, indice === 0 ? L.bolaInicio : L.bola);
  if (onde === 'painel') return p(lado * (meia - recuoDoPainel(trecho, tunel)), L.painel.y, L.painel.z);
  if (onde === 'paredeOposta') return p(-lado * meia, 0.6, 1.4);
  if (onde === 'vitrine') return p(-lado * (meia - L.vitrine.recuo), 0, L.vitrine.z);
  if (onde === 'fundo') return p(0, 1.5, L.fundo);
  if (onde === 'placa') return p(lado * (meia - 0.02), L.placa, L.painel.z);

  const nicho = /^(base)?[nN]icho(\d)$/.exec(onde);
  if (nicho) {
    const k = Number(nicho[2]);
    const dz = L.nichos.inicio + L.nichos.passo * k;
    return nicho[1] ? p(lado * (meia - 0.25), raio, dz) : p(lado * (meia - 0.03), L.nichos.y, dz);
  }

  const distanciaGol = trecho.gol?.distancia ?? (trecho.efeito === 'saida' ? tunel.saida.gol.distancia : null);
  if (onde === 'traveEsq' || onde === 'traveDir' || onde === 'gol') {
    if (distanciaGol === null) return null;
    if (onde === 'gol') return p(0, 0.6, distanciaGol + 0.5);
    const x = config.gol.largura / 2;
    return p(onde === 'traveEsq' ? -x : x, config.sons.chamador.alturaBatida, distanciaGol);
  }

  // O túnel em obra abre na parede oposta à do painel, para o painel não escondê-lo.
  if (onde === 'moldura') {
    if (!trecho.obra) return null;
    const { inicio, largura, fundo } = trecho.obra;
    return p(-lado * (meia + fundo - 0.05), 1.4, inicio + largura / 2);
  }

  if (trecho.efeito === 'saida') {
    const s = tunel.saida;
    if (onde === 'goleiro') return p(0, 1.6, s.goleiro.distancia);
    const atleta = /^(pe|cabeca)?[aA]tleta(\d+)$/.exec(onde);
    if (atleta) {
      const a = atletaPorNumero(s, Number(atleta[2]));
      if (!a) return null;
      if (atleta[1] === 'pe') return p(a.x + 0.15, raio, s.distanciaAtletas - 0.35);
      return p(a.x, 1.6, s.distanciaAtletas);
    }
  }
  return null;
}

// Onde o grupo fica para o ponto local (0, 0, zDoTrecho) cair na origem, com o -z local na frente.
export function posicaoDoGrupo({ origem, frente }, zDoTrecho) {
  return {
    x: origem.x + frente.x * zDoTrecho,
    z: origem.z + frente.z * zDoTrecho,
    rotY: Math.atan2(-frente.x, -frente.z),
  };
}

// Interpolação linear em [[ms, valor], …]; antes do primeiro, o primeiro; depois do último, o último.
export function valorNoTempo(quadros, t) {
  if (!Array.isArray(quadros) || quadros.length === 0) return 0;
  if (t <= quadros[0][0]) return quadros[0][1];
  for (let i = 1; i < quadros.length; i++) {
    const [t1, v1] = quadros[i];
    if (t <= t1) {
      const [t0, v0] = quadros[i - 1];
      return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return quadros[quadros.length - 1][1];
}

export function eventosEntre(roteiro, de, ate) {
  return (roteiro ?? []).filter((e) => e.emMs > de && e.emMs <= ate).sort((a, b) => a.emMs - b.emMs);
}

export function momentoDo(roteiro, tipo) {
  const evento = (roteiro ?? []).find((e) => e.tipo === tipo);
  return evento ? evento.emMs : Infinity;
}

export function prontoEm(roteiro) {
  return momentoDo(roteiro, 'pronto');
}

export function roteiroDoTrecho(trecho, tunel) {
  const base = trecho.roteiro ?? tunel.roteiroPadrao;
  return base.map((e) => (e.tipo === 'toque' && !e.som ? { ...e, som: trecho.som } : { ...e }));
}

export function luzesDoTrecho(trecho, tunel) {
  const luz = trecho.luz ?? {};
  return {
    painel: luz.painel ?? tunel.luzPadrao.painel,
    vitrine: luz.vitrine ?? [[0, 0]],
    tunel: luz.tunel ?? [[0, 1]],
    extras: luz.extras ?? {},
  };
}

// Ângulo, em graus, entre a direção do olhar e a direção da origem até o alvo.
export function anguloAte(olhar, origem, alvo) {
  const d = { x: alvo.x - origem.x, y: alvo.y - origem.y, z: alvo.z - origem.z };
  const nd = Math.hypot(d.x, d.y, d.z);
  const no = Math.hypot(olhar.x, olhar.y, olhar.z);
  if (nd < 1e-9 || no < 1e-9) return 180;
  const cos = (olhar.x * d.x + olhar.y * d.y + olhar.z * d.z) / (nd * no);
  return Math.acos(Math.min(1, Math.max(-1, cos))) * GRAUS;
}

// Olhar sustentado: dentro do cone enche; fora esvazia mais rápido (decaimento), sem zerar de uma vez.
export function atualizarOlhar(estado, anguloGraus, dtMs, { coneGraus, tempoMs, decaimento }) {
  const antes = estado?.acumuladoMs ?? 0;
  const acumuladoMs = anguloGraus <= coneGraus ? antes + dtMs : Math.max(0, antes - dtMs * decaimento);
  return {
    acumuladoMs,
    progresso: Math.min(1, acumuladoMs / tempoMs),
    disparou: acumuladoMs >= tempoMs,
  };
}

// Piscada: o preto fecha, fica, e abre. escuro: o preto está completo (é a hora de mexer no túnel).
export function opacidadeDaPiscada(t, { fecharMs, escuroMs, abrirMs }) {
  const total = fecharMs + escuroMs + abrirMs;
  let opacidade;
  if (t <= 0) opacidade = 0;
  else if (t < fecharMs) opacidade = t / fecharMs;
  else if (t < fecharMs + escuroMs) opacidade = 1;
  else if (t < total) opacidade = 1 - (t - fecharMs - escuroMs) / abrirMs;
  else opacidade = 0;
  return { opacidade, escuro: t >= fecharMs, fim: t >= total };
}

// O estádio ao longe: abafado e baixo no começo, aberto no último trecho.
export function ambienteDoTunel(indice, total, config) {
  const { volumeInicial, volumeFinal, filtroInicial } = config.tunel.ambiente;
  const f = total > 1 ? Math.min(1, Math.max(0, indice / (total - 1))) : 1;
  return {
    volume: volumeInicial + (volumeFinal - volumeInicial) * f,
    filtro: f >= 1 ? null : filtroInicial * Math.pow(SEM_FILTRO / filtroInicial, f),
  };
}

export function luzDoTunel(indice, config) {
  const trecho = config.tunel.trechos[indice];
  return trecho ? (trecho.nivel / 10) * config.tunel.luzMaxima : 0;
}

export function fatorDaParede(nivel, multiplicador = 1) {
  return multiplicador * (0.35 + (0.65 * nivel) / 10);
}

export function linhasDaFicha(total) {
  const titulo = 'PENEIRA · VOCÊ';
  if (!total || !total.attempts) return [titulo, 'sem chutes registrados'];
  const gols = total.goals === 1 ? '1 gol' : `${total.goals} gols`;
  return [titulo, `${total.points} de ${total.maxPoints} pontos`, `${gols} em ${total.attempts} chutes`];
}

// Do começo da primeira tentativa ao fim da última, em minutos inteiros; NaN se não der para medir.
export function minutosDaPeneira(registros) {
  const validos = (registros ?? []).filter((r) => Number.isFinite(r.startedAt));
  if (validos.length === 0) return NaN;
  const inicio = Math.min(...validos.map((r) => r.startedAt));
  const fim = Math.max(...validos.map((r) => r.startedAt + (r.durationMs ?? 0)));
  const minutos = Math.round((fim - inicio) / 60000);
  return minutos >= 1 ? minutos : NaN;
}

export function textoDaPonte(config, minutos) {
  const { texto, comTempo } = config.tunel.ponte;
  return Number.isFinite(minutos) && minutos > 0 ? comTempo.replace('{minutos}', String(minutos)) : texto;
}

export function temFontePendente(trecho) {
  return (trecho.fontes ?? []).some((f) => !f.conferido);
}

// Texto que vai para a parede: com fonte ainda não conferida, só o que já foi (a não ser com exibir: true).
export function textoDoTrecho(trecho) {
  if (temFontePendente(trecho) && trecho.exibir !== true) return trecho.textoConferido ?? null;
  return trecho.texto;
}

export function fontesVisiveis(trecho) {
  const conferidas = (trecho.fontes ?? []).filter((f) => f.conferido || trecho.exibir === true);
  return conferidas.map((f) => f.nome);
}

const MARCOS_DA_SAIDA = Object.freeze({
  saidaAntes: 'espera',
  espera: 'saidaDepois',
  saidaDepois: 'clarao',
  clarao: 'final',
});

// Para onde o Enter do operador pula na saída.
export function proximoMarcoDaSaida(fase) {
  return MARCOS_DA_SAIDA[fase] ?? null;
}

export function trechoInicial(daUrl, total) {
  if (!Number.isFinite(daUrl)) return 0;
  return Math.min(total - 1, Math.max(0, Math.trunc(daUrl)));
}
