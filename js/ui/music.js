// Música de fondo. Pon la canción en assets/audio/cancion.mp3.
// Los navegadores no dejan sonar audio hasta que la persona toca la pantalla,
// por eso arranca con el primer toque. Si no hay archivo, el botón no aparece.
const SONG_PATH = 'assets/audio/cancion.mp3';
const VOLUME = 0.7;

export function setupMusic() {
  const button = document.getElementById('btnMusic');
  const audio = new Audio(SONG_PATH);
  audio.loop = true;
  audio.preload = 'auto';
  let started = false;

  const label = () => { button.textContent = audio.paused ? '♪ Música' : '♪ Pausar música'; };

  const fadeIn = () => {
    audio.volume = 0;
    const step = () => {
      audio.volume = Math.min(VOLUME, audio.volume + 0.02);
      if (audio.volume < VOLUME) setTimeout(step, 60);
    };
    step();
  };

  const play = () => audio.play().then(() => { fadeIn(); label(); }).catch(() => {});

  audio.addEventListener('canplay', () => { button.hidden = false; }, { once: true });
  audio.addEventListener('error', () => { button.hidden = true; });

  // primer toque en cualquier parte: empieza la música
  document.addEventListener('pointerdown', (e) => {
    if (started) return;
    started = true;
    if (e.target === button) return; // el clic del botón se encarga
    play();
  }, { once: true, capture: true });

  button.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused) play();
    else { audio.pause(); label(); }
  });
}
