// Tomas del recorrido automático de la cámara.
// az/el: ángulos de la cámara, dist: distancia, x/y/z: punto que se mira.
// rose: true = la posición es relativa a la rosa central (se ajusta sola si sube en el ramo).
// onlyIn: limita la toma a un modo ('ramo' o 'rosa').
export const CAMERA_SHOTS = [
  { name: 'corazon',  az: 0.3,    el: 1.3,  dist: 1.0,  x: 0,      y: 0.42,  z: 0,     seconds: 5,   rose: true },
  { name: 'petalo',   az: 1.5708, el: 0.95, dist: 0.42, x: 0.85,   y: 0.09,  z: 0,     seconds: 6,   rose: true },
  { name: 'interior', az: -0.4,   el: 0.55, dist: 0.42, x: -0.097, y: 0.45,  z: 0.23,  seconds: 6,   rose: true },
  { name: 'tallo',    az: 3.4,    el: 0.12, dist: 0.42, x: -0.02,  y: -1.25, z: -0.01, seconds: 5,   rose: true, onlyIn: 'rosa' },
  { name: 'hoja',     az: 0.35,   el: 0.95, dist: 0.6,  x: 0.58,   y: -1.72, z: 0.17,  seconds: 5.5, rose: true, onlyIn: 'rosa' },
  { name: 'moño',     az: 0.15,   el: 0.1,  dist: 0.85, x: 0,      y: -1.78, z: 0.2,   seconds: 6,   onlyIn: 'ramo' },
  { name: 'sepalos',  az: 4.6,    el: -0.5, dist: 0.7,  x: 0,      y: -0.05, z: 0,     seconds: 5,   rose: true },
  { name: 'completa', az: 0,      el: 0.3,  dist: null, x: 0,      y: null,  z: 0,     seconds: 4 },
];
