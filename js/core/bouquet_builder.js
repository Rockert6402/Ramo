// Arma la escena: una rosa sola o un ramo de rosas amarradas con un moño
import * as THREE from 'three';
import { buildFlowerLayout, buildRibbonLayout } from './flower_layout.js';
import { createFlowerMesh } from './flower_mesh.js';
import { MODE, SIDE_ROSES, BOUQUET, FRAMING } from '../../data/bouquet.js';

export function buildBouquet(scene, phraseCount, shared) {
  const roses = []; // { material, delay } para animar la apertura de cada una
  let flowerCount = 0;
  const isBouquet = MODE === 'ramo';

  // rosa central (en modo 'rosa' es la única)
  const centerLayout = buildFlowerLayout(phraseCount, { density: isBouquet ? BOUQUET.centerDensity : 1, leaves: !isBouquet });
  const center = createFlowerMesh(centerLayout, shared);
  center.mesh.position.y = FRAMING[MODE].lift;
  scene.add(center.mesh);
  roses.push({ material: center.material, delay: 0 });
  flowerCount += centerLayout.flowerCount;

  if (!isBouquet) return { roses, flowerCount };

  // rosas de alrededor: todas salen del punto del moño, inclinadas hacia afuera
  SIDE_ROSES.forEach((cfg, i) => {
    const layout = buildFlowerLayout(phraseCount, { density: BOUQUET.sideDensity, background: 0, seed: 11 + i * 7, leaves: false });
    const rose = createFlowerMesh(layout, shared, cfg.tint);

    const pivot = new THREE.Group();     // gira hacia la dirección de la rosa
    pivot.position.y = BOUQUET.tieY;
    pivot.rotation.y = cfg.angle;
    const tilt = new THREE.Group();      // inclina el tallo hacia afuera
    tilt.rotation.z = -cfg.tilt;
    rose.mesh.scale.setScalar(cfg.scale);
    rose.mesh.position.y = 3 * cfg.scale - BOUQUET.belowTie; // el tallo cruza el moño
    rose.mesh.rotation.y = i * 1.7;       // cada rosa con sus pétalos en otra posición

    tilt.add(rose.mesh);
    pivot.add(tilt);
    scene.add(pivot);
    roses.push({ material: rose.material, delay: cfg.delay });
    flowerCount += layout.flowerCount;
  });

  // cinta y moño
  shared.uTie.value = BOUQUET.tieY;
  const ribbonLayout = buildRibbonLayout(phraseCount);
  const ribbon = createFlowerMesh(ribbonLayout, shared);
  ribbon.mesh.position.y = BOUQUET.tieY;
  scene.add(ribbon.mesh);
  flowerCount += ribbonLayout.flowerCount;

  return { roses, flowerCount };
}
