// Lê os documentos da empresa (PDF, Word, Excel, CSV e texto) no próprio aparelho. Só o texto vai para o assistente.
async function abrirZip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); let f = buf.byteLength - 22; while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--; if (f < 0) throw Error('zip');
  const itens = {}; let p = v.getUint32(f + 16, true); for (let i = v.getUint16(f + 10, true); i > 0; i--) { const n = v.getUint16(p + 28, true); itens[new TextDecoder().decode(u.subarray(p + 46, p + 46 + n))] = { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) }; p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return { nomes: Object.keys(itens), async ler(nome) { const x = itens[nome]; if (!x) return ''; const a = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), d = u.subarray(a, a + x.t); return x.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(d); } };
}
const xml = t => new DOMParser().parseFromString(t, 'application/xml'), tags = (d, n) => [...d.getElementsByTagNameNS('*', n)];
async function word(buf) {
  let t = ''; const anda = n => { for (const c of n.childNodes) { const k = c.localName; if (k === 'Fallback') continue; if (k === 't') { t += c.textContent; continue; } if (k === 'tab') { t += ' '; continue; } if (k === 'br') { t += '\n'; continue; } if (k === 'tr') { t += [...c.children].filter(x => x.localName === 'tc').map(x => tags(x, 't').map(y => y.textContent).join('').trim()).join(' | ') + '\n'; continue; } anda(c); if (k === 'p') t += '\n'; } };
  anda(xml(await (await abrirZip(buf)).ler('word/document.xml'))); return t;
}
// Cada linha da tabela vira uma frase completa, com o nome da coluna: assim a linha se explica sozinha
const linhas = l => { l = l.map(x => x.map(y => String(y ?? '').trim())).filter(x => x.some(Boolean)); if (l.length < 2) return l.map(x => x.join(' | ')).join('\n'); const i = l.findIndex(x => x.filter(Boolean).length > 1), c = l[Math.max(i, 0)]; return [...l.slice(0, Math.max(i, 0)).map(x => x.filter(Boolean).join(' ')), ...l.slice(Math.max(i, 0) + 1).map(x => x.map((y, k) => y && (c[k] ? `${c[k]}: ${y}` : y)).filter(Boolean).join('; '))].join('\n'); };
async function excel(buf) {
  const z = await abrirZip(buf), s = tags(xml(await z.ler('xl/sharedStrings.xml') || '<a/>'), 'si').map(x => tags(x, 't').map(y => y.textContent).join('')), pg = z.nomes.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0]), nomes = tags(xml(await z.ler('xl/workbook.xml')), 'sheet').map(x => x.getAttribute('name')), out = [];
  for (const [i, n] of pg.entries()) { const l = tags(xml(await z.ler(n)), 'row').map(r => { const x = []; for (const c of tags(r, 'c')) { const k = [...(c.getAttribute('r') || '').replace(/\d/g, '')].reduce((a, y) => a * 26 + y.charCodeAt(0) - 64, 0) - 1, t = c.getAttribute('t'), v = tags(c, 'v')[0]?.textContent ?? ''; x[k < 0 ? x.length : k] = t === 's' ? s[v] : t === 'inlineStr' ? tags(c, 't').map(y => y.textContent).join('') : v !== '' && /^-?\d+\.\d{3,}$/.test(v) ? String(Math.round(v * 100) / 100) : v; } return Array.from(x, y => y ?? ''); }), t = linhas(l); if (t) out.push((pg.length > 1 && nomes[i] ? nomes[i] + '\n' : '') + t); }
  return out.join('\n\n');
}
function csv(t) { const p = t.split('\n')[0], s = [';', '\t', ','].sort((a, b) => p.split(b).length - p.split(a).length)[0], l = [[]]; let c = '', a = false; for (let i = 0; i < t.length; i++) { const x = t[i]; if (a) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else a = false; } else c += x; } else if (x === '"') a = true; else if (x === s) { l.at(-1).push(c); c = ''; } else if (x === '\n') { l.at(-1).push(c); c = ''; l.push([]); } else c += x; } l.at(-1).push(c); return linhas(l); }
async function pdf(buf) {
  const lib = await import('/ats/pdf/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = '/ats/pdf/pdf.worker.min.mjs'; const d = await lib.getDocument({ data: new Uint8Array(buf) }).promise, pg = [];
  for (let i = 1; i <= Math.min(d.numPages, 60); i++) { let t = '', y = null; for (const s of (await (await d.getPage(i)).getTextContent()).items) { if (!('str' in s)) continue; const ny = s.transform[5]; if (y !== null && s.str && Math.abs(ny - y) > 3 && !t.endsWith('\n')) t += '\n'; t += s.str; if (s.str) y = ny; if (s.hasEOL) t += '\n'; } pg.push(t); }
  return pg.join('\n');
}
const solto = async b => { const u = new Uint8Array(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-1252').decode(u); } };
export async function lerDocumento(f) {
  if (f.size > 8e6) throw Error('O arquivo passou de 8 MB.'); const k = f.name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]; if (k === 'doc' || k === 'xls') throw Error('Este formato é antigo. Salve como .docx, .xlsx ou PDF e envie de novo.'); if (!['pdf', 'docx', 'xlsx', 'csv', 'txt'].includes(k)) throw Error('Envie PDF, Word, Excel, CSV ou texto.');
  let t; try { const b = await f.arrayBuffer(); t = k === 'pdf' ? await pdf(b) : k === 'docx' ? await word(b) : k === 'xlsx' ? await excel(b) : k === 'csv' ? csv((await solto(b)).replace(/\r/g, '')) : await solto(b); } catch (e) { console.warn(e); throw Error('Não consegui abrir este arquivo. Copie o texto e cole em Escrever ou colar.'); }
  t = t.replace(/\r|\u0000/g, '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); if (t.length < 15) throw Error('Não achei texto neste arquivo. Se ele for uma foto ou um PDF escaneado, copie as informações em Escrever ou colar.'); return { nome: f.name.replace(/\.[^.]+$/, '').slice(0, 80), texto: t };
}
