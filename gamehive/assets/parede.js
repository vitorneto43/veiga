// Parede de favos do topo: cada favo é um prisma em 3D com um pedaço da imagem. Na troca, eles viram em onda. Sem WebGL2, devolve null e ficam as imagens comuns.
window.Parede = (caixa, calmo) => {
  const cv = document.createElement('canvas'), g = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!g) return null; cv.setAttribute('aria-hidden', 'true');
  const VS = `#version 300 es
in vec3 p;in vec3 n;in float lado;in vec2 c;in vec3 x;uniform vec2 tam,mira;uniform float R,t,k,forca,anda;out vec2 u;out vec3 N;out float L,B,F,S,Z;
void main(){float d=length(c/tam-vec2(.75,.55));float v=smoothstep(0.,1.,clamp(k*2.1-d*1.1-x.x*.12,0.,1.));float a=v*3.14159265*step(.02,x.y);vec2 q=p.xy*R*.965;float ca=cos(a),sa=sin(a);
vec3 w=vec3(q.x*ca+p.z*R*sa,q.y,-q.x*sa+p.z*R*ca);N=vec3(n.x*ca+n.z*sa,n.y,-n.x*sa+n.z*ca);
float m=forca*exp(-pow(length(c-mira)/(R*3.2),2.)),o=anda*(sin(t*.7+c.x/R*.35+c.y/R*.22)*.5+.5)*.22;float r=length(c-tam*vec2(.7,.5))/tam.x,onda=anda*exp(-pow((r-fract(t/7.)*1.9)*9.,2.));
float z=R*(o+m*.75+onda*.5+sin(a)*1.1+x.z*.18);w.z+=z;float D=max(tam.x,tam.y)*1.15,s=D/(D-w.z);vec2 P=(c+w.xy-tam*.5)*s;gl_Position=vec4(P/(tam*.5),clamp(-w.z/(R*5.),-1.,1.),1.);
u=c+vec2(lado>1.5?-q.x:q.x,q.y);L=lado;B=length(p.xy)<.01?0.:1.;F=x.y;S=x.x;Z=m+onda*.7+sin(a)*.6;}`;
  const FS = `#version 300 es
precision highp float;in vec2 u;in vec3 N;in float L,B,F,S,Z;uniform sampler2D A,C;uniform vec4 rA,rC;out vec4 o;
void main(){vec3 esc=mix(vec3(.122,.078,.31),vec3(.2,.137,.48),S*S),q;vec3 lz=normalize(vec3(-.45,.7,.75));float df=max(dot(normalize(N),lz),0.);
if(L>.5&&L<1.5){q=mix(vec3(.16,.09,.3),vec3(1.,.66,.08),clamp(.12+Z*1.1+F*.25,0.,1.))*(.45+df*.8);}
else{vec4 r=L<.5?rA:rC;vec2 v=clamp((u-r.xy)/r.zw,0.,1.);vec3 i=L<.5?texture(A,v).rgb:texture(C,v).rgb;q=mix(esc,i,F);q*=.62+df*.55;q+=vec3(1.,.7,.2)*Z*.09;float b=smoothstep(.9,.985,B);q=mix(q,q*1.25+vec3(.1,.07,.16)+vec3(.9,.55,.05)*Z*.6,b*.75);}
o=vec4(q,1.);}`;
  const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(h)); return null; } g.attachShader(pr, h); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr); const U = n => g.getUniformLocation(pr, n), at = (n, tam, passo, de, inst) => { const l = g.getAttribLocation(pr, n); if (l < 0) return; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, tam, g.FLOAT, false, passo * 4, de * 4); if (inst) g.vertexAttribDivisor(l, 1); };
  const V = [], E = .3, q = [...Array(7)].map((_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; });
  for (let i = 0; i < 6; i++) { const a = q[i], b = q[i + 1], m = Math.PI / 3 * (i + 1), nx = Math.cos(m), ny = Math.sin(m); for (const [z, l] of [[E, 0], [-E, 2]]) V.push(0, 0, z, 0, 0, Math.sign(z), l, a[0], a[1], z, 0, 0, Math.sign(z), l, b[0], b[1], z, 0, 0, Math.sign(z), l); for (const [p, z] of [[a, E], [b, E], [b, -E], [a, E], [b, -E], [a, -E]]) V.push(p[0], p[1], z, nx, ny, 0, 1); }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(V), g.STATIC_DRAW); at('p', 3, 7, 0); at('n', 3, 7, 3); at('lado', 1, 7, 6);
  const bi = g.createBuffer(); let W = 0, H = 0, R = 40, n = 0, area = [0, 0, 1, 1], T = [null, null], k = 0, forca = 0, quer = 0, mira = [-999, -999], viva = true, pedido = 0, ult = 0, tempo = 0;
  const acaso = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function mede() {
    const b = caixa.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.75); if (!b.width) return; W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; g.viewport(0, 0, cv.width, cv.height); const largo = W > 820; R = largo ? Math.max(40, H / 13.5) : W / 12.5; area = largo ? [W * .3, 0, W * .7, H] : [0, H * .36, W, H * .64];
    const I = [], dx = R * Math.sqrt(3), dy = R * 1.5; let ln = 0; for (let y = H + R * .4; y > -R * 2; y -= dy, ln++) for (let x = (ln % 2 ? dx / 2 : 0) - dx; x < W + dx * 1.5; x += dx) { const s = acaso(ln, Math.round(x / dx * 2)), e = largo ? (x - W * .33) / (W * .2) + (s - .5) * .9 : 1, f = Math.min(e, (y - H * (largo ? .1 : .36)) / (H * .14) + (s - .5) * .9); I.push(x, y, s, Math.max(0, Math.min(1, f)), acaso(ln + 9, x)); }
    n = I.length / 5; g.bindBuffer(g.ARRAY_BUFFER, bi); g.bufferData(g.ARRAY_BUFFER, new Float32Array(I), g.STATIC_DRAW); at('c', 2, 5, 0, 1); at('x', 3, 5, 2, 1); pinta();
  }
  const cobre = t => { if (!t) return [0, 0, 1, 1]; const e = Math.max(area[2] / t.w, area[3] / t.h), w = t.w * e, h = t.h * e; return [area[0] + (area[2] - w) / 2, area[1] + (area[3] - h) / 2, w, h]; };
  function pinta() {
    if (!n || !T[0]) return; g.clearColor(.106, .067, .27, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST);
    g.uniform2f(U('tam'), W, H); g.uniform2f(U('mira'), ...mira); g.uniform1f(U('R'), R); g.uniform1f(U('t'), tempo); g.uniform1f(U('k'), k); g.uniform1f(U('forca'), forca); g.uniform1f(U('anda'), calmo ? 0 : 1); g.uniform4f(U('rA'), ...cobre(T[0])); g.uniform4f(U('rC'), ...cobre(T[1] || T[0]));
    [T[0], T[1] || T[0]].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t.t); }); g.uniform1i(U('A'), 0); g.uniform1i(U('C'), 1); g.drawArraysInstanced(g.TRIANGLES, 0, V.length / 7, n);
  }
  function passo(a) {
    pedido = 0; if (!cv.isConnected && ult) return; const d = Math.min(.05, (a - ult) / 1000 || 0); ult = a; tempo += d; forca += (quer - forca) * Math.min(1, d * 6); if (T[1]) { k += d / 1.5; if (k >= 1) troca(); } pinta(); if (viva && !document.hidden && !calmo) pedido = requestAnimationFrame(passo);
  }
  const roda = () => { if (!pedido && !calmo) { ult = 0; pedido = requestAnimationFrame(passo); } }, troca = () => { if (T[1]) { g.deleteTexture(T[0].t); T = [T[1], null]; } k = 0; }, cache = new Map(); let vez = 0;
  const abre = u => { if (!cache.has(u)) cache.set(u, new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = u; })); return cache.get(u); };
  async function mostra(u) {
    const eu = ++vez; let i; try { i = await abre(u); } catch { return; } if (eu !== vez) return; const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
    const nova = { t, w: i.naturalWidth, h: i.naturalHeight }; if (!T[0]) { T[0] = nova; caixa.classList.add('viva'); } else { troca(); T[1] = nova; if (calmo) troca(); } pinta(); roda();
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); caixa.classList.remove('viva'); viva = false; cv.remove(); });
  caixa.append(cv); new ResizeObserver(mede).observe(caixa); new IntersectionObserver(([e]) => { viva = e.isIntersecting; if (viva) roda(); }).observe(caixa); document.addEventListener('visibilitychange', () => { if (!document.hidden && viva) roda(); });
  const alvo = caixa.parentElement || caixa; return { mostra, mexe: e => { const b = cv.getBoundingClientRect(); mira = [e.clientX - b.left, b.bottom - e.clientY]; quer = 1; }, solta: () => { quer = 0; } };
};
