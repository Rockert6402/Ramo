// Dibuja todas las frases en un solo canvas (atlas) para usarlo como textura
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 16;
const CELL_W = 512;
const CELL_H = 128;
const FONT = '"Inter Tight", system-ui, sans-serif';

// Detecta si el dispositivo no tiene fuente para una escritura (saldría en cuadritos).
// Compara cómo se dibuja un carácter con cómo se dibuja uno que no existe.
function createGlyphChecker() {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `600 40px ${FONT}`;
  ctx.textBaseline = 'middle';

  const draw = (ch) => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillText(ch, 4, size / 2);
    return ctx.getImageData(0, 0, size, size).data.join(',');
  };
  const missing = [draw('͸'), draw('￿')]; // códigos sin carácter asignado

  return (text) => {
    // solo revisa letras fuera del alfabeto latino (máximo 3 por frase)
    const chars = [...text].filter((c) => c.codePointAt(0) > 0x24f && /\p{L}/u.test(c)).slice(0, 3);
    return chars.every((c) => !missing.includes(draw(c)));
  };
}

export function buildTextAtlas(allPhrases) {
  const isSupported = createGlyphChecker();
  const phrases = allPhrases.filter((p) => isSupported(p.text)).slice(0, ATLAS_COLS * ATLAS_ROWS);

  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * CELL_W;
  canvas.height = ATLAS_ROWS * CELL_H;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  phrases.forEach((phrase, i) => {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    let fontSize = 84;
    ctx.font = `600 ${fontSize}px ${FONT}`;

    // si la frase no cabe en la celda, se reduce la fuente
    const width = ctx.measureText(phrase.text).width;
    if (width > CELL_W - 24) {
      fontSize = Math.max(28, fontSize * (CELL_W - 24) / width);
      ctx.font = `600 ${fontSize}px ${FONT}`;
    }
    ctx.fillText(phrase.text, col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H / 2 + 4);
  });

  return { canvas, phrases };
}
