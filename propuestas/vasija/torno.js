// Una vasija de revolución en WebGL2, sin librerías. Gira por el eje y solo se dibuja cuando algo cambia.
const SEIS = Math.PI / 3, PANEL = (54 / 180) * Math.PI;
export const Y0 = 1.5, Y1 = Y0 + PANEL * (4 / 3);
const perfil = [[.46, 0], [.5, .02], [.505, .09], [.42, .13], [.37, .2], [.43, .34], [.65, .62], [.86, .92], [.97, 1.22], [1, 1.48], [1.015, 2.1], [1, 2.74], [.95, 2.91], [.82, 3.04], [.65, 3.115], [.575, 3.16], [.55, 3.22], [.565, 3.275], [.64, 3.325], [.71, 3.365], [.725, 3.415], [.69, 3.455], [.62, 3.45], [.55, 3.36], [.52, 3.1]];

const vert = `#version 300 es
in vec3 p,n,q; in vec2 t;
uniform float giro,pitch,f,masa; uniform vec2 esc,des; uniform float medio;
out vec3 N; out vec2 T; out float U;
void main(){
  float m=clamp(masa*1.35,0.,1.);
  vec3 a=mix(q,p,m), b=normalize(mix(normalize(vec3(q.x,.35,q.z)+1e-4),n,m));
  float c=cos(giro),s=sin(giro);
  a=vec3(a.x*c+a.z*s,a.y-medio,a.z*c-a.x*s); b=vec3(b.x*c+b.z*s,b.y,b.z*c-b.x*s);
  U=atan(a.x,a.z);
  float cp=cos(pitch),sp=sin(pitch);
  a=vec3(a.x,a.y*cp-a.z*sp,a.z*cp+a.y*sp); N=vec3(b.x,b.y*cp-b.z*sp,b.z*cp+b.y*sp);
  float w=1.-a.z/f; T=t;
  gl_Position=vec4(a.xy*esc+des*w,-a.z*.12*w,w);
}`;
const frag = `#version 300 es
precision highp float;
in vec3 N; in vec2 T; in float U; out vec4 o;
uniform sampler2D tex; uniform float tipo,pinta,hay;
const vec3 barro=vec3(.80,.60,.53);
void main(){
  if(tipo>2.5){ float d=length(T); o=vec4(.21,.086,.165,1.)*smoothstep(1.,.25,d)*.5*hay; return; }
  vec3 n=normalize(N); if(!gl_FrontFacing) n=-n;
  vec3 c=texture(tex,T).rgb;
  if(tipo>.5&&tipo<1.5) c=mix(vec3(.17,.08,.145),c,hay);
  if(!gl_FrontFacing) c=vec3(.13,.06,.11);
  // El pincel baja en espiral mientras el torno gira.
  float v=tipo>1.5?.86:(tipo>.5?mix(.42,.74,T.y):T.y);
  float frente=pinta*1.35-.12-(1.-v)+.09*sin(U*1.+pinta*9.)+.012*sin(U*23.+v*90.);
  float pintado=smoothstep(-.012,.012,frente);
  c=mix(barro,c,pintado);
  float d=dot(n,normalize(vec3(-.55,.5,.78)));
  float cerca=mix(.42,1.1,smoothstep(-.35,.95,d)), luz=tipo>.5&&tipo<1.5?mix(cerca,mix(.66,1.02,smoothstep(-.1,.72,d)),pintado):cerca;
  float brillo=(1.-dot(c,vec3(.3,.59,.11)))*pintado;
  float foto=tipo>.5&&tipo<1.5?.25:1.;
  float reflejo=smoothstep(.13,.0,abs(n.x+.6))*smoothstep(-.7,.5,n.y+.35)*.17+pow(max(dot(n,normalize(vec3(-.3,.42,.95))),0.),70.)*.22;
  c=c*luz+vec3(1.,.93,.89)*reflejo*brillo*foto;
  c+=vec3(.80,.62,.56)*pow(1.-clamp(n.z,0.,1.),3.5)*.32;
  o=vec4(c,1.);
}`;

export function crearTorno(lienzo, { alPedir }) {
  const gl = lienzo.getContext('webgl2', { antialias: devicePixelRatio < 2, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(x)); return null; }
    gl.attachShader(pr, x);
  }
  ['p', 'n', 'q', 't'].forEach((a, i) => gl.bindAttribLocation(pr, i, a));
  gl.linkProgram(pr); gl.useProgram(pr);
  const u = Object.fromEntries(['giro', 'pitch', 'f', 'masa', 'esc', 'des', 'medio', 'tipo', 'pinta', 'hay'].map((k) => [k, gl.getUniformLocation(pr, k)]));

  // Perfil suavizado y medido, para que las cenefas no se estiren en el hombro.
  const fino = [];
  for (let i = 0; i < perfil.length - 1; i++) for (let k = 0; k < 6; k++) {
    const [a, b, c, d] = [perfil[Math.max(0, i - 1)], perfil[i], perfil[i + 1], perfil[Math.min(perfil.length - 1, i + 2)]], s = k / 6;
    fino.push([0, 1].map((e) => .5 * (2 * b[e] + (c[e] - a[e]) * s + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * s * s + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * s * s * s)));
  }
  let largo = 0;
  fino.forEach((p, i) => { if (i) largo += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]); p[2] = largo; });
  const alPunto = (y) => { for (let i = 1; i < fino.length; i++) if (fino[i][1] >= y) { const a = fino[i - 1], b = fino[i], s = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * s, y, a[2] + (b[2] - a[2]) * s]; } };
  const bola = (k) => [.92 * Math.cos(Math.min(1, k * 1.02) * Math.PI / 2) ** .55, .52 * Math.sin(k * Math.PI / 2) ** .8];

  function malla(anillos, ang, n, uv) {
    const d = [], ix = [];
    anillos.forEach((a, i) => {
      const b = anillos[Math.max(0, i - 1)], c = anillos[Math.min(anillos.length - 1, i + 1)];
      let nr = c[1] - b[1], ny = b[0] - c[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      const [r0, y0] = bola(a[2] / largo);
      for (let j = 0; j <= n; j++) {
        const s = j / n, g = -ang / 2 + ang * s, sn = Math.sin(g), cs = Math.cos(g);
        d.push(a[0] * sn, a[1], a[0] * cs, nr * sn, ny, nr * cs, r0 * sn, y0, r0 * cs, ...uv(s, a, g, i / (anillos.length - 1)));
        if (i && j) { const w = n + 1, o = i * w + j; ix.push(o - w - 1, o - w, o, o - w - 1, o, o - 1); }
      }
    });
    return subir(d, ix);
  }
  function subir(d, ix) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    [3, 3, 3, 2].forEach((t, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, t, gl.FLOAT, false, 44, [0, 12, 24, 36][i]); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    return [v, ix.length];
  }
  const cuerpo = malla(fino, Math.PI * 2, 120, (s, a, g) => [g / SEIS + .5, a[2] / largo]);
  const an = []; for (let i = 0; i <= 22; i++) { const p = alPunto(Y0 + (Y1 - Y0) * i / 22); p[0] += .0035; an.push(p); }
  const panel = malla(an, PANEL, 18, (s, a, g, k) => [s, k]);
  // Dos asas: un tubo que sale del hombro y vuelve al cuello.
  const eje = []; for (let i = 0; i <= 26; i++) { const t = i / 26, m = 1 - t, z = (a, b, c, d) => m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; eje.push([z(.84, 1.24, 1.16, .55), z(2.99, 2.99, 3.5, 3.22)]); }
  const asa = (lado) => { const d = [], ix = []; eje.forEach((c, i) => { const b = eje[Math.max(0, i - 1)], e = eje[Math.min(26, i + 1)], l = Math.hypot(e[0] - b[0], e[1] - b[1]), tx = (e[0] - b[0]) / l, ty = (e[1] - b[1]) / l;
    for (let j = 0; j <= 10; j++) { const g = j / 10 * Math.PI * 2, cu = Math.cos(g), se = Math.sin(g), nx = ty * cu, ny = -tx * cu, x = c[0] + nx * .05, y = c[1] + ny * .05, z = se * .075; d.push(x * lado, y, z * lado, nx * lado, ny, se * lado, .3 * lado, .3, 0, .25, .02); if (i && j) { const o = i * 11 + j; ix.push(o - 12, o, o - 11, o - 12, o - 1, o); } } }); return subir(d, ix); };
  const asas = [asa(1), asa(-1)];
  const suelo = subir([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([x, z]) => [x * 1.25, .003, z * 1.0, 0, 1, 0, x * 1.5, .003, z * 1.2, x, z]), [0, 1, 2, 0, 2, 3]);

  const anis = gl.getExtension('EXT_texture_filter_anisotropic');
  function textura(img, repite) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repite ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anis) gl.texParameterf(gl.TEXTURE_2D, anis.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }
  const carga = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  let esmalte = null;
  async function decorar() {
    const [len, pal, ray, gre, ram] = await Promise.all(['lenguetas', 'palmetas', 'rayos', 'greca', 'rama'].map((n) => carga(`/vasija/${n}.svg`)));
    const W = 1024, H = 4096, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), Y = (y) => H * (1 - alPunto(y)[2] / largo);
    x.fillStyle = '#2C1525'; x.fillRect(0, 0, W, H);
    // Marcas del pincel sobre el torno.
    for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? '#fff' : '#000'; x.globalAlpha = .012 + (i * 37 % 10) / 700; x.fillRect(0, (i * 7919) % H, W, 2 + (i * 13) % 26); }
    x.globalAlpha = 1;
    const banda = (im, y0, y1, n) => { const a = Y(y1), b = Y(y0); for (let i = 0; i < n; i++) x.drawImage(im, i * W / n, a, W / n + .5, b - a); };
    const linea = (y, g, col = '#D9A08F') => { x.fillStyle = col; x.fillRect(0, Y(y) - g / 2, W, g); };
    banda(ray, .3, .66, 4); linea(.27, 7); linea(.2, 5, '#8E3F62'); linea(.05, 9);
    linea(.71, 9, '#8E3F62'); linea(.75, 4);
    banda(gre, 1.3, 1.45, 5);
    linea(2.8, 5); banda(len, 2.82, 3.045, 6); linea(3.07, 6); linea(3.1, 9, '#8E3F62');
    x.save(); const a = Y(Y1 + .012), b = Y(Y0 - .012); x.beginPath(); x.rect(0, a, W, b - a); x.clip();
    for (const s of [0, W]) for (let y = a - 4; y < b; y += 116) x.drawImage(ram, s - 29, y, 58, 116); x.restore();
    x.strokeStyle = '#D9A08F'; x.lineWidth = 4; const mx = W * .05 - 9; x.strokeRect(mx, a, W - mx * 2, b - a);
    esmalte = textura(c, true); alPedir();
  }
  const fotos = new Map();
  function pideFoto(src) {
    let f = fotos.get(src);
    if (!f) { f = { t: null, a: 0 }; fotos.set(src, f); carga(src).then((i) => { f.t = textura(i); f.desde = performance.now(); alPedir(); }).catch(() => {}); }
    return f;
  }
  const vista = { giro: 0, pitch: .085, f: 6.2, medio: 2, R: 200, cx: 0, cy: 0, w: 1, h: 1 };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  decorar();

  return {
    vista,
    get lista() { return !!esmalte; },
    ajusta(w, h, dpr) { vista.w = w; vista.h = h; lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr); gl.viewport(0, 0, lienzo.width, lienzo.height); },
    /** Pasa un punto de la vasija (radio, altura, ángulo) a píxeles de pantalla. */
    punto(r, y, g) {
      let X = r * Math.sin(g), Y = y - vista.medio, Z = r * Math.cos(g); const c = Math.cos(vista.pitch), s = Math.sin(vista.pitch);
      [Y, Z] = [Y * c - Z * s, Z * c + Y * s]; const w = 1 - Z / vista.f;
      return [vista.cx + X * vista.R / w, vista.cy - Y * vista.R / w];
    },
    /** Dibuja. Devuelve true si alguna foto sigue apareciendo. */
    dibuja({ pos, masa = 1, pinta = 1, giroExtra = 0, srcDe }) {
      if (!esmalte) return false;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const v = vista, giro = -pos * SEIS + giroExtra;
      gl.uniform1f(u.pitch, v.pitch); gl.uniform1f(u.f, v.f); gl.uniform1f(u.medio, v.medio);
      gl.uniform2f(u.esc, 2 * v.R / v.w, 2 * v.R / v.h); gl.uniform2f(u.des, 2 * v.cx / v.w - 1, 1 - 2 * v.cy / v.h);
      gl.uniform1f(u.masa, masa); gl.uniform1f(u.pinta, pinta);
      const pon = ([vao, n], tipo, g, tx, hay = 1) => { gl.uniform1f(u.tipo, tipo); gl.uniform1f(u.giro, g); gl.uniform1f(u.hay, hay); gl.bindTexture(gl.TEXTURE_2D, tx); gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); };
      gl.depthMask(false); pon(suelo, 3, 0, esmalte, .35 + .65 * masa); gl.depthMask(true);
      pon(cuerpo, 0, giro, esmalte);
      if (masa > .6) asas.forEach((a) => pon(a, 2, giro + Math.PI / 2 - Math.PI / 2, esmalte));
      let sigue = false; const t = performance.now(), k0 = Math.round(pos);
      for (let k = k0 - 2; k <= k0 + 2; k++) {
        // Mientras llega la foto grande se deja la pequeña; al llegar se cambia sin fundido.
        const src = srcDe(k), grande = !src.endsWith('-p.webp'), chica = grande && fotos.get(src.replace('.webp', '-p.webp')); let f = pideFoto(src); if (!f.t && chica) f = chica; if (!f.t) continue;
        const hay = chica?.t ? 1 : Math.min(1, (t - f.desde) / 350); if (hay < 1) sigue = true;
        pon(panel, 1, giro + k * SEIS, f.t, hay);
      }
      return sigue;
    },
  };
}
