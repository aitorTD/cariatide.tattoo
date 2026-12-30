// El vaivén: cada cartel cuelga de una pinza y se mece según se mueve su cuerda.
import { calma } from '/comun/app.js';

export function mece(s, fuerza = 1) {
  let B = [], sucio = true, anda = false, t0 = 0, x0 = 0, v = 0, fuera = 0, tira = null;
  const hilo = s.classList.contains('tendido') ? s.firstElementChild : null, lee = () => s.scrollLeft - fuera;
  const recoge = () => { const a = new Map(B.map((b) => [b.e, b])); const x = s.getBoundingClientRect().left - s.scrollLeft; B = [...s.querySelectorAll('.cartel')].map((e, i) => { const r = a.get(e) || { e, a: 0, w: 0 }; r.x = r.e.offsetParent === s || !hilo ? (r.a ? r.x : e.getBoundingClientRect().left - x) : e.offsetLeft; r.l = e.offsetWidth; r.k = (r.l > 250 ? 6.1 : 7.6) * (1 + ((i * 37) % 11 - 5) * .022); return r; }); sucio = false; };
  const suelta = (b) => { if (b.a || b.w) { b.a = b.w = 0; b.e.style.transform = ''; } };
  const paso = (t) => {
    if (sucio) recoge(); const dt = Math.min(.034, Math.max(.004, (t - t0) / 1000)); t0 = t;
    if (tira) { const f = Math.min(1, (t - tira.t) / tira.ms), k = 1 - (1 - f) ** 4; fuera = tira.d * (1 - k); hilo.style.transform = f < 1 ? `translateX(${fuera.toFixed(1)}px)` : ''; if (f >= 1) { tira = null; fuera = 0; s.dispatchEvent(new Event('scroll')); } }
    const x = lee(), W = s.clientWidth; let u = (x - x0) / dt; if (Math.abs(x - x0) > W * .85) u = 0; x0 = x; v += (Math.max(-2600, Math.min(2600, u)) - v) * Math.min(1, dt * 15);
    const meta = Math.max(-12, Math.min(12, -v * .0075 * fuerza)); let vivo = Math.abs(v) > 6 || !!tira;
    for (const b of B) {
      if (b.x + b.l < x - 160 || b.x > x + W + 160) { suelta(b); continue; }
      b.w += (-b.k * b.k * (b.a - meta) - 3.1 * b.w) * dt; b.a += b.w * dt; if (Math.abs(b.a) > .1 || Math.abs(b.w) > .8) vivo = true; b.e.style.transform = `rotate(${b.a.toFixed(2)}deg)`;
    }
    if (vivo) requestAnimationFrame(paso); else { anda = false; B.forEach(suelta); s.classList.remove('meciendo'); }
  };
  const arranca = () => { if (anda || calma.matches) return; anda = true; t0 = performance.now(); s.classList.add('meciendo'); requestAnimationFrame(paso); };
  s.addEventListener('scroll', arranca, { passive: true });
  return s.vaiven = {
    cambia() { sucio = true; }, quieto() { sucio = true; v = 0; x0 = lee(); },
    trae(d, ms) { fuera = d; tira = { d, ms, t: performance.now() }; hilo.style.transform = `translateX(${d}px)`; x0 = lee(); arranca(); },
  };
}

/** Arrastrar una cuerda con el ratón, con inercia. Con el dedo ya lo hace el navegador. */
export function arrastraCuerda(s) {
  let x = 0, vel = 0, t = 0, on = false, movido = false;
  s.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; on = true; movido = false; x = e.clientX; vel = 0; t = e.timeStamp; });
  addEventListener('pointermove', (e) => { if (!on) return; const d = e.clientX - x; if (!movido && Math.abs(d) < 6) return; movido = true; s.scrollLeft -= d; const dt = Math.max(1, e.timeStamp - t); vel += (-d / dt - vel) * .5; x = e.clientX; t = e.timeStamp; });
  addEventListener('pointerup', (e) => { if (!on) return; on = false; if (!movido || calma.matches || e.timeStamp - t > 80) return; let a = performance.now(); const sigue = (b) => { const dt = Math.min(40, b - a); a = b; s.scrollLeft += vel * dt; vel *= .996 ** dt; if (Math.abs(vel) > .03 && !on) requestAnimationFrame(sigue); }; requestAnimationFrame(sigue); });
  s.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  s.addEventListener('dragstart', (e) => e.preventDefault());
}
