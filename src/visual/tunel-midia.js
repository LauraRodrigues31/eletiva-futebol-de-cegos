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
    definirBrilho(v) {
      material.color.setScalar(Math.max(0.04, v));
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
