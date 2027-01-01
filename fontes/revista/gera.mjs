// Cria os arquivos de baixar da revista (PDF e versão com folhas que viram) a partir do próprio site.
// Uso, na raiz do repositório: python3 -m http.server 8123   e depois   node fontes/revista/gera.mjs
// Precisa do playwright e da letra Anton (caminho em ANTON). Rode de novo sempre que mudar uma edição.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(process.env.MODULOS || '/opt/node22/lib/node_modules/')('playwright');
const SITE = 'https://www.veigasoftwares.com.br/', AQUI = 'http://localhost:8123/', T = [432, 672], ANTON = process.env.ANTON || '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf';
const css = fs.readFileSync('assets/revista.css', 'utf8'), js = fs.readFileSync('assets/revista.js', 'utf8'), letra = `@font-face{font-family:Anton;src:url(data:font/ttf;base64,${fs.readFileSync(ANTON).toString('base64')})}`;
const dado = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(f).toString('base64');
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale: 'pt-BR' })).newPage(); p.on('pageerror', (e) => { throw e; });
await p.goto(AQUI + 'revista/', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
for (const n of await p.evaluate(() => Object.keys(Revistas))) {
  /* ---------- PDF: uma folha por página ---------- */
  const pags = await p.evaluate(async ([n, T, SITE]) => {
    const d = document.createElement('div'); d.style.width = '1000px'; document.body.append(d); const o = Revistas[n], R = VeigaRevista(d, o.itens || [], { ...o, fixo: T }); await new Promise((k) => setTimeout(k, 600));
    const l = R.paginas().map((h) => { const x = document.createElement('div'); x.innerHTML = h;
      x.querySelectorAll('.rv-play').forEach((e) => { const it = o.itens[e.closest('article').dataset.i], a = document.createElement('a'); a.className = 'rv-play'; a.textContent = 'Ver o vídeo'; a.href = it.video + '.mp4'; e.replaceWith(a); });
      x.querySelectorAll('.rv-conv').forEach((e) => e.remove()); x.querySelectorAll('[data-ir]').forEach((e) => { const a = document.createElement('a'); a.className = 'ir'; a.href = '#p' + e.dataset.ir; a.innerHTML = e.innerHTML; e.replaceWith(a); });
      x.querySelectorAll('a:not(.ir)').forEach((a) => a.setAttribute('href', new URL(a.getAttribute('href'), SITE).href)); return x.innerHTML; }); d.remove(); return l; }, [n, T, SITE]);
  const q = await b.newPage(); await q.goto(AQUI + '404.html');
  await q.setContent(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><base href="${AQUI}"><title>Revista Veiga, edição ${n}</title><style>${letra}${css}
@page{size:${T[0]}px ${T[1]}px;margin:0}html,body{margin:0;-webkit-print-color-adjust:exact;font-family:system-ui,sans-serif}.fl{position:relative;width:${T[0]}px;height:${T[1]}px;overflow:hidden;break-after:page}.fl:last-child{break-after:auto}.fl .rv-pg{inset:0;border-radius:0}a.rv-play{text-decoration:none}
.rv-ind li a.ir{box-sizing:border-box;display:flex;width:100%;gap:10px;align-items:center;justify-content:space-between;font-weight:700;font-size:16px;color:#14192a;text-decoration:none}.rv-ind2 li a.ir{font-weight:500;font-size:14.5px}.rv-ind2 .rv-gr a.ir{font-weight:800;font-size:19px}</style></head><body class="rv" style="--w:${T[0]}px;margin:0">${pags.map((h, i) => /^<div class="rv-seu"><\/div>$/.test(h) ? '' : `<div class="fl" id="p${i}"><div class="rv-pg">${h}</div></div>`).join('')}</body></html>`, { waitUntil: 'load' });
  await q.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => { i.loading = 'eager'; return i.decode(); })])); await q.evaluate((A) => document.querySelectorAll('a.ir').forEach((a) => a.setAttribute('href', location.href.split('#')[0] + a.getAttribute('href'))) || document.querySelector('base').remove());
  await q.pdf({ path: `revista/Revista-Veiga-Edicao-${n}.pdf`, width: T[0] + 'px', height: T[1] + 'px', printBackground: true, tagged: true }); await q.close();
  /* ---------- folhas que viram: tudo em um arquivo só ---------- */
  const e = await p.evaluate(([n, SITE]) => { const o = Revistas[n], abs = (u) => (u ? new URL(u, SITE).href : ''), fotos = new Set([o.capa]);
    const itens = (o.itens || []).map((x) => { const foto = x.video ? x.video + '.jpg' : x.img || o.reserva; fotos.add(foto); return { ...x, foto, img: '', link: abs(x.link), video: x.video ? abs(x.video) : undefined }; });
    const mats = (o.materias || []).map((m) => { const c = m.cloneNode(true); c.dataset.link = abs(c.dataset.link); fotos.add(c.dataset.arte); c.querySelectorAll('img').forEach((i) => { fotos.add(i.getAttribute('src')); i.removeAttribute('loading'); }); return c.outerHTML; });
    const op = {}; for (const k in o) if (!['itens', 'materias', 'zap'].includes(k)) op[k] = o[k]; return { itens, mats, op, fotos: [...fotos], zap: o.zap('') }; }, [n, SITE]);
  const J = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
  fs.writeFileSync(`revista/Revista-Veiga-Edicao-${n}.html`, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Revista Veiga, edição ${n}</title><link rel="icon" href="data:,"><style>${letra}
:root{--card:#141926;--text:#e8eefc;--muted:#a9b7d6}body{margin:0;background:#0b0d12;color:var(--text);font-family:system-ui,sans-serif;min-height:100vh;display:flex;flex-direction:column;justify-content:center;overflow-x:hidden}main{padding:0 20px;width:100%;max-width:1048px;margin:auto;box-sizing:border-box}
${css}.rv{margin:0}</style></head><body><main><div id="r"></div></main><template id="m">${e.mats.join('')}</template><script>${js}</script><script>
(() => { const F = ${J(Object.fromEntries(e.fotos.map((f) => [f, dado(f)])))}, u = {}; for (const k in F) { const [c, d] = F[k].split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); u[k] = URL.createObjectURL(new Blob([a], { type: c.slice(5, -7) })); }
const op = ${J(e.op)}, itens = ${J(e.itens)}, ms = [...document.getElementById('m').content.children]; op.capa = u[op.capa]; for (const x of itens) x.foto = u[x.foto]; for (const m of ms) { m.dataset.arte = u[m.dataset.arte]; m.querySelectorAll('img').forEach((i) => i.setAttribute('src', u[i.getAttribute('src')])); }
if (ms.length) op.materias = ms; op.zap = (t) => ${J(e.zap)} + encodeURIComponent(t); window.VeiguinhaAbre = () => open('${SITE}', '_blank');
VeigaRevista(document.getElementById('r'), itens, op); document.addEventListener('click', (v) => { const a = v.target.closest('a[href^="#"],a[href^="/"]'); if (a) { v.preventDefault(); open(new URL(a.getAttribute('href'), '${SITE}'), '_blank'); } }); })();
</script></body></html>`);
} await b.close();
