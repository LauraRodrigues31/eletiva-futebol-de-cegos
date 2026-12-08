import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import {
  limitesCampo,
  marcacoesCampo,
  bandasLaterais,
  linhasDeFundo,
  linhasDosTercos,
  placasBanda,
} from '../logic/estadio.js';
import { carregarModelo, prepararSombras } from '../visual/modelos.js';
import {
  texturaCampo,
  texturaFibras,
  texturaEntorno,
  texturaBanda,
  texturaRede,
  texturaCeu,
  texturaSombraContato,
} from '../visual/canvas.js';
import { ligarSombras, atualizarSombras } from '../visual/sombras.js';

const CELULA_REDE = 0.12;
const COMPRIMENTO_PAINEL = 8;
const TEXTO_BANDA = 'FUTEBOL DE CEGOS  ·  PENEIRA';
const RAIO_CEU = 250;
const FIBRA = 0.5;
const MEIO = Math.PI / 2;

AFRAME.registerComponent('estadio', {
  init() {
    this.cena = this.el.sceneEl;
    this.limites = limitesCampo(CONFIG);
    this.materiais = new Map();
    this.decor = new THREE.Group();
    this.posBola = new THREE.Vector3();

    this.montarAmbiente();
    this.montarLuzes();
    this.montarGramado();
    this.carregarBandas();
    this.carregarGols();
    this.montarSombraBola();

    this.el.setObject3D('estadio', this.decor);
    this.el.setAttribute('visible', false);

    this.aoMudarEstado = (e) => {
      const visivel = e.detail.to !== ESTADOS.VESTIARIO;
      this.el.setAttribute('visible', visivel);
      if (visivel) this.atualizarSombras();
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    const vistos = new Set();
    this.decor.traverse((o) => {
      for (const recurso of [o.geometry, ...[].concat(o.material ?? [])]) {
        if (!recurso || vistos.has(recurso)) continue;
        vistos.add(recurso);
        for (const chave of ['map', 'bumpMap']) recurso[chave]?.dispose();
        recurso.dispose();
      }
    });
    this.el.removeObject3D('estadio');
  },

  atualizarSombras() {
    const renderer = this.cena.renderer;
    if (CONFIG.estadio.luz.sombras && ligarSombras(renderer)) atualizarSombras(renderer);
  },

  material(cor, opcoes = {}) {
    const chave = `${cor}|${JSON.stringify(opcoes)}`;
    if (!this.materiais.has(chave)) {
      this.materiais.set(chave, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8, metalness: 0, ...opcoes }));
    }
    return this.materiais.get(chave);
  },

  caixa(pai, material, [w, h, d], [x, y, z]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    pai.add(m);
    return m;
  },

  plano(pai, material, [w, h], [x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.receiveShadow = true;
    pai.add(m);
    return m;
  },

  cilindro(pai, material, raio, altura, [x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, altura, 16), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    pai.add(m);
    return m;
  },

  montarAmbiente() {
    const c = this.limites;
    const { cores, entorno, neblina } = CONFIG.estadio;

    this.cena.object3D.fog = new THREE.Fog(neblina.cor, neblina.perto, neblina.longe);

    const ceu = new THREE.Mesh(
      new THREE.SphereGeometry(RAIO_CEU, 32, 16),
      new THREE.MeshBasicMaterial({ map: texturaCeu(), side: THREE.BackSide, depthWrite: false, fog: false }),
    );
    ceu.position.set(0, 0, c.centroZ);
    ceu.renderOrder = -1;
    this.decor.add(ceu);

    this.plano(this.decor, this.material(cores.chao, { roughness: 1 }), [RAIO_CEU * 2, RAIO_CEU * 2], [0, -0.06, c.centroZ], [-MEIO]);

    const largura = c.maxX - c.minX + entorno.lateral * 2;
    const comprimento = c.maxZ - c.minZ + entorno.fundo * 2;
    const repetir = { x: largura / 6, y: comprimento / 6 };
    const grama = new THREE.MeshStandardMaterial({
      map: texturaEntorno({ cor: cores.entorno, repetir }),
      bumpMap: texturaFibras({ semente: 11, repetir: { x: largura / FIBRA, y: comprimento / FIBRA } }),
      bumpScale: 1.2,
      roughness: 0.95,
    });
    this.plano(this.decor, grama, [largura, comprimento], [0, -0.02, c.centroZ], [-MEIO]);
  },

  montarLuzes() {
    const c = this.limites;
    const { luz } = CONFIG.estadio;

    const ceu = new THREE.HemisphereLight('#b8c8e8', '#1d2a1a', luz.hemisferica);
    ceu.position.set(0, 30, c.centroZ);
    this.decor.add(ceu);

    const principal = new THREE.DirectionalLight('#fff3df', luz.refletor);
    principal.position.set(-18, 28, c.centroZ - 14);
    principal.target.position.set(0, 0, c.centroZ);
    if (luz.sombras) {
      principal.castShadow = true;
      const sombra = principal.shadow;
      sombra.mapSize.set(2048, 2048);
      Object.assign(sombra.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 80 });
      sombra.bias = -0.0005;
      sombra.normalBias = 0.03;
      sombra.radius = 3;
    }
    this.decor.add(principal, principal.target);

    const oposto = new THREE.DirectionalLight('#e8eeff', luz.refletorOposto);
    oposto.position.set(18, 26, c.centroZ + 14);
    oposto.target.position.set(0, 0, c.centroZ);
    this.decor.add(oposto, oposto.target);
  },

  montarGramado() {
    const marcacoes = marcacoesCampo(CONFIG);
    const { linhas, marcas, cores, areaGoleiro } = CONFIG.estadio;
    const c = this.limites;
    const largura = c.maxX - c.minX;
    const comprimento = c.maxZ - c.minZ;
    const desgastes = [{ x: 0, z: c.centroZ, raio: 1.2 }];
    for (const { z, sentido } of linhasDeFundo(CONFIG)) {
      desgastes.push({ x: 0, z: z + sentido * marcas.penalti, raio: 1.4 });
      desgastes.push({ x: 0, z: z + sentido * areaGoleiro.profundidade * 0.4, raio: 2.2 });
    }
    const material = new THREE.MeshStandardMaterial({
      map: texturaCampo(marcacoes, {
        espessura: linhas.espessura,
        raioMarca: marcas.raio,
        faixa: linhas.faixaGrama,
        cores,
        desgastes,
      }),
      bumpMap: texturaFibras({ repetir: { x: largura / FIBRA, y: comprimento / FIBRA } }),
      bumpScale: 1.2,
      roughness: 0.92,
    });
    this.plano(this.decor, material, [largura, comprimento], [0, 0, c.centroZ], [-MEIO]);
  },

  async carregarBandas() {
    let base;
    try {
      base = await carregarModelo(CONFIG.modelos.banda);
    } catch (erro) {
      console.warn('[estadio] banda.glb não carregou', erro);
      this.montarBandas();
      return;
    }
    const modelos = base.children.filter((n) => /^banda_\d+$/.test(n.name)).sort((a, b) => a.name.localeCompare(b.name));
    if (modelos.length === 0) {
      this.montarBandas();
      return;
    }
    const grupo = new THREE.Group();
    for (const p of placasBanda(CONFIG, modelos.length)) {
      const placa = prepararSombras(modelos[p.modelo].clone());
      placa.position.set(p.x, 0, p.z);
      placa.rotation.set(0, p.rotY, 0);
      grupo.add(placa);
    }
    const { altura, larguraPlaca } = CONFIG.estadio.banda;
    const faixa = this.material(CONFIG.estadio.cores.bandaDetalhe, { roughness: 0.5 });
    const c = this.limites;
    for (const z of linhasDosTercos(CONFIG)) {
      for (const lado of [-1, 1]) {
        this.caixa(grupo, faixa, [0.012, altura * 0.92, Math.min(0.12, larguraPlaca / 10)], [lado * (c.maxX - 0.004), (altura * 0.92) / 2 + 0.02, z]);
      }
    }
    this.decor.add(grupo);
    if (this.el.object3D.visible) this.atualizarSombras();
  },

  montarBandas() {
    const { banda, cores } = CONFIG.estadio;
    const tercos = linhasDosTercos(CONFIG);
    const comprimento = this.limites.maxZ - this.limites.minZ;
    const painel = new THREE.MeshStandardMaterial({
      map: texturaBanda({
        texto: TEXTO_BANDA,
        cor: cores.banda,
        corDetalhe: cores.bandaDetalhe,
        repetir: { x: comprimento / COMPRIMENTO_PAINEL, y: 1 },
      }),
      roughness: 0.55,
    });
    const liso = this.material(cores.banda, { roughness: 0.55 });
    const faces = [painel, painel, liso, liso, liso, liso];
    const detalhe = this.material(cores.bandaDetalhe, { roughness: 0.5 });
    const topo = this.material('#0f1f45', { roughness: 0.4 });

    for (const b of bandasLaterais(CONFIG)) {
      const g = new THREE.Group();
      g.position.set(b.x, 0, (b.minZ + b.maxZ) / 2);
      g.rotation.z = -b.lado * banda.inclinacao;
      this.caixa(g, faces, [banda.espessura, b.altura, b.maxZ - b.minZ], [0, b.altura / 2, 0]);
      this.caixa(g, topo, [banda.espessura + 0.04, 0.04, b.maxZ - b.minZ], [0, b.altura, 0]);
      for (const z of tercos) {
        this.caixa(g, detalhe, [banda.espessura + 0.01, b.altura, 0.12], [0, b.altura / 2, z - g.position.z]);
      }
      this.decor.add(g);
    }
  },

  materialRede(celula) {
    return new THREE.MeshBasicMaterial({
      map: texturaRede({ repetir: { x: 1 / celula, y: 1 / celula } }),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  },

  planoRede(pai, material, [w, h], posicao, rotacao) {
    const m = this.plano(pai, material, [w, h], posicao, rotacao);
    m.receiveShadow = false;
    const uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
    uv.needsUpdate = true;
    return m;
  },

  carregarGols() {
    for (const linha of linhasDeFundo(CONFIG)) {
      const el = document.createElement('a-entity');
      el.setAttribute('position', { x: 0, y: 0, z: linha.z });
      el.setAttribute('rotation', { x: 0, y: linha.sentido > 0 ? 0 : 180, z: 0 });
      el.addEventListener('model-error', () => this.montarGols([linha]), { once: true });
      el.addEventListener('model-loaded', () => {
        el.getObject3D('mesh')?.traverse((m) => {
          if (m.isMesh) m.castShadow = !m.material?.transparent;
        });
        if (this.el.object3D.visible) this.atualizarSombras();
      });
      el.setAttribute('gltf-model', CONFIG.modelos.gol);
      this.el.appendChild(el);
    }
  },

  montarGols(linhas = linhasDeFundo(CONFIG)) {
    const { largura, altura, raioTrave, profundidadeRede: p } = CONFIG.gol;
    const malha = this.materialRede(CELULA_REDE);
    const branco = this.material(CONFIG.estadio.cores.trave, { roughness: 0.35 });

    for (const { z: linha, sentido } of linhas) {
      const g = new THREE.Group();
      g.position.set(0, 0, linha);
      const fora = -sentido;

      for (const lado of [-1, 1]) {
        this.cilindro(g, branco, raioTrave, altura, [(lado * largura) / 2, altura / 2, 0]);
      }
      this.cilindro(g, branco, raioTrave, largura + raioTrave * 2, [0, altura, 0], [0, 0, MEIO]);

      this.planoRede(g, malha, [largura, altura], [0, altura / 2, fora * p]);
      this.planoRede(g, malha, [largura, p], [0, altura, (fora * p) / 2], [MEIO]);
      for (const lado of [-1, 1]) {
        this.planoRede(g, malha, [p, altura], [(lado * largura) / 2, altura / 2, (fora * p) / 2], [0, MEIO]);
        this.cilindro(g, branco, 0.015, p, [(lado * largura) / 2, 0.015, (fora * p) / 2], [MEIO]);
        this.cilindro(g, branco, 0.015, altura, [(lado * largura) / 2, altura / 2, fora * p]);
      }
      this.cilindro(g, branco, 0.015, largura, [0, 0.015, fora * p], [0, 0, MEIO]);
      this.decor.add(g);
    }
    if (this.el.object3D.visible) this.atualizarSombras();
  },

  montarSombraBola() {
    const { sombraBola } = CONFIG.estadio;
    this.sombraBola = new THREE.Mesh(
      new THREE.PlaneGeometry(sombraBola.raio * 2, sombraBola.raio * 2),
      new THREE.MeshBasicMaterial({
        map: texturaSombraContato(),
        transparent: true,
        depthWrite: false,
        opacity: sombraBola.opacidade,
      }),
    );
    this.sombraBola.rotation.x = -MEIO;
    this.sombraBola.renderOrder = 1;
    this.sombraBola.visible = false;
    this.decor.add(this.sombraBola);
  },

  tick() {
    if (!this.el.object3D.visible) return;
    const bola = (this.bola ??= document.querySelector('#bola'))?.object3D;
    let visivel = !!bola;
    for (let o = bola; o && visivel; o = o.parent) visivel = o.visible;
    this.sombraBola.visible = visivel;
    if (!visivel) return;
    const { sombraBola } = CONFIG.estadio;
    bola.getWorldPosition(this.posBola);
    const altura = Math.max(0, this.posBola.y - CONFIG.bola.raio);
    const fracao = Math.min(1, altura / sombraBola.alturaSome);
    this.sombraBola.position.set(this.posBola.x, 0.003, this.posBola.z);
    this.sombraBola.scale.setScalar(1 + fracao * 1.5);
    this.sombraBola.material.opacity = sombraBola.opacidade * (1 - fracao);
  },
});
