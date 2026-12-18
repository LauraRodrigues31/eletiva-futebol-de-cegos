import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { layoutCabines, elementosParede } from '../logic/vestiario.js';
import { cenaDoCampoVisivel } from '../logic/estadio.js';
import {
  texturaCamisaJogador,
  texturaMadeira,
  texturaPiso,
  texturaPlacaNome,
  texturaFundoNicho,
  texturaFaixaTopo,
  texturaGrade,
  texturaSombraContato,
  texturaTexto,
  texturaQuadroTatico,
  texturaLuva,
} from '../visual/canvas.js';
import {
  carregarModelo,
  imagemDaCamisa,
  clonarCamisa,
  clonarChuteiras,
  clonarCamisetaDobrada,
  clonarComTextura,
  imagemDoModelo,
  apoiarNoChao,
  prepararSombras,
} from '../visual/modelos.js';
import { Apontadores } from '../visual/apontadores.js';
import { ligarSombras, atualizarSombras } from '../visual/sombras.js';

const MEIO = Math.PI / 2;

export function criarMalhaVenda(cor) {
  const material = new THREE.MeshLambertMaterial({ color: cor });
  const grupo = new THREE.Group();
  const laco = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 8, 32), material);
  laco.scale.set(1.25, 1, 1);
  laco.rotation.x = -Math.PI / 2;
  laco.position.y = 0.011;
  const tapaOlho = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.016, 0.05), material);
  tapaOlho.position.set(0, 0.012, 0.085);
  grupo.add(laco, tapaOlho);
  return grupo;
}

AFRAME.registerComponent('vestiario', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativo = false;
    this.ambienteLigado = false;
    this.cabines = layoutCabines(CONFIG);
    this.apontadores = new Apontadores({
      cena: this.cena,
      objetos: '.clicavel',
      corRaio: CONFIG.vestiario.cores.destaque,
    });

    this.materiais = this.criarMateriais();
    this.decor = new THREE.Group();
    this.gruposCabine = [];
    this.placas = [];
    this.montarSala();
    for (const cabine of this.cabines) this.montarCabine(cabine);
    this.montarParedesLaterais();
    this.montarLuzes();
    this.marcador = this.montarMarcador();
    this.el.setObject3D('decor', this.decor);
    this.carregarModelos();

    this.vendas = this.cabines.filter((c) => !c.goleiro).map((c) => this.criarVenda(c));
    this.vendaDoJogador = this.vendas.find((v) => v.hasAttribute('venda-interativa'));

    this.el.setAttribute('visible', false);

    this.aoMudarEstado = (e) => this.reagirAoEstado(e.detail.to);
    this.aoPegarVenda = () => {
      this.marcador.visible = false;
      setTimeout(() => this.apontadores.desligar(), 0);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.el.addEventListener('venda-pegando', this.aoPegarVenda);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.el.removeEventListener('venda-pegando', this.aoPegarVenda);
    this.apontadores.remover();
    this.aplicarAmbiente(false);
    this.ambiente?.dispose();
    this.el.removeObject3D('decor');
  },

  reagirAoEstado(estado) {
    const entrou = estado === ESTADOS.VESTIARIO;
    this.ativo = entrou;
    this.el.setAttribute('visible', entrou);
    for (const id of ['#gol', '#luz-ambiente', '#luz-sol']) {
      document.querySelector(id)?.setAttribute('visible', cenaDoCampoVisivel(estado));
    }
    this.aplicarAmbiente(entrou);

    if (entrou) {
      this.marcador.visible = true;
      for (const v of this.vendas) v.setAttribute('visible', true);
      this.comVendaDoJogador((venda) => venda.ativar());
      this.apontadores.ligar();
      this.atualizarSombras();
    } else {
      this.comVendaDoJogador((venda) => venda.desativar());
      this.apontadores.desligar();
    }
  },

  comVendaDoJogador(fn) {
    const el = this.vendaDoJogador;
    const comp = el.components['venda-interativa'];
    if (comp) fn(comp);
    else el.addEventListener('loaded', () => fn(el.components['venda-interativa']), { once: true });
  },

  configurarRenderer() {
    const renderer = this.cena.renderer;
    if (!renderer || this.rendererPronto) return renderer;
    this.rendererPronto = true;
    if (CONFIG.vestiario.luz.sombras) ligarSombras(renderer);
    this.ambiente = this.gerarAmbiente(renderer);
    return renderer;
  },

  atualizarSombras() {
    atualizarSombras(this.configurarRenderer());
  },

  aplicarAmbiente(ligar) {
    const renderer = this.configurarRenderer();
    if (!renderer || ligar === this.ambienteLigado) return;
    const cena3d = this.cena.object3D;
    this.ambienteLigado = ligar;
    if (ligar) {
      this.salvo = {
        toneMapping: renderer.toneMapping,
        exposicao: renderer.toneMappingExposure,
        environment: cena3d.environment,
        intensidade: cena3d.environmentIntensity,
      };
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = CONFIG.vestiario.luz.exposicao;
      cena3d.environment = this.ambiente;
      cena3d.environmentIntensity = CONFIG.vestiario.luz.ambiente;
    } else if (this.salvo) {
      renderer.toneMapping = this.salvo.toneMapping;
      renderer.toneMappingExposure = this.salvo.exposicao;
      cena3d.environment = this.salvo.environment;
      cena3d.environmentIntensity = this.salvo.intensidade ?? 1;
    }
  },

  gerarAmbiente(renderer) {
    const { sala, cores } = CONFIG.vestiario;
    const largura = sala.maxX - sala.minX;
    const prof = sala.maxZ - sala.minZ;
    const cz = (sala.minZ + sala.maxZ) / 2;
    const cena = new THREE.Scene();
    const basico = (cor, escala = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(escala), side: THREE.BackSide });
    const sala3d = new THREE.Mesh(new THREE.BoxGeometry(largura, sala.altura, prof), [
      basico(cores.parede, 0.55),
      basico(cores.parede, 0.55),
      basico(cores.teto, 0.7),
      basico(cores.chao, 0.35),
      basico(cores.madeira, 0.45),
      basico(cores.madeira, 0.45),
    ]);
    sala3d.position.set(0, sala.altura / 2 - 1.5, cz);
    cena.add(sala3d);
    const painel = new THREE.MeshBasicMaterial({ color: new THREE.Color(cores.luz).multiplyScalar(9) });
    for (const x of [-1.5, 0, 1.5]) {
      for (const z of [cz - 0.7, cz + 0.7]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), painel);
        p.rotation.x = MEIO;
        p.position.set(x, sala.altura - 1.52, z);
        cena.add(p);
      }
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const alvo = pmrem.fromScene(cena, 0.04);
    pmrem.dispose();
    return alvo.texture;
  },

  criarMateriais() {
    const c = CONFIG.vestiario.cores;
    const { sala } = CONFIG.vestiario;
    const padrao = (opcoes) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...opcoes });
    const madeira = texturaMadeira({ clara: c.madeira, semente: 7 });
    const madeiraVertical = madeira.clone();
    madeiraVertical.center.set(0.5, 0.5);
    madeiraVertical.rotation = MEIO;
    madeiraVertical.needsUpdate = true;
    const brilho = (cor, escala) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(escala) });
    return {
      chao: padrao({
        map: texturaPiso({
          cor: c.chao,
          repetir: { x: (sala.maxX - sala.minX) / 1.2, y: (sala.maxZ - sala.minZ) / 1.2 },
        }),
        roughness: 0.32,
      }),
      parede: padrao({ color: c.parede, roughness: 0.92 }),
      teto: padrao({ color: c.teto, roughness: 0.95 }),
      rodape: padrao({ color: '#3a3d42', roughness: 0.6 }),
      madeira: padrao({ map: madeira, roughness: 0.55 }),
      madeiraVertical: padrao({ map: madeiraVertical, roughness: 0.55 }),
      madeiraEscura: padrao({ map: texturaMadeira({ clara: c.madeiraEscura, semente: 3 }), roughness: 0.6 }),
      metal: padrao({ color: '#c9ccd1', metalness: 1, roughness: 0.28 }),
      grade: padrao({ map: texturaGrade(), roughness: 0.7 }),
      rodapeNicho: padrao({ color: '#1e2024', roughness: 0.8 }),
      sombra: new THREE.MeshBasicMaterial({ map: texturaSombraContato(), transparent: true, depthWrite: false }),
      painelLed: brilho(c.luz, 1.4),
      faixaLed: brilho(c.luz, 1.8),
      destaque: new THREE.MeshBasicMaterial({ color: c.destaque, transparent: true }),
    };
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

  montarSala() {
    const { minX, maxX, minZ, maxZ, altura } = CONFIG.vestiario.sala;
    const M = this.materiais;
    const largura = maxX - minX;
    const prof = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    this.plano(this.decor, M.chao, [largura, prof], [cx, 0, cz], [-MEIO]);
    this.plano(this.decor, M.teto, [largura, prof], [cx, altura, cz], [MEIO]);
    this.plano(this.decor, M.parede, [largura, altura], [cx, altura / 2, minZ]);
    this.plano(this.decor, M.parede, [largura, altura], [cx, altura / 2, maxZ], [0, Math.PI]);
    this.plano(this.decor, M.parede, [prof, altura], [minX, altura / 2, cz], [0, MEIO]);
    this.plano(this.decor, M.parede, [prof, altura], [maxX, altura / 2, cz], [0, -MEIO]);

    const r = 0.1;
    this.caixa(this.decor, M.rodape, [0.02, r, prof], [minX + 0.01, r / 2, cz]);
    this.caixa(this.decor, M.rodape, [0.02, r, prof], [maxX - 0.01, r / 2, cz]);

    for (const x of [-1.5, 0, 1.5]) {
      for (const z of [cz - 0.7, cz + 0.7]) {
        this.caixa(this.decor, M.rodape, [0.64, 0.02, 0.64], [x, altura - 0.008, z]);
        this.plano(this.decor, M.painelLed, [0.6, 0.6], [x, altura - 0.02, z], [MEIO]);
      }
    }

    const { porFileira, espacamento } = CONFIG.vestiario.cabines;
    const comprimento = porFileira * espacamento + 0.1;
    const faixa = new THREE.MeshBasicMaterial({ map: texturaFaixaTopo({ texto: 'FUTEBOL DE CEGOS  ·  BRASIL' }) });
    faixa.color.multiplyScalar(1.15);
    this.plano(this.decor, faixa, [comprimento, comprimento / 16], [0, 2.56, minZ + 0.006]);
    this.plano(this.decor, faixa, [comprimento, comprimento / 16], [0, 2.56, maxZ - 0.006], [0, Math.PI]);
  },

  montarCabine(cabine) {
    const { espacamento, largura: w, altura: h, profundidade: d, assento } = CONFIG.vestiario.cabines;
    const M = this.materiais;
    const g = new THREE.Group();
    g.position.set(cabine.x, 0, cabine.borda);
    g.rotation.y = cabine.rotacaoY;

    const lateral = espacamento - w;
    for (const lado of [-1, 1]) {
      this.caixa(g, M.madeiraVertical, [lateral / 2, h, d + 0.02], [lado * (w / 2 + lateral / 4), h / 2, -d / 2 + 0.01]);
    }
    const lintel = 0.24;
    this.caixa(g, M.madeira, [espacamento, lintel, d + 0.02], [0, h - lintel / 2, -d / 2 + 0.01]);
    this.caixa(g, M.madeira, [espacamento, 0.03, d + 0.02], [0, h + 0.015, -d / 2 + 0.01]);

    const fundo = new THREE.MeshStandardMaterial({ map: texturaFundoNicho({ nome: cabine.nome }), roughness: 0.7 });
    const alturaFundo = h - lintel - assento.altura;
    this.plano(g, fundo, [w, alturaFundo], [0, assento.altura + alturaFundo / 2, -d + 0.012]);

    const placa = new THREE.MeshBasicMaterial({
      map: texturaPlacaNome({ nome: cabine.nome, numero: cabine.numero, destaque: cabine.ehDoJogador }),
    });
    this.plano(g, placa, [0.7, 0.13], [0, h - lintel / 2 + 0.02, 0.022]);
    this.placas[cabine.indice] = placa;
    this.plano(g, M.faixaLed, [w - 0.04, 0.025], [0, h - lintel - 0.001, -0.03], [MEIO]);

    const ripas = 5;
    const vao = 0.012;
    const ripa = (assento.profundidade - vao * (ripas - 1)) / ripas;
    for (let i = 0; i < ripas; i++) {
      const z = -ripa / 2 - i * (ripa + vao);
      this.caixa(g, M.madeira, [w, 0.032, ripa], [0, assento.altura - 0.016, z]);
    }
    this.caixa(g, M.madeiraEscura, [w, 0.05, 0.04], [0, assento.altura - 0.057, -0.03]);
    this.caixa(g, M.madeiraEscura, [w, 0.05, 0.04], [0, assento.altura - 0.057, -assento.profundidade + 0.03]);
    const alturaGrade = assento.altura - 0.08 - 0.09;
    this.plano(g, M.grade, [w, alturaGrade], [0, 0.08 + alturaGrade / 2, -0.035]);
    this.caixa(g, M.rodapeNicho, [w, 0.08, 0.02], [0, 0.04, -0.06]);
    this.caixa(g, M.rodapeNicho, [w, alturaGrade + 0.08, 0.02], [0, (alturaGrade + 0.08) / 2, -d + 0.03]);

    const yBarra = h - lintel - 0.06;
    const zCabide = -d * 0.52;
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, w, 12), M.metal);
    barra.position.set(0, yBarra, zCabide);
    barra.rotation.z = MEIO;
    barra.castShadow = true;
    g.add(barra);

    const semente = Math.sin(cabine.indice * 12.9898) * 43758.5453;
    const variacao = semente - Math.floor(semente);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), M.sombra);
    sombra.rotation.x = -MEIO;
    sombra.position.set(0, 0.002, 0.2);
    sombra.renderOrder = 1;
    g.add(sombra);

    const encaixes = {
      camisa: { posicao: new THREE.Vector3(0, yBarra + 0.012, zCabide), giro: (variacao - 0.5) * 0.12 },
      chuteiras: { posicao: new THREE.Vector3(0, 0, 0.2), giro: (variacao - 0.5) * 0.3 },
      dobradas: [
        { posicao: new THREE.Vector3(-0.265, assento.altura, -0.23), giro: (variacao - 0.5) * 0.2 },
        { posicao: new THREE.Vector3(0.265, assento.altura, -0.23), giro: (0.5 - variacao) * 0.16 },
      ],
      luvas: { giro: (variacao - 0.5) * 0.3 },
    };

    if (cabine.ehDoJogador) {
      this.ledJogador = this.caixa(g, M.destaque, [w - 0.06, 0.02, 0.02], [0, h - lintel - 0.02, 0.02]);
      this.ledJogador.castShadow = false;
    }

    this.decor.add(g);
    this.gruposCabine[cabine.indice] = { grupo: g, encaixes };
  },

  async carregarModelos() {
    const tarefas = [
      carregarModelo(CONFIG.modelos.camisa).then((base) => this.vestirCamisas(base)),
      carregarModelo(CONFIG.modelos.chuteiras).then((base) => this.calcarChuteiras(base)),
      carregarModelo(CONFIG.modelos.camisetaDobrada).then((base) => this.dobrarCamisetas(base)),
      carregarModelo(CONFIG.modelos.luvaGoleiro).then((base) => this.calcarLuvas(base)),
    ];
    const resultados = await Promise.allSettled(tarefas);
    for (const r of resultados) {
      if (r.status === 'rejected') console.warn('[vestiario] modelo não carregou', r.reason);
    }
    this.atualizarSombras();
  },

  vestirCamisas(base) {
    const imagem = imagemDaCamisa(base);
    const cores = CONFIG.vestiario.cores;
    for (const cabine of this.cabines) {
      const { grupo, encaixes } = this.gruposCabine[cabine.indice];
      const uniforme = cabine.goleiro
        ? { cor: cores.goleiro.numero, camisa: cores.goleiro.camisa }
        : { cor: cores.numeroCamisa };
      const textura = imagem
        ? texturaCamisaJogador(imagem, { nome: cabine.nome, numero: cabine.numero, ...uniforme })
        : null;
      const camisa = textura ? clonarCamisa(base, textura) : prepararSombras(base.clone(true));
      camisa.position.copy(encaixes.camisa.posicao);
      camisa.rotation.y = encaixes.camisa.giro;
      grupo.add(camisa);
    }
  },

  calcarChuteiras(base) {
    apoiarNoChao(base, CONFIG.vestiario.cabines.afundarChuteiras);
    for (const cabine of this.cabines) {
      const { grupo, encaixes } = this.gruposCabine[cabine.indice];
      const par = clonarChuteiras(base, cabine.chuteira);
      par.position.add(encaixes.chuteiras.posicao);
      par.rotation.y = encaixes.chuteiras.giro;
      grupo.add(par);
    }
  },

  calcarLuvas(base) {
    const { luvasGoleiro: ajuste, assento } = CONFIG.vestiario.cabines;
    const tamanho = new THREE.Box3().setFromObject(base, true).getSize(new THREE.Vector3());
    const escala = ajuste.comprimento / Math.max(tamanho.x, tamanho.y, tamanho.z);
    const imagem = imagemDoModelo(base);
    for (const cabine of this.cabines) {
      if (!cabine.goleiro) continue;
      const { grupo, encaixes } = this.gruposCabine[cabine.indice];
      const textura = imagem && cabine.luvas ? texturaLuva(imagem, cabine.luvas) : null;
      const par = textura ? clonarComTextura(base, textura) : prepararSombras(base.clone(true));
      par.scale.setScalar(escala);
      par.rotation.set(ajuste.giro.x, ajuste.giro.y + encaixes.luvas.giro, ajuste.giro.z);
      apoiarNoChao(par);
      par.position.x += ajuste.x;
      par.position.y += assento.altura;
      par.position.z += ajuste.z;
      grupo.add(par);
    }
  },

  dobrarCamisetas(base) {
    apoiarNoChao(base);
    const { dobradas } = CONFIG.vestiario.cores;
    const pilhas = dobradas.map((cor) => clonarCamisetaDobrada(base, cor));
    for (const cabine of this.cabines) {
      const { grupo, encaixes } = this.gruposCabine[cabine.indice];
      encaixes.dobradas.forEach((encaixe, i) => {
        if (cabine.goleiro && i === 0) return;
        const camiseta = pilhas[i % pilhas.length].clone(true);
        camiseta.position.add(encaixe.posicao);
        camiseta.rotation.y = encaixe.giro;
        camiseta.scale.setScalar(0.88);
        grupo.add(camiseta);
      });
    }
  },

  montarParedesLaterais() {
    const { minX, maxX } = CONFIG.vestiario.sala;
    const M = this.materiais;
    const { porta, quadro } = elementosParede(CONFIG);

    this.caixa(this.decor, M.metal, [0.03, 1.0, quadro.largura], [minX + 0.015, 1.55, quadro.z]);
    this.plano(
      this.decor,
      new THREE.MeshStandardMaterial({ map: texturaQuadroTatico(), roughness: 0.4 }),
      [quadro.largura - 0.1, 0.9],
      [minX + 0.032, 1.55, quadro.z],
      [0, MEIO],
    );

    this.caixa(this.decor, M.madeiraEscura, [0.05, 2.1, porta.largura], [maxX - 0.025, 1.05, porta.z]);
    this.caixa(this.decor, M.rodape, [0.06, 2.16, 0.04], [maxX - 0.03, 1.08, porta.z - porta.largura / 2 - 0.02]);
    this.caixa(this.decor, M.rodape, [0.06, 2.16, 0.04], [maxX - 0.03, 1.08, porta.z + porta.largura / 2 + 0.02]);
    this.caixa(this.decor, M.metal, [0.04, 0.03, 0.14], [maxX - 0.07, 1.0, porta.z - porta.largura / 2 + 0.15]);
    const placa = texturaTexto(512, 128, {
      texto: 'CAMPO →',
      tamanhoFonte: 72,
      peso: 800,
      cor: '#ffffff',
      fundo: '#1f6b3a',
      opacidadeFundo: 1,
    });
    this.plano(
      this.decor,
      new THREE.MeshBasicMaterial({ map: placa.textura, transparent: true }),
      [0.5, 0.125],
      [maxX - 0.055, 2.3, porta.z],
      [0, -MEIO],
    );
  },

  montarLuzes() {
    const { sala, cores, luz, cabines } = CONFIG.vestiario;
    const altura = sala.altura;
    const [frente, fundo] = cabines.fileiras;
    const meio = (frente.borda + fundo.borda) / 2;

    const hemi = new THREE.HemisphereLight('#fff6e8', '#6d6255', luz.hemisferica);
    hemi.position.set(0, altura, meio);
    this.decor.add(hemi);

    for (const fileira of cabines.fileiras) {
      const spot = new THREE.SpotLight(cores.luz, luz.spot, 0, 1.15, 0.55, 2);
      spot.position.set(0, altura - 0.15, meio - fileira.sentido * 0.3);
      spot.target.position.set(0, 1.0, fileira.borda - fileira.sentido * 0.35);
      if (luz.sombras) {
        spot.castShadow = true;
        spot.shadow.mapSize.set(2048, 2048);
        spot.shadow.camera.near = 0.3;
        spot.shadow.camera.far = 6;
        spot.shadow.bias = -0.0004;
        spot.shadow.normalBias = 0.02;
        spot.shadow.radius = 4;
      }
      this.decor.add(spot, spot.target);
    }

    for (const x of [-1.5, 1.5]) {
      const ponto = new THREE.PointLight(cores.luz, luz.pontual, 0, 2);
      ponto.position.set(x, altura - 0.3, meio);
      this.decor.add(ponto);
    }
  },

  montarMarcador() {
    const { posVenda } = this.cabines[CONFIG.vestiario.cabines.doJogador];
    const cor = CONFIG.vestiario.cores.destaque;
    const g = new THREE.Group();
    g.position.set(posVenda.x, posVenda.y, posVenda.z);

    this.anel = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.19, 48),
      new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false }),
    );
    this.anel.rotation.x = -Math.PI / 2;
    this.anel.position.y = 0.004;

    this.seta = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 16), new THREE.MeshBasicMaterial({ color: cor }));
    this.seta.rotation.x = Math.PI;

    const textura = texturaTexto(512, 128, {
      texto: 'SUA VENDA',
      tamanhoFonte: 70,
      peso: 800,
      cor: '#111111',
      fundo: cor,
      opacidadeFundo: 1,
    }).textura;
    const placa = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.08),
      new THREE.MeshBasicMaterial({ map: textura, transparent: true }),
    );
    placa.position.y = 0.52;

    g.add(this.anel, this.seta, placa);
    this.decor.add(g);
    return g;
  },

  criarVenda(cabine) {
    const el = document.createElement('a-entity');
    el.setAttribute('position', cabine.posVenda);
    if (!cabine.ehDoJogador) el.setAttribute('rotation', { x: 0, y: (cabine.rotacaoY * 180) / Math.PI, z: 0 });
    el.addEventListener(
      'model-error',
      () => {
        el.removeAttribute('gltf-model');
        el.setObject3D('mesh', criarMalhaVenda(CONFIG.vestiario.cores.venda));
      },
      { once: true },
    );
    el.addEventListener('model-loaded', () => prepararSombras(el.getObject3D('mesh'), { projeta: false }));
    el.setAttribute('gltf-model', CONFIG.modelos.venda);
    if (cabine.ehDoJogador) el.setAttribute('venda-interativa', { inicio: cabine.posVenda });
    this.el.appendChild(el);
    return el;
  },

  tick(tempo) {
    if (!this.ativo) return;
    const pulso = 0.5 + 0.5 * Math.sin(tempo / 300);
    this.anel.material.opacity = 0.35 + 0.55 * pulso;
    this.anel.scale.setScalar(1 + 0.12 * pulso);
    this.seta.position.y = 0.32 + 0.04 * Math.sin(tempo / 400);
    if (this.ledJogador) this.ledJogador.material.opacity = 0.5 + 0.5 * pulso;
  },
});
