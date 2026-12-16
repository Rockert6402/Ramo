// Crea las mallas instanciadas: un mismo plano repetido una vez por frase.
// Todas las rosas comparten la textura y casi todos los uniforms; cada una tiene
// su propia apertura (uB) y su tono (uTint).
import * as THREE from 'three';
import { flowerVertex } from '../shaders/flower_vertex.js';
import { flowerFragment } from '../shaders/flower_fragment.js';
import { WORD_W, WORD_H } from './flower_layout.js';

export function createSharedUniforms(atlasCanvas, renderer) {
  const texture = new THREE.CanvasTexture(atlasCanvas);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    uT: { value: 0 },        // tiempo
    uA: { value: 0 },        // avance del armado (0 dispersa, 1 armada)
    uZ: { value: 0 },        // cuánto zoom hay (0 lejos, 1 muy cerca)
    uF: { value: new THREE.Vector3() }, // punto que mira la cámara
    uTex: { value: texture },
    uW: { value: WORD_W },
    uH: { value: WORD_H },
    uTie: { value: -99 },   // altura del moño (para apagar los tallos debajo de la cinta)
  };
}

export function createFlowerMesh(layout, shared, tint = [1, 1, 1]) {
  const base = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute('position', base.attributes.position);
  geometry.setAttribute('uv', base.attributes.uv);
  geometry.setAttribute('aS', new THREE.InstancedBufferAttribute(layout.surface, 4));
  geometry.setAttribute('aK', new THREE.InstancedBufferAttribute(layout.kindCell, 2));
  geometry.setAttribute('aSc', new THREE.InstancedBufferAttribute(layout.scatter, 3));
  geometry.setAttribute('aR', new THREE.InstancedBufferAttribute(layout.order, 1));
  geometry.instanceCount = layout.total;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,                                  // mismos objetos: se actualizan una vez para todas
      uB: { value: 0 },                           // apertura de esta rosa
      uTint: { value: new THREE.Vector3(...tint) },
    },
    vertexShader: flowerVertex,
    fragmentShader: flowerFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; // las posiciones las calcula el shader
  return { mesh, material };
}
