// El agua y las piezas hundidas, en WebGL2. Cada pieza guarda su relieve (hacia dónde mira cada punto) y la luz se calcula en directo:
// bajo el agua todo se ve color vino, y solo la linterna devuelve a cada cosa su color.
const LADO = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
const COLOR = `// Color del agua según lo hondo que esté cada punto, en alturas de pantalla.
vec3 agua(float d){ d=max(d,0.)+oscuro;
  vec3 c=mix(vec3(.700,.400,.385),vec3(.470,.200,.285),smoothstep(0.,.55,d)); c=mix(c,vec3(.330,.120,.215),smoothstep(.35,1.35,d)); c=mix(c,vec3(.200,.075,.150),smoothstep(1.1,3.2,d)); return mix(c,vec3(.105,.040,.088),smoothstep(2.6,7.5,d)); }
float vela(float d){ return exp(-max(d,0.)*.62)*exp(-oscuro); }
`;
const COMUN = `#version 300 es
precision highp float;
uniform vec2 R; uniform float t,baja,oscuro; uniform vec4 luz; uniform sampler2D ca; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(vec2(i,1.7)),h(vec2(i+1.,1.7)),f); }
// Dos capas de la misma luz que se cruzan: así parece que el agua se mueve.
float caustica(vec2 u){ return min(texture(ca,u+t*vec2(.013,.009)).r,texture(ca,u*mat2(.80,.60,-.60,.80)*.87-t*vec2(.011,.015)+.37).r); }
`;
const FONDO = COMUN + COLOR + `uniform float dpr,suelo,fuerza; uniform vec2 sol;
void main(){
  vec2 p=vec2(gl_FragCoord.x/dpr,R.y-gl_FragCoord.y/dpr); float m=min(R.x,R.y), Y=(p.y+baja)/R.y; vec3 c=agua(Y); float v=vela(Y);
  // Sol visto desde abajo y haces de luz.
  vec2 s=vec2(p.x,p.y+baja)-sol; float r=length(s*vec2(1.,.72)); c+=vec3(.50,.40,.33)*exp(-r/(R.y*.34))*.95*exp(-oscuro)*fuerza;
  float a=atan(s.x,max(s.y,1.))*7.; float ray=n1(a*2.1+t*.10)*n1(a*3.7-t*.13+9.)+.55*n1(a*9.-t*.21)*n1(a*1.3+t*.05+4.); c+=vec3(.40,.315,.265)*smoothstep(.18,1.05,ray)*v*(.30+.70*smoothstep(R.y*1.5,0.,r));
  // La superficie.
  float hs=.30-Y; if(hs>.0&&oscuro<.5){ float z=.055/(hs+.012); vec2 u=vec2((p.x-sol.x)/R.y*z*3.4,z*2.6); float k=caustica(u)*smoothstep(.0,.20,hs); c+=vec3(.85,.72,.60)*k*.60*fuerza; }
  // Fondo de arena.
  float ys=p.y-suelo; if(ys>0.){ float z=1./(ys+m*.10); vec2 u=vec2((p.x-R.x*.5)*z,m*z*1.5); float on=sin(u.y*34.+3.*n1(u.x*3.+2.)+n1(u.y*2.+u.x)*5.); vec3 ar=agua(Y)*(1.35+.16*on)+vec3(.05,.025,.03);
    ar+=vec3(.62,.42,.34)*caustica(u*.55)*(.10+.5*v); vec2 l=(p-luz.xy)*vec2(1.,1.5); float e=exp(-dot(l,l)/(luz.z*luz.z*2.6))*luz.w; ar+=vec3(.86,.70,.52)*(.46+.12*on)*e; c=mix(c,ar,smoothstep(0.,m*.10,ys)); }
  vec2 l=p-luz.xy; float rl=length(l), g=exp(-rl/(luz.z*.85))*luz.w; c+=vec3(.78,.50,.36)*g*.42;
  // Partículas en suspensión, a dos distancias.
  for(int i=0;i<2;i++){ float f=i==0?64.:104.; vec2 q=vec2(p.x+sin(t*.11+float(i))*18.,p.y+baja*(i==0?.55:.85)-t*(4.+3.*float(i)))/f; vec2 k=floor(q), z=vec2(h(k+7.),h(k+float(i)*31.)); if(z.x>.45){ vec2 w=fract(q)-.2-.6*vec2(h(k+3.),z.y); float d=length(w)*f, b=1.1+2.0*z.y*float(i+1)*.6; c+=vec3(.95,.76,.66)*smoothstep(b+1.6,b-1.4,d)*(.05+.20*v+.45*g)*(.4+.6*sin(t*.6+z.y*40.)*sin(t*.6+z.y*40.)); } }
  vec2 e=(p/R-.5)*vec2(R.x/m,R.y/m)*.62; c*=1.-.30*smoothstep(.35,1.2,length(e)); o=vec4(c+(h(gl_FragCoord.xy)-.5)/170.,1.);
}`;
const V_PIEZA = `#version 300 es
precision highp float; in vec2 q; uniform vec2 R,pos,tam,piv; uniform float ang,gira,baja,oscuro; out vec2 uv,px; out vec4 mar; out float nat;
` + COLOR + `void main(){ vec2 a=(q-piv)*tam; float c=cos(ang),s=sin(ang); a=vec2(a.x*c-a.y*s,a.x*s+a.y*c)+pos; px=a; uv=vec2(gira<0.?1.-q.x:q.x,q.y); float Y=(a.y+baja)/R.y; mar=vec4(agua(Y),vela(Y)); nat=.78*exp(-max(Y,0.)*.62)*exp(-oscuro*2.); gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.); }`;
// Lo que está lejos, entre la bruma: solo volumen y color.
const F_LEJOS = `#version 300 es
precision highp float; in vec2 uv; in vec4 mar; uniform sampler2D tx; uniform float niebla,pie,alfa,gira; out vec4 o;
void main(){ vec4 k=texture(tx,uv); float a=k.a*alfa*(1.-pie*smoothstep(.42,.92,uv.y)); float n=.30+.55*k.y+.22*k.x*gira; vec3 c=mar.rgb*(.30+1.25*n*k.z)+vec3(.55,.45,.38)*mar.a*max(0.,k.y-.45)*k.z; o=vec4(mix(c,mar.rgb*1.10+vec3(.42,.33,.28)*mar.a*.16,niebla)*a,a); }`;
const F_PIEZA = COMUN + `in vec2 uv,px; in vec4 mar; in float nat; uniform sampler2D tx; uniform vec3 c0,c1; uniform vec2 sol; uniform float ang,gira,niebla,bulle,brillo,alfa,pie; 
void main(){
  vec2 u=uv;
  if(bulle>1.5&&bulle<2.5){ float w=smoothstep(.10,.42,abs(u.y-.46))*smoothstep(.34,.60,u.x); u.y+=sin(t*1.7)*.085*w*sign(u.y-.46); u.x+=cos(t*1.7)*.03*w; }        // aletas de la tortuga
  else if(bulle>2.5){ u.y+=sin(u.x*5.+t*13.+ang*3.)*.085*smoothstep(.62,.0,u.x); }                                                                              // cola del pez
  else if(bulle>.5){ float w=smoothstep(.42,.86,u.y); u+=vec2(sin(t*.9+u.x*11.),cos(t*1.1+u.x*9.))*.0075*w; u.y+=sin(t*1.25)*.010*smoothstep(.6,.05,u.y); }      // pulpo que respira
  vec4 k=texture(tx,u); if(k.a<.004) discard; vec2 xy=(k.xy*2.-1.)*vec2(gira,1.); float cs=cos(ang),sn=sin(ang); xy=vec2(xy.x*cs+xy.y*sn,-xy.x*sn+xy.y*cs); vec3 n=vec3(xy,sqrt(max(.02,1.-dot(xy,xy))));
  float Y=(px.y+baja)/R.y, v=mar.a; vec3 w=mar.rgb, base=mix(c0,c1,k.z); float l=dot(base,vec3(.3,.58,.12));
  // Luz de arriba, mezclada con el dibujo que hace la superficie.
  vec3 S=normalize(vec3((sol.x-px.x)/R.x*.7,.86,.42)); float ds=max(dot(n,S),0.), cu=v>.06?caustica(vec2(px.x+n.x*46.,(px.y+baja)*.42+n.z*70.)/235.):.2;
  float amb=.42+.58*(n.y*.5+.5); vec3 tinte=mix(w*1.25*l+vec3(.03,.018,.026)*l,base*(w*.62+.23),nat);
  vec3 c=tinte*(amb*1.25+.10)*(.45+.55*k.z)+mix(vec3(1.,.80,.68)*l,base*vec3(1.05,.95,.86),nat)*ds*(.34+1.55*cu)*(v*1.0+.075)*(1.-niebla*.6);
  // La linterna: aquí sí se ve el color.
  if(luz.w>.01){ vec3 d=vec3(luz.x-px.x,px.y-luz.y,luz.z*.62); float D=length(d); vec3 Ld=d/D; float at=luz.w*exp(-max(0.,D-luz.z*.62)/(luz.z*.80)), dl=max(dot(n,Ld),0.); float e=max(dot(n,normalize(Ld+vec3(0,0,1))),0.); e*=e; e*=e; e*=e; e*=e; e*=e;
  c+=(base*(dl*1.32+.05)+vec3(.9,.8,.7)*e*brillo*k.z)*at*vec3(1.05,.95,.82)*(1.-niebla); }
  c=mix(c,w*1.10+vec3(.42,.33,.28)*v*.16,niebla); c=clamp(c*(1.30+.20*c)/(1.+c*(.68+.12*c)),0.,1.); c=mix(c,c*c*(3.-2.*c),.45);
  float a=k.a*alfa*(1.-pie*smoothstep(.42,.92,uv.y)); o=vec4(c*a,a);
}`;
const V_HOJA = `#version 300 es
layout(location=0) in vec4 b; layout(location=1) in vec4 m; uniform vec2 R,pos; uniform float t,tam,empuje; out vec3 k; out vec2 px;
void main(){ float y=b.x, l=m.y*tam, f=m.z; float s=(sin(t*.8+f+y*2.2+pos.x*.004)*.16+sin(t*1.7+f*2.3+y*4.)*.05+empuje*.5+m.w)*y*y; vec2 a=pos+vec2(m.x*tam+s*l+b.y*(tam*.017*(1.-y*y*.80)+.45),-y*l*(1.-.32*abs(s))); px=a; k=vec3(y,b.y,fract(f*7.3)); gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.); }`;
const F_HOJA = COMUN + COLOR + `in vec3 k; in vec2 px; uniform float niebla;
void main(){ float Y=(px.y+baja)/R.y; vec3 w=agua(Y), base=mix(vec3(.17,.22,.10),vec3(.56,.60,.26),k.x*.8+.2*k.z)*(.86+.14*k.y)*(1.-.16*smoothstep(.25,.0,abs(k.y))); vec3 c=w*(.34+.95*k.x*k.x+.16*k.z)+vec3(.8,.55,.45)*caustica(vec2(px.x,(px.y+baja)*.5)/220.)*k.x*vela(Y)*.5;
  vec2 l=px-luz.xy; c+=base*luz.w*exp(-length(l)/(luz.z*.80))*1.3*(1.-niebla); c=mix(c,w,niebla); float a=smoothstep(.0,.16,k.x)*clamp((1.-abs(k.y))/max(fwidth(k.y),.001),0.,1.); o=vec4(c*a,a); }`;
const V_CABO = `#version 300 es
in vec4 b; uniform vec2 R; out vec2 k,px; void main(){ px=b.xy; k=b.zw; gl_Position=vec4(b.x/R.x*2.-1.,1.-b.y/R.y*2.,0.,1.); }`;
const F_CABO = COMUN + COLOR + `in vec2 k,px; void main(){ float Y=(px.y+baja)/R.y, s=fract(k.y/9.+k.x*.42), tr=sin(s*3.1416), re=sqrt(max(0.,1.-k.x*k.x)); vec3 w=agua(Y), base=mix(vec3(.42,.29,.16),vec3(.90,.77,.56),tr); float l=dot(base,vec3(.3,.58,.12)); vec2 q=px-luz.xy; float nat=.8*exp(-max(Y,0.)*.6)*exp(-oscuro*2.); vec3 c=mix(w*l*(.7+1.3*re),base*(.22+.62*re),nat)+vec3(1.,.80,.68)*l*vela(Y)*.24*re+base*luz.w*exp(-length(q)/(luz.z*.80))*re*1.15; float a=smoothstep(1.,.72,abs(k.x)); o=vec4(c*a,a); }`;
const F_BURBUJA = COMUN + COLOR + `in vec2 uv,px; uniform float alfa; void main(){ vec2 z=uv*2.-1.; float r=length(z); if(r>1.) discard; float Y=(px.y+baja)/R.y, b=smoothstep(.62,.96,r)*smoothstep(1.,.93,r), e=smoothstep(.30,.0,length(z-vec2(-.34,-.40))); float a=(b*.75+e*.9+.07)*alfa; o=vec4(mix(agua(Y)*1.9+.12,vec3(1.,.88,.78),e*.8+.25)*a,a); }`;
// Vista de la arena desde arriba: solo la luz que baila y las sombras de los peces, sobre la foto de la arena.
const F_ARENA = COMUN + `uniform float dpr; void main(){ vec2 p=vec2(gl_FragCoord.x/dpr,R.y-gl_FragCoord.y/dpr); float k=caustica(vec2(p.x,p.y+baja)/300.); float a=k*.62; vec2 l=p-luz.xy; a+=exp(-dot(l,l)/(luz.z*luz.z))*luz.w*.16; o=vec4(vec3(1.,.965,.90)*a,a); }`;
const F_SOMBRA = COMUN + `in vec2 uv,px; uniform sampler2D tx; uniform float alfa,ang,bulle; void main(){ vec2 u=uv; if(bulle>2.5) u.y+=sin(u.x*5.+t*11.+ang*3.)*.10*smoothstep(.62,.0,u.x); else if(bulle>1.5){ float w=smoothstep(.10,.42,abs(u.y-.46))*smoothstep(.34,.60,u.x); u.y+=sin(t*1.7)*.085*w*sign(u.y-.46); } float a=textureLod(tx,u,2.6).a*alfa; o=vec4(vec3(.23,.07,.15)*a,a); }`;
const F_JUNTA = `#version 300 es
precision highp float; uniform sampler2D tx; uniform vec2 T; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/T; u.x*=.25; o=vec4(texture(tx,u).r,texture(tx,u+vec2(.25,0)).r,texture(tx,u+vec2(.5,0)).r,texture(tx,u+vec2(.75,0)).r); }`;

export async function crearAgua(lienzo, alLlegar) {
  const gl = lienzo.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, v === V_CABO ? 'b' : 'q'); gl.linkProgram(p); return { p, u: {} };
  };
  // Se compilan todos a la vez y se comprueban después: el navegador los prepara en paralelo.
  const P = { fondo: prog(LADO, FONDO), pieza: prog(V_PIEZA, F_PIEZA), lejos: prog(V_PIEZA, F_LEJOS), hoja: prog(V_HOJA, F_HOJA), cabo: prog(V_CABO, F_CABO), burbuja: prog(V_PIEZA, F_BURBUJA), arena: prog(LADO, F_ARENA), sombra: prog(V_PIEZA, F_SOMBRA), junta: prog(LADO, F_JUNTA) };
  const listo = gl.getExtension('KHR_parallel_shader_compile'); if (listo) for (let i = 0; i < 400 && Object.values(P).some((x) => !gl.getProgramParameter(x.p, listo.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 8));
  for (const [k, x] of Object.entries(P)) {
    if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { console.error(k, gl.getProgramInfoLog(x.p), ...gl.getAttachedShaders(x.p).map((s) => gl.getShaderInfoLog(s))); return null; }
    for (let i = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(x.p, i).name; x.u[n] = gl.getUniformLocation(x.p, n); }
  }
  const vacio = gl.createVertexArray(), cuad = gl.createVertexArray(), hojas = gl.createVertexArray(), cabo = gl.createVertexArray();
  gl.bindVertexArray(cuad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...Array(9).keys()].flatMap((i) => [0, i / 8, 1, i / 8])), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Una mata de posidonia: hojas repartidas al azar, siempre igual.
  const N = 26, G = 7, tira = []; for (let i = 0; i <= G; i++) tira.push(i / G, -1, 0, 0, i / G, 1, 0, 0);
  let x = 5; const az = () => (x = (x * 16807) % 2147483647) / 2147483647, mata = []; for (let i = 0; i < N; i++) { const c = (az() + az() + az()) / 3 - .5; mata.push(c * 1.15, .42 + .58 * az() * (1 - Math.abs(c)), az() * 6.28, c * .75 + (az() - .5) * .18); }
  gl.bindVertexArray(hojas); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tira), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mata), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
  const datosCabo = new Float32Array(8 * 40), bufCabo = gl.createBuffer(); gl.bindVertexArray(cabo); gl.bindBuffer(gl.ARRAY_BUFFER, bufCabo); gl.bufferData(gl.ARRAY_BUFFER, datosCabo, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const abre = async (src) => { const b = await (await fetch(src)).blob(); return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
  const suave = (min) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
  const ca = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ca); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0])); gl.activeTexture(gl.TEXTURE0);
  abre('/mar/luz.webp').then((i) => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ca); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); suave(gl.LINEAR_MIPMAP_NEAREST); gl.activeTexture(gl.TEXTURE0); alLlegar(); }).catch(() => {});
  // El agua es suave: se dibuja más pequeña y se amplía. Es lo que más ahorra.
  const bajo = gl.createFramebuffer(), papel = gl.createTexture(); let fw = 1, fh = 1;
  const piezas = new Map(); let W = 1, H = 1, dpr = 1, S = {}, actual;
  /** Trae una pieza. El archivo lleva cuatro dibujos en fila (relieve x, relieve y, tono y silueta) y aquí se juntan en uno. */
  function pide(n) {
    let f = piezas.get(n); if (f) return f; f = {}; piezas.set(n, f);
    abre(`/mar/piezas/${n}.webp`).then((i) => {
      const w = i.width >> 2, a = i.height, s = gl.createTexture(), d = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, s); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, i); suave(gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, d); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, a))), gl.RGBA8, w, a); suave(gl.LINEAR_MIPMAP_NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, d, 0); gl.viewport(0, 0, w, a); gl.disable(gl.BLEND); gl.useProgram(P.junta.p); gl.bindVertexArray(vacio); gl.bindTexture(gl.TEXTURE_2D, s); gl.uniform1i(P.junta.u.tx, 0); gl.uniform2f(P.junta.u.T, w, a); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(s); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.bindTexture(gl.TEXTURE_2D, d); gl.generateMipmap(gl.TEXTURE_2D); i.close(); f.r = w / a; f.t = d; alLlegar();
    }).catch(() => piezas.delete(n));
    return f;
  }
  pide.ya = (n) => piezas.has(n);
  const usa = (x) => { if (actual === x) return x.u; actual = x; const u = x.u; gl.useProgram(x.p); gl.uniform2f(u.R, W, H); gl.uniform1f(u.t, S.t); gl.uniform1f(u.baja, S.baja); gl.uniform1f(u.oscuro, S.oscuro); gl.uniform4f(u.luz, ...S.luz); gl.uniform1i(u.ca, 1); if (u.dpr) gl.uniform1f(u.dpr, dpr); if (u.sol) gl.uniform2f(u.sol, S.sol[0], S.sol[1]); if (u.tx) gl.uniform1i(u.tx, 0); return u; };
  const MATERIA = { marmol: [[.36, .29, .28], [1.0, .945, .87], .10], barro: [[.24, .09, .06], [.93, .53, .33], .10], pulpo: [[.26, .07, .08], [.95, .52, .40], .30], tortuga: [[.13, .10, .06], [.90, .72, .42], .22], roca: [[.22, .15, .17], [.95, .80, .72], .02], pez: [[.36, .34, .40], [1.0, .97, .92], .60], piedra: [[.42, .36, .34], [.98, .93, .87], .16] };
  const pon = {
    pieza(k, sombra) {
      const f = pide(k.n); if (!f.t) return; const w = k.alto * f.r, r = Math.hypot(w, k.alto); if (k.y > H + r || k.y < -r || k.x > W + r || k.x < -r) return;
      const u = usa(sombra ? P.sombra : k.niebla > .6 ? P.lejos : P.pieza), [a, b, br] = MATERIA[k.m || 'marmol']; gl.bindVertexArray(cuad); gl.bindTexture(gl.TEXTURE_2D, f.t);
      gl.uniform2f(u.pos, k.x, k.y); gl.uniform2f(u.tam, w, k.alto); gl.uniform2f(u.piv, k.px ?? .5, k.py ?? .5); gl.uniform1f(u.ang, k.ang || 0); gl.uniform1f(u.gira, k.gira ? -1 : 1); gl.uniform1f(u.bulle, k.bulle || 0); gl.uniform1f(u.alfa, k.alfa ?? 1);
      if (!sombra) { gl.uniform3f(u.c0, ...a); gl.uniform3f(u.c1, ...b); gl.uniform1f(u.niebla, k.niebla || 0); gl.uniform1f(u.brillo, br); gl.uniform1f(u.pie, k.pie || 0); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 18);
    },
    mata(k) { if (k.y < 0 || k.y - k.tam > H || k.x < -k.tam || k.x > W + k.tam) return; const u = usa(P.hoja); gl.bindVertexArray(hojas); gl.uniform2f(u.pos, k.x, k.y); gl.uniform1f(u.tam, k.tam); gl.uniform1f(u.empuje, k.empuje || 0); gl.uniform1f(u.niebla, k.niebla || 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (G + 1) * 2, N); },
    burbuja(k) { const u = usa(P.burbuja); gl.bindVertexArray(cuad); gl.uniform2f(u.pos, k.x, k.y); gl.uniform2f(u.tam, k.r * 2, k.r * 2); gl.uniform2f(u.piv, .5, .5); gl.uniform1f(u.ang, 0); gl.uniform1f(u.gira, 1); gl.uniform1f(u.alfa, k.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 18); },
    /** El cabo: una curva suave entre puntos, con grosor. */
    cabo(p, g) {
      const n = Math.min(40, p.length); let largo = 0; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * g, ny = dx / l * g; if (i) largo += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); datosCabo.set([p[i][0] - nx, p[i][1] - ny, -1, largo + S.cabo0, p[i][0] + nx, p[i][1] + ny, 1, largo + S.cabo0], i * 8); }
      usa(P.cabo); gl.bindVertexArray(cabo); gl.bindBuffer(gl.ARRAY_BUFFER, bufCabo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datosCabo, 0, n * 8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
    },
  };
  return {
    pide, pon,
    ajusta(w, a, d) { W = w; H = a; dpr = d; lienzo.width = Math.round(w * d); lienzo.height = Math.round(a * d); gl.viewport(0, 0, lienzo.width, lienzo.height);
      const e = Math.max(.5, d * (devicePixelRatio > 1.4 ? .5 : .7)) ; fw = Math.round(w * e); fh = Math.round(a * e); gl.bindTexture(gl.TEXTURE_2D, papel); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); suave(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, bajo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, papel, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    /** estado: t, baja (px desplazados), oscuro (alturas de más), luz [x, y, radio, fuerza], sol [x, y], suelo (px) */
    empieza(estado) { S = estado; actual = null; gl.disable(gl.BLEND); gl.bindVertexArray(vacio); if (S.arena) { usa(P.arena); gl.drawArrays(gl.TRIANGLES, 0, 3); } else { gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, bajo); gl.viewport(0, 0, fw, fh); const u = usa(P.fondo); gl.uniform1f(u.dpr, fw / W); gl.uniform1f(u.suelo, S.suelo ?? 1e5); gl.uniform1f(u.fuerza, S.fuerza ?? 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bajo); gl.blitFramebuffer(0, 0, fw, fh, 0, 0, lienzo.width, lienzo.height, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.viewport(0, 0, lienzo.width, lienzo.height); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); },
  };
}
