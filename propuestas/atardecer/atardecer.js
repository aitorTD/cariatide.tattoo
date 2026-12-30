import { $, tatuajes, titulo, partes, foto, iconos, menu, mandos, visor, navegar, alEntrar, suave, $$ } from '/comun/app.js';

// Cielo de arriba, cielo de abajo, sol, mar y templo, de la mañana a la noche.
const horas = [
  [0, '#F1EBDD', '#F8F2E8', '#CE8F7F', '#CFC7CC', '#B79AA8'],
  [0.25, '#E3D8DF', '#F3E9DC', '#CE8F7F', '#C1B3BE', '#A9849A'],
  [0.5, '#D9BDC2', '#EFD5C2', '#C9806F', '#AC90A0', '#8A5B75'],
  [0.7, '#B98694', '#E3BBA9', '#C9705F', '#85596F', '#5F2F4B'],
  [0.86, '#6B3B56', '#B9788A', '#DDA58F', '#4C2540', '#35162A'],
  [1, '#3A1C31', '#8A4F69', '#DDA58F', '#2A1322', '#1C0C17'],
];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a, b, f) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(' ')})`; };
const raiz = document.documentElement.style, color = $('meta[name=theme-color]');
function hora(p) {
  p = Math.max(0, Math.min(1, p));
  let i = horas.findIndex((h) => h[0] >= p); i = Math.max(1, i);
  const a = horas[i - 1], b = horas[i], f = (p - a[0]) / (b[0] - a[0]);
  const c1 = mezcla(a[1], b[1], f);
  raiz.setProperty('--c1', c1); raiz.setProperty('--c2', mezcla(a[2], b[2], f)); raiz.setProperty('--csol', mezcla(a[3], b[3], f));
  raiz.setProperty('--cmar', mezcla(a[4], b[4], f)); raiz.setProperty('--ctem', mezcla(a[5], b[5], f));
  raiz.setProperty('--p', p.toFixed(4)); raiz.setProperty('--noc', Math.max(0, (p - 0.8) / 0.2).toFixed(3));
  raiz.setProperty('--sx', (0.08 + p * 0.6).toFixed(4));
  raiz.setProperty('--sy', (0.16 + 0.86 * p * p).toFixed(4));
  raiz.setProperty('--tinta', p > 0.78 ? '#F1EBDD' : '#35162A');
  color.content = c1;
}

document.body.insertAdjacentHTML('beforeend', menu());
// Sitio de cada foto: ancho, margen izquierdo y salto, en móvil y en ordenador (mayúsculas).
const sitios = [
  '--a:57vw;--x:38vw;--y:7vw;--p:-14vw;--A:29vw;--X:44vw;--Y:1vw',
  '--a:56vw;--x:6vw;--y:9vw;--p:9vw;--A:23vw;--X:8vw;--Y:-14vw;--P:3vw',
  '--a:80vw;--x:20vw;--y:12vw;--p:-12vw;--A:38vw;--X:57vw;--Y:-10vw',
  '--a:62vw;--x:0vw;--y:9vw;--p:6vw;--A:31vw;--X:0vw;--Y:-17vw;--P:4vw',
  '--a:52vw;--x:42vw;--y:8vw;--p:-14vw;--A:22vw;--X:39vw;--Y:-6vw',
  '--a:84vw;--x:0vw;--y:14vw;--p:5vw;--A:34vw;--X:64vw;--Y:-19vw;--P:-5vw',
  '--a:58vw;--x:36vw;--y:9vw;--p:-10vw;--A:27vw;--X:11vw;--Y:-15vw;--P:3vw',
];
$('#camino').innerHTML = tatuajes.map((t, i) => `<li style="${sitios[i % sitios.length]}"><a href="#/t/${i}" data-id="${i}"><span class="marco">${foto(t, 0, '(min-width:760px) 36vw, 80vw', !i)}</span><span class="papel">${titulo(t)}</span></a></li>`).join('');
$('#rejilla').innerHTML = tatuajes.map((t, i) => `<li><a href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:760px) 20vw, 33vw')}</a></li>`).join('');

// Cada recorte se posa y después se despliega su papel.
alEntrar($$('.camino li').slice(1), (li) => {
  const lado = li.offsetLeft > innerWidth / 5 ? 1 : -1;
  $('.marco', li).animate([{ transform: `translate(${lado * 26}px,54px) rotate(${lado * 2.4}deg)` }, { transform: 'none' }], { duration: 900, easing: suave });
  li.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.16 }], { duration: 900, pseudoElement: '::before' });
  $('.papel', li).animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, delay: 260, easing: suave, fill: 'backwards' });
});

let fija = null;
const avance = () => scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
const mirar = () => hora(fija ?? avance());
addEventListener('scroll', () => requestAnimationFrame(mirar), { passive: true });
addEventListener('resize', mirar);

navegar({
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja"><a class="volver" href="#/galeria" data-volver aria-label="Volver">${iconos.atras}</a>
      <div class="fotos"><ul class="tira">${t.fotos.map((_, i) => `<li><span class="marco">${foto(t, i, '(min-width:760px) 45vw, 90vw', !i)}</span></li>`).join('')}</ul></div>
      <div class="lamina"><i class="greca" aria-hidden="true"></i><h1 data-foco tabindex="-1">${uno}</h1>${resto}${mandos(t.fotos.length)}</div></article>`;
    visor(caja);
  },
  alMostrar(v, id) {
    // Cada tatuaje tiene su hora: el más nuevo es de día y el más antiguo, de noche.
    fija = v === 'tatuaje' ? 0.08 + (id / (tatuajes.length - 1)) * 0.86 : null;
    mirar();
  },
});
