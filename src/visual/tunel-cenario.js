import {
  inicioDosTrechos,
  ladoDoTrecho,
  medidasDoTrecho,
  medidasDoPainel,
  pontoDoTrecho,
  rotacaoDoPainel,
} from '../logic/tunel.js';
import { texturaMadeira, texturaBanda, texturaRede, texturaPlacaNome } from './canvas.js';
import { carregarModelo, clonarChuteiras, apoiarNoChao } from './modelos.js';
import {
  criarTexturaDoPainel,
  texturaMancha,
  texturaRotulo,
  texturaMedalha,
  texturaPlacar,
  texturaZebrada,
  texturaAzulejo,
  texturaTorre,
  texturaSacola,
} from './tunel-paineis.js';

const MEIO = Math.PI / 2;
const PRETO = new THREE.Color('#000000');

function basico(cor, opcoes = {}) {
  const m = new THREE.MeshBasicMaterial({ color: cor, ...opcoes });
  m.userData.base = new THREE.Color(cor);
  return m;
}

function aditivo(cor, map) {
  const m = new THREE.MeshBasicMaterial({
    color: cor,
    map,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  m.userData.base = new THREE.Color(cor);
  return m;
}

// Cor do material = cor base × fator (0 a 1). Os materiais básicos não dependem de luz: o túnel acende assim.
export function iluminar(material, fator) {
  material.color.copy(material.userData.base ?? PRETO).multiplyScalar(Math.max(0, fator));
}

function plano(pai, material, w, h, pos, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(pos.x, pos.y, pos.z);
  m.rotation.set(rot[0], rot[1], rot[2]);
  pai.add(m);
  return m;
}

function caixa(pai, material, [w, h, d], [x, y, z]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

function cilindro(pai, material, raio, altura, [x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, altura, 12), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  pai.add(m);
  return m;
}

// Gol de traves brancas e rede, de frente para +z, com a linha do gol em z = 0 do grupo.
export function criarGol(config) {
  const grupo = new THREE.Group();
  const { largura, altura, raioTrave, profundidadeRede } = config.gol;
  const trave = basico('#f2f2f2');
  cilindro(grupo, trave, raioTrave, altura, [-largura / 2, altura / 2, 0]);
  cilindro(grupo, trave, raioTrave, altura, [largura / 2, altura / 2, 0]);
  cilindro(grupo, trave, raioTrave, largura, [0, altura, 0], [0, 0, MEIO]);
  const rede = new THREE.MeshBasicMaterial({
    map: texturaRede({ repetir: { x: largura / 0.12, y: altura / 0.12 } }),
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  rede.userData.base = new THREE.Color('#ffffff');
  plano(grupo, rede, largura, altura, { x: 0, y: altura / 2, z: -profundidadeRede });
  const lateral = rede.clone();
  lateral.map = texturaRede({ repetir: { x: profundidadeRede / 0.12, y: altura / 0.12 } });
  lateral.userData.base = new THREE.Color('#ffffff');
  plano(grupo, lateral, profundidadeRede, altura, { x: -largura / 2, y: altura / 2, z: -profundidadeRede / 2 }, [0, MEIO, 0]);
  plano(grupo, lateral, profundidadeRede, altura, { x: largura / 2, y: altura / 2, z: -profundidadeRede / 2 }, [0, MEIO, 0]);
  return { grupo, materiais: [trave, rede, lateral] };
}

// Monta o túnel inteiro num grupo, em coordenadas locais (o eixo é -z).
// Cada trecho devolve setters de luz; quem decide o tempo é o componente tunel-tempo.
export function criarTunel(config) {
  const T = config.tunel;
  const grupo = new THREE.Group();
  grupo.name = 'tunel-do-tempo';
  const recursos = { mancha: texturaMancha() };
  const zs = inicioDosTrechos(T.trechos, T.comprimentoPadrao);

  const hemi = new THREE.HemisphereLight('#ffffff', '#202020', 0);
  const luzVitrine = new THREE.PointLight('#fff4e2', 0, 2.5, 1.5);
  grupo.add(hemi, luzVitrine);

  const trechos = T.trechos.map((trecho, i) => criarTrecho(grupo, trecho, i, zs[i], config, recursos));

  for (let i = 1; i < trechos.length; i++) criarJuncao(grupo, trechos[i - 1], trechos[i]);
  criarFundoDaEntrada(grupo, trechos[0], T);

  return {
    grupo,
    trechos,
    hemi,
    luzVitrine,
    dispose() {
      const vistos = new Set();
      grupo.traverse((o) => {
        for (const r of [o.geometry, ...[].concat(o.material ?? [])]) {
          if (!r || vistos.has(r)) continue;
          vistos.add(r);
          r.map?.dispose();
          r.dispose();
        }
      });
      recursos.mancha.dispose();
    },
  };
}

function criarTrecho(raiz, trecho, indice, z, config, recursos) {
  const T = config.tunel;
  const lado = ladoDoTrecho(indice);
  const medidas = medidasDoTrecho(trecho, T);
  const cor = new THREE.Color(trecho.cor ?? '#ffd21f');
  const grupo = new THREE.Group();
  grupo.name = `trecho-${trecho.id}`;
  raiz.add(grupo);
  const saida = trecho.efeito === 'saida';

  const zA = z + T.layout.atrasDaPessoa;
  const zB = z - medidas.comprimento + T.layout.atrasDaPessoa;
  const comp = zA - zB;
  const meioZ = (zA + zB) / 2;
  const { largura: w, altura: h } = medidas;

  const corParede = trecho.corParede ?? T.corParede;
  const paredes = [];
  const novaParede = (mapa) => {
    const m = basico(mapa ? '#ffffff' : corParede, mapa ? { map: mapa } : {});
    if (mapa) m.userData.base = new THREE.Color('#6e6e6e');
    paredes.push(m);
    return m;
  };
  const mapaParede = () => {
    const repetir = { x: comp / 1.5, y: h / 1.5 };
    if (trecho.efeito === 'madeira') return texturaMadeira({ repetir });
    if (trecho.efeito === 'azulejo') return texturaAzulejo({ x: comp / 0.3, y: h / 0.3 });
    return null;
  };

  const chao = basico(T.corChao);
  const teto = basico(T.corTeto);
  paredes.push(chao, teto);
  plano(grupo, chao, w, comp, { x: 0, y: 0, z: meioZ }, [-MEIO, 0, 0]);
  plano(grupo, teto, w, comp, { x: 0, y: h, z: meioZ }, [MEIO, 0, 0]);

  for (const s of [-1, 1]) {
    const material = novaParede(mapaParede());
    const x = (s * w) / 2;
    const ry = -s * MEIO;
    if (trecho.obra && s === -lado) {
      const o = trecho.obra;
      const z1 = z - o.inicio;
      const z2 = z1 - o.largura;
      plano(grupo, material, zA - z1, h, { x, y: h / 2, z: (zA + z1) / 2 }, [0, ry, 0]);
      plano(grupo, material, z2 - zB, h, { x, y: h / 2, z: (z2 + zB) / 2 }, [0, ry, 0]);
      plano(grupo, material, o.largura, h - o.altura, { x, y: o.altura + (h - o.altura) / 2, z: (z1 + z2) / 2 }, [0, ry, 0]);
    } else {
      plano(grupo, material, comp, h, { x, y: h / 2, z: meioZ }, [0, ry, 0]);
    }
  }

  const t = {
    indice,
    id: trecho.id,
    trecho,
    z,
    zA,
    zB,
    lado,
    medidas,
    cor,
    grupo,
    paredes,
    extras: {},
    efeitos: {},
    vitrine: null,
    painel: null,
    bolasExtras: [],
    soQuandoAtual: [],
  };

  if (!saida) criarPainel(t, config, recursos);
  if (trecho.vitrine) criarVitrine(t, config);

  const montar = MONTAGENS[trecho.efeito];
  if (montar) montar(t, config, recursos);

  t.definirLuzParede = (fator) => {
    for (const m of paredes) iluminar(m, fator);
  };
  t.definirLuzPainel = (v) => {
    if (!t.painel) return;
    iluminar(t.painel.material, T.painel.luzMinima + (1 - T.painel.luzMinima) * v);
    t.painel.poca.opacity = T.poca.opacidade * v;
    t.painel.halo.opacity = 0.35 * v;
  };
  t.definirLuzVitrine = (v) => {
    if (!t.vitrine) return;
    t.vitrine.luz = v;
    for (const m of t.vitrine.materiais) iluminar(m, 0.08 + 0.92 * v);
    t.vitrine.borda.opacity = 0.15 + 0.85 * v;
  };
  t.definirExtra = (nome, v) => t.extras[nome]?.(v);
  t.definirLuzParede(0.4);
  t.definirLuzPainel(0);
  t.definirLuzVitrine(0);
  for (const fn of Object.values(t.extras)) fn(0);
  return t;
}

function criarPainel(t, config, recursos) {
  const T = config.tunel;
  const medidas = medidasDoPainel(t.trecho, T);
  const pos = pontoDoTrecho(t.indice, 'painel', config);
  const rotY = rotacaoDoPainel(t.indice, config);
  const { textura, desenhar } = criarTexturaDoPainel(t.trecho, medidas, T);
  const material = basico('#ffffff', { map: textura });
  const malha = plano(t.grupo, material, medidas.largura, medidas.altura, pos, [0, rotY, 0]);
  const moldura = plano(t.grupo, basico('#050505'), medidas.largura + 0.06, medidas.altura + 0.06, pos, [0, rotY, 0]);
  moldura.translateZ(-0.01);

  const poca = aditivo(t.cor, recursos.mancha);
  const r = T.poca.raio;
  plano(t.grupo, poca, r * 2, r * 2, { x: pos.x * 0.7, y: 0.012, z: pos.z }, [-MEIO, 0, 0]);
  const halo = aditivo(t.cor, recursos.mancha);
  plano(
    t.grupo,
    halo,
    medidas.largura * 2,
    medidas.altura * 2.2,
    { x: (t.lado * t.medidas.largura) / 2 - t.lado * 0.01, y: pos.y, z: pos.z },
    [0, -t.lado * MEIO, 0],
  );
  t.painel = { malha, material, poca, halo, desenhar };
}

function criarVitrine(t, config) {
  const T = config.tunel;
  const V = T.vitrine;
  const pos = pontoDoTrecho(t.indice, 'vitrine', config);
  const g = new THREE.Group();
  g.position.set(pos.x, 0, pos.z);
  g.rotation.y = t.lado * MEIO * 0.5;
  t.grupo.add(g);

  const pedestal = basico('#15181b');
  caixa(g, pedestal, [V.largura, V.altura, V.largura], [0, V.altura / 2, 0]);
  const vidro = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: V.vidro, depthWrite: false });
  const alturaVidro = 0.42;
  caixa(g, vidro, [V.largura, alturaVidro, V.largura], [0, V.altura + alturaVidro / 2, 0]);
  const borda = new THREE.LineBasicMaterial({ color: t.cor, transparent: true, opacity: 0.15 });
  const arestas = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(V.largura, alturaVidro, V.largura)), borda);
  arestas.position.y = V.altura + alturaVidro / 2;
  g.add(arestas);

  const jogador = config.vestiario.cabines.jogadores.find((j) => j.nome === t.trecho.vitrine.jogador);
  const linhas = [t.trecho.vitrine.legenda];
  if (jogador) linhas.push(V.legendaModelo);
  const rotulo = basico('#ffffff', { map: texturaRotulo(linhas.join('\n'), { tamanho: 34, fundo: '#0b0d0f' }) });
  plano(g, rotulo, V.largura * 0.96, V.largura * 0.24, { x: 0, y: V.altura * 0.78, z: V.largura / 2 + 0.003 });

  const conteudo = new THREE.Group();
  conteudo.position.y = V.altura + 0.02;
  g.add(conteudo);
  if (jogador) {
    carregarModelo(config.modelos.chuteiras)
      .then((base) => {
        const par = clonarChuteiras(base, jogador.chuteira);
        apoiarNoChao(par);
        conteudo.add(par);
      })
      .catch((erro) => console.warn('[tunel] chuteiras não carregaram', erro));
  } else {
    criarObjetosDosAnos50(conteudo);
  }
  t.vitrine = { grupo: g, conteudo, materiais: [rotulo], borda, luz: 0, posLuz: new THREE.Vector3(pos.x * 0.6, V.altura + 0.6, pos.z) };
}

function criarObjetosDosAnos50(pai) {
  const lata = new THREE.MeshLambertMaterial({ color: '#9aa0a3' });
  cilindro(pai, lata, 0.035, 0.12, [-0.15, 0.06, 0]);
  const garrafa = new THREE.MeshLambertMaterial({ color: '#2f7a4a', transparent: true, opacity: 0.8 });
  cilindro(pai, garrafa, 0.035, 0.16, [0.02, 0.08, 0.05]);
  cilindro(pai, garrafa, 0.012, 0.07, [0.02, 0.195, 0.05]);
  const sacola = new THREE.MeshLambertMaterial({ map: texturaSacola(), flatShading: true });
  const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), sacola);
  bola.position.set(0.16, 0.075, -0.03);
  pai.add(bola);
}

function painelDaParede(t, material, w, h, pos) {
  return plano(t.grupo, material, w, h, pos, [0, -t.lado * MEIO, 0]);
}

const MONTAGENS = {
  lata(t, config) {
    const material = new THREE.MeshLambertMaterial({ color: '#b5bbbe' });
    const lata = cilindro(t.grupo, material, 0.035, 0.12, [0, 0.035, 0], [0, 0, MEIO]);
    lata.visible = false;
    const fim = pontoDoTrecho(t.indice, 'chao', config);
    let tempo = 0;
    t.efeitos.lata = {
      objeto: lata,
      iniciar() {
        tempo = 0;
        lata.visible = true;
      },
      parar() {
        lata.visible = false;
      },
      tick(dt) {
        if (!lata.visible) return;
        tempo = Math.min(600, tempo + dt);
        const f = tempo / 600;
        lata.position.set(0.5 * (1 - f), 0.035, fim.z + 0.4 * (1 - f));
        lata.rotation.x = f * 9;
      },
    };
  },

  bandas(t) {
    const comp = t.zA - t.zB;
    const textura = texturaBanda({ texto: 'BRASIL', cor: '#1b3772', corDetalhe: '#ffd21f', repetir: { x: comp / 2, y: 1 } });
    const material = new THREE.MeshBasicMaterial({ map: textura, transparent: true, opacity: 0 });
    for (const s of [-1, 1]) {
      plano(t.grupo, material, comp, 0.7, { x: (s * t.medidas.largura) / 2 - s * 0.02, y: 0.65, z: (t.zA + t.zB) / 2 }, [0, -s * MEIO, 0]);
    }
    t.extras.bandas = (v) => (material.opacity = v);
  },

  atenas(t, config) {
    const { grupo, materiais } = criarGol(config);
    grupo.position.set(0, 0, t.z - t.trecho.gol.distancia);
    t.grupo.add(grupo);
    const placar = basico('#ffffff', { map: texturaPlacar(t.trecho.placar, t.trecho.placarDetalhe), transparent: true });
    plano(t.grupo, placar, 1.8, 0.5, { x: 0, y: config.gol.altura + 0.6, z: t.z - t.trecho.gol.distancia });
    t.extras.rede = (v) => materiais.forEach((m) => iluminar(m, v));
    t.extras.placar = (v) => iluminar(placar, v);
  },

  cincoBolas(t, config, recursos) {
    (t.trecho.medalhas ?? []).forEach((m, k) => {
      const pos = pontoDoTrecho(t.indice, `nicho${k}`, config);
      const material = basico('#ffffff', { map: texturaMedalha(m), transparent: true });
      painelDaParede(t, material, 0.5, 0.62, pos);
      const poca = aditivo('#ffd21f', recursos.mancha);
      plano(t.grupo, poca, 0.7, 0.7, { x: pos.x * 0.85, y: 0.013, z: pos.z }, [-MEIO, 0, 0]);
      t.extras[`medalha${k}`] = (v) => {
        iluminar(material, 0.05 + 0.95 * v);
        poca.opacity = 0.4 * v;
      };
      const bola = new THREE.Mesh(new THREE.SphereGeometry(config.bola.raio, 20, 14), basico(config.tunel.bola.cor));
      bola.visible = false;
      t.grupo.add(bola);
      t.bolasExtras.push(bola);
    });
  },

  azulejo(t, config) {
    const pos = pontoDoTrecho(t.indice, 'placa', config);
    const placa = basico('#ffffff', { map: texturaPlacaNome({ nome: t.trecho.placa.nome, numero: t.trecho.placa.numero }) });
    painelDaParede(t, placa, 0.8, 0.15, pos);
    const cargo = basico('#ffffff', { map: texturaRotulo(t.trecho.cargo, { largura: 512, altura: 96, fundo: '#0f2350', cor: '#ffd21f', tamanho: 42 }) });
    painelDaParede(t, cargo, 0.8, 0.15, { ...pos, y: pos.y + 0.24 });
    t.extras.placa = (v) => iluminar(placa, 0.05 + 0.95 * v);
    t.extras.cargo = (v) => iluminar(cargo, 0.05 + 0.95 * v);
  },

  chuva(t) {
    const c = t.trecho.chuva;
    const { largura, altura } = t.medidas;
    const comp = t.zA - t.zB;
    const risco = 0.14;
    const posicoes = new Float32Array(c.gotas * 6);
    for (let i = 0; i < c.gotas; i++) {
      const x = (Math.random() - 0.5) * largura;
      const y = Math.random() * altura;
      const z = t.zB + Math.random() * comp;
      posicoes.set([x, y, z, x, y + risco, z], i * 6);
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    const material = new THREE.LineBasicMaterial({ color: c.cor, transparent: true, opacity: c.opacidade, depthWrite: false });
    const gotas = new THREE.LineSegments(geometria, material);
    gotas.visible = false;
    gotas.frustumCulled = false;
    t.grupo.add(gotas);
    t.efeitos.chuva = {
      objeto: gotas,
      iniciar: () => (gotas.visible = true),
      parar: () => (gotas.visible = false),
      tick(dt) {
        if (!gotas.visible) return;
        const p = geometria.attributes.position.array;
        const queda = (c.velocidade * dt) / 1000;
        for (let i = 1; i < p.length; i += 6) {
          p[i] -= queda;
          if (p[i] < 0) p[i] += altura;
          p[i + 3] = p[i] + risco;
        }
        geometria.attributes.position.needsUpdate = true;
      },
    };

    const torre = basico(t.trecho.cor, { map: texturaTorre(), transparent: true, depthWrite: false });
    const malha = plano(t.grupo, torre, 1.5, 3.0, { x: 0, y: 1.5, z: t.zB + 0.4 });
    t.soQuandoAtual.push(malha);
    t.extras.torre = (v) => iluminar(torre, v);

    let bronze = false;
    const desenharBronze = (ligar) => {
      if (bronze === ligar) return;
      bronze = ligar;
      t.painel?.desenhar({ bronze });
    };
    t.efeitos.placarBronze = { iniciar: () => desenharBronze(true), parar: () => desenharBronze(false) };
  },

  obra(t, config, recursos) {
    const o = t.trecho.obra;
    const lado = -t.lado;
    const x0 = (lado * t.medidas.largura) / 2;
    const z1 = t.z - o.inicio;
    const z2 = z1 - o.largura;
    const zm = (z1 + z2) / 2;
    const xm = x0 + (lado * o.fundo) / 2;
    const parede = basico(o.corDentro ?? t.trecho.corParede ?? config.tunel.corParede);
    t.paredes.push(parede);
    plano(t.grupo, parede, o.fundo, o.largura, { x: xm, y: 0, z: zm }, [-MEIO, 0, 0]);
    plano(t.grupo, parede, o.fundo, o.largura, { x: xm, y: o.altura, z: zm }, [MEIO, 0, 0]);
    plano(t.grupo, parede, o.fundo, o.altura, { x: xm, y: o.altura / 2, z: z1 }, [0, Math.PI, 0]);
    plano(t.grupo, parede, o.fundo, o.altura, { x: xm, y: o.altura / 2, z: z2 });
    plano(t.grupo, parede, o.largura, o.altura, { x: x0 + lado * o.fundo, y: o.altura / 2, z: zm }, [0, -lado * MEIO, 0]);

    const fita = new THREE.MeshBasicMaterial({ map: texturaZebrada({ x: 6, y: 1 }), side: THREE.DoubleSide });
    for (const giro of [0.55, -0.55]) {
      const f = plano(t.grupo, fita, Math.hypot(o.largura, o.altura) * 0.9, 0.08, { x: x0 + lado * 0.03, y: o.altura / 2, z: zm }, [0, -lado * MEIO, 0]);
      f.rotateZ(giro);
    }
    const ferro = basico('#5c6166');
    for (const dz of [-o.largura / 2 + 0.1, o.largura / 2 - 0.1]) {
      for (const dx of [0.6, 1.8]) cilindro(t.grupo, ferro, 0.02, o.altura, [x0 + lado * dx, o.altura / 2, zm + dz]);
    }
    cilindro(t.grupo, ferro, 0.02, o.fundo, [xm, 1.1, zm - o.largura / 2 + 0.1], [0, 0, MEIO]);

    const pos = pontoDoTrecho(t.indice, 'moldura', config);
    const moldura = basico('#d8d2c4');
    const g = new THREE.Group();
    g.position.set(pos.x, pos.y, pos.z);
    g.rotation.y = -lado * MEIO;
    t.grupo.add(g);
    const lw = 1.0;
    const lh = 0.7;
    const e = 0.05;
    caixa(g, moldura, [lw + e, e, e], [0, lh / 2, 0]);
    caixa(g, moldura, [lw + e, e, e], [0, -lh / 2, 0]);
    caixa(g, moldura, [e, lh, e], [-lw / 2, 0, 0]);
    caixa(g, moldura, [e, lh, e], [lw / 2, 0, 0]);
    const halo = aditivo(t.cor, recursos.mancha);
    plano(g, halo, lw * 2, lh * 2.2, { x: 0, y: 0, z: -0.03 });
    t.extras.moldura = (v) => {
      iluminar(moldura, 0.05 + 0.95 * v);
      halo.opacity = 0.5 * v;
    };
  },
};

// Entre dois trechos de tamanhos diferentes: uma parede com o vão do menor e um portal fino de luz.
function criarJuncao(raiz, antes, depois) {
  const z = depois.zA;
  const W = Math.max(antes.medidas.largura, depois.medidas.largura);
  const H = Math.max(antes.medidas.altura, depois.medidas.altura);
  const w = Math.min(antes.medidas.largura, depois.medidas.largura);
  const h = Math.min(antes.medidas.altura, depois.medidas.altura);
  const parede = basico(depois.trecho.corParede ?? '#1b2024', { side: THREE.DoubleSide });
  depois.paredes.push(parede);
  if (W > w) {
    const lateral = (W - w) / 2;
    plano(raiz, parede, lateral, H, { x: -(w + lateral) / 2, y: H / 2, z });
    plano(raiz, parede, lateral, H, { x: (w + lateral) / 2, y: H / 2, z });
  }
  if (H > h) plano(raiz, parede, w, H - h, { x: 0, y: h + (H - h) / 2, z });

  const portal = basico(depois.cor);
  const e = 0.03;
  caixa(raiz, portal, [e, h, e], [-w / 2 + e / 2, h / 2, z]);
  caixa(raiz, portal, [e, h, e], [w / 2 - e / 2, h / 2, z]);
  caixa(raiz, portal, [w, e, e], [0, h - e / 2, z]);
  depois.extras.portal = (v) => iluminar(portal, 0.12 + 0.88 * v);
  depois.extras.portal(0);
}

function criarFundoDaEntrada(raiz, primeiro) {
  const { largura, altura } = primeiro.medidas;
  const parede = basico(primeiro.trecho.corParede ?? '#1b2024');
  primeiro.paredes.push(parede);
  plano(raiz, parede, largura, altura, { x: 0, y: altura / 2, z: primeiro.zA }, [0, Math.PI, 0]);
}
