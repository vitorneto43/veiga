// Lê fotos, PDFs e planilhas no próprio aparelho. Só segue para o ANT o que a pessoa enviar junto com a mensagem.
window.AntAnexos = (() => {
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/', erro = (t) => Object.assign(new Error(t), { dito: t });
  async function foto(arq, lado = 1280) {
    let b; try { b = await createImageBitmap(arq, { imageOrientation: 'from-image' }); } catch { throw erro('Não consegui abrir esta foto. Tente em JPG ou PNG.'); }
    const k = Math.min(1, lado / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    for (const q of [.82, .7, .55]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 700000) return u; } return foto(arq, lado * .7);
  }
  let pdfjs = null;
  async function pdf(arq) {
    try { pdfjs ??= await import(CDN + 'pdf.js/4.10.38/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/4.10.38/pdf.worker.min.mjs'; } catch { pdfjs = null; throw erro('O leitor de PDF não carregou. Confira a internet e tente de novo.'); }
    let d; try { d = await pdfjs.getDocument({ data: await arq.arrayBuffer(), isEvalSupported: false }).promise; } catch (e) { throw erro(e?.name === 'PasswordException' ? 'Este PDF tem senha.' : 'Não consegui abrir este PDF.'); }
    let t = ''; const n = Math.min(d.numPages, 40);
    for (let i = 1; i <= n && t.length < 40000; i++) t += `[Página ${i}]\n` + (await (await d.getPage(i)).getTextContent()).items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n';
    if (t.replace(/\[Página \d+\]|\s/g, '').length > 60 * Math.min(n, 3)) return { textos: [{ nome: arq.name, texto: t.slice(0, 40000) }], nota: d.numPages > n || t.length > 40000 ? 'li só o começo' : `${d.numPages} ${d.numPages === 1 ? 'página' : 'páginas'}` };
    const fotos = []; for (let i = 1; i <= Math.min(d.numPages, 3); i++) { const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), w = p.getViewport({ scale: 1400 / Math.max(v.width, v.height) }), c = document.createElement('canvas'); c.width = w.width; c.height = w.height; await p.render({ canvasContext: c.getContext('2d'), viewport: w }).promise; fotos.push(c.toDataURL('image/jpeg', .7)); }
    return { fotos, nota: d.numPages > 3 ? 'escaneado, li 3 páginas' : 'escaneado' };
  }
  function csv(t) {
    t = t.replace(/^\uFEFF/, ''); const l1 = t.split('\n', 1)[0], sep = [';', '\t', ','].sort((a, b) => l1.split(b).length - l1.split(a).length)[0], ls = []; let l = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { l.push(c); c = ''; } else if (x === '\n') { l.push(c.replace(/\r$/, '')); ls.push(l); l = []; c = ''; } else c += x; }
    if (c || l.length) { l.push(c); ls.push(l); } return ls;
  }
  // A leitura do Excel roda isolada: ela não enxerga a conta nem os acessos da pessoa
  const excel = async (arq) => { const dados = await arq.arrayBuffer(); return new Promise((ok, no) => {
    const w = new Worker(URL.createObjectURL(new Blob([`onmessage=(e)=>{try{importScripts('${CDN}xlsx/0.18.5/xlsx.full.min.js');const b=XLSX.read(e.data,{cellDates:true,dense:false});postMessage({ok:b.SheetNames.slice(0,3).map(n=>({nome:n,linhas:XLSX.utils.sheet_to_json(b.Sheets[n],{header:1,raw:true,defval:'',blankrows:false}).slice(0,5200).map(l=>l.map(c=>c instanceof Date?new Date(c.getTime()+432e5).toISOString().slice(0,10):c))}))})}catch(x){postMessage({erro:1})}}`], { type: 'text/javascript' })));
    const fim = setTimeout(() => { w.terminate(); no(erro('A planilha demorou demais para abrir.')); }, 25000); w.onerror = () => { clearTimeout(fim); no(erro('Não consegui abrir esta planilha.')); };
    w.onmessage = (e) => { clearTimeout(fim); w.terminate(); e.data.ok ? ok(e.data.ok) : no(erro('Não consegui abrir esta planilha.')); }; w.postMessage(dados, [dados]);
  }); };
  // O cabeçalho é a primeira linha com pelo menos metade das colunas preenchidas
  function tabela(nome, linhas) {
    const ls = linhas.filter((l) => l.some((c) => String(c).trim())); if (ls.length < 2) return null; const larg = Math.max(...ls.slice(0, 30).map((l) => l.filter((c) => String(c).trim()).length)); const h = Math.max(0, ls.slice(0, 15).findIndex((l) => l.filter((c) => String(c).trim()).length >= Math.max(2, larg / 2)));
    const cab = ls[h].slice(0, 40).map((c, i) => String(c).trim() || `Coluna ${i + 1}`), corpo = ls.slice(h + 1, h + 5001).map((l) => cab.map((_, i) => { const c = l[i] ?? ''; return typeof c === 'number' ? c : String(c).slice(0, 200); })); return corpo.length ? { nome, cab, linhas: corpo, cortada: ls.length > h + 5001 } : null;
  }
  async function ler(arq) {
    const n = arq.name.toLowerCase(); if (arq.size > 20e6) throw erro('Este arquivo é grande demais. O limite é 20 MB.');
    if (arq.type.startsWith('image/')) return { nome: arq.name, fotos: [await foto(arq)] };
    if (n.endsWith('.pdf')) return { nome: arq.name, ...(await pdf(arq)) };
    if (/\.(csv|tsv|xlsx|xls)$/.test(n)) {
      let ps; if (/\.xlsx?$/.test(n)) ps = await excel(arq); else { const b = await arq.arrayBuffer(); let t = new TextDecoder('utf-8').decode(b); if (t.includes('\uFFFD')) t = new TextDecoder('windows-1252').decode(b); ps = [{ nome: '', linhas: csv(t) }]; }
      const ts = ps.map((p) => tabela(ps.length > 1 ? `${arq.name}, aba ${p.nome}` : arq.name, p.linhas)).filter(Boolean); if (!ts.length) throw erro('Não achei uma tabela neste arquivo.');
      while (JSON.stringify(ts).length > 2.4e6) { const m = ts.reduce((a, b) => (a.linhas.length > b.linhas.length ? a : b)); m.linhas = m.linhas.slice(0, Math.floor(m.linhas.length * .8)); m.cortada = true; }
      const t = ts.reduce((s, x) => s + x.linhas.length, 0); return { nome: arq.name, tabelas: ts, nota: ts.some((x) => x.cortada) ? `só as primeiras ${t.toLocaleString('pt-BR')} linhas` : `${t.toLocaleString('pt-BR')} linhas` };
    }
    if (/\.(txt|md)$/.test(n) || arq.type.startsWith('text/')) { const t = await arq.text(); return { nome: arq.name, textos: [{ nome: arq.name, texto: t.slice(0, 40000) }], nota: t.length > 40000 ? 'li só o começo' : '' }; }
    throw erro('Ainda não leio este tipo de arquivo. Aceito foto, PDF, Excel, CSV e texto.');
  }

  /* imagens criadas: ficam no aparelho, fora da conversa, porque são grandes */
  const banco = () => new Promise((ok, no) => { const r = indexedDB.open('ant', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagens'); r.onsuccess = () => ok(r.result); r.onerror = no; });
  const mexer = async (modo, f) => { try { const b = await banco(); return await new Promise((ok, no) => { const t = b.transaction('imagens', modo), r = f(t.objectStore('imagens')); t.oncomplete = () => { b.close(); ok(r?.result); }; t.onerror = no; }); } catch { return null; } };
  return { ler, guardarImagem: (id, d) => mexer('readwrite', (s) => s.put(d, id)), pegarImagem: (id) => mexer('readonly', (s) => s.get(id)), apagarImagens: () => mexer('readwrite', (s) => s.clear()) };
})();
