// Acha até duas pessoas na imagem e separa o rosto e as mãos de cada uma.
const VERSAO = '0.10.21', CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSAO}`, G = 'https://storage.googleapis.com/mediapipe-models/';
// Rosto padrão (boca, nariz, olhos e queixo), encaixado na cabeça pela posição do nariz, dos olhos e da boca
const MOLDE = [[0.00028,0.03044],[-0.03555,0.04962],[-0.03354,0.04559],[-0.02901,0.0404],[-0.02186,0.03504],[-0.01148,0.03011],[0.01229,0.02699],[0.02623,0.02908],[0.03685,0.03228],[0.04444,0.03598],[0.04882,0.03939],[-0.03133,0.05124],[-0.02552,0.0524],[-0.0168,0.05368],[-0.00547,0.0538],[0.00677,0.053],[0.01956,0.05115],[0.03134,0.04838],[0.04025,0.04505],[0.04597,0.04198],[-0.03128,0.04789],[-0.0259,0.04616],[-0.02098,0.04409],[-0.01427,0.04148],[-0.00614,0.03995],[0.00307,0.03907],[0.01345,0.03772],[0.02296,0.03704],[0.03126,0.03747],[0.0378,0.03826],[-0.02625,0.04551],[-0.02125,0.04365],[-0.0143,0.04202],[-0.00593,0.04066],[0.00385,0.03978],[0.01411,0.03847],[0.02386,0.03738],[0.032,0.03741],[0.03839,0.03789],[0.04447,0.03878],[-0.01239,-0.00459],[-0.00736,0.00757],[-0.03008,0.00993],[0.01969,0.00398],[-0.08606,-0.0391],[-0.08236,-0.0381],[-0.07876,-0.03773],[-0.07378,-0.03774],[-0.06607,-0.03857],[-0.05827,-0.04016],[-0.05079,-0.04194],[-0.04548,-0.04301],[-0.04303,-0.04399],[-0.08418,-0.04128],[-0.0816,-0.04353],[-0.07711,-0.04621],[-0.06976,-0.04859],[-0.0619,-0.0492],[-0.05318,-0.04805],[-0.04652,-0.04576],[0.06421,-0.05781],[0.06057,-0.05544],[0.0562,-0.05388],[0.05021,-0.05256],[0.04192,-0.05153],[0.03306,-0.05118],[0.02509,-0.05107],[0.01951,-0.05086],[0.01637,-0.05097],[0.06099,-0.05941],[0.0571,-0.06102],[0.05063,-0.06268],[0.04222,-0.06303],[0.03377,-0.06161],[0.02548,-0.05801],[0.01934,-0.05391],[0.00677,0.053]], BASE = [[-0.0066,0.00082],[0.05849,-0.0509],[-0.06492,-0.04145],[0.05329,0.04541],[-0.04027,0.04612]], GUIA = [0, 2, 5, 9, 10];
function rosto(c, asp, poe) {
  const q = GUIA.map((i) => [c[i].x * asp, c[i].y]), mx = q.reduce((a, b) => a + b[0], 0) / 5, my = q.reduce((a, b) => a + b[1], 0) / 5; let u = 0, v = 0, n = 0;
  q.forEach(([x, y], i) => { const [a, b] = BASE[i]; x -= mx; y -= my; u += a * x + b * y; v += a * y - b * x; n += a * a + b * b; }); u /= n; v /= n; // giro e tamanho
  MOLDE.forEach(([a, b], i) => poe(i < 40 ? i : i + 42, { x: (u * a - v * b + mx) / asp, y: v * a + u * b + my }));
}
export const OSSOS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
let H, P, ultimo = 0;
export async function abre_(diz) {
  const v = await import(CDN + '/vision_bundle.mjs'), fs = await v.FilesetResolver.forVisionTasks(CDN + '/wasm');
  const pega = async (m, nome) => {
    const g = await globalThis.caches?.open('csl-olhar').catch(() => null), ja = await g?.match(G + m).catch(() => null); if (ja) return new Uint8Array(await ja.arrayBuffer());
    const r = await fetch(G + m); if (!r.ok) throw new Error('baixar ' + m); const tot = +r.headers.get('content-length') || 0, l = r.body.getReader(), p = []; let n = 0;
    for (;;) { const { done, value } = await l.read(); if (done) break; p.push(value); n += value.length; if (tot) diz(nome + ': ' + Math.round(100 * n / tot) + '%'); }
    const b = new Uint8Array(n); let o = 0; for (const x of p) { b.set(x, o); o += x.length; } g?.put(G + m, new Response(b)).catch(() => {}); return b;
  };
  const cria = async (K, m, o) => { let e; for (const delegate of ['GPU', 'CPU']) try { return await K.createFromOptions(fs, { baseOptions: { modelAssetBuffer: m, delegate }, runningMode: 'VIDEO', ...o }); } catch (x) { e = x; } throw e; };
  diz('Preparando'); const maos = pega('hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', 'Preparando'), corpo = pega('pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', 'Quase pronto'); corpo.catch(() => {});
  H = await cria(v.HandLandmarker, await maos, { numHands: 4, minHandDetectionConfidence: .4, minHandPresenceConfidence: .4, minTrackingConfidence: .4 });
  P = await cria(v.PoseLandmarker, await corpo, { numPoses: 2 });
}
export async function gente_(n) { await Promise.all([H.setOptions({ numHands: n * 2 }), P.setOptions({ numPoses: n })]); }
const d = (a, b, asp) => Math.hypot((a.x - b.x) * asp, a.y - b.y);
let lugar = [null, null];
export const esquece = () => { lugar = [null, null]; };
// devolve [{quem, p: Float32Array(238), repouso, nariz}]
export function olha_(img, w, h) {
  const t = ultimo = Math.max(ultimo + 1, performance.now()), asp = w / h, ma = H.detectForVideo(img, t).landmarks, po = P.detectForVideo(img, t).landmarks;
  return monta(ma, po, asp);
}
export function monta(ma, po, asp) {
  const g = po.filter((c, i) => !po.slice(0, i).some((o) => d(o[0], c[0], asp) < .06)).map((c) => ({ c, nariz: c[0], omb: Math.max(.08, d(c[11], c[12], asp)) }));
  // cada mão vai para o punho mais perto
  const op = []; ma.forEach((m, i) => g.forEach((x, j) => { for (const l of [0, 1]) { const k = x.c[15 + l], z = d(m[0], k, asp) / x.omb + (k.visibility < .3 ? .25 : 0); if (z < 1.3) op.push({ z, i, j, l }); } }));
  op.sort((a, b) => a.z - b.z); const mu = new Set(), pu = new Set(); for (const o of op) { const k = o.j * 2 + o.l; if (mu.has(o.i) || pu.has(k)) continue; mu.add(o.i); pu.add(k); (g[o.j].m ??= [])[o.l] = ma[o.i]; }
  // quem é quem: segue pela posição; na primeira vez, esquerda e direita da tela
  g.sort((a, b) => a.nariz.x - b.nariz.x); const r = [];
  if (g.length === 2) { const c = (a, b) => (lugar[a] ? Math.abs(lugar[a].x - g[0].nariz.x) : Math.abs(g[0].nariz.x - .3)) + (lugar[b] ? Math.abs(lugar[b].x - g[1].nariz.x) : Math.abs(g[1].nariz.x - .7)); const o = c(0, 1) <= c(1, 0) ? [0, 1] : [1, 0]; g.forEach((x, i) => r.push([o[i], x])); }
  else if (g.length) { const x = g[0], a = lugar[0] ? Math.abs(lugar[0].x - x.nariz.x) : 9, b = lugar[1] ? Math.abs(lugar[1].x - x.nariz.x) : 9; r.push([b < a ? 1 : 0, x]); }
  return r.map(([quem, x]) => {
    lugar[quem] = { x: x.nariz.x }; const p = new Float32Array(238).fill(NaN), poe = (i, q) => { p[i * 2] = q.x; p[i * 2 + 1] = q.y; };
    rosto(x.c, asp, poe);
    let alta = false; for (const l of [0, 1]) { const m = x.m?.[l]; if (!m) continue; m.forEach((q, i) => poe(40 + 21 * l + i, q)); const base = x.c[11 + l].y + x.omb * 1.45; if (m[0].y < base || m[12].y < base) alta = true; }
    return { quem, p, repouso: !alta, nariz: x.nariz };
  });
}

export async function abre(d){d('Preparando: 50%');globalThis.SEQ=await(await fetch('/__seq')).json()} export async function gente(){}
export function olha(v){const A=16/9,f=SEQ[Math.floor(((globalThis.T0??=performance.now()),performance.now()-T0)/1000*15)];if(!f)return[];const p=(k)=>({x:f[2*k],y:f[2*k+1],visibility:1}),W=Math.hypot((p(1).x-p(2).x)*A,p(1).y-p(2).y),n=p(0),c=Array.from({length:33},()=>({...n})),d=(x,y)=>({x:n.x+x*W/A,y:n.y+y*W,visibility:1});c[2]=d(.105,-.11);c[5]=d(-.105,-.11);c[9]=d(-.06,.1);c[10]=d(.06,.1);[1,2,3,4,5,6].forEach((k,i)=>c[11+i]=p(k));const ma=[];for(const s of[0,1])if(f[f.length-2+s])ma.push(Array.from({length:21},(_,j)=>({x:f[14+s*63+3*j],y:f[14+s*63+3*j+1]})));const t0=performance.now();while(performance.now()-t0<ESPERA);return monta(ma,[c],A)}