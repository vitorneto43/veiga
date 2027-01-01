// QR Code versão 9, correção M, modo byte (até 180 letras): cabe o Pix copia e cola. Sem biblioteca de fora.
export function pixqr(txt) {
  const by = [...new TextEncoder().encode(txt)]; if (by.length > 180) return null;
  const N = 53, bits = [], poe = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }; poe(4, 4); poe(by.length, 8); by.forEach(b => poe(b, 8)); poe(0, Math.min(4, 1456 - bits.length)); while (bits.length % 8) bits.push(0);
  const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; dados.length < 182; i++) dados.push(i % 2 ? 17 : 236);
  const ex = [], lg = []; let x = 1; for (let i = 0; i < 255; i++) { ex[i] = x; lg[x] = i; x <<= 1; if (x > 255) x ^= 285; } const mul = (a, b) => a && b ? ex[(lg[a] + lg[b]) % 255] : 0; let g = [1]; for (let i = 0; i < 22; i++) { const n = Array(g.length + 1).fill(0); g.forEach((c, k) => { n[k] ^= c; n[k + 1] ^= mul(c, ex[i]); }); g = n; }
  const ec = d => { const r = [...d, ...Array(22).fill(0)]; for (let i = 0; i < d.length; i++) { const c = r[i]; if (c) for (let k = 0; k < g.length; k++) r[i + k] ^= mul(g[k], c); } return r.slice(d.length); };
  const B = []; let p = 0; for (const t of [36, 36, 36, 37, 37]) { B.push(dados.slice(p, p + t)); p += t; } const E = B.map(ec), tudo = []; for (let i = 0; i < 37; i++) B.forEach(b => i < b.length && tudo.push(b[i])); for (let i = 0; i < 22; i++) E.forEach(e => tudo.push(e[i]));
  const M = Array.from({ length: N }, () => Array(N).fill(null)), s = (l, c, v) => { if (l >= 0 && c >= 0 && l < N && c < N) M[l][c] = v ? 1 : 0; };
  for (const [l, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) s(l + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)));
  for (const l of [6, 26, 46]) for (const c of [6, 26, 46]) { if (M[l][c] != null) continue; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) s(l + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }
  for (let i = 8; i < N - 8; i++) { M[6][i] ??= i % 2 ? 0 : 1; M[i][6] ??= i % 2 ? 0 : 1; }
  const bch = (v, pol, n) => { let r = v << n; const t = 32 - Math.clz32(pol); while (32 - Math.clz32(r) >= t) r ^= pol << (32 - Math.clz32(r) - t); return v << n | r; }, ver = bch(9, 0x1f25, 12), fo = bch(0, 0x537, 10) ^ 0x5412; // correção M, máscara 0
  for (let i = 0; i < 18; i++) { const v = ver >> i & 1, a = i / 3 | 0, b = i % 3 + N - 11; M[a][b] = v; M[b][a] = v; }
  for (let i = 0; i < 15; i++) { const v = fo >> i & 1; if (i < 6) s(i, 8, v); else if (i < 8) s(i + 1, 8, v); else s(N - 15 + i, 8, v); if (i < 8) s(8, N - 1 - i, v); else if (i < 9) s(8, 7, v); else s(8, 14 - i, v); } M[N - 8][8] = 1;
  const f = tudo.flatMap(v => [7, 6, 5, 4, 3, 2, 1, 0].map(i => v >> i & 1)); let k = 0, l = N - 1, d = -1; for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (; l >= 0 && l < N; l += d) for (const j of [c, c - 1]) if (M[l][j] == null) M[l][j] = (f[k++] || 0) ^ ((l + j) % 2 ? 0 : 1); d = -d; l += d; }
  let h = ''; M.forEach((r, i) => r.forEach((v, j) => { if (v) h += `M${j + 4} ${i + 4}h1v1h-1z`; })); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N + 8} ${N + 8}" role="img" aria-label="QR Code do Pix" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${N + 8}v${N + 8}H0z"/><path d="${h}"/></svg>`;
}
