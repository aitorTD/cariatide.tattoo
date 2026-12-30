import { $, tatuajes, titulo, partes, foto, iconos, menu, mandos, arrastrar, centrado, visor, navegar } from '/comun/app.js';

const anchos = [0.78, 0.6, 0.92, 0.7, 0.66, 0.84, 0.6, 0.75];
const piedra = (id, sizes, pronto) => `<a href="#/t/${id}" data-id="${id}">${foto(tatuajes[id], 0, sizes, pronto)}</a>`;
document.body.insertAdjacentHTML('beforeend', menu());

$('#ultimos').innerHTML = tatuajes.slice(0, 8).map((_, i) =>
  `<li style="width:calc(var(--alto)*${anchos[i]})">${piedra(i, '(min-width:760px) 420px, 75vw', i < 2)}</li>`).join('');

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
  puesto = i;
  cornisa.href = `#/t/${i}`;
  cornisa.innerHTML = `<span><b>${titulo(tatuajes[i])}</b>${iconos.sigue}</span>`;
};
friso.addEventListener('scroll', () => requestAnimationFrame(decir), { passive: true });
decir();

navegar({
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `
      <div class="hilada barra"><a href="#/galeria" data-volver>${iconos.atras}Volver</a></div>
      <article>
        <div class="fotos">
          <div class="hilada uno"><ul class="tira piedras">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 45vw, 100vw', !i)}</li>`).join('')}<li class="hueco" aria-hidden="true" style="--c:var(--rosaclaro)"></li><li class="hueco" aria-hidden="true" style="--c:var(--rosa)"></li></ul></div>
          <div class="hilada bajo">${mandos(t.fotos.length)}</div>
        </div>
        <div class="cuerpo"><i class="mascara m-figura" aria-hidden="true"></i>
          <h1 data-foco tabindex="-1">${uno}</h1>${resto}</div>
      </article>`;
    visor($('.fotos', caja));
  },
});
