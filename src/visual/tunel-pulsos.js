// Ecolocalização: o túnel é preto e só aparece onde passa um som. Cada pulso é um anel que sai do
// ponto do som pelo mundo e acende as superfícies que toca, com um rastro que apaga logo atrás.
// Os materiais de pulso são MeshLambertMaterial com um trecho a mais no shader; todos dividem os
// mesmos uniforms, então um pulso acende tudo ao mesmo tempo. A luz do espaço (uLuzPulso) deixa
// aparecer a luz real da cena: com ela em 1, a sala fica iluminada como o vestiário.

const MAX = 8;

const VERTEX_DECL = 'varying vec3 vMundoPulso;\n';
const VERTEX_CORPO = `#include <project_vertex>
vec4 pontoPulso = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
pontoPulso = instanceMatrix * pontoPulso;
#endif
vMundoPulso = (modelMatrix * pontoPulso).xyz;
`;

const FRAGMENT_DECL = `
uniform vec4 uPulsoCentro[${MAX}];
uniform vec4 uPulsoParam[${MAX}];
uniform vec3 uPulsoCor[${MAX}];
uniform float uTempoPulso;
uniform float uBasePulso;
uniform vec3 uEixosPulso;
uniform float uGradePulso;
uniform float uLuzPulso;
varying vec3 vMundoPulso;

float gradePulso(vec3 p) {
  vec3 f = abs(fract(p / uGradePulso) - 0.5);
  vec3 l = smoothstep(0.43, 0.5, f) * uEixosPulso;
  return max(max(l.x, l.y), l.z);
}
`;

const FRAGMENT_CORPO = `
vec3 somaPulso = vec3(0.0);
for (int i = 0; i < ${MAX}; i++) {
  vec4 c = uPulsoCentro[i];
  vec4 q = uPulsoParam[i];
  float idade = uTempoPulso - c.w;
  if (idade < 0.0 || q.z <= 0.0) continue;
  float raio = idade * q.x;
  if (raio > q.y + q.w) continue;
  float d = distance(vMundoPulso, c.xyz);
  float banda = 1.0 - smoothstep(0.0, q.w, abs(d - raio));
  float rastro = d < raio ? exp(-(raio - d) * 1.6) * 0.45 : 0.0;
  float queda = 1.0 - smoothstep(q.y * 0.55, q.y, raio);
  somaPulso += uPulsoCor[i] * (banda + rastro) * queda * q.z;
}
float linhaPulso = uEixosPulso == vec3(0.0) ? 1.0 : 0.3 + 0.7 * gradePulso(vMundoPulso);
outgoingLight = outgoingLight * (uBasePulso + uLuzPulso) + somaPulso * linhaPulso * mix(vec3(1.0), diffuseColor.rgb, 0.35);
#include <opaque_fragment>
`;

export function criarPulsos() {
  const centros = Array.from({ length: MAX }, () => new THREE.Vector4(0, -1000, 0, -1e6));
  const params = Array.from({ length: MAX }, () => new THREE.Vector4(4, 8, 0, 0.35));
  const cores = Array.from({ length: MAX }, () => new THREE.Color('#ffd21f'));
  const comuns = {
    uPulsoCentro: { value: centros },
    uPulsoParam: { value: params },
    uPulsoCor: { value: cores },
    uTempoPulso: { value: 0 },
  };
  const materiais = new Set();
  let proximo = 0;

  // eixos: em que direções a grade de linhas aparece ([0,1,1] numa parede ao longo de z; [1,0,1] no chão;
  // [0,0,0] sem grade, para objetos e silhuetas). base: o quanto o material aparece sem pulso nenhum.
  function material({ cor = '#9fb4c0', base = 0.02, eixos = [0, 0, 0], grade = 0.5, lados = THREE.FrontSide, transparente = false, opacidade = 1 } = {}) {
    const m = new THREE.MeshLambertMaterial({ color: cor, side: lados, transparent: transparente, opacity: opacidade });
    const proprios = {
      uBasePulso: { value: base },
      uEixosPulso: { value: new THREE.Vector3(...eixos) },
      uGradePulso: { value: grade },
      uLuzPulso: { value: 0 },
    };
    m.userData.pulso = proprios;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, comuns, proprios);
      shader.vertexShader = VERTEX_DECL + shader.vertexShader.replace('#include <project_vertex>', VERTEX_CORPO);
      shader.fragmentShader = FRAGMENT_DECL + shader.fragmentShader.replace('#include <opaque_fragment>', FRAGMENT_CORPO);
    };
    m.customProgramCacheKey = () => 'pulso-tunel';
    materiais.add(m);
    return m;
  }

  // Um pulso novo, no ponto do mundo, a partir do tempo (em s) do relógio do túnel.
  function pulsar(pos, tSeg, { cor = '#ffd21f', velocidade = 4.5, alcance = 9, intensidade = 1, largura = 0.35 } = {}) {
    const i = proximo;
    proximo = (proximo + 1) % MAX;
    centros[i].set(pos.x, pos.y, pos.z, tSeg);
    params[i].set(velocidade, alcance, intensidade, largura);
    cores[i].set(cor);
  }

  function atualizar(tSeg) {
    comuns.uTempoPulso.value = tSeg;
  }

  function limpar() {
    for (const p of params) p.z = 0;
  }

  // Luz contínua de um material (0 a 1), além dos pulsos: o espaço de uma memória que já acendeu.
  function definirLuz(m, v) {
    if (m?.userData.pulso) m.userData.pulso.uLuzPulso.value = Math.max(0, v);
  }

  return { material, pulsar, atualizar, limpar, definirLuz, materiais, max: MAX };
}
