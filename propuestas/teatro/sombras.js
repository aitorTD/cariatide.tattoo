// La tela y sus sombras, en WebGL2. Cuanto más lejos de la tela está una marioneta, más grande y borrosa es su sombra.
const vTela = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
const comun = `#version 300 es
precision highp float;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
`;
const fTela = comun + `uniform vec2 R; uniform float dpr,luz,t,lampara; out vec4 o;
void main(){
  vec2 p=vec2(gl_FragCoord.x/dpr,R.y-gl_FragCoord.y/dpr); float m=max(R.x,R.y*.78);
  // Dos candiles detrás, cerca del borde de abajo.
  vec2 a=p-vec2(R.x*(.5+lampara*.12)-m*.20,R.y*.80), b=p-vec2(R.x*(.5+lampara*.12)+m*.20,R.y*.80); a.y*=.60; b.y*=.60;
  float i=exp(-dot(a,a)/(m*m*.20))*.66+exp(-dot(b,b)/(m*m*.20))*.66+.20; 
  vec2 e=min(p,R-p); i*=mix(.42,1.,smoothstep(-m*.05,min(m*.20,R.x*.15),e.x))*mix(.62,1.,smoothstep(-m*.02,m*.13,p.y)); i=clamp(i,0.,1.05)*luz;
  vec3 c=mix(vec3(.13,.06,.10),vec3(.48,.19,.24),smoothstep(.0,.26,i)); c=mix(c,vec3(.84,.54,.44),smoothstep(.20,.52,i)); c=mix(c,vec3(.965,.82,.66),smoothstep(.46,.80,i)); c=mix(c,vec3(1.,.955,.865),smoothstep(.76,1.06,i));
  // Hilos, arrugas junto al borde y tres costuras.
  float hilo=(ruido(vec2(p.x*1.1,p.y*.05))+ruido(vec2(p.x*.05,p.y*1.1)))-1.; c*=1.+hilo*.075;
  float arr=ruido(vec2(p.x*.028+sin(p.y*.01)*.6,p.y*.006))-.5; c*=1.+arr*.16*(1.-smoothstep(0.,m*.42,min(p.y,min(e.x,e.y)+m*.12)));
  float pa=R.x/ (R.x>760.?4.:2.), s=abs(p.x-(floor(p.x/pa+.5)*pa)); if(p.x>pa*.5&&p.x<R.x-pa*.5){ c*=1.-.13*(1.-smoothstep(.4,1.6,s)); c*=1.-.24*(1.-smoothstep(.3,1.,abs(s-4.)))*step(.45,fract(p.y/9.)); }
  o=vec4(c,1.);
}`;
const vTit = `#version 300 es
in vec2 q; uniform vec2 R,pos,tam,piv; uniform float ang,esc; out vec2 uv; out vec2 px;
void main(){ vec2 a=(q-piv)*tam*esc; float c=cos(ang),s=sin(ang); a=vec2(a.x*c-a.y*s,a.x*s+a.y*c)+pos; px=a; uv=q; gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.); }`;
const fTit = comun + `in vec2 uv,px; uniform sampler2D tx; uniform float lod,fuerza,t,vara; uniform vec2 ttam; uniform float gira; out vec4 o;
// Muestreo bicúbico de un nivel de mipmap: desenfoque suave sin escalones.
vec4 cubo(vec2 u,float l){
  vec2 n=ttam/exp2(l), p=u*n-.5, f=fract(p); p-=f; vec2 f2=f*f,f3=f2*f; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.;
  vec2 g0=w0+w1,g1=w2+w3,h0=w1/g0-.5+p,h1=w3/g1+1.5+p; h0=(h0+.5-.0)/n; h1=(h1+.5-.0)/n;
  return (textureLod(tx,h0,l)*g0.x+textureLod(tx,vec2(h1.x,h0.y),l)*g1.x)*g0.y+(textureLod(tx,vec2(h0.x,h1.y),l)*g0.x+textureLod(tx,h1,l)*g1.x)*g1.y;
}
vec4 borroso(vec2 u,float l){ float a=floor(l); return mix(cubo(u,a),cubo(u,a+1.),l-a); }
void main(){
  if(vara>0.){ float a=1.-smoothstep(.5-vara,.5,abs(uv.x-.5)); a*=smoothstep(0.,.03,uv.y); o=vec4(1.-a*fuerza*vec3(.62,1.05,1.),1.); return; }
  vec2 u=gira<0.?vec2(1.-uv.x,uv.y):uv; u+=(vec2(ruido(px*.02+t*.5),ruido(px*.02+7.-t*.4))-.5)*.004;
  float l0=max(0.,log2(length(dFdx(u)*ttam))); vec4 c=lod>l0+.3?mix(texture(tx,u),borroso(u,max(lod,l0)),clamp((lod-l0-.3)*1.6,0.,1.)):texture(tx,u);
  o=vec4(1.-(c.a-c.rgb)*fuerza,1.);
}`;

export function crearTela(lienzo, alPedir) {
  const gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const prog = (v, f, us) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); return { p, u: Object.fromEntries(us.map((n) => [n, gl.getUniformLocation(p, n)])) }; };
  let A, B; try { A = prog(vTela, fTela, ['R', 'dpr', 'luz', 't', 'lampara']); B = prog(vTit, fTit, ['R', 'pos', 'tam', 'piv', 'ang', 'esc', 'lod', 'fuerza', 't', 'vara', 'ttam', 'gira']); } catch (e) { console.error(e); return null; }
  const vacio = gl.createVertexArray(), cuad = gl.createVertexArray(); gl.bindVertexArray(cuad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const piezas = new Map(); let W = 1, H = 1, dpr = 1;
  /** Dibuja el SVG en una textura con margen, para que la penumbra no se corte. */
  function pide(src, color, ratio, lado = 1024) {
    let f = piezas.get(src); if (f) return f; f = {}; piezas.set(src, f); const i = new Image();
    i.onload = () => { const r = ratio || i.naturalWidth / i.naturalHeight, L = Math.round(Math.max(320, Math.min(r > 8 ? 2560 : r > 4 ? 1536 : 1024, lado))), w = r > 1 ? L : Math.round(L * r), h = r > 1 ? Math.round(L / r) : L, m = Math.round(Math.min(.16 * Math.max(w, h), .9 * Math.min(w, h))), c = document.createElement('canvas'); c.width = w + 2 * m; c.height = h + 2 * m; f.m = m / h; const x = c.getContext('2d'); x.drawImage(i, m, m, w, h); if (color) { x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); }
      f.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); f.w = c.width; f.h = c.height; f.r = r; alPedir(); };
    i.onerror = () => piezas.delete(src); i.src = src; return f;
  }
  return {
    pide,
    ajusta(w, h, d) { W = w; H = h; dpr = d; lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d); gl.viewport(0, 0, lienzo.width, lienzo.height); },
    dibuja({ luz, t, lampara, titeres }) {
      gl.disable(gl.BLEND); gl.useProgram(A.p); gl.bindVertexArray(vacio); gl.uniform2f(A.u.R, W, H); gl.uniform1f(A.u.dpr, dpr); gl.uniform1f(A.u.luz, luz); gl.uniform1f(A.u.lampara, lampara); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (luz < .02) return; gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.useProgram(B.p); gl.bindVertexArray(cuad); gl.uniform2f(B.u.R, W, H); gl.uniform1f(B.u.t, t);
      for (const k of titeres) {
        const f = k.f; if (!f.t || k.fuerza < .01) continue; const h = k.alto, w = h * f.r, mg = f.m * h, tw = w + 2 * mg, th = h + 2 * mg, esc = 1 + k.z * .42;
        // Al separarse de la tela, la sombra huye del candil.
        const x = k.x + (k.x - W * (.5 + lampara * .12)) * k.z * .30 - lampara * W * .16 * (k.z + .05), y = k.y + (k.y - H * .8) * k.z * .22;
        if (x + tw * esc < 0 || x - tw * esc > W) continue;
        const px = f.h / (th * esc); // píxeles de textura por píxel de pantalla
        if (k.vara) { const l = H - y + 60, g = 5 + k.z * 60; gl.uniform2f(B.u.pos, x, y); gl.uniform2f(B.u.tam, g * 2, l); gl.uniform2f(B.u.piv, .5, 0); gl.uniform1f(B.u.ang, k.vara + k.ang * .5); gl.uniform1f(B.u.esc, 1); gl.uniform1f(B.u.vara, Math.min(.5, .16 + k.z * 3)); gl.uniform1f(B.u.fuerza, k.fuerza * .34 / (1 + k.z * 6)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.bindTexture(gl.TEXTURE_2D, f.t); gl.uniform1f(B.u.vara, 0); gl.uniform2f(B.u.pos, x, y); gl.uniform2f(B.u.tam, tw, th); gl.uniform2f(B.u.piv, (k.px * w + mg) / tw, (k.py * h + mg) / th); gl.uniform1f(B.u.ang, k.ang); gl.uniform1f(B.u.esc, esc); gl.uniform1f(B.u.lod, Math.log2(Math.max(.01, k.z * H * .085 * px))); gl.uniform1f(B.u.fuerza, k.fuerza); gl.uniform2f(B.u.ttam, f.w, f.h); gl.uniform1f(B.u.gira, k.gira ? -1 : 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
  };
}
