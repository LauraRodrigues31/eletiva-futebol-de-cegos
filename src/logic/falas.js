export const IDS_DO_TECNICO = Object.freeze([
  'vest_01_seguranca',
  'vest_02_boas_vindas',
  'vest_03_controles',
  'vest_04_sua_cabine',
  'vest_06_venda',
  'vest_07_entrada_estadio',
  'f1_01_campo',
  'f1_02_apito',
  'f1_03_guizo',
  'f1_04_chamador',
  'f1_05_banda',
  'f1_06_torcida',
  'f1_07_ajudas',
  'f1_08_andar',
  'f1_09_bussola',
  'f1_10_preparar',
  'f1_11_mirar_chutar',
  'f1_12_chamador_rapido',
  'res_gol_primeiro',
  'res_gol_1',
  'res_gol_2',
  'res_gol_3',
  'res_erro_fora',
  'res_erro_alto',
  'res_erro_trave',
  'res_erro_curta',
  'res_erro_saiu',
  'res_erro_tempo_f2',
  'res_erro_tempo_f3',
  'fim1_regras',
  'fim1_fase2',
  'fim_continuar',
  'f2_01_intro',
  'f2_02_volte',
  'f2_03_ultima_bola',
  'cont_4',
  'cont_3',
  'cont_2',
  'cont_1',
  'fim2_regras',
  'fim2_fase3',
  'f3_01_intro',
  'f3_02_segundo_penalti',
  'f3_03_ultimo_penalti',
  'ficha_01_mensagem',
  'ficha_continuar',
  'replay_01',
  'tunel_01_despedida',
  'seg_banda',
  'dica_f1_perdido',
  'dica_f2_perdido',
]);

const MOTIVOS_DE_ERRO = ['fora', 'alto', 'trave', 'curta', 'saiu'];
const GOLS_EM_RODIZIO = 3;

const PREFIXOS_DO_ESTADO = Object.freeze({
  vestiario: ['vest_', 'atleta_'],
  tutorial: ['f1_', 'res_', 'dica_f1_', 'seg_'],
  'fim-tutorial': ['fim1_', 'fim_continuar'],
  fase2: ['f2_', 'cont_', 'res_', 'dica_f2_', 'seg_'],
  'fim-fase2': ['fim2_', 'fim_continuar'],
  fase3: ['f3_', 'cont_', 'res_', 'seg_'],
  resultado: ['ficha_', 'replay_', 'tunel_'],
});

export function ehDoNarrador(id, config) {
  return id.startsWith(config.falas.prefixoNarrador);
}

export function falasDosAtletas(config) {
  return config.vestiario.cabines.jogadores.map((j) => j.fala).filter(Boolean);
}

export function idsDosPlacares(config) {
  const ids = [];
  for (const [prefixo, maximo] of Object.entries(config.falas.placares)) {
    for (let n = 0; n <= maximo; n++) ids.push(`${prefixo}_placar_${n}`);
  }
  return ids;
}

export function todosOsIds(config) {
  return [...IDS_DO_TECNICO, ...idsDosPlacares(config), ...falasDosAtletas(config)];
}

export function arquivoDaFala(id, noOculos, config) {
  const { pastas, variantes, soQuest, soPc } = config.falas;
  if (ehDoNarrador(id, config)) return `${pastas.narrador}${id}.mp3`;
  if (soQuest.includes(id)) return noOculos ? `${pastas.tecnico}${id}_quest.mp3` : null;
  if (soPc.includes(id)) return noOculos ? null : `${pastas.tecnico}${id}_pc.mp3`;
  if (variantes.includes(id)) return `${pastas.tecnico}${id}_${noOculos ? 'quest' : 'pc'}.mp3`;
  return `${pastas.tecnico}${id}.mp3`;
}

export function todosOsArquivos(config) {
  const arquivos = new Set();
  for (const id of todosOsIds(config)) {
    for (const noOculos of [true, false]) {
      const arquivo = arquivoDaFala(id, noOculos, config);
      if (arquivo) arquivos.add(arquivo);
    }
  }
  return [...arquivos];
}

export function idsDoEstado(estado, config) {
  const prefixos = PREFIXOS_DO_ESTADO[estado] ?? [];
  return todosOsIds(config).filter((id) => prefixos.some((p) => id.startsWith(p)));
}

export function falaDoPlacar(prefixo, gols, config) {
  const maximo = config.falas.placares[prefixo] ?? 0;
  const n = Math.min(Math.max(0, Math.floor(gols ?? 0)), maximo);
  return `${prefixo}_placar_${n}`;
}

export function falaDoResultado({ result, reason }, fase, golsAntes) {
  if (result === 'goal') {
    if (golsAntes <= 0) return 'res_gol_primeiro';
    return `res_gol_${((golsAntes - 1) % GOLS_EM_RODIZIO) + 1}`;
  }
  if (reason === 'tempo') return fase === 'fase3' ? 'res_erro_tempo_f3' : 'res_erro_tempo_f2';
  return MOTIVOS_DE_ERRO.includes(reason) ? `res_erro_${reason}` : null;
}

export function prioridadeDa(id, config) {
  const p = config.falas.prioridades;
  if (id.startsWith('seg_banda')) return p.seguranca;
  if (ehDoNarrador(id, config)) return p.historia;
  if (id.startsWith('dica_')) return p.dica;
  return p.instrucao;
}

function posicaoNaFila(fila, nova) {
  if (nova.interrompe) {
    const i = fila.findIndex((p) => p.prioridade <= nova.prioridade && !p.interrompe);
    return i === -1 ? fila.length : i;
  }
  const i = fila.findIndex((p) => p.prioridade < nova.prioridade);
  return i === -1 ? fila.length : i;
}

export function decidirEntrada(atual, fila, nova, config) {
  const { historia, instrucao } = config.falas.prioridades;
  if (nova.prioridade <= historia) {
    const livre = (!atual || atual.prioridade < nova.prioridade) && fila.length === 0;
    if (!livre) return { aceita: false, interromperAtual: false, fila };
    return { aceita: true, interromperAtual: Boolean(atual), fila: [nova] };
  }
  const semMenores = fila.filter((p) => p.prioridade >= instrucao);
  const interromperAtual = Boolean(
    atual &&
      (atual.prioridade < nova.prioridade ||
        (nova.interrompe && !atual.interrompe && atual.prioridade <= nova.prioridade)),
  );
  const novaFila = [...semMenores];
  novaFila.splice(posicaoNaFila(novaFila, nova), 0, nova);
  return { aceita: true, interromperAtual, fila: novaFila };
}

export function proximaDaFila(fila, agoraMs) {
  const descartadas = [];
  let i = 0;
  while (i < fila.length && fila[i].expiraEm !== undefined && fila[i].expiraEm !== null && agoraMs > fila[i].expiraEm) {
    descartadas.push(fila[i]);
    i++;
  }
  return { pedido: fila[i] ?? null, fila: fila.slice(i + 1), descartadas };
}

export function podeTocar(id, memoria, agoraMs, { vezes, chave } = {}) {
  const r = memoria[id];
  if (!vezes || !r) return true;
  if (vezes === 'pessoa') return false;
  if (vezes === 'tentativa') return r.chave !== chave;
  if (typeof vezes === 'number') return agoraMs - r.ultimoMs >= vezes;
  return true;
}

export function anotarToque(memoria, id, agoraMs, chave = null) {
  return { ...memoria, [id]: { ultimoMs: agoraMs, chave } };
}

function frenteDa(cabeca, c) {
  return { lado: Math.abs(cabeca.x - c.x), frente: (cabeca.z - c.borda) * c.sentido };
}

function olhaPara(olharXZ, c, olharGraus) {
  const tamanho = Math.hypot(olharXZ.x, olharXZ.z);
  if (tamanho < 1e-6) return false;
  const cos = (-olharXZ.z * c.sentido) / tamanho;
  return cos >= Math.cos((olharGraus * Math.PI) / 180);
}

export function cabineNaFrente(cabeca, olharXZ, cabines, atual, config) {
  const z = config.falas.vestiario.cabine;
  if (atual !== null && atual !== undefined && cabines[atual]) {
    const { lado, frente } = frenteDa(cabeca, cabines[atual]);
    if (lado <= z.sairMeiaLargura && frente >= -z.sairFrente && frente <= z.sairFrente) return atual;
  }
  for (const c of cabines) {
    const { lado, frente } = frenteDa(cabeca, c);
    if (lado <= z.meiaLargura && frente >= z.frenteMin && frente <= z.frenteMax && olhaPara(olharXZ, c, z.olharGraus)) {
      return c.indice;
    }
  }
  return null;
}

export function acompanharParada(parada, cabeca, zona, t, config) {
  const { raioParado, pararMs } = config.falas.vestiario.cabine;
  if (zona === null || zona === undefined) return null;
  const ficou =
    parada?.zona === zona && Math.hypot(cabeca.x - parada.ancora.x, cabeca.z - parada.ancora.z) <= raioParado;
  if (!ficou) return { zona, ancora: { x: cabeca.x, z: cabeca.z }, desde: t, parou: false };
  return { ...parada, parou: t - parada.desde >= pararMs };
}

export function contagemDoPrazo(restanteMs, prazoMs, jaFalados = []) {
  const maximo = Math.floor((prazoMs ?? 0) / 1000);
  if (restanteMs === null || restanteMs === undefined || restanteMs <= 0 || maximo < 1) {
    return { fala: null, falados: jaFalados };
  }
  const atual = Math.min(Math.ceil(restanteMs / 1000), maximo);
  const cruzados = [];
  for (let n = maximo; n >= atual; n--) cruzados.push(`cont_${n}`);
  const novos = cruzados.filter((id) => !jaFalados.includes(id));
  return { fala: novos.at(-1) ?? null, falados: [...new Set([...jaFalados, ...cruzados])] };
}

export function falaNoSilencioDaCobranca(id) {
  return id.startsWith('cont_') || id === 'seg_banda';
}

export function roteiroDaCobranca(config) {
  const { roteiro, pulso } = config.cobranca;
  return roteiro
    .filter((p) => p.onde !== 'pulso' || pulso?.ativo !== false)
    .slice()
    .sort((a, b) => a.emMs - b.emMs);
}

export function golsDasTentativas(attempts) {
  return (attempts ?? []).filter((a) => a.result === 'goal').length;
}
