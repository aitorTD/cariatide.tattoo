import { $, $$, tatuajes, titulo, partes, foto, iconos, menu, mandos, arrastrar, centrado, irA, visor, navegar, alEntrar, suave } from '/comun/app.js';

// Seis paredes, como las seis tarjetas de su lámina de marca, en tonos de estuco: fondo, nombre, "tattoo" y tinta legible.
const muros = [
  ['#F4F0ED', '#7A2E50', '#A8685B', '#5A2340'],
  ['#DDB3A4', '#7A2E50', '#6E3A34', '#35162A'],
  ['#E3D8DF', '#7A2E50', '#9C5C50', '#54223C'],
  ['#6A2A48', '#F1EBDD', '#DDB3A4', '#FAF7F5'],
  ['#F1EBDD', '#A8685B', '#7A2E50', '#54223C'],
  ['#CFA9B1', '#5F2440', '#5F2440', '#35162A'],
].map((m) => m.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
const claves = ['--muro', '--nombre', '--tattoo', '--tinta'];
const raiz = document.documentElement.style, color = $('meta[name=theme-color]');
const muroDe = (id) => (id + 1) % muros.length;
const pintarMuro = (a, b = a, f = 0) => {
  claves.forEach((k, i) => {
    // La tinta cambia de golpe a mitad de camino para que siempre se lea.
    const g = i === 3 ? Math.round(f) : f;
    raiz.setProperty(k, `rgb(${muros[a][i].map((v, c) => Math.round(v + (muros[b][i][c] - v) * g)).join(' ')})`);
  });
  color.content = getComputedStyle(document.documentElement).getPropertyValue('--muro');
};
const estilo = (m) => claves.map((k, i) => `${k}:rgb(${muros[m][i].join(' ')})`).join(';');

document.body.insertAdjacentHTML('beforeend', menu());
const arcada = $('#arcada');
const columna = '<i class="columna" aria-hidden="true"></i>';
arcada.innerHTML = `
  <li><i class="columna primera" aria-hidden="true"></i>${columna}<div class="arco escena"><i class="sol"></i><img class="capa fro" src="/comun/marca/capa-fronda.svg" alt=""><img class="capa fig" src="/comun/marca/capa-figura.svg" alt="Cariátide del logotipo"></div></li>
  ${tatuajes.slice(0, 8).map((_, i) => `<li>${columna}<a class="arco" href="#/t/${i}" data-id="${i}">${foto(tatuajes[i], 0, '(min-width:760px) 30vw, 90vw', i < 1)}</a></li>`).join('')}
  <li>${columna}<a class="arco final" href="#/galeria">Ver todos los tatuajes${iconos.sigue}</a></li>`;
arrastrar(arcada);

const vanos = [...arcada.children], [ant, sig] = $$('.paso');
ant.innerHTML = iconos.atras; sig.innerHTML = iconos.sigue;
ant.onclick = () => irA(arcada, centrado(arcada) - 1);
sig.onclick = () => irA(arcada, centrado(arcada) + 1);
let enPortada = true, sitio = 0;
const mover = () => {
  if (!enPortada || !arcada.clientWidth) return;
  sitio = arcada.scrollLeft;
  const paso = vanos[1].offsetLeft - vanos[0].offsetLeft, x = Math.max(0, Math.min(arcada.scrollLeft / paso, vanos.length - 1));
  const i = Math.min(Math.floor(x), vanos.length - 2), f = x - i;
  pintarMuro(i % muros.length, (i + 1) % muros.length, Math.min(1, Math.max(0, (f - 0.2) / 0.6)));
  vanos.forEach((v, n) => v.style.setProperty('--d', Math.max(-1, Math.min(1, n - x)).toFixed(3)));
  raiz.setProperty('--hecho', (x / (vanos.length - 1)).toFixed(4));
  ant.disabled = x < 0.5; sig.disabled = x > vanos.length - 1.5;
};
arcada.addEventListener('scroll', () => requestAnimationFrame(mover), { passive: true });
addEventListener('resize', mover);
addEventListener('keydown', (e) => { if (enPortada && { ArrowLeft: 1, ArrowRight: 1 }[e.key]) { e.preventDefault(); irA(arcada, centrado(arcada) + (e.key === 'ArrowLeft' ? -1 : 1)); } });

const fachada = () => {
  const n = innerWidth >= 1100 ? 5 : innerWidth >= 760 ? 4 : 2;
  let html = '<div class="portico piedra-m"><i class="mascara m-cariatide"></i></div><div class="cenefa"><i class="greca"></i></div>';
  for (let k = 0, p = 1; k < tatuajes.length; k += n, p++) html += `<div class="planta" style="${estilo(p % muros.length)}">${tatuajes.slice(k, k + n).map((t, i) => `<a class="arco" href="#/t/${k + i}" data-id="${k + i}">${foto(t, 0, '(min-width:760px) 18vw, 44vw')}</a>`).join('')}</div>`;
  $('#fachada').innerHTML = html;
  // Cada planta se levanta desde su suelo al llegar a ella.
  alEntrar($$('.planta'), (p) => $$('.arco', p).forEach((a, i) => a.animate([{ clipPath: 'inset(38% 0 0 0 round 999px 999px 0 0)', transform: 'translateY(12%)' }, { clipPath: 'inset(0 0 0 0 round 999px 999px 0 0)', transform: 'none' }], { duration: 820, delay: i * 70, easing: suave, fill: 'backwards' })));
};
fachada();
['(min-width:760px)', '(min-width:1100px)'].forEach((q) => matchMedia(q).addEventListener('change', fachada));

navegar({
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja">
      <div class="fotos"><a class="volver" href="#/galeria" data-volver aria-label="Volver">${iconos.atras}</a>
        <ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 48vw, 100vw', !i)}</li>`).join('')}</ul><i class="greca" aria-hidden="true"></i></div>
      <div class="pie"><i class="mascara m-cariatide firma-p" aria-hidden="true"></i>${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}</div></article>`;
    visor(caja);
  },
  alMostrar(v, id) {
    enPortada = v === 'portada';
    if (v === 'portada') { arcada.style.scrollSnapType = 'none'; arcada.scrollLeft = sitio; arcada.style.scrollSnapType = ''; mover(); }
    if (v === 'galeria') pintarMuro(0);
    if (v === 'tatuaje') pintarMuro(muroDe(id));
  },
});
