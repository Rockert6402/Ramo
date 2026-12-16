// Reparte las frases sobre la flor. Cada frase guarda parámetros de superficie
// (no posiciones): el shader calcula dónde va según la apertura de la flor.
//
// Tipos (kind): 0 pétalo, 1 tallo, 2 hoja o sépalo, 3 palabra flotante de fondo, 4 cinta y moño

export const WORD_W = 0.075; // ancho de cada frase en unidades 3D
export const WORD_H = 0.019; // alto de cada frase

const PETAL_RINGS = [3, 4, 5, 6, 7, 8, 9, 10]; // pétalos por anillo, de adentro hacia afuera

// Acumula los atributos de cada frase
function createBuilder(phraseCount, seedValue) {
  // generador pseudoaleatorio con semilla, para que la flor salga igual siempre
  let seed = seedValue;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const surface = [];
  const kindCell = [];
  const scatter = [];
  const order = [];

  return {
    rnd,
    randomCell: () => Math.floor(rnd() * phraseCount),
    add(kind, params, cell) {
      kindCell.push(kind, cell);
      surface.push(...params);
      const angle = rnd() * 6.283;
      const radius = 1.6 + rnd() * 3.2;
      scatter.push(Math.cos(angle) * radius * 1.2, (rnd() - 0.5) * 6 - 0.6, Math.sin(angle) * radius * 0.6 - 0.5);
      order.push(kind === 3 ? 1 : rnd());
    },
    get count() { return order.length; },
    finish(flowerCount) {
      return {
        surface: new Float32Array(surface),
        kindCell: new Float32Array(kindCell),
        scatter: new Float32Array(scatter),
        order: new Float32Array(order),
        flowerCount,
        total: order.length,
      };
    },
  };
}

// density: 1 = flor completa; valores menores ponen menos palabras (útil en el ramo)
export function buildFlowerLayout(phraseCount, { density = 1, background = 500, seed = 7, leaves = true } = {}) {
  const b = createBuilder(phraseCount, seed);
  const { rnd, randomCell, add } = b;

  // pétalos: filas de texto a lo largo de cada pétalo, más el borde marcado
  PETAL_RINGS.forEach((count, ringIndex) => {
    const layer = ringIndex / (PETAL_RINGS.length - 1);
    const length = 0.5 + 0.65 * layer;
    const maxWidth = (0.22 + 0.33 * layer) * 1.05;
    const rows = Math.floor(length * density / (WORD_H * 0.95));
    const offset = ringIndex * 2.39996; // ángulo áureo entre anillos

    for (let p = 0; p < count; p++) {
      const phi = offset + p * 6.2832 / count + (rnd() - 0.5) * 0.15;
      for (let j = 0; j < rows; j++) {
        const u = (j + 0.5) / rows;
        const width = Math.pow(u, 0.45) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 6))) * maxWidth;
        const perRow = Math.max(1, Math.floor(2 * width * density / (WORD_W * 0.72)));
        for (let q = 0; q < perRow; q++) {
          const v = perRow === 1 ? 0 : ((q + 0.5) / perRow) * 2 - 1;
          add(0, [phi, layer, u, v * 0.985], randomCell());
        }
        if (j === rows - 1) {
          for (let q = 0; q < 14; q++) add(0, [phi, layer, 0.985, ((q / 13) * 2 - 1) * 0.8], randomCell());
        }
        add(0, [phi, layer, u, -1], randomCell());
        add(0, [phi, layer, u, 1], randomCell());
      }
    }
  });

  // tallo: anillos de frases alrededor
  const stemRows = Math.floor(3 * Math.max(0.7, density) / (WORD_H * 0.8));
  const perRing = density < 1 ? 8 : 11;
  for (let j = 0; j < stemRows; j++) {
    const start = rnd() * 6.28;
    for (let q = 0; q < perRing; q++) add(1, [start + q * 6.2832 / perRing, 0, (j + 0.5) / stemRows, 0], randomCell());
  }

  // hojas (altura h0 < 0.97) y sépalos (h0 ≈ 1)
  function leaf(phi, h0, length, maxWidth) {
    const rows = Math.floor(length * density / (WORD_H * 0.9));
    for (let j = 0; j < rows; j++) {
      const u = (j + 0.5) / rows;
      const width = Math.sin(Math.PI * Math.pow(u, 0.75)) * maxWidth;
      const perRow = Math.max(1, Math.floor(2 * width * density / (WORD_W * 0.75)));
      for (let q = 0; q < perRow; q++) {
        const v = perRow === 1 ? 0 : ((q + 0.5) / perRow) * 2 - 1;
        add(2, [phi, h0, u, v], randomCell());
      }
    }
  }
  if (leaves) { // en el ramo se quitan para que se vea el moño
    leaf(0.3, 0.38, 1, 0.24);
    leaf(3.4, 0.58, 1, 0.24);
  }
  for (let i = 0; i < 5; i++) leaf(i * 1.2566 + 0.4, 0.995, 1, 0.09);

  const flowerCount = b.count;
  for (let i = 0; i < background; i++) add(3, [0, 0, 0, 0], randomCell());
  return b.finish(flowerCount);
}

// Cinta que amarra el ramo, con moño (dos lazos) y dos puntas colgando
export function buildRibbonLayout(phraseCount) {
  const b = createBuilder(phraseCount, 99);
  const { rnd, randomCell, add } = b;

  // banda alrededor de los tallos
  const bandRows = Math.floor(0.36 / (WORD_H * 1.0));
  const perRing = Math.floor(6.2832 * 0.24 / (WORD_W * 0.9));
  for (let j = 0; j < bandRows; j++) {
    const start = rnd() * 6.28;
    for (let q = 0; q < perRing; q++) add(4, [start + q * 6.2832 / perRing, 0, (j + 0.5) / bandRows, 0], randomCell());
  }

  // lazos (tipo 1) y puntas (tipo 2), a cada lado
  for (const side of [-1, 1]) {
    for (let w = 0; w < 5; w++) {
      const across = (w + 0.5) / 5;
      for (let i = 0; i < 12; i++) add(4, [(i + 0.5) / 12, 1, across, side], randomCell());
      for (let i = 0; i < 9; i++) add(4, [(i + 0.5) / 9, 2, across, side], randomCell());
    }
  }

  return b.finish(b.count);
}
