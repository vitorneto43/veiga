// Vitrine: os andares entram girando, e o toque abre a tela cheia. Lá, para os lados troca o software; para cima e para baixo, o andar.
(() => {
  'use strict'; const raiz = document.querySelector('.vt'); if (!raiz || !window.VEIGA_LISTA) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, leve = !!navigator.connection?.saveData, largo = matchMedia('(min-width:900px)');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const dados = Object.fromEntries(window.VEIGA_LISTA.map((p) => [p.title.split(' • ')[0], p]));
  const andares = [...raiz.querySelectorAll('.vt-a')].map((a) => ({ nome: a.querySelector('h3').textContent, fila: a.querySelector('.vt-r'), itens: [...a.querySelectorAll('.vt-r a')].filter((c) => dados[c.dataset.soft]) })).filter((a) => a.itens.length);

  /* ---------- o andar gira quando aparece ---------- */
  if (!calmo && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((l) => l.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target); const f = e.target, max = f.scrollWidth - f.clientWidth; if (max < 40 || f.scrollLeft > 4) return;
      let vivo = true; const t0 = performance.now(), para = () => { vivo = false; f.classList.remove('gira'); }; ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((v) => f.addEventListener(v, para, { once: true, passive: true }));
      f.classList.add('gira'); f.scrollLeft = max; const passo = (t) => { if (!vivo) return; const x = Math.max(0, Math.min(1, (t - t0) / 1300)); f.scrollLeft = max * (1 - x) ** 3; x < 1 ? requestAnimationFrame(passo) : para(); }; requestAnimationFrame(passo);
    }), { threshold: .35 }); andares.forEach((a) => io.observe(a.fila));
  }
  /* ---------- no computador, o vídeo toca sem som ao passar o mouse ---------- */
  const filme = (p) => { const v = document.createElement('video'); v.src = '/' + p.video + '.mp4'; v.poster = '/' + p.video + '.jpg'; v.muted = v.loop = v.playsInline = true; v.setAttribute('aria-label', p.videoLabel || 'Vídeo: ' + p.title.split(' • ')[0]); return v; };
  if (!calmo && !leve) andares.forEach((a) => a.itens.forEach((c) => { let t, v; c.addEventListener('pointerenter', (e) => { const p = dados[c.dataset.soft]; if (e.pointerType !== 'mouse' || !largo.matches || !p.video) return; t = setTimeout(() => { v = filme(p); v.style.objectPosition = c.querySelector('img').style.objectPosition; c.querySelector('img').after(v); v.play().catch(() => {}); }, 350); }); c.addEventListener('pointerleave', () => { clearTimeout(t); v?.remove(); v = null; }); }));

  /* ---------- tela cheia ---------- */
  const d = el('dialog', 'vd'), seta = (r) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" transform="rotate(${r} 12 12)"/></svg>`; let y = 0, x = 0, vd = null, ocupado = false, volta = null;
  document.body.append(d); d.setAttribute('aria-label', 'Vitrine de softwares');
  const n = () => andares.length, item = () => andares[y].itens[x];
  function tela() {
    const c = item(), nome = c.dataset.soft, p = dados[nome], v = el('div', 'vd-v'), m = el('div', 'vd-m'), tx = el('div', 'vd-c'), b = el('div', 'vd-b'), nav = el('div', 'vd-n'), h = el('div', 'vd-h'), som = el('button', 'vd-s', 'Ligar o som'), fecha = el('button', 'vd-x', 'Fechar'); d.dataset.soft = nome; vd = null;
    const im = el('img'); im.src = c.querySelector('img').src; im.alt = ''; im.draggable = false; m.append(im);
    if (p.video) { vd = filme(p); if (!calmo && !leve) { m.append(vd); vd.play().catch(() => {}); } else som.textContent = 'Ver o vídeo'; }
    som.type = fecha.type = 'button'; som.hidden = !p.video; som.onclick = () => { if (!vd.isConnected) m.append(vd); if (vd.muted || vd.paused) { vd.pause(); vd.muted = false; vd.currentTime = 0; vd.play().catch(() => {}); som.textContent = 'Tirar o som'; } else { vd.muted = true; som.textContent = 'Ligar o som'; } };
    fecha.onclick = () => d.close(); h.append(el('p', '', andares[y].nome), som, fecha);
    const liga = (t, u) => { const a = el('a', '', t); a.href = u; if (new URL(u, location.href).origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; } b.append(a); };
    if (p.pago) { const r = el('button', 'vt-resp', 'Responder'); r.type = 'button'; r.onclick = () => { d.close(); window.VeiguinhaAbre?.(nome); }; b.append(r); liga('Abrir o site', p.link); }
    else if (p.live) liga(p.botao || 'Testar agora', p.link);
    else { liga('Quero ser avisado', window.VEIGA_ZAP + encodeURIComponent(nome + ' (quero ser avisado do lançamento)')); if (p.showSite) liga('Conhecer o site', p.link); }
    if (new URL(p.link || '/', location.href).pathname !== c.pathname || !p.live) liga('Saber mais', c.href);
    const outro = (dy) => andares[(y + dy + n()) % n()].nome, bot = (rot, lab, dx, dy) => { const k = el('button'); k.type = 'button'; k.innerHTML = seta(rot); k.setAttribute('aria-label', lab); k.onclick = () => ir(dx, dy); nav.append(k); };
    bot(180, 'Software anterior', -1, 0); bot(-90, 'Andar de cima: ' + outro(-1), 0, -1); bot(90, 'Andar de baixo: ' + outro(1), 0, 1); bot(0, 'Próximo software', 1, 0);
    tx.append(el('h2', '', nome), el('p', 'vd-q', c.querySelector('.vt-t span').textContent)); if (!p.live) tx.append(el('p', '', (p.soonLabel || 'Em breve').replace(/^[^\p{L}]+/u, ''))); else if (p.selo) tx.append(el('p', '', p.selo)); tx.append(el('p', 'vd-d', p.desc), b, nav);
    v.append(m, h, tx); return v;
  }
  function ir(dx, dy) {
    if (ocupado) return; const velha = d.firstElementChild, foco = document.activeElement?.getAttribute?.('aria-label') && [...d.querySelectorAll('.vd-n button')].indexOf(document.activeElement); vd?.pause();
    if (dy) { y = (y + dy + n()) % n(); } else x = (x + dx + andares[y].itens.length) % andares[y].itens.length;
    const nova = tela(); d.append(nova); conta(); const fim = () => { velha.remove(); nova.style.transform = ''; ocupado = false; if (foco >= 0 && foco !== false) nova.querySelectorAll('.vd-n button')[foco]?.focus({ preventScroll: true }); };
    if (calmo || !nova.animate) return fim(); ocupado = true; const o = { duration: 330, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
    velha.animate([{ transform: velha.style.transform || 'none' }, { transform: `translate(${-dx * 100}%,${-dy * 100}%)` }], o); const a = nova.animate([{ transform: `translate(${dx * 100}%,${dy * 100}%)` }, { transform: 'none' }], o); a.onfinish = () => { a.cancel(); fim(); };
  }
  const conta = () => { window.VeigaConta?.('cartao', item().dataset.soft); window.VeigaViu?.(item().dataset.soft); };
  raiz.addEventListener('click', (e) => { const c = e.target.closest('.vt-r a'); if (!c || !dados[c.dataset.soft] || e.ctrlKey || e.metaKey || e.shiftKey || !d.showModal) return; e.preventDefault(); y = andares.findIndex((a) => a.itens.includes(c)); x = andares[y].itens.indexOf(c); volta = c; d.replaceChildren(tela()); d.showModal(); document.documentElement.style.overflow = 'hidden'; conta(); });
  d.addEventListener('close', () => { vd?.pause(); vd = null; d.replaceChildren(); ocupado = false; document.documentElement.style.overflow = ''; const c = item(); c.closest('.vt-a').scrollIntoView({ block: 'nearest' }); const f = andares[y].fila, l = c.parentElement; f.scrollLeft = l.offsetLeft - f.offsetLeft - (f.clientWidth - l.offsetWidth) / 2; (c || volta).focus({ preventScroll: true }); });
  d.addEventListener('keydown', (e) => { const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (k) { e.preventDefault(); ir(...k); } });
  let p0 = null; // dedo: a tela acompanha e troca ao soltar
  d.addEventListener('touchstart', (e) => { p0 = e.touches.length === 1 && !ocupado ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  d.addEventListener('touchmove', (e) => { if (!p0) return; const a = e.touches[0].clientX - p0.x, b = e.touches[0].clientY - p0.y; if (!p0.eixo && Math.hypot(a, b) > 10) p0.eixo = Math.abs(a) > Math.abs(b) ? 'x' : 'y'; if (p0.eixo) { p0.d = p0.eixo === 'x' ? a : b; if (!calmo) d.firstElementChild.style.transform = p0.eixo === 'x' ? `translateX(${a * .5}px)` : `translateY(${b * .5}px)`; } }, { passive: true });
  const solta = (e) => { const q = p0; p0 = null; if (!q?.eixo) return; if (e.type === 'touchend' && Math.abs(q.d) > 48) { const s = q.d < 0 ? 1 : -1; q.eixo === 'x' ? ir(s, 0) : ir(0, s); } else d.firstElementChild.style.transform = ''; };
  d.addEventListener('touchend', solta); d.addEventListener('touchcancel', solta);
})();
