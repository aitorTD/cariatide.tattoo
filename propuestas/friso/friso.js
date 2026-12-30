import { $, tatuajes, titulo, partes, foto, iconos, menu, mandos, arrastrar, centrado, visor, navegar, alEntrar, suave, $$ } from '/comun/app.js';

const anchos = [0.78, 0.6, 0.92, 0.7, 0.66, 0.84, 0.6, 0.75];
const piedra = (id, sizes, pronto) => `<a href="#/t/${id}" data-id="${id}">${foto(tatuajes[id], 0, sizes, pronto)}</a>`;
document.body.insertAdjacentHTML('beforeend', menu());

$('#ultimos').innerHTML = tatuajes.slice(0, 8).map((_, i) =>
  `<li style="width:calc(var(--alto)*${anchos[i]} + clamp(30px,8.4vw,72px))">${piedra(i, '(min-width:760px) 420px, 75vw', i < 2)}<i class="triglifo" aria-hidden="true"></i></li>`).join('');

/** Reparte los tatuajes en hiladas de distinto número de piedras. */
function muro(caja, ids) {
  const ancho = matchMedia('(min-width:760px)').matches;
  const orden = ancho ? [4, 3, 5] : [2, 1, 3, 2];
  const pesos = [[1.25, 0.9, 1, 0.8, 1.05], [0.9, 1.2, 1, 1.1, 0.85], [1, 1.1, 0.8, 1.2, 1]];
  let html = '', k = 0;
  for (let f = 0; k < ids.length; f++) {
    const fila = ids.slice(k, k + orden[f % orden.length]); k += fila.length;
    const h = ancho ? '' : `style="height:${[64, 96, 50, 60][f % 4]}vw"`;
    html += `<div class="hilada"><ol ${h}>${fila.map((id, i) => `<li style="--g:${pesos[f % 3][i]}">${piedra(id, ancho ? '30vw' : '60vw')}</li>`).join('')}</ol></div>`;
  }
  caja.innerHTML = html;
  // Las piedras de cada hilada llegan separadas y encajan.
  alEntrar($$('.hilada', caja), (h) => $$('li', h).forEach((li, i, t) => {
    const x = (i - (t.length - 1) / 2) * 34;
    if (!x) return;
    li.animate([{ transform: `translateX(${x}px)` }, { transform: 'none' }], { duration: 760, easing: suave });
  }));
}
const todos = tatuajes.map((_, i) => i);
const muros = () => { muro($('#gradas'), todos.slice(8)); muro($('#muro'), todos); };
muros();
matchMedia('(min-width:760px)').addEventListener('change', muros);

const friso = $('#ultimos'), cornisa = $('#cornisa');
arrastrar(friso);
let puesto = -1;
const decir = () => {
  const i = centrado(friso);
  if (i === puesto) return;
  const antes = puesto;
  puesto = i;
  cornisa.href = `#/t/${i}`;
  cornisa.innerHTML = `<span><b class="${antes < 0 ? '' : 'cambia'}">${titulo(tatuajes[i])}</b>${iconos.sigue}</span>`;
};
friso.addEventListener('scroll', () => requestAnimationFrame(decir), { passive: true });
decir();

// El sol sube mientras se baja la página y la luz recorre las figuras.
const escena = $('.escena');
const alumbrar = () => {
  if (!escena.offsetHeight) return;
  const r = escena.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
  document.documentElement.style.setProperty('--luz', Math.max(0, Math.min(1, p)).toFixed(3));
};
addEventListener('scroll', () => requestAnimationFrame(alumbrar), { passive: true });
addEventListener('resize', alumbrar);

navegar({
  alMostrar: alumbrar,
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `
      <div class="entabla"><div class="hilada barra piedra-m"><a href="#/galeria" data-volver>${iconos.atras}Volver</a></div>
        <div class="fotos">
          <div class="hilada uno"><ul class="tira piedras">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 45vw, 100vw', !i)}</li>`).join('')}<li class="hueco" aria-hidden="true"></li><li class="hueco" aria-hidden="true"></li></ul></div>
          <div class="hilada bajo piedra-m">${mandos(t.fotos.length)}</div>
        </div></div><article>
        <div class="cuerpo"><i class="mascara m-figura" aria-hidden="true"></i>
          <h1 data-foco tabindex="-1">${uno}</h1>${resto}</div>
      </article>`;
    visor($('.fotos', caja));
  },
});
