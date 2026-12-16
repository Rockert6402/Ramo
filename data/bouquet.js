// Configuración del ramo.
// mode: 'ramo' muestra varias rosas amarradas con un moño; 'rosa' muestra una sola rosa.
export const MODE = 'ramo';

// Rosas alrededor de la central.
// angle: hacia dónde se inclina (radianes), tilt: cuánto se inclina,
// scale: tamaño, delay: segundos de retraso al abrirse, tint: tono de los pétalos (R, G, B)
export const SIDE_ROSES = [
  { angle: 0.0, tilt: 0.55, scale: 0.78, delay: 0.6, tint: [1.0, 0.85, 0.9] },
  { angle: 1.05, tilt: 0.5, scale: 0.74, delay: 1.2, tint: [1.0, 1.0, 1.0] },
  { angle: 2.1, tilt: 0.58, scale: 0.8, delay: 0.3, tint: [1.0, 0.72, 0.8] },
  { angle: 3.14, tilt: 0.52, scale: 0.76, delay: 1.5, tint: [1.0, 0.95, 1.05] },
  { angle: 4.19, tilt: 0.56, scale: 0.78, delay: 0.9, tint: [1.0, 0.8, 0.85] },
  { angle: 5.24, tilt: 0.5, scale: 0.75, delay: 1.8, tint: [1.0, 1.05, 1.05] },
];

export const BOUQUET = {
  tieY: -1.7,          // altura del moño
  centerLift: 0.5,     // la rosa central sube para sobresalir
  sideDensity: 0.5,    // palabras de las rosas de alrededor (1 = completa)
  centerDensity: 0.7,  // palabras de la rosa central
  belowTie: 0.8,       // cuánto se ven los tallos por debajo del moño
};

// Encuadre de la vista completa según el modo
export const FRAMING = {
  ramo: { dist: 6.8, startY: -1.3, endY: -0.55, lift: 0.5 },
  rosa: { dist: 5.4, startY: -1.1, endY: -0.1, lift: 0 },
};
