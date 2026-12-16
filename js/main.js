// Punto de entrada: carga los datos, arma la escena y corre la animación
import * as THREE from 'three';
import { EffectComposer } from '../lib/three/postprocessing/EffectComposer.js';
import { RenderPass } from '../lib/three/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../lib/three/postprocessing/UnrealBloomPass.js';
import { buildTextAtlas } from './core/text_atlas.js';
import { createSharedUniforms } from './core/flower_mesh.js';
import { buildBouquet } from './core/bouquet_builder.js';
import { CameraRig } from './core/camera_rig.js';
import { createHud } from './ui/hud.js';
import { createStarfield } from './core/starfield.js';
import { setupMusic } from './ui/music.js';

// línea de tiempo en segundos
const ASSEMBLE_END = 10;  // las palabras terminan de juntarse
const BLOOM_START = 11;   // empieza a abrirse
const BLOOM_LENGTH = 9;
const TOUR_START = 23.5;  // arranca el recorrido de la cámara

const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

async function init() {
  const allPhrases = await fetch('data/languages.json').then((r) => r.json());
  await document.fonts.load('600 84px "Inter Tight"');
  const atlas = buildTextAtlas(allPhrases); // descarta escrituras sin fuente en este dispositivo
  const phrases = atlas.phrases;
  const languageCount = new Set(phrases.map((p) => p.lang)).size;

  // escena
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100);

  const shared = createSharedUniforms(atlas.canvas, renderer);
  const { roses, flowerCount } = buildBouquet(scene, phrases.length, shared);

  const stars = createStarfield();
  scene.add(stars.points);

  // brillo (bloom): resplandor suave alrededor de las palabras
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.5, 0.35);
  composer.addPass(bloomPass);

  setupMusic();

  const rig = new CameraRig(camera, canvas);
  const hud = createHud(flowerCount, languageCount);

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setPixelRatio(Math.min(devicePixelRatio, 2));
    composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth < innerHeight ? 58 : 45;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  // botones
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let startTime = performance.now();
  let lastTime = startTime;

  document.getElementById('btnReplay').onclick = () => {
    startTime = performance.now();
    rig.reset();
  };
  document.getElementById('btnTour').onclick = () => {
    const now = performance.now();
    // si la flor aún no se abrió, la abre de una vez
    if (now - startTime < (BLOOM_START + BLOOM_LENGTH + 2) * 1000) startTime = now - (BLOOM_START + BLOOM_LENGTH + 2) * 1000;
    rig.startTour(now);
  };
  const spinButton = document.getElementById('btnSpin');
  spinButton.onclick = () => {
    rig.spin = !rig.spin;
    spinButton.textContent = rig.spin ? 'Pausar giro' : 'Girar';
  };

  document.getElementById('load').remove();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = reduceMotion ? 40 : (now - startTime) / 1000;

    const assemble = Math.min(1, t / ASSEMBLE_END);
    const bloom = ease((t - BLOOM_START) / BLOOM_LENGTH);
    shared.uT.value = now / 1000;
    shared.uA.value = assemble * 1.05;
    // cada rosa se abre con su propio retraso
    for (const r of roses) r.material.uniforms.uB.value = ease((t - BLOOM_START - r.delay) / BLOOM_LENGTH);

    if (!rig.tourDone && !rig.manual && rig.tour === null && t > TOUR_START) rig.startTour(now);
    rig.update(now, dt, assemble, bloom);

    const c = rig.current;
    shared.uF.value.set(c.tx, c.ty, c.tz);
    shared.uZ.value = 1 - ease((c.d - 0.5) / 1.6);
    stars.material.uniforms.uT.value = now / 1000;
    // de cerca baja el brillo para que se lean las palabras
    bloomPass.strength = 0.55 - 0.4 * shared.uZ.value;

    hud.update(Math.min(1, Math.max(0, (assemble * 1.05 - 0.15) / 0.75)));
    composer.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

init().catch((err) => {
  document.getElementById('load').textContent = 'No se pudo cargar: abre el proyecto con un servidor local (mira el README).';
  console.error(err);
});
