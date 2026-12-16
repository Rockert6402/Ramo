// Cámara en órbita alrededor de un punto, con gestos táctiles y recorrido animado
import { CAMERA_SHOTS } from '../../data/camera_shots.js';
import { MODE, FRAMING } from '../../data/bouquet.js';

const FRAME = FRAMING[MODE];
// tomas del modo actual, ya ajustadas a la altura de la rosa central
const SHOTS = CAMERA_SHOTS
  .filter((s) => !s.onlyIn || s.onlyIn === MODE)
  .map((s) => ({
    ...s,
    y: s.y === null ? FRAME.endY : s.y + (s.rose ? FRAME.lift : 0),
    dist: s.dist === null ? FRAME.dist * 1.04 : s.dist,
  }));

const MIN_DIST = 0.18;
const MAX_DIST = 11;

export class CameraRig {
  constructor(camera, canvas) {
    this.camera = camera;
    this.current = { az: 0, el: 0.3, d: FRAME.dist, tx: 0, ty: FRAME.startY, tz: 0 };
    this.target = { ...this.current };
    this.spin = true;
    this.manual = false;  // el usuario tomó el control
    this.tour = null;     // tiempo de inicio del recorrido, o null
    this.tourDone = false;
    this.pointers = new Map();
    this.pinch = null;
    this.mid = null;
    this.lastTap = 0;
    this.bindGestures(canvas);
  }

  bindGestures(canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const old = this.pointers.get(e.pointerId);
      this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      this.takeControl();

      if (this.pointers.size === 1) {
        // un dedo: girar
        this.target.az -= (e.clientX - old[0]) * 0.007;
        this.target.el = clamp(this.target.el + (e.clientY - old[1]) * 0.006, -1.2, 1.45);
      } else if (this.pointers.size === 2) {
        // dos dedos: pellizcar para zoom y arrastrar para mover
        const [a, b] = [...this.pointers.values()];
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (this.pinch) this.target.d = clamp(this.target.d * this.pinch / dist, MIN_DIST, MAX_DIST);
        if (this.mid) this.pan(mid[0] - this.mid[0], mid[1] - this.mid[1]);
        this.pinch = dist;
        this.mid = mid;
      }
    });

    const release = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) { this.pinch = null; this.mid = null; }
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);

    // doble toque: acercar o volver a la vista completa
    canvas.addEventListener('pointerup', () => {
      const now = performance.now();
      if (now - this.lastTap < 300) {
        this.takeControl();
        if (this.target.d > 1.5) this.target.d = 0.6;
        else Object.assign(this.target, { d: FRAME.dist, tx: 0, ty: FRAME.endY, tz: 0 });
      }
      this.lastTap = now;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.takeControl();
      this.target.d = clamp(this.target.d * (1 + e.deltaY * 0.0012), MIN_DIST, MAX_DIST);
    }, { passive: false });
  }

  takeControl() {
    this.tour = null;
    this.manual = true;
  }

  pan(dx, dy) {
    const k = this.target.d * 0.0016;
    this.target.tx -= Math.cos(this.target.az) * dx * k;
    this.target.tz += Math.sin(this.target.az) * dx * k;
    this.target.ty += dy * k;
  }

  startTour(now) {
    this.tour = now;
    this.manual = false;
    this.tourDone = true;
  }

  reset() {
    this.tour = null;
    this.manual = false;
    this.tourDone = false;
    Object.assign(this.target, { el: 0.3, d: FRAME.dist, tx: 0, ty: FRAME.startY, tz: 0 });
  }

  // assemble y bloom van de 0 a 1; se usan para encuadrar la flor mientras crece
  update(now, dt, assemble, bloom) {
    if (this.tour !== null) {
      let elapsed = (now - this.tour) / 1000;
      let i = 0;
      while (i < SHOTS.length && elapsed > SHOTS[i].seconds) {
        elapsed -= SHOTS[i].seconds;
        i++;
      }
      if (i >= SHOTS.length) {
        this.tour = null;
      } else {
        const s = SHOTS[i];
        Object.assign(this.target, { az: s.az + elapsed * 0.04, el: s.el, d: s.dist, tx: s.x, ty: s.y, tz: s.z });
      }
    } else if (!this.manual) {
      this.target.ty = FRAME.startY + (FRAME.endY - FRAME.startY) * (0.35 * assemble + 0.65 * bloom);
      this.target.d = FRAME.dist * (1 + 0.05 * bloom);
    }

    if (this.tour === null && this.spin && this.pointers.size === 0) this.target.az += dt * 0.16;

    // interpolación suave; en el recorrido es más lenta para que parezca un vuelo
    const f = 1 - Math.exp(-dt * (this.tour !== null ? 1.4 : 6));
    const c = this.current;
    const t = this.target;
    const da = Math.atan2(Math.sin(t.az - c.az), Math.cos(t.az - c.az));
    c.az += da * f;
    for (const key of ['el', 'd', 'tx', 'ty', 'tz']) c[key] += (t[key] - c[key]) * f;

    const ce = Math.cos(c.el);
    this.camera.position.set(c.tx + Math.sin(c.az) * ce * c.d, c.ty + Math.sin(c.el) * c.d, c.tz + Math.cos(c.az) * ce * c.d);
    this.camera.lookAt(c.tx, c.ty, c.tz);
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
