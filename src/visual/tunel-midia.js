import { texturaCredito } from './tunel-texturas.js';

// Mídia real numa memória (CONFIG.tunel.trechos[i].midias): foto, manchete (recorte de jornal) ou
// vídeo, sempre com a etiqueta de crédito embaixo. Foto e manchete se pegam para ler; o vídeo
// toca quando a pessoa olha e pausa quando ela desvia. O som do vídeo sai da tela, pela mesa do túnel.
// { tipo, src, credito, licenca, em?, fonte?, legenda? }

function caberNa(largura, altura, proporcao) {
  if (!proporcao) return { w: largura, h: altura };
  return largura / altura > proporcao ? { w: altura * proporcao, h: altura } : { w: largura, h: largura / proporcao };
}

export function criarMidia(m, { largura, altura, mesa = null }) {
  const grupo = new THREE.Group();
  grupo.name = `midia-${m.tipo}`;
  const alvo = new THREE.Group();
  grupo.add(alvo);
  const papel = m.tipo === 'manchete';
  const material = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  const fundo = new THREE.MeshBasicMaterial({ color: papel ? '#efe9dc' : '#0b0c0d', side: THREE.DoubleSide });
  const quadro = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), material);
  const borda = new THREE.Mesh(new THREE.PlaneGeometry(largura + 0.06, altura + 0.06), fundo);
  borda.position.z = -0.005;
  alvo.add(borda, quadro);

  const credito = new THREE.Mesh(
    new THREE.PlaneGeometry(largura, largura / 12),
    new THREE.MeshBasicMaterial({ map: texturaCredito([m.legenda, m.credito, m.licenca].filter(Boolean).join(' · ')), transparent: true, depthWrite: false }),
  );
  credito.position.y = -altura / 2 - largura / 24 - 0.04;
  alvo.add(credito);

  const ajustar = (proporcao) => {
    const { w, h } = caberNa(largura, altura, proporcao);
    quadro.scale.set(w / largura, h / altura, 1);
    borda.scale.set((w + 0.06) / (largura + 0.06), (h + 0.06) / (altura + 0.06), 1);
  };

  let brilho = 0;
  let minimo = 0;
  let video = null;
  let audio = null;
  let tocando = false;
  if (m.tipo === 'video') {
    video = document.createElement('video');
    video.src = m.src;
    video.crossOrigin = 'anonymous';
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (m.poster) video.poster = m.poster;
    video.addEventListener('loadedmetadata', () => ajustar(video.videoWidth / video.videoHeight));
    const textura = new THREE.VideoTexture(video);
    textura.colorSpace = THREE.SRGBColorSpace;
    material.map = textura;
    material.needsUpdate = true;
  } else {
    new THREE.TextureLoader().load(
      m.src,
      (textura) => {
        textura.colorSpace = THREE.SRGBColorSpace;
        textura.anisotropy = 4;
        material.map = textura;
        material.needsUpdate = true;
        ajustar(textura.image.width / textura.image.height);
      },
      undefined,
      () => console.warn(`[tunel] não carregou a mídia ${m.src}`),
    );
  }

  return {
    grupo,
    alvo,
    raio: Math.max(largura, altura) * 0.55,
    tipo: m.tipo,
    tamanho: () => ({ largura: largura * quadro.scale.x, altura: altura * quadro.scale.y }),
    definirBrilho(v) {
      brilho = v;
      material.color.setScalar(Math.max(0.04, v, minimo));
    },
    // A foto que surge na fala acende sozinha, mesmo com o lugar ainda escuro.
    fixarBrilho(v) {
      minimo = v;
      material.color.setScalar(Math.max(0.04, brilho, minimo));
    },
    tocar() {
      if (!video || tocando) return;
      tocando = true;
      if (!audio && mesa) {
        audio = new THREE.PositionalAudio(mesa.ouvinte);
        audio.setMediaElementSource(video);
        audio.setRefDistance(2.5);
        audio.panner.panningModel = 'HRTF';
        audio.gain.disconnect();
        audio.gain.connect(mesa.grupos.memoria.no);
        alvo.add(audio);
      }
      video.play().catch(() => {
        tocando = false;
      });
    },
    pausar() {
      if (!video || !tocando) return;
      tocando = false;
      video.pause();
    },
    dispose() {
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      audio?.disconnect?.();
      material.map?.dispose();
    },
  };
}

// Vídeo em curva, em volta da pessoa (um pedaço de cilindro visto por dentro): a cena imersiva.
// Toca mudo e em laço; o som da memória vem da mesa. m.curva: { raio, arcoGraus, altura, y, giroGraus }.
export function criarPanorama(m) {
  // Padrão para um vídeo 16:9: 88° de arco a 8 m dão ~12,3 m de largura para 7 m de altura.
  const { raio = 8, arcoGraus = 88, altura = 7, y = 0, giroGraus = 0 } = m.curva ?? {};
  const grupo = new THREE.Group();
  grupo.name = 'midia-panorama';
  const video = document.createElement('video');
  video.src = m.src;
  video.crossOrigin = 'anonymous';
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const textura = new THREE.VideoTexture(video);
  textura.colorSpace = THREE.SRGBColorSpace;
  // Visto por dentro do cilindro a imagem sairia espelhada: inverte na horizontal.
  textura.wrapS = THREE.RepeatWrapping;
  textura.repeat.x = -1;
  textura.offset.x = 1;
  const material = new THREE.MeshBasicMaterial({ map: textura, side: THREE.BackSide, fog: false, transparent: true, opacity: 0 });
  const arco = (arcoGraus * Math.PI) / 180;
  const geo = new THREE.CylinderGeometry(raio, raio, altura, 64, 1, true, Math.PI - arco / 2 + (giroGraus * Math.PI) / 180, arco);
  const curva = new THREE.Mesh(geo, material);
  curva.position.y = y + altura / 2;
  grupo.add(curva);
  // O crédito embaixo, no meio da curva (obrigatório: "Recriação (IA)" ou o autor do vídeo real).
  const larguraCredito = Math.min(4, raio * 0.5);
  const credito = new THREE.Mesh(
    new THREE.PlaneGeometry(larguraCredito, larguraCredito / 12),
    new THREE.MeshBasicMaterial({ map: texturaCredito([m.legenda, m.credito, m.licenca].filter(Boolean).join(' · ')), transparent: true, depthWrite: false, fog: false }),
  );
  credito.position.set(0, y + 0.12, -raio + 0.05);
  grupo.add(credito);
  let tocando = false;
  return {
    grupo,
    alvo: grupo,
    raio: 0,
    tipo: 'panorama',
    autoplay: true,
    definirBrilho(v) {
      material.opacity = Math.min(1, Math.max(0, v));
      credito.material.opacity = material.opacity;
    },
    tocar() {
      if (tocando) return;
      tocando = true;
      video.play().catch(() => {
        tocando = false;
      });
    },
    pausar() {
      if (!tocando) return;
      tocando = false;
      video.pause();
    },
    dispose() {
      video.pause();
      video.removeAttribute('src');
      video.load();
      textura.dispose();
    },
  };
}
