// Las miniaturas: una tira de una fila o una pared entera. Avanza de lado y solo existen las que están cerca.
const dir = (f, k) => f.startsWith('blob:') ? f : `/comun/piel/${k}/${f}.webp`;
export function cinta(caja, { enlace, alMover, rotulo }) {
  const dentro = document.createElement('div'); caja.append(dentro);
  let T = [], P = { filas: 1, w: 42, h: 56, g: 4, mg: 0 }, hay = new Map(), activo = -1, dedo = false, marca = 0, para = 0;
  const paso = () => P.w + P.g, columnas = () => Math.ceil(T.length / P.filas);
  function pinta() {
    const x = caja.scrollLeft - P.mg, a = Math.max(0, Math.floor(x / paso()) - 4), b = Math.min(columnas(), Math.ceil((x + caja.clientWidth) / paso()) + 5), quiero = new Set();
    for (let i = a * P.filas; i < Math.min(T.length, b * P.filas); i++) quiero.add(i);
    for (const [i, e] of hay) if (!quiero.has(i)) { e.remove(); hay.delete(i); }
    for (const i of quiero) if (!hay.has(i)) {
      const t = T[i], e = document.createElement('a'); e.className = 'mini'; e.href = enlace(t); e.dataset.id = t.id; e.dataset.i = i; e.style.cssText = `left:${P.mg + Math.floor(i / P.filas) * paso()}px;top:${(i % P.filas) * (P.h + P.g)}px;width:${P.w}px;height:${P.h}px;--tono:rgb(${t.tono})`;
      const m = new Image(168, 224); m.decoding = 'async'; m.draggable = false; m.alt = t.nombre; m.src = dir(t.fotos[0], P.w > 170 ? 'p' : 'm'); e.append(m); const r = rotulo?.(t); if (r) { const s = document.createElement('span'); s.textContent = r; e.append(s); }
      if (P.filas === 1 && P.tira) e.tabIndex = -1; if (i === activo) e.setAttribute('aria-current', 'true'); hay.set(i, e); dentro.append(e);
    }
  }
  caja.addEventListener('scroll', () => {
    cancelAnimationFrame(marca); marca = requestAnimationFrame(() => {
      pinta(); if (!dedo || !P.tira || P.filas > 1) return;
      const i = Math.max(0, Math.min(T.length - 1, Math.round(caja.scrollLeft / paso()))); if (i !== activo) { senala(i); alMover(i); }
      clearTimeout(para); para = setTimeout(() => { if (dedo) caja.scrollTo({ left: activo * paso(), behavior: 'smooth' }); }, 170);
    });
  }, { passive: true });
  for (const e of ['touchstart', 'wheel']) caja.addEventListener(e, () => { dedo = true; }, { passive: true });
  caja.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); caja.scrollLeft += e.deltaY; } }, { passive: false });
  // Con el ratón también se puede arrastrar
  let x0 = 0, s0 = 0, tira = false, movido = false;
  caja.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; tira = true; movido = false; x0 = e.clientX; s0 = caja.scrollLeft; });
  addEventListener('pointermove', (e) => { if (!tira) return; const d = e.clientX - x0; if (!movido && Math.abs(d) < 5) return; movido = dedo = true; caja.scrollLeft = s0 - d; });
  addEventListener('pointerup', () => { tira = false; });
  caja.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  caja.addEventListener('dragstart', (e) => e.preventDefault());
  function senala(i) { hay.get(activo)?.removeAttribute('aria-current'); activo = i; hay.get(i)?.setAttribute('aria-current', 'true'); }
  return {
    suelta() { dedo = false; },
    monta(lista, plan) { T = lista; P = plan; activo = -1; dedo = false; hay.clear(); dentro.textContent = ''; dentro.style.width = `${Math.max(0, columnas() * paso() - P.g + 2 * P.mg)}px`; pinta(); },
    /** Marca una y la deja a la vista: en la tira, en el centro. */
    marca(i, suave) {
      senala(i); if (dedo) return; const x = P.mg + Math.floor(i / P.filas) * paso(), v = caja.clientWidth, l = P.tira && P.filas === 1 ? i * paso() : x < caja.scrollLeft + 4 || x + P.w > caja.scrollLeft + v - 4 ? x - (v - P.w) / 2 : null;
      if (l !== null) { caja.scrollTo({ left: l, behavior: suave && Math.abs(l - caja.scrollLeft) < 900 ? 'smooth' : 'instant' }); pinta(); }
    },
    de: (i) => hay.get(i), pinta,
  };
}
/** Cuántas filas y de qué tamaño, para que quepan todas si es posible. Si no, se sigue de lado. */
export function reparte(n, W, H, { min, g, mg, tope }) {
  const libre = W - 2 * mg; let m = null;
  for (let r = 1; r <= Math.min(n, 12); r++) { const c = Math.ceil(n / r), h = Math.min((H - (r - 1) * g) / r, (libre - (c - 1) * g) / c / .75, tope); if (h >= min && (!m || h > m.h)) m = { filas: r, h, c }; }
  if (!m) { const r = Math.max(1, Math.floor((H + g) / (min * 1.06 + g))); m = { filas: r, h: (H - (r - 1) * g) / r, c: Math.ceil(n / r) }; }
  const h = Math.floor(m.h), w = Math.floor(h * .75);
  return { filas: m.filas, w, h, g, mg };
}
