// Lê PDF, Word e texto e cria o Word, tudo no aparelho da pessoa. Nenhum arquivo é enviado.
const Arquivos = (() => {
  async function abrirZip(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf); let f = buf.byteLength - 22;
    while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--; if (f < 0) throw Error('zip');
    const itens = {}; let p = v.getUint32(f + 16, true);
    for (let i = v.getUint16(f + 10, true); i > 0; i--) {
      const n = v.getUint16(p + 28, true), nome = new TextDecoder().decode(u.subarray(p + 46, p + 46 + n));
      itens[nome] = { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) };
      p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return { nomes: Object.keys(itens), async ler(nome) {
      const x = itens[nome], a = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), d = u.subarray(a, a + x.t);
      return x.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(d);
    } };
  }
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function textoXml(xml) {
    const d = new DOMParser().parseFromString(xml, 'application/xml'); let t = '';
    const anda = (n) => { for (const c of n.childNodes) { if (c.localName === 'Fallback') continue; if (c.namespaceURI === W) { if (c.localName === 't') { t += c.textContent; continue; } if (c.localName === 'tab') { t += ' '; continue; } if (c.localName === 'br') { t += '\n'; continue; } } anda(c); if (c.namespaceURI === W && c.localName === 'p') t += '\n'; } };
    anda(d); return t;
  }
  async function word(buf) {
    const z = await abrirZip(buf), h = z.nomes.filter((n) => /^word\/header\d*\.xml$/.test(n)); let t = '';
    for (const n of h) { const x = textoXml(await z.ler(n)).trim(); if (x && !t.includes(x)) t += x + '\n'; }
    return t + textoXml(await z.ler('word/document.xml'));
  }
  async function pdf(buf) {
    const lib = await import('./pdf/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = new URL('pdf/pdf.worker.min.mjs', document.baseURI).href;
    const d = await lib.getDocument({ data: new Uint8Array(buf) }).promise, pg = [];
    for (let i = 1; i <= Math.min(d.numPages, 12); i++) {
      // segue a ordem do próprio arquivo, que respeita as colunas; hasEOL marca o fim de cada linha
      let t = '', y = null; for (const s of (await (await d.getPage(i)).getTextContent()).items) { if (!('str' in s)) continue; const ny = s.transform[5]; if (y !== null && s.str && Math.abs(ny - y) > 3 && !t.endsWith('\n')) t += '\n'; t += s.str; if (s.str) y = ny; if (s.hasEOL) t += '\n'; } pg.push(t);
    }
    return pg.join('\n');
  }
  async function ler(f) {
    if (f.size > 8e6) throw Error('O arquivo passou de 8 MB.');
    const n = f.name.toLowerCase(); let t;
    if (n.endsWith('.doc')) throw Error('Este é o Word antigo (.doc). Salve como .docx ou PDF e tente de novo.');
    if (!/\.(pdf|docx|txt)$/.test(n)) throw Error('Abra um arquivo PDF, Word (.docx) ou texto.');
    try { t = n.endsWith('.txt') ? await f.text() : await (n.endsWith('.pdf') ? pdf : word)(await f.arrayBuffer()); } catch (e) { console.error(e); throw Error('Não consegui abrir este arquivo. Copie o texto e cole no campo.'); }
    t = t.replace(/\r/g, '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (t.length < 100) throw Error('Quase não achei texto neste arquivo. Se ele for uma foto, digite ou cole o texto no campo.');
    return t;
  }

  /* ---------- criar o Word ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (u) => { let c = 0xffffffff; for (const b of u) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(arqs) {
    const e = new TextEncoder(), partes = [], fim = []; let pos = 0;
    for (const [nome, txt] of arqs) {
      const n = e.encode(nome), d = e.encode(txt), c = crc(d), cab = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let o = 0; const w2 = (x) => { b.setUint16(o, x, true); o += 2; }, w4 = (x) => { b.setUint32(o, x, true); o += 4; }; w4(sig); if (extra) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x21); w4(c); w4(d.length); w4(d.length); w2(n.length); w2(0); if (extra) { w2(0); w2(0); w2(0); w4(0); w4(pos); } return new Uint8Array(b.buffer); };
      fim.push(cab(0x02014b50, true), n); const l = cab(0x04034b50); partes.push(l, n, d); pos += l.length + n.length + d.length;
    }
    const tam = fim.reduce((a, x) => a + x.length, 0), b = new DataView(new ArrayBuffer(22)); b.setUint32(0, 0x06054b50, true); b.setUint16(8, arqs.length, true); b.setUint16(10, arqs.length, true); b.setUint32(12, tam, true); b.setUint32(16, pos, true);
    return new Blob([...partes, ...fim, b.buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  const X = (s) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function criarWord(linhas, lingua) {
    const p = ([t, s]) => `<w:p><w:pPr><w:pStyle w:val="${{ nome: 'Title', secao: 'Heading1', item: 'Heading2', ponto: 'ListBullet' }[t] || 'Normal'}"/></w:pPr><w:r><w:t xml:space="preserve">${X(s)}</w:t></w:r></w:p>`;
    const est = (id, nome, ppr, rpr, base = 'Normal') => `<w:style w:type="paragraph" ${id === 'Normal' ? 'w:default="1" ' : ''}w:styleId="${id}"><w:name w:val="${nome}"/>${id === 'Normal' ? '' : `<w:basedOn w:val="${base}"/><w:next w:val="Normal"/>`}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`, ns = `xmlns:w="${W}"`, c = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', tam = (n) => `<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`;
    return zip([
      ['[Content_Types].xml', `${c}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[['document', 'document.main'], ['styles', 'styles'], ['numbering', 'numbering']].map(([a, b]) => `<Override PartName="/word/${a}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${b}+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${c}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/_rels/document.xml.rels', `${c}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`],
      ['word/styles.xml', `${c}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${tam(22)}<w:lang w:val="${lingua === 'en' ? 'en-US' : 'pt-BR'}"/></w:rPr></w:rPrDefault></w:docDefaults>${est('Normal', 'Normal', '<w:spacing w:after="60" w:line="264" w:lineRule="auto"/>', '')}${est('Title', 'Title', '<w:spacing w:after="40"/>', '<w:b/>' + tam(36))}${est('Heading1', 'heading 1', '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="14262E"/></w:pBdr><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="0"/>', '<w:b/>' + tam(25))}${est('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="120" w:after="40"/><w:outlineLvl w:val="1"/>', '<w:b/>')}${est('ListBullet', 'List Bullet', '<w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="30"/>', '')}</w:styles>`],
      ['word/numbering.xml', `${c}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="240"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
      ['word/document.xml', `${c}<w:document ${ns}><w:body>${linhas.map(p).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1080" w:bottom="1000" w:left="1080" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`]]);
  }
  return { ler, criarWord };
})();
