// Estrellas de fondo que titilan suavemente
import * as THREE from 'three';

export function createStarfield(count = 1400) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // puntos repartidos en una esfera grande alrededor de la flor
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = 18 + Math.random() * 22;
    const s = Math.sqrt(1 - u * u);
    positions.set([Math.cos(a) * s * r, u * r - 1, Math.sin(a) * s * r], i * 3);
    seeds[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPx: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: /* glsl */ `
      uniform float uT, uPx;
      attribute float aSeed;
      varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.2 + aSeed * 2.4) * uPx;
        vA = (0.25 + 0.75 * aSeed) * (0.55 + 0.45 * sin(uT * (0.6 + aSeed * 1.8) + aSeed * 40.));
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vA;
        gl_FragColor = vec4(vec3(1., 0.86, 0.94), a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return { points: new THREE.Points(geometry, material), material };
}
