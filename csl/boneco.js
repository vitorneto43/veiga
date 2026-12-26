// Boneco do CSL: mostra em sinais o que foi falado ou escrito. Os sinais vêm do acervo livre do LAViD-UFPB (GPL-3.0).
// Faz sinal por sinal, na ordem do português. Não traduz a gramática da Libras.
const FPS = 12, B = 92, FORA = new Set('a o as os um uma uns umas de do da dos das em no na nos nas num numa ao aos à às que e é são sou somos está estão estou estamos tá tô era eram estava estavam se pelo pela pro pra lhe'.split(' '));
const tira = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let lista, semA; const blocos = new Map();
const abre = () => lista ??= fetch('sinais/lista.json?v=1').then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j) => { semA = {}; for (const k in j) semA[tira(k)] ??= j[k]; return j; }).catch((e) => { lista = null; throw e; });
const bloco = (g) => { if (!blocos.has(g)) blocos.set(g, fetch(`sinais/${g}.bin?v=1`, { signal: AbortSignal.timeout?.(8000) }).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { const h = new Uint16Array(b, 0, 1)[0], t = new Uint16Array(b, 2, h * 2), m = new Map(); let o = 2 + h * 4; for (let i = 0; i < h; i++) { m.set(t[i * 2], new Uint8Array(b, o, t[i * 2 + 1] * B)); o += t[i * 2 + 1] * B; } return m; }).catch((e) => { blocos.delete(g); throw e; })); return blocos.get(g); };
export const prepara = () => abre().catch(() => {});
// texto -> [{ txt, ids, soletra }]
export async function separa(texto) {
  const L = await abre(), p = texto.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [], orig = texto.match(/[\p{L}\p{N}]+/gu) || [], r = [], acha = (s) => L[s] ?? semA[tira(s)];
  for (let i = 0; i < p.length;) {
    let k = Math.min(4, p.length - i), id; for (; k > 1; k--) if ((id = acha(p.slice(i, i + k).join(' '))) !== undefined) break;
    const txt = orig.slice(i, i + k).join(' '); if (k > 1) { r.push({ txt, ids: [id] }); i += k; continue; } i++;
    if (FORA.has(p[i - 1]) && p.length > 1) { r.push({ txt, ids: [] }); continue; } id = p[i - 1].length > 1 && !/\d/.test(p[i - 1]) ? acha(p[i - 1]) : undefined;
    if (id !== undefined) r.push({ txt, ids: [id] }); else r.push({ txt, soletra: true, ids: [...p[i - 1]].slice(0, 14).map((c) => L['#' + c] ?? L['#' + tira(c)]).filter((x) => x !== undefined) });
  } return r;
}
const DEDOS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], TINTA = '#10151c', PELE = '#e9b48c', BLUSA = '#0b46d9';
export function desenha(g, q, W) {
  const e = W / 255, X = (i) => q[i * 2] * e, Y = (i) => q[i * 2 + 1] * e, w = (m) => W / 1.28 * m; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.setTransform(1.32, 0, 0, 1.32, -.16 * W, -.06 * W); g.lineCap = g.lineJoin = 'round'; const linha = (p, l, c) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = l; g.strokeStyle = c; g.stroke(); }, dupla = (p, l, c) => { linha(p, l + w(.012), TINTA); linha(p, l, c); };
  const cx = w(.64), oy = w(1.9 - 1.42), hx = X(44), hy = Y(44); 
  dupla([[cx, oy + w(.02)], [hx, hy + w(.08)]], w(.075), PELE); g.beginPath(); g.moveTo(cx - w(.17), W + 9); g.lineTo(cx - w(.165), oy + w(.05)); g.quadraticCurveTo(cx - w(.15), oy, cx - w(.05), oy - w(.015)); g.quadraticCurveTo(cx, oy + w(.035), cx + w(.05), oy - w(.015)); g.quadraticCurveTo(cx + w(.15), oy, cx + w(.165), oy + w(.05)); g.lineTo(cx + w(.17), W + 9); g.closePath(); g.fillStyle = BLUSA; g.fill(); g.lineWidth = w(.007); g.strokeStyle = TINTA; g.stroke();
  const x = hx, y = hy - w(.012); g.beginPath(); g.ellipse(x, y - w(.022), w(.093), w(.118), 0, 0, 7); g.fillStyle = TINTA; g.fill(); g.beginPath(); g.ellipse(x, y, w(.074), w(.098), 0, 0, 7); g.fillStyle = PELE; g.fill(); g.lineWidth = w(.006); g.stroke(); g.beginPath(); g.ellipse(x, y - w(.075), w(.072), w(.034), 0, Math.PI, 0); g.fillStyle = TINTA; g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * w(.031), y - w(.012), w(.0085), 0, 7); g.fill(); linha([[x + s * w(.044), y - w(.036)], [x + s * w(.02), y - w(.038)]], w(.007), TINTA); } linha([[x, y + w(.004)], [x + w(.006), y + w(.022)], [x - w(.004), y + w(.024)]], w(.005), TINTA); g.beginPath(); g.ellipse(x, y + w(.048), w(.024), w(.009), 0, 0, 7); g.fillStyle = '#a8323e'; g.fill();
  // a mão que está mais longe é desenhada primeiro
  for (const m of q[90] <= q[91] ? [0, 1] : [1, 0]) {
    const b = m * 21, s = m ? -1 : 1, o = [cx + s * w(.145), oy + w(.055)], c = [X(42 + m), Y(42 + m)], p = [X(b), Y(b)]; dupla([o, c, p], w(.06), BLUSA); const P = (i) => [X(b + i), Y(b + i)], palma = [0, 1, 5, 9, 13, 17]; g.beginPath(); palma.forEach((i) => g.lineTo(...P(i))); g.closePath(); g.lineWidth = w(.034); g.strokeStyle = TINTA; g.stroke(); g.lineWidth = w(.022); g.strokeStyle = g.fillStyle = PELE; g.stroke(); g.fill();
    for (const d of DEDOS) dupla(d.map(P), w(.0165), PELE); g.beginPath(); palma.slice(1).forEach((i) => g.lineTo(...P(i))); g.lineTo(...P(0)); g.closePath(); g.lineWidth = w(.012); g.strokeStyle = PELE; g.stroke(); g.fill();
  }
}
let ultimo = null;
// toca a frase; palavra(i) avisa qual está sendo feita; vale() diz se ainda é para continuar
export const adianta = (partes) => { for (const p of partes) for (const i of p.ids) bloco(i % 256).catch(() => {}); };
export async function toca(cv, partes, palavra, vale, pressa = () => 1) {
  const g = cv.getContext('2d'), todos = partes.flatMap((p) => p.ids); await Promise.all([...new Set(todos.map((i) => i % 256))].map((x) => bloco(x).catch(() => null))); const passa = (a, b, ms) => new Promise((k) => { const t0 = performance.now(), f = () => { if (!vale()) return k(); const t = Math.min(1, (performance.now() - t0) / ms), e = t * t * (3 - 2 * t); desenha(g, a.map((v, i) => v + (b[i] - v) * e), cv.width); t < 1 ? requestAnimationFrame(f) : k(); }; f(); });
  for (let i = 0; i < partes.length; i++) { if (!vale()) return; palavra(i); for (const id of partes[i].ids) {
    const D = (await bloco(id % 256).catch(() => null))?.get(id); if (!D || !vale()) continue; const T = D.length / B, q = (t) => { const a = Math.min(T - 1, Math.floor(t)), b = Math.min(T - 1, a + 1), f = t - a, r = new Array(B); for (let j = 0; j < B; j++) r[j] = D[a * B + j] * (1 - f) + D[b * B + j] * f; return r; }, V = (partes[i].soletra ? 1.7 : 1) * pressa(); if (ultimo) await passa(ultimo, q(0), 170 / pressa());
    await new Promise((k) => { const t0 = performance.now(), f = () => { if (!vale()) return k(); const t = (performance.now() - t0) / 1000 * FPS * V; ultimo = q(Math.min(t, T - 1)); desenha(g, ultimo, cv.width); t < T - 1 ? requestAnimationFrame(f) : k(); }; f(); });
  } } }
