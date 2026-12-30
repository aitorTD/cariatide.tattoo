import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma } from '/comun/app.js';

// Dibujitos a pluma, uno por sobre.
const PLUMA = {
  golondrina: 'M12 44C24 36 34 36 44 42C52 28 70 16 96 10C86 24 76 36 66 46C80 50 94 52 112 50C96 58 88 60 80 60C90 66 98 72 104 82C90 74 78 68 68 64C58 68 48 66 40 60C38 70 42 80 48 88C34 80 28 66 30 54C24 52 18 48 12 44M27 43h.4',
  barco: 'M18 58C34 66 78 66 100 56C98 68 90 76 82 78H38C28 76 20 68 18 58M60 61V8M60 13C78 18 88 30 90 48C80 46 70 46 62 49M57 18C44 24 34 36 32 50C40 47 50 47 57 50M6 87C14 81 20 92 28 87S44 92 52 87S68 92 76 87S92 92 104 86',
  sol: 'M61 30C77 28 83 44 77 55C70 66 49 66 43 53C38 42 45 31 63 30M58 40C66 38 71 44 67 50C63 55 54 53 54 47C54 43 58 42 61 44M60 21C58 16 63 12 60 6M80 28C82 23 88 23 91 16M90 46C95 43 99 48 106 45M82 64C87 65 88 71 94 73M61 74C58 79 64 82 61 88M40 65C38 70 32 69 28 75M31 47C26 50 21 45 14 48M39 28C34 27 33 21 27 18',
  olivo: 'M12 82C40 76 74 52 106 12M34 73C27 59 34 48 46 44C50 56 46 67 36 72M56 61C48 47 54 34 66 30C72 42 68 54 58 60M78 43C72 30 78 20 90 14C94 26 90 36 80 42M48 67C60 73 72 70 80 62C70 54 58 56 49 66M70 51C82 56 94 52 100 44C90 38 78 40 71 50M34 74C36 82 40 84 40 84M41 83C48 82 49 92 42 92C35 92 35 84 42 83',
  anfora: 'M45 10C55 8 65 8 75 10M50 11C52 22 48 28 40 36C28 50 34 70 54 80H66C86 70 92 50 80 36C72 28 68 22 70 11M50 16C36 12 26 24 36 39M70 16C84 12 94 24 84 39M48 90C56 88 64 88 72 90M56 80L54 89M64 80L66 89M33 52C50 57 70 57 87 52M36 63C50 68 70 68 84 63M42 60L46 55L50 61L54 56L58 62L62 56L66 61L70 56L74 60L78 54',
  columna: 'M34 86C50 85 70 85 86 86M39 79H82M44 78L46 34M77 78L74 34M52 76V36M60 76V36M68 76V36M40 21C52 20 68 20 80 21M40 21C29 20 28 33 37 33C44 32 42 24 37 26M80 21C91 20 92 33 83 33C76 32 78 24 83 26M37 33C52 28 68 28 83 33M35 13C52 12 68 12 85 13',
  ola: 'M6 74C24 74 26 30 56 28C78 27 86 48 72 56C60 62 52 48 62 44M72 56C84 74 100 74 114 71M6 85C40 82 80 86 114 82M30 75C40 72 44 60 50 52M44 77C54 74 56 68 60 64',
  delfin: 'M10 70C18 62 24 60 30 54C36 36 54 22 78 24C80 16 86 12 92 10C90 18 92 24 94 28C108 38 112 54 108 68C114 74 116 80 116 86C110 80 104 80 98 82C94 86 88 90 80 90C86 84 90 78 92 70C88 54 74 46 60 48C56 58 50 64 44 66C46 60 46 56 44 54C32 60 22 68 10 70M40 45h.4M4 88C12 84 18 92 26 88S42 92 50 88',
};
const pluma = (n) => `<svg class="pluma" viewBox="0 0 120 96" aria-hidden="true">${PLUMA[n].split(/(?=M)/).map((d) => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
const P = Object.keys(PLUMA), M = '<img class="mata" src="/correo/matasellos.webp" width="666" height="297" alt="">';
const sello = (t, i, sizes, pronto) => `<img class="papelillo" src="/correo/sello-${i % 4 + 1}.svg" width="380" height="520" alt="" ${pronto ? '' : 'loading="lazy"'}>${foto(t, 0, sizes, pronto)}`;

const saca = $('#saca'), monton = $('#monton'), portada = $('[data-vista=portada]');
monton.innerHTML = `<li class="primero"><div class="sobre"><h1 data-foco tabindex="-1"><span class="oculto">Cariatide Tattoo</span><i class="mascara m-cariatide"></i><i class="mascara m-tattoo"></i></h1><div class="sello"><img class="papelillo" src="/correo/sello-0.svg" width="380" height="520" alt="" fetchpriority="high"></div>${M}<svg class="vuelo" viewBox="0 0 300 150" aria-hidden="true"><path class="ruta" d="M6 24C40 8 70 40 92 70C116 104 160 118 166 84C170 58 134 56 138 88C143 122 196 118 226 92"/></svg>${pluma('golondrina')}</div></li>`
  + tatuajes.map((t, i) => `<li class="c${i % 4}"><div class="sobre"><a class="sello" href="#/t/${i}" data-id="${i}">${sello(t, i, '(min-width:760px) 420px, 46vw', i < 1)}</a>${M}<h2><a href="#/t/${i}">${titulo(t)}</a></h2>${pluma(P[(i + 1) % 8])}</div></li>`).join('')
  + `<li class="ultimo"><div class="sobre"><svg class="solapas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="s1" d="M0 0L50 52L0 100Z"/><path class="s1" d="M100 0L50 52L100 100Z"/><path class="s2" d="M0 100L47 50.5Q50 47.500 53 50.500L100 100Z"/></svg><svg class="solapas alta" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="s3" d="M0 0L46.500 54.500Q50 58.500 53.500 54.500L100 0Z"/></svg><img class="lacre" src="/correo/lacre.webp" width="420" height="420" alt="" loading="lazy"><p><a href="#/galeria">Verlos todos juntos</a><a class="otras" href="/">Ver las otras propuestas</a></p></div></li>`;
const lis = [...monton.children], sob = lis.map((l) => l.firstElementChild), N = lis.length;
$('.topes').innerHTML = lis.map(() => '<i></i>').join('');

/* El montón: cada sobre llega un poco torcido y tapa al anterior, que se hunde. Al posarse, se le pone el matasellos. */
const golpe = (e, giro, d = 0, de = 1.55) => e.animate([{ opacity: 0, transform: `rotate(${giro + 5}deg) scale(${de})`, easing: 'cubic-bezier(.55,0,1,.6)' }, { opacity: 1, offset: .30, transform: `rotate(${giro}deg) scale(.965)`, easing: 'cubic-bezier(.2,.8,.3,1)' }, { opacity: 1, transform: `rotate(${giro}deg) scale(1)` }], { duration: 560, delay: d, fill: 'backwards' });
const temblor = (e, d) => e.animate([{ translate: '0 0' }, { translate: '0 3px', offset: .25 }, { translate: '0 -1px', offset: .6 }, { translate: '0 0' }], { duration: 300, delay: d });
function dibuja(svg, d) {
  const p = $$('path', svg), l = p.map((x) => x.getTotalLength()), s = l.reduce((a, b) => a + b); let t = d;
  p.forEach((x, i) => { const q = Math.max(60, l[i] / s * 1100); x.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: .02 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: q, delay: t, easing: 'ease-in-out', fill: 'backwards' }); t += q * .85; });
}
const vistos = new Set();
function llega(i) {
  if (vistos.has(i)) return; vistos.add(i); const s = sob[i]; s.classList.remove('espera'); if (calma.matches) return;
  if (!i) {
    $('.sello', s).animate([{ opacity: 0, transform: 'translate(12vw,-26svh) rotate(26deg) scale(1.55)', easing: 'cubic-bezier(.45,0,.85,.7)' }, { opacity: 1, offset: .12 }, { transform: 'rotate(1.4deg) scale(.985)', offset: .62, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'rotate(2.2deg) scale(1)' }], { duration: 900, delay: 180, fill: 'backwards' });
    temblor($('h1', s), 730); golpe($('.mata', s), -11, 1180); temblor($('.sello', s), 1340); const r = $('.ruta', s);
    r.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -5% -20% 0)' }], { duration: 850, delay: 1500, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' }); dibuja($('.pluma', s), 2050);
  } else if (i === N - 1) golpe($('.lacre', s), -6, 60, 1.35);
  else { golpe($('.mata', s), i % 2 ? -8 : -13); temblor(s, 160); dibuja($('.pluma', s), 320); }
}
let H = 0, W = 0, pedido = 0, guardado = 0; const y = lis.map(() => null);
function cuadro() {
  pedido = 0; if (!H) return; const pos = saca.scrollTop / H, quieto = calma.matches;
  for (let i = 0; i < N; i++) {
    const d = i - pos, cerca = d > -1.02 && d < 1.02, e = Math.max(-1, Math.min(1, d)), v = quieto ? 0 : +e.toFixed(4);
    if (y[i] !== v || !y[i]) { y[i] = v; sob[i].style.transform = !v ? '' : v > 0 ? `translate(${(v * (i % 2 ? 3 : -3)).toFixed(2)}%,${(v * W * .026).toFixed(1)}px) rotate(${(v * (i % 2 ? 2.6 : -2.6)).toFixed(3)}deg)` : `scale(${(1 + v * .07).toFixed(4)}) translateY(${(v * 2).toFixed(2)}%)`; sob[i].style.setProperty('--s', v < 0 ? (-v * .42).toFixed(3) : 0); }
    if (sob[i].fuera !== !cerca) { sob[i].fuera = !cerca; sob[i].classList.toggle('fuera', !cerca); }
    if (Math.abs(d) < .22) llega(i);
  }
}
const pedir = () => { if (!pedido) pedido = requestAnimationFrame(cuadro); };
if (!calma.matches) sob.forEach((s) => s.classList.add('espera'));
saca.addEventListener('scroll', pedir, { passive: true });
// Con el tabulador, el sobre que tiene el foco pasa arriba del montón.
monton.addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; const i = lis.indexOf(e.target.closest('li')); if (Math.abs(i - saca.scrollTop / H) > .5) saca.scrollTo({ top: i * H, behavior: 'instant' }); });
addEventListener('keydown', (e) => { if (portada.hidden || e.altKey || e.metaKey || e.ctrlKey) return; const p = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.target.closest('a,button') ? 0 : 1 }[e.key]; if (p) { e.preventDefault(); saca.scrollTo({ top: (Math.round(saca.scrollTop / H) + p) * H, behavior: calma.matches ? 'auto' : 'smooth' }); } });
new ResizeObserver(() => { const h = saca.clientHeight; if (h < 200 || (h === H && saca.clientWidth === W)) return; const i = H ? Math.round(saca.scrollTop / H) : 0; H = h; W = saca.clientWidth; saca.scrollTop = i * H; y.fill(null); pedir(); }).observe(saca);

/* El pliego: los sellos sin separar, con sus agujeros. */
$('#celdas').innerHTML = tatuajes.map((t, i) => `<li><a class="sello" href="#/t/${i}" data-id="${i}">${sello(t, i, '(min-width:1100px) 15vw, (min-width:760px) 24vw, 34vw', i < 4)}</a></li>`).join('') + '<li class="blanco" aria-hidden="true"><span class="sello"><img class="papelillo" src="/correo/sello-0.svg" width="380" height="520" alt="" loading="lazy"></span></li><li class="blanco par" aria-hidden="true"><span class="sello"><img class="papelillo" src="/correo/sello-0.svg" width="380" height="520" alt="" loading="lazy"></span></li>';

navegar({
  pintar(caja, t, id) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="carta"><a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a><div class="cara"><ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 42vw, 80vw', !i)}</li>`).join('')}</ul></div>
      <div class="dorso"><span class="timbre" aria-hidden="true"><img class="papelillo" src="/correo/sello-0.svg" width="380" height="520" alt="">${M}</span>${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}${pluma(P[(id + 1) % 8])}</div></article>`;
    visor(caja); if (calma.matches) return;
    golpe($('.mata', caja), -14, 520); setTimeout(() => dibuja($('.pluma', caja), 0), 700);
  },
  alMostrar(v) { if (v === 'portada') { saca.scrollTop = guardado; pedir(); } },
});
addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]') && !portada.hidden) guardado = saca.scrollTop; }, true);
