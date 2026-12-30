// Mosaico en WebGL2: cada tesela se da la vuelta para pasar de una imagen a la siguiente. Sin librerías.
const vert = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
const frag = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 R,luz,rep; uniform vec4 foto; uniform float dpr,s,banda,P,E,rotulo; uniform vec4 tipos; uniform sampler2D escena,fa,fb; out vec4 o;
const vec3 JUNTA=vec3(.110,.051,.090);
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
// Greca de 8 por 7 teselas.
float greca(vec2 c){ int x=int(mod(c.x,8.)),y=int(c.y); int f[7]=int[7](127,65,93,69,125,1,255); return float((f[y]>>x)&1); }
// Teselas puestas a mano: filas algo onduladas y anchos desiguales.
void libre(vec2 p,float t,out vec2 c,out vec2 l,out vec2 id){
  float w=p.y+sin(p.x*.021)*t*.35+sin(p.x*.047+2.)*t*.16, f=floor(w/t), a=t*(.92+.24*h(vec2(f,7.))), u=p.x+h(vec2(f,3.))*a, k=floor(u/a);
  id=vec2(k,f); l=vec2(u/a-k,w/t-f)-.5; c=p-l*vec2(a,t);
}
struct Pieza{ vec3 col; float masc; float gira; };
Pieza capa(vec2 p,float tipo,sampler2D tx,float hay,float D,bool sale){
  vec2 q=p-foto.xy, c,l,id; bool dentro=q.x>0.&&q.y>0.&&q.x<foto.z&&q.y<foto.w; float zona=0.; vec3 col; float t=s;
  if(tipo>.5&&tipo<1.5){
    vec2 fu=max(-q,q-foto.zw);
    if(dentro){ zona=1.; t=s*.62; }
    else if(max(fu.x,fu.y)<banda){ zona=2.; t=banda/7.; }
  }
  if(zona==2.){
    vec2 paso, g; float alt=banda/7.;
    bool ex=q.x<0.||q.x>foto.z, ey=q.y<0.||q.y>foto.w;
    if(ex&&ey){ paso=vec2(alt); g=vec2(q.x<0.?q.x+banda:q.x-foto.z,q.y<0.?q.y+banda:q.y-foto.w); vec2 k=floor(g/paso); float r=max(abs(k.x-3.),abs(k.y-3.)); col=(r==3.||r==1.||r==0.)?vec3(.945,.875,.835):vec3(.29,.12,.21); if(r<1.)col=vec3(.81,.56,.50); }
    else if(ey){ paso=vec2(foto.z/(8.*rep.x),alt); g=vec2(q.x,q.y<0.?q.y+banda:q.y-foto.w); vec2 k=floor(g/paso); col=mix(vec3(.29,.12,.21),vec3(.945,.875,.835),greca(q.y<0.?vec2(k.x,k.y):vec2(8.*rep.x-1.-k.x,6.-k.y))); }
    else { paso=vec2(alt,foto.w/(8.*rep.y)); g=vec2(q.x<0.?q.x+banda:q.x-foto.z,q.y); vec2 k=floor(g/paso); col=mix(vec3(.29,.12,.21),vec3(.945,.875,.835),greca(q.x<0.?vec2(8.*rep.y-1.-k.y,k.x):vec2(k.y,6.-k.x))); }
    id=floor(g/paso)+floor(q/banda)*31.; l=g/paso-floor(g/paso)-.5; c=p-l*paso;
  } else { if(tipo<.5||tipo>1.5) t=s*.72; libre(p,t,c,l,id); }
  float az=h(id+.5), d=zona==1.?D:0.;
  if(zona==1.){
    vec2 uv=(mix(clamp(c,foto.xy+1.,foto.xy+foto.zw-1.),p,d)-foto.xy)/foto.zw; float lod=log2(max(1.,t*900./foto.z))*(1.-d);
    vec3 suelo=vec3(.24,.11,.20)*(.8+.5*az);
    col=mix(suelo,d>.98?texture(tx,uv).rgb:textureLod(tx,uv,lod).rgb,step(az*.8+.1,hay));
  } else if(tipo<.5||tipo>1.5){
    vec2 uv=c/R; if(tipo>1.5) uv.x=1.-uv.x; col=textureLod(escena,uv,log2(t)).rgb;
  } else if(zona==0.){
    vec2 uv=c/R; vec3 e=textureLod(escena,uv,log2(t)).rgb;
    col=mix(vec3(.215,.092,.172),vec3(.165,.066,.135),ruido(c/150.));
    col+=vec3(.075,.04,.06)*smoothstep(.45,.85,e.g); // la figura, tono sobre tono
    if(az>.985) col=c.y<rotulo?vec3(.62,.38,.44):vec3(.30,.14,.24);
  }
  // Cuándo le toca girar a esta tesela: la ola sube desde abajo.
  float lento=clamp((1.-c.y/R.y)*.62+h(id+9.)*.2+.1*ruido(c/90.),0.,.92);
  float gi=clamp((P-lento*.72)/.28,0.,1.), vis=sale?1.-clamp(gi*2.,0.,1.):clamp(gi*2.-1.,0.,1.);
  vis=sin(vis*1.5708);
  if(E<1.){ float dl=clamp(length((c-vec2(.35,.42)*R)/R.y)*.62+h(id+4.)*.28,0.,.9), e=clamp((E-dl*.66)/.34,0.,1.); vis*=1.-pow(1.-e,3.); }
  float an=.5-.045-.03*h(id+2.); vec2 b=abs(vec2(l.x/max(vis,.02),l.y/mix(1.,vis,.25)))-an+.09; float bo=length(max(b,0.))-.09, px=1./(t*dpr);
  float masc=smoothstep(px,-px,bo)*step(.03,vis);
  vec3 n=normalize(vec3((h(id+1.)-.5)*.5+l.x*.35+(1.-vis)*.9,(h(id+3.)-.5)*.5+l.y*.35,1.)), L=normalize(vec3(luz,.95));
  float canto=smoothstep(-.10,-.02,bo)*(l.x+l.y<0.?.16:-.2);
  vec3 lit=col*(.80+.30*max(dot(n,L),0.)+(az-.5)*.15+canto)*mix(.5,1.,vis)+vec3(1.,.9,.86)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),80.)*.13;
  Pieza r; r.col=mix(lit,col,d); r.masc=mix(masc,1.,d*step(.99,vis)); r.gira=gi; return r;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*dpr-gl_FragCoord.y)/dpr; vec3 col=JUNTA;
  if(P<1.){ Pieza a=capa(p,tipos.x,fa,tipos.y,1.-smoothstep(.0,.10,P),true); col=mix(col,a.col,a.masc); }
  if(P>0.){ Pieza b=capa(p,tipos.z,fb,tipos.w,smoothstep(.90,1.,P),false); col=mix(col,b.col,b.masc); }
  o=vec4(col,1.);
}`;

export function crearPiso(lienzo, alPedir) {
  const gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(x)); return null; }
    gl.attachShader(pr, x);
  }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const u = Object.fromEntries(['R', 'luz', 'rep', 'foto', 'dpr', 's', 'banda', 'P', 'E', 'rotulo', 'tipos', 'escena', 'fa', 'fb'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  ['escena', 'fa', 'fb'].forEach((k, i) => gl.uniform1i(u[k], i));
  const textura = (img) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const carga = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const capas = Promise.all(['fronda', 'figura'].map((n) => carga(`/comun/marca/${n}.svg`)));
  const vacia = textura(new ImageData(new Uint8ClampedArray([60, 28, 50, 255]), 1, 1));
  let escena = null, W = 1, H = 1, dpr = 1, geo = {}, vez = 0;
  /** El logotipo, recompuesto al tamaño de la pantalla: noche, sol, frondas y la cariátide en claro. */
  async function pintarEscena(sitio) {
    const mia = ++vez, [fronda, figura] = await capas; if (mia !== vez) return;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const cielo = x.createLinearGradient(0, 0, 0, H); cielo.addColorStop(0, '#2A1023'); cielo.addColorStop(.62, '#54223C'); cielo.addColorStop(1, '#7A2E50'); x.fillStyle = cielo; x.fillRect(0, 0, W, H);
    const { fx, fy, fh, sx, sy, sr, vw } = sitio, fw = fh * 272 / 857;
    x.fillStyle = '#F1EBDD'; x.beginPath(); x.arc(sx, sy, sr + geo.s, 0, 7); x.fill(); x.fillStyle = '#CE8F7F'; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
    const vh = vw * 513 / 470; x.drawImage(fronda, 0, H - vh + sitio.vy, vw, vh);
    // La figura en claro. Sus líneas se engordan para que sobrevivan a las teselas.
    const lamina = (color, r, modo) => { const q = document.createElement('canvas'); q.width = Math.ceil(fw + 24); q.height = Math.ceil(fh + 24); const y = q.getContext('2d'); for (let i = 0; i < 8; i++) { if (modo && i) y.globalCompositeOperation = modo; const g = i * Math.PI / 4; y.drawImage(figura, 12 + Math.cos(g) * r, 12 + Math.sin(g) * r, fw, fh); } y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, q.width, q.height); return q; };
    x.drawImage(lamina('#3A1630', 9), fx - 12, fy - 12); x.drawImage(lamina('#8E3C5E', 4), fx - 12, fy - 12);
    const luzF = x.createLinearGradient(12, 0, 12 + fw, 0); luzF.addColorStop(0, '#FBF4E8'); luzF.addColorStop(.55, '#F1E4DA'); luzF.addColorStop(1, '#D9A9AC');
    const t = lamina(luzF, fh * .0016, 'destination-in');
    x.drawImage(t, fx - 12, fy - 12); if (escena) gl.deleteTexture(escena); escena = textura(c); alPedir();
  }
  const fotos = new Map();
  return {
    get lista() { return !!escena; },
    ajusta(w, h, d, g, sitio) { W = w; H = h; geo = g; this.resolucion(d); return pintarEscena(sitio); },
    resolucion(d) { dpr = d; lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d); gl.viewport(0, 0, lienzo.width, lienzo.height); },
    pide(src) { let f = fotos.get(src); if (!f) { f = { t: null, uso: 0 }; fotos.set(src, f); carga(src).then((i) => { f.t = textura(i); f.desde = performance.now(); alPedir(); }).catch(() => fotos.delete(src)); } f.uso = performance.now(); return f; },
    /** Suelta las fotos lejanas para no llenar la memoria del móvil. */
    olvida(cerca) { for (const [k, f] of fotos) if (f.t && !cerca.has(k) && fotos.size > 7) { gl.deleteTexture(f.t); fotos.delete(k); } },
    dibuja({ a, b, P, E, luz }) {
      if (!escena) return false;
      const t = performance.now(); let sigue = false;
      const hay = (c) => { if (c.tipo !== 1) return 1; const f = c.foto; if (!f.t) return 0; const k = Math.min(1, (t - f.desde) / 420); if (k < 1) sigue = true; return k; };
      gl.uniform2f(u.R, W, H); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.s, geo.s); gl.uniform1f(u.banda, geo.banda); gl.uniform4f(u.foto, geo.x, geo.y, geo.w, geo.h); gl.uniform2f(u.rep, geo.n, geo.m);
      gl.uniform1f(u.P, P); gl.uniform1f(u.E, E); gl.uniform1f(u.rotulo, geo.rotulo); gl.uniform2f(u.luz, luz[0], luz[1]); gl.uniform4f(u.tipos, a.tipo, hay(a), b.tipo, hay(b));
      [escena, a.foto?.t || vacia, b.foto?.t || vacia].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
      gl.drawArrays(gl.TRIANGLES, 0, 3); return sigue;
    },
  };
}
