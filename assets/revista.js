// Revista de softwares. Monta as páginas a partir da lista "projects" do index.html e vira a folha como papel mole.
// A folha é cortada em tiras finas; cada tira gira um pouco mais que a anterior, e o papel se curva.
// Com op.materias (artigos do HTML), a edição é de matérias longas: o texto é dividido em páginas pelo tamanho da tela.
window.VeigaRevista = function (raiz, itens, op) {
  'use strict'; const gibi = op.gibi, abrir = gibi ? 'Abrir o gibi' : 'Abrir a revista'; // com op.gibi, cada página é uma imagem pronta
  const NT = 16, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nome = (p) => p.title.split(' • '), vivos = itens.filter((p) => p.live), breve = itens.filter((p) => !p.live);
  raiz.className = 'rv'; raiz.innerHTML = `<div class="rv-mesa"><div class="rv-livro" role="group" aria-roledescription="${gibi ? 'gibi' : 'revista'}" aria-label="${gibi ? esc(op.titulo) : `Revista de softwares da Veiga Softwares, edição ${op.edicao || 1}`}" tabindex="0"></div></div><div class="rv-cmd"><button type="button" data-a="-1" aria-label="Página anterior">Voltar</button><p aria-live="polite"></p><button type="button" class="go" data-a="1">${abrir}</button></div>`;
  const livro = raiz.querySelector('.rv-livro'), mesa = raiz.querySelector('.rv-mesa'), [bV, bP] = raiz.querySelectorAll('.rv-cmd button'), diz = raiz.querySelector('.rv-cmd p');
  let dupla, W, H, pags = [], vista = 0, anda = null, onde = 0;

  /* ---------- páginas ---------- */
  const acao = (p, meia) => { const n = nome(p)[0]; return `<div class="acao">${p.pago ? `<button type="button" class="rv-conv" data-conv="${esc(n)}">Responder</button><a class="b2" href="${esc(p.link)}" target="_blank" rel="noopener">${meia ? 'Site' : 'Abrir o site'}</a>` : p.live ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.botao || 'Testar agora')}</a>` : (p.showSite ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${meia ? 'Site' : 'Conhecer o site'}</a>` : '') + `<a class="${p.showSite ? 'b2' : ''}" href="${esc(op.zap(n + ' (quero ser avisado do lançamento)'))}" target="_blank" rel="noopener">Quero ser avisado</a>`}</div>`; };
  const soft = (p, i, meia) => { const [n, s] = nome(p), im = p.foto || (p.video ? p.video + '.jpg' : p.img || op.reserva);
    return `<article class="${meia ? 'rv-m' : 'rv-sw'}" data-i="${i}"><div class="rv-arte" style="--foco:${+p.foco || 40}%"><img src="${esc(im)}" alt="" draggable="false">${p.video ? `<button type="button" class="rv-play">${meia ? 'Ver vídeo' : 'Ver o vídeo'}</button>` : ''}</div><div class="txt"><div>${meia ? '' : `<span class="rv-num">${p.pg}</span>`}<span class="rv-st ${p.live && !p.selo ? '' : 's'}">${esc(p.live ? p.selo || 'Disponível agora' : (p.soonLabel || 'Em breve').replace(/^[^\p{L}]+/u, ''))}</span></div><h3 class="title anton">${esc(n)}${s ? ` <span><i hidden> • </i>${esc(s)}</span>` : ''}</h3><p class="desc">${esc(p.desc)}</p>${acao(p, meia)}</div></article>`; };
  const capa = () => `<div class="rv-capa"><img src="${op.capa}" alt="${esc(op.capaAlt || 'Veiguinha de capa verde, em pé na cidade à noite')}"${op.focoCapa ? ` style="object-position:50% ${op.focoCapa}"` : ''} draggable="false"><div class="rv-nome"><span><i style="font-style:normal">Revista de softwares</i><i style="font-style:normal">Edição ${op.edicao || 1}</i></span><b class="anton">Veiga</b></div><div class="rv-ch"><p><b class="anton">${esc(op.chamada || 'Tem um herói para cada problema')}</b>${esc(op.linha || 'Boletos, papelada, condomínio, obra, vendas: veja quem resolve.')}</p><div class="rv-selo"><b class="anton">${op.selo ? op.selo[0] : itens.length}</b>${op.selo ? op.selo[1] : 'softwares'}</div></div></div>`;
  const lista = (l) => `<ul>${l.map((p) => { const [n, s] = nome(p); return `<li><button type="button" data-ir="${p.pg}"><span>${esc(n)}${s ? `<small>${esc(s)}</small>` : ''}</span><em>${p.pg}</em></button></li>`; }).join('')}</ul>`;
  const seu = () => '<div class="rv-seu"><h3 class="anton">Falta o seu software aqui</h3><p>Monte na tela, veja o preço na hora e a Veiga Softwares constrói.</p><div class="acao"><a href="/monte-seu-software/">Montar o meu software</a></div></div>';
  const fim = () => '<div class="rv-fim"><h3 class="anton">Veiga Softwares</h3><p>Todos os softwares desta revista foram criados por nós, em Jaboatão dos Guararapes.</p><div class="acao"><a href="#contato">Falar com a gente</a></div></div>';
  /* ---------- edição de matérias: divide o texto em páginas ---------- */
  const folhaTx = (m, corpo, pg) => `<div class="rv-tx"><div class="rv-topo"><span>${esc(m.dataset.nome)}</span><b>${pg}</b></div><div class="rv-corpo">${corpo}</div></div>`;
  function paginar(m) { // devolve { paginas: [html], partes: [[título, página]] }
    const cx = document.createElement('div'); cx.className = 'rv-pg'; cx.style.cssText = `width:${W}px;height:${H}px;visibility:hidden;left:0`; cx.innerHTML = folhaTx(m, '', 0); raiz.append(cx);
    const c = cx.querySelector('.rv-corpo'), paginas = [], partes = [], espera = [], cheio = () => c.scrollHeight > c.clientHeight + 1;
    const vira = () => { const volta = []; while (c.lastElementChild && c.lastElementChild.tagName === 'H4') { volta.unshift(c.lastElementChild); c.lastElementChild.remove(); } // título nunca fica sozinho no pé da página
      paginas.push(c.innerHTML); c.replaceChildren(...volta); while (espera.length) { c.prepend(espera[0]); if (cheio() && c.children.length > 1) { espera[0].remove(); break; } espera.shift(); } };
    const fecha = () => { [...c.querySelectorAll('h4')].forEach((h) => { h.dataset.n ??= partes.push([h.textContent, 0]) - 1; }); };
    for (const b of [...m.children].slice(2)) { // o título e a abertura ficam na página de entrada
      const e = b.cloneNode(true); if (e.tagName === 'P') e.textContent = e.textContent.replace(/e-mail/g, 'e-\u2060mail'); e.querySelectorAll('img').forEach((i) => { i.removeAttribute('loading'); i.draggable = false; }); if (e.tagName === 'DL') { const d = document.createElement('div'); d.className = 'rv-ficha'; d.append(e); d.insertAdjacentHTML('beforeend', `<div class="acao"><a href="${esc(m.dataset.link)}">${esc(m.dataset.botao)}</a></div>`); c.append(d); if (cheio()) { d.remove(); vira(); c.append(d); } continue; }
      c.append(e); fecha(); if (!cheio()) continue; e.remove(); if (e.tagName === 'FIGURE' || e.tagName === 'BLOCKQUOTE') { if (c.children.length) espera.push(e); else c.append(e); continue; }
      if (e.tagName !== 'P') { vira(); c.append(e); continue; }
      let pal = e.textContent.trim().split(/\s+/);
      for (let volta = 0; pal.length && volta < 9; volta++) { const p = e.cloneNode(false); if (volta && pal.segue) p.classList.add('segue'); p.textContent = pal.join(' '); c.append(p); if (!cheio()) break;
        let a = 0, z = pal.length; while (a < z) { const k = (a + z + 1) >> 1; p.textContent = pal.slice(0, k).join(' '); if (cheio()) z = k - 1; else a = k; }
        a = Math.min(a, pal.length - 7); if (a >= 9) { p.textContent = pal.slice(0, a).join(' '); p.classList.add('parte'); pal = pal.slice(a); pal.segue = true; } else p.remove(); vira(); }
    }
    for (let k = 0; espera.length && k < 9; k++) vira(); paginas.push(c.innerHTML); cx.remove();
    paginas.forEach((h, i) => { for (const x of h.matchAll(/data-n="(\d+)"/g)) partes[x[1]][1] = i; }); return { paginas, partes };
  }
  const entrada = (m, pg) => `<div class="rv-sw rv-ent"><div class="rv-arte" style="background:${esc(m.dataset.cor)}"><img src="${esc(m.dataset.arte)}" alt="" draggable="false"></div><div class="txt"><div><span class="rv-num">${pg}</span><span class="rv-st ${/teste/i.test(m.dataset.selo) ? 's' : ''}">${esc(m.dataset.selo)}</span></div><p class="rv-chapeu">${esc(m.dataset.nome)}: ${esc(m.dataset.sub)}</p><h3 class="title anton">${esc(m.children[0].textContent)}</h3><p class="desc">${esc(m.children[1].textContent)}</p></div></div>`;
  function montarMaterias() {
    const n0 = dupla ? 0 : 1, prox = '<div class="rv-seu rv-prox"><h3 class="anton">Na próxima edição</h3><p>Mais dois projetos da Veiga Softwares, contados por inteiro. Qual você quer ver aqui?</p><div class="acao"><a href="' + esc(op.zap('a próxima edição da revista')) + '" target="_blank" rel="noopener">Dar um palpite</a></div></div>';
    pags = [capa(), '', `<div class="rv-carta"><h3 class="anton">${esc(op.carta[0])}</h3>${op.carta.slice(1).map((t) => `<p>${esc(t)}</p>`).join('')}</div>`]; const ind = [[`<li><button type="button" data-ir="${2 + n0}"><span>${esc(op.carta[0])}</span><em>${2 + n0}</em></button></li>`]];
    for (const m of op.materias) { const p0 = pags.length + n0, { paginas, partes } = paginar(m); pags.push(entrada(m, p0)); paginas.forEach((h, i) => pags.push(folhaTx(m, h, p0 + 1 + i)));
      ind.push([`<li class="rv-gr"><button type="button" data-ir="${p0}"><span>${esc(m.dataset.nome)}<small>${esc(m.dataset.sub)}</small></span><em>${p0}</em></button></li>`, ...partes.map(([t, i]) => `<li><button type="button" data-ir="${p0 + 1 + i}"><span>${esc(t)}</span><em>${p0 + 1 + i}</em></button></li>`)]); }
    ind.push([`<li><button type="button" data-ir="${pags.length + n0}"><span>Na próxima edição</span><em>${pags.length + n0}</em></button></li>`]);
    pags[1] = `<div class="rv-ind rv-ind2"><h3 class="anton">Nesta edição</h3><ul>${ind.flat().join('')}</ul></div>`; pags.push(prox); if (dupla && pags.length % 2 === 0) pags.push(seu()); pags.push(fim());
  }
  function montar() {
    if (gibi) { pags = gibi.map((g) => `<img class="rv-quad" src="${esc(g.src)}" alt="${esc(g.alt)}" draggable="false">${(g.links || []).map(([y, h, u, t]) => `<a class="rv-toque" style="top:${y}%;height:${h}%" href="${esc(u)}" aria-label="${esc(t)}"></a>`).join('')}`); return; }
    if (op.materias) return montarMaterias();
    const cel = !dupla;
    itens.forEach((p, i) => { p.pg = cel ? 2 + (i >> 1) + 1 : i + 3; });
    pags = [capa()];
    if (cel) { pags.push(`<div class="rv-ind um"><h3 class="anton">Nesta edição</h3><h4>Disponíveis agora</h4>${lista(vivos)}<h4>Em breve</h4>${lista(breve)}</div>`);
      for (let i = 0; i < itens.length; i += 2) pags.push(soft(itens[i], i, true) + (itens[i + 1] ? soft(itens[i + 1], i + 1, true) : `<div class="rv-m un">${seu()}</div>`)); if (itens.length % 2 === 0) pags.push(seu()); }
    else { pags.push(`<div class="rv-ind"><h3 class="anton">Teste agora</h3><p>Já funcionam. Toque no nome para ir direto à página.</p>${lista(vivos)}</div>`, `<div class="rv-ind b"><h3 class="anton">Vem aí</h3><p>Estão quase prontos. Peça para ser avisado.</p>${lista(breve)}</div>`); itens.forEach((p, i) => pags.push(soft(p, i))); pags.push(seu()); if (pags.length % 2 === 0) pags.push('<div class="rv-seu"></div>'); }
    pags.push(fim());
  }
  const ult = () => (dupla ? pags.length / 2 : pags.length - 1);
  const E = (v) => (dupla ? (v === 0 ? -1 : 2 * v - 1) : -1), D = (v) => (dupla ? (v >= ult() ? -1 : 2 * v) : v); // página da esquerda e da direita
  const vistaDe = (pg) => (dupla ? Math.ceil((pg - 0) / 2) : pg - 1);
  function pagina(n, lado, base) { const d = document.createElement('div'); d.className = `rv-pg ${lado} ${base ? 'rv-base' : ''}`; d.style.cssText = `width:${W}px;height:${H}px;left:${lado === 'esq' || !dupla ? 0 : W}px`; d.innerHTML = pags[n] + (base ? '<div class="rv-som"></div>' : ''); return d; }
  const centro = (v) => (!dupla ? 0 : v === 0 ? -W / 2 : v === ult() ? W / 2 : 0);
  function parado() { // só as páginas abertas ficam na tela
    livro.replaceChildren(...[[E(vista), 'esq'], [D(vista), 'dir']].filter(([n]) => n >= 0 && n < pags.length).map(([n, l]) => pagina(n, l, true)));
    livro.style.transform = `translateX(${centro(vista)}px)`; bV.disabled = vista === 0; bP.disabled = vista === ult(); bP.textContent = vista === 0 ? abrir : 'Próxima';
    diz.textContent = vista === 0 ? 'Capa' : vista === ult() ? 'Contracapa' : dupla ? `Páginas ${E(vista)} e ${D(vista)}` : `Página ${vista + 1} de ${pags.length}`;
    if (vista && vista < ult() && dupla) diz.textContent = `Páginas ${E(vista)} e ${D(vista)}`;
    for (const v of [vista + 1, vista + 2, vista - 1]) for (const n of [E(v), D(v)]) if (pags[n]) (pags[n].match(/src="([^"]+)"/g) || []).forEach((s) => { new Image().src = s.slice(5, -1); });
  }
  function medir() {
    const larg = raiz.clientWidth, alt = Math.max(520, innerHeight), era = dupla, pgAtual = dupla ? D(vista) : vista; dupla = !!op.fixo || larg >= 760;
    W = dupla ? Math.min(504, larg / 2, (alt - 190) / 1.38) : Math.min(430, larg); W = Math.floor(W / NT) * NT; H = Math.round(dupla ? W * 1.38 : Math.max(692, Math.min(760, alt - 150))); if (!dupla && W < 340) H = Math.max(H, 730);
    if (gibi) { if (dupla) W = Math.floor(Math.max(380, Math.min(620, larg / 2, (alt - 110) / 1.4)) / NT) * NT; W = Math.min(W, Math.floor(larg / (dupla ? 2 : 1) / NT) * NT); H = Math.round(W * 1.4); }
    if (op.fixo) [W, H] = op.fixo; // tamanho certo, para gerar o PDF
    livro.style.width = (dupla ? 2 * W : W) + 'px'; livro.style.height = H + 'px'; raiz.style.setProperty('--w', W + 'px');
    if (era !== dupla || op.materias) { montar(); if (era === dupla) vista = Math.min(vista, ult()); else if (era !== undefined) vista = pgAtual <= 0 ? 0 : Math.min(ult(), 1); }
    parado();
  }

  /* ---------- a folha mole ---------- */
  const suave = (x) => x * x * (3 - 2 * x), lim = (x) => Math.max(0, Math.min(1, x));
  function folha(a, b) { // a < b: vira a folha que fica entre as duas vistas
    const e = E(a), d = D(b), fr = D(a), vs = dupla ? E(b) : -1, w = W / NT, L = document.createElement('div'), T = []; livro.replaceChildren();
    if (e >= 0) livro.append(pagina(e, 'esq', true)); if (d >= 0 && d < pags.length) livro.append(pagina(d, 'dir', true));
    const [sE, sD] = ['.esq .rv-som', '.dir .rv-som'].map((s) => livro.querySelector(s));
    L.className = 'rv-folha'; L.style.cssText = `width:${W}px;height:${H}px;left:${dupla ? W : 0}px`; const mF = pagina(fr, 'dir'), mV = vs >= 0 ? pagina(vs, 'esq') : null; let pai = L;
    for (let i = 0; i < NT; i++) {
      const t = document.createElement('div'); t.className = 'rv-t'; t.style.cssText = `width:${w}px;left:${i ? w : 0}px`;
      const f = document.createElement('div'), v = document.createElement('div'), cf = mF.cloneNode(true), so = [document.createElement('i'), document.createElement('i')]; f.className = 'rv-f'; v.className = 'rv-f v'; f.style.width = v.style.width = w + (i < NT - 1 ? 1 : 0) + 'px'; if (i < NT - 1) v.style.left = '0'; v.style.transformOrigin = w / 2 + 'px 50%';
      cf.style.left = -i * w + 'px'; f.append(cf, so[0]); if (mV) { const cv = mV.cloneNode(true); cv.style.left = -(W - (i + 1) * w) + 'px'; v.append(cv); } else v.style.background = '#ece7da'; v.append(so[1]);
      t.append(f, v); pai.append(t); pai = t; T.push({ t, so });
    }
    livro.append(L);
    return (p) => {
      const K = .85; let ant = 0; for (let i = 0; i < NT; i++) { const s = (i + .5) / NT, g = 180 * suave(lim(p * (1 + K) - K * (1 - s))); T[i].t.style.transform = `rotateY(${-(g - ant)}deg)`; const r = g * Math.PI / 180, q = Math.sin(r); const q2 = Math.sin(180 * suave(lim(p * (1 + K) - K * (1 - (i + 1.5) / NT))) * Math.PI / 180), q1 = i ? T[i - 1].q : q; T[i].q = q; const a0 = (q1 + q) / 2, a1 = (q + (i < NT - 1 ? q2 : q)) / 2, gr = (ang, k) => `linear-gradient(${ang}deg,rgba(0,0,0,${(a0 * k).toFixed(3)}),rgba(0,0,0,${(a1 * k).toFixed(3)}))`; T[i].so[0].style.background = gr(90, .42); T[i].so[1].style.background = gr(270, .3); ant = g; }
      const m = Math.sin(Math.PI * lim(p)); if (sD) { sD.style.opacity = m * .75; sD.style.background = `linear-gradient(90deg,rgba(0,0,0,.75),rgba(0,0,0,.25) ${30 + 50 * (1 - p)}%,transparent)`; } if (sE) { sE.style.opacity = lim(p * 2 - .6) * m * 1.2; sE.style.background = 'linear-gradient(270deg,rgba(0,0,0,.6),transparent 85%)'; }
      livro.style.transition = 'none'; livro.style.transform = `translateX(${centro(a) + (centro(b) - centro(a)) * suave(lim(p))}px)`;
    };
  }
  function soltar() { livro.style.transition = 'none'; parado(); requestAnimationFrame(() => { livro.style.transition = ''; }); }
  function correr(pinta, de, ate, ms, depois) { const t0 = performance.now(); const q = (n) => { const x = lim((n - t0) / ms), y = x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); onde = de + (ate - de) * y; pinta(onde); if (x < 1) requestAnimationFrame(q); else depois(); }; requestAnimationFrame(q); }
  function ir(v) { v = Math.max(0, Math.min(ult(), v)); if (anda || v === vista) return; const f = v > vista, a = Math.min(v, vista), b = Math.max(v, vista); if (calmo) { vista = v; return soltar(); }
    anda = true; const p = folha(a, b); p(f ? 0 : 1); correr(p, f ? 0 : 1, f ? 1 : 0, 950, () => { vista = v; anda = null; soltar(); }); }

  /* ---------- dedo e mouse puxam a folha ---------- */
  let pux = null, arrastou = 0;
  livro.addEventListener('pointerdown', (e) => { if (anda || e.button || e.target.closest('video')) return; pux = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp }; });
  addEventListener('pointermove', (e) => {
    if (!pux || e.pointerId !== pux.id) return; const dx = e.clientX - pux.x, dy = e.clientY - pux.y;
    if (!pux.p) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { pux = null; return; } if (Math.abs(dx) < 9) return; const v = vista + (dx < 0 ? 1 : -1); if (v < 0 || v > ult() || calmo) { if (calmo && v >= 0 && v <= ult()) ir(v); pux = null; return; } pux.f = dx < 0; pux.v = v; pux.p = folha(Math.min(v, vista), Math.max(v, vista)); anda = true; livro.classList.add('pega'); try { livro.setPointerCapture(e.pointerId); } catch {} }
    const k = lim((pux.f ? -dx : dx) / (dupla ? W * 1.5 : W * .95)); onde = pux.f ? k : 1 - k; pux.vel = (dx - (pux.ux || 0)) / Math.max(1, e.timeStamp - (pux.ut || pux.t)); pux.ux = dx; pux.ut = e.timeStamp; arrastou = Date.now(); const agora = pux; if (!agora.q) { agora.q = 1; requestAnimationFrame(() => { agora.q = 0; if (pux === agora) agora.p(onde); }); }
  });
  const larga = (e) => { if (!pux || e.pointerId !== pux.id) return; const q = pux; pux = null; livro.classList.remove('pega'); if (!q.p) return; const k = q.f ? onde : 1 - onde, vai = e.type !== 'pointercancel' && (k > .32 || (q.f ? -q.vel : q.vel) > .45), ate = vai === q.f ? 1 : 0; correr(q.p, onde, ate, 260 + 480 * Math.abs(ate - onde), () => { if (vai) vista = q.v; anda = null; soltar(); }); };
  addEventListener('pointerup', larga); addEventListener('pointercancel', larga);
  livro.addEventListener('dragstart', (e) => e.preventDefault());
  livro.addEventListener('click', (e) => {
    if (Date.now() - arrastou < 350) { e.preventDefault(); e.stopPropagation(); return; }
    const cv = e.target.closest('[data-conv]'); if (cv) { if (window.VeiguinhaAbre) window.VeiguinhaAbre(cv.dataset.conv); return; }
    const i = e.target.closest('[data-ir]'); if (i) return ir(vistaDe(+i.dataset.ir));
    const b = e.target.closest('.rv-play'); if (b) { const a = b.closest('article'), p = itens[a.dataset.i], v = document.createElement('video'); v.src = p.video + '.mp4'; v.poster = p.video + '.jpg'; v.controls = v.playsInline = v.autoplay = true; v.setAttribute('aria-label', p.videoLabel || 'Vídeo: ' + nome(p)[0]); a.classList.add('toca'); b.previousElementSibling.replaceWith(v); b.remove(); v.play().catch(() => {}); v.onended = () => { if (!anda) soltar(); }; return; }
    if (!e.target.closest('a,button,video') && (vista === 0 || vista === ult())) ir(vista ? vista - 1 : 1);
  }, true);
  raiz.querySelector('.rv-cmd').onclick = (e) => { const b = e.target.closest('[data-a]'); if (b) ir(vista + +b.dataset.a); };
  livro.onkeydown = (e) => { if (e.target.closest('video')) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); ir(vista + k); } };
  let lw = 0; const ro = new ResizeObserver(() => { if (raiz.clientWidth === lw || anda || !raiz.clientWidth) return; lw = raiz.clientWidth; medir(); }); ro.observe(raiz); lw = raiz.clientWidth; if (lw) medir();
  if (op.materias && document.fonts) document.fonts.load('40px Anton').then((l) => { if (l.length && !anda && !pux && raiz.clientWidth) medir(); }).catch(() => {}); // a letra do título muda a altura do texto
  // Ao chegar na tela, a capa levanta a ponta: mostra que dá para folhear
  if (!calmo && 'IntersectionObserver' in window) { const io = new IntersectionObserver((l) => { if (!l[0].isIntersecting) return; io.disconnect(); setTimeout(() => { if (anda || pux || vista || !W) return; anda = true; const p = folha(0, 1); correr(p, 0, .27, 650, () => correr(p, .27, 0, 650, () => { anda = null; soltar(); })); }, 500); }, { threshold: .55 }); io.observe(mesa); }
  return { ir, paginas: () => pags };
};
