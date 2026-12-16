// Contadores de frases e idiomas
export function createHud(flowerCount, languageCount) {
  const sentences = document.getElementById('sentenceCount');
  const languages = document.getElementById('languageCount');

  return {
    // progress va de 0 a 1 según cuántas frases ya llegaron a la flor
    update(progress) {
      sentences.textContent = Math.round(flowerCount * progress).toLocaleString('es-CO');
      languages.textContent = Math.min(languageCount, Math.ceil(languageCount * Math.min(1, progress * 2.5)));
    },
  };
}
