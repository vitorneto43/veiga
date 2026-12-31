// A identidade de quem usa: logotipo e cor da empresa. Sem logotipo, entram as iniciais.
export const CORES = [['#0b6e5f', 'Verde'], ['#1f4e9e', 'Azul'], ['#8a1c3b', 'Vinho'], ['#a8480a', 'Laranja'], ['#5b3a9b', 'Roxo'], ['#26323f', 'Grafite']];
export const corDe = b => /^#[0-9a-f]{6}$/i.test(b?.cor || '') ? b.cor : CORES[0][0];
export const sobre = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b > .19 ? '#0d2b2a' : '#ffffff'; };
const iniciais = t => (String(t || '').match(/[\p{L}\d]+/gu) || ['?']).filter((x, i, l) => l.length < 3 || x.length > 2).slice(0, 2).map(x => x[0]).join('').toUpperCase();
export function selo(b) { const d = document.createElement('div'); d.className = 'selo'; d.setAttribute('aria-hidden', 'true'); if (/^data:image\/(png|jpeg|webp);base64,/.test(b?.logo || '')) { const i = document.createElement('img'); i.alt = ''; i.src = b.logo; d.append(i); d.classList.add('foto'); } else d.textContent = iniciais(b?.empresa || b?.nome); return d; }
export const veste = (e, b) => { const c = corDe(b); e.style.setProperty('--marca', c); e.style.setProperty('--sobre', sobre(c)); };
/** Reduz o logotipo no próprio aparelho antes de guardar. */
export async function lerLogo(f) {
  if (!f || !/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) throw new Error('Envie o logotipo em PNG, JPG, WEBP ou SVG.'); const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode(); } catch { throw new Error('Não consegui abrir esta imagem. Tente outra.'); } finally { setTimeout(() => URL.revokeObjectURL(u), 3000); }
  const w = i.naturalWidth || 300, h = i.naturalHeight || 300, c = document.createElement('canvas'); for (const t of [192, 144, 96]) { c.width = c.height = t; const x = c.getContext('2d'), e = Math.min(t / w, t / h); x.fillStyle = '#fff'; x.fillRect(0, 0, t, t); x.drawImage(i, (t - w * e) / 2, (t - h * e) / 2, w * e, h * e); const d = c.toDataURL('image/png'); if (d.length < 58000) return d; const j = c.toDataURL('image/jpeg', .85); if (j.length < 58000) return j; } throw new Error('Esta imagem é pesada demais. Tente outra.');
}
