// Jeitos de usar sem clicar: parar o ponteiro em cima (serve para mouse de cabeça e de olhos) e varredura com um botão só.
const ALVO = 'button:not(:disabled),input:not([type=hidden]):not([type=file]),textarea,label.bt,[data-alvo]';
const visivel = (e) => { if (!e.isConnected || e.closest('[hidden],[inert]')) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
const aciona = (e) => { if (e.matches('input,textarea') && !['checkbox', 'radio', 'range'].includes(e.type)) { e.focus(); const n = e.value?.length; try { e.setSelectionRange(n, n); } catch {} } else e.click(); };
export class Parado { // clique ao parar
  constructor() { this.on = false; this.ms = 1200; this.pausa = false; this.anel = document.getElementById('anel'); this.x = this.y = -1; this.alvo = null; this.t0 = 0; addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; this.x = e.clientX; this.y = e.clientY; this.mexeu = true; }, { passive: true }); document.addEventListener('pointerleave', () => { this.x = -1; }); const f = () => { this.passo(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  passo() {
    const a = this.anel; if (!this.on || this.x < 0) { a.hidden = true; this.alvo = null; return; }
    let e = document.elementFromPoint(this.x, this.y)?.closest(ALVO); if (e && this.pausa && !e.dataset.pausa) e = null;
    if (e !== this.alvo) { this.alvo = e; this.t0 = performance.now(); this.feito = false; } if (!e || (this.feito && !e.dataset.repete)) { a.hidden = true; return; }
    if (this.feito) { if (performance.now() - this.t0 < 350) { a.hidden = true; return; } }
    const p = Math.min(1, (performance.now() - this.t0 - (this.feito ? 350 : 150)) / this.ms); if (p <= 0) { a.hidden = true; return; } a.hidden = false; a.style.transform = `translate(${this.x}px,${this.y}px)`; a.style.setProperty('--p', p); if (p >= 1) { a.hidden = true; this.feito = true; this.t0 = performance.now(); aciona(e); }
  }
}
export class Varredura { // um botão só: acende grupo por grupo, depois item por item
  constructor(op = {}) { this.on = false; this.ms = 1400; this.op = op; this.nivel = 0; this.i = -1; this.volta = 0; const vai = (e) => { if (!this.on) return; if (e.type === 'keydown' && !['Space', 'Enter', 'NumpadEnter', 'F8'].includes(e.code)) return; if (e.type === 'click' && !e.isTrusted) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && e.repeat) return; if (e.type !== 'pointerdown' && e.type !== 'keyup') this.escolhe(); }; for (const t of ['keydown', 'keyup', 'click', 'pointerdown']) addEventListener(t, vai, true); }
  liga(on, ms) { this.ms = ms || this.ms; clearInterval(this.z); this.limpa(); this.on = on; this.nivel = 0; this.i = -1; if (on) { document.activeElement?.blur?.(); this.z = setInterval(() => this.anda(), this.ms); this.anda(); } }
  limpa() { document.querySelectorAll('.luz,.luzg').forEach((e) => e.classList.remove('luz', 'luzg')); }
  raiz() { return [...document.querySelectorAll('[data-camada]')].filter(visivel).at(-1) || document.body; }
  grupos() { const r = this.raiz(); return [...r.querySelectorAll('[data-g]')].filter((g) => visivel(g) && !g.querySelector(':scope [data-g]') && this.itens(g).length && this.raiz().contains(g)); }
  itens(g) { return [...g.querySelectorAll(ALVO)].filter((e) => visivel(e) && !e.dataset.fora); }
  anda() {
    this.limpa(); if (this.nivel && !visivel(this.g)) this.nivel = 0; let l = this.nivel ? this.itens(this.g) : this.grupos(); if (this.nivel && !l.length) { this.nivel = 0; l = this.grupos(); } if (!l.length) return; this.i++;
    if (this.i >= l.length) { this.i = 0; if (this.nivel && ++this.volta >= 2) { this.nivel = 0; this.i = -1; return this.anda(); } } const e = l[this.i]; this.e = e; e.classList.add(this.nivel ? 'luz' : 'luzg'); e.scrollIntoView({ block: 'nearest' }); this.op.passou?.(e, this.nivel);
  }
  escolhe() { clearInterval(this.z); this.z = setInterval(() => this.anda(), this.ms); if (!this.e || !visivel(this.e)) return this.anda(); if (!this.nivel) { const n = this.itens(this.e); if (n.length === 1) { const e = n[0]; this.i = -1; aciona(e); return this.depois(); } this.g = this.e; this.nivel = 1; this.i = -1; this.volta = 0; return this.anda(); } const e = this.e, fica = e.closest('[data-fica]'); aciona(e); if (fica && visivel(fica)) { this.i = -1; this.volta = 0; } else { this.nivel = 0; this.i = -1; } this.depois(); }
  depois() { this.limpa(); this.e = null; setTimeout(() => this.on && !this.e && this.anda(), 250); }
}
// Teclado na tela, com as letras em ordem de uso ou como no teclado comum
const T = { abc: ['a e o s r i', 'd m n t u c', 'l p v h g q', 'b f z j x k', 'w y ç ã é á', 'ê í ó ô õ ú'], qwerty: ['q w e r t y u i o p', 'a s d f g h j k l ç', 'z x c v b n m , . ?', 'á ã é ê í ó ô õ ú !'], num: ['1 2 3 4 5', '6 7 8 9 0', '. , : / -', '@ _ + ( )', '? ! " % $'] };
export function teclado(raiz, op) {
  let modo = op.modo || 'abc', nums = false, maius = false; const pinta = () => {
    const l = T[nums ? 'num' : modo].map((r) => { const d = document.createElement('div'); d.className = 'tl'; d.dataset.g = ''; d.dataset.fica = ''; for (const k of r.split(' ')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.repete = ''; b.textContent = maius ? k.toUpperCase() : k; b.onclick = () => { op.poe(maius ? k.toUpperCase() : k); if (maius) { maius = false; pinta(); } }; d.append(b); } return d; });
    const d = document.createElement('div'); d.className = 'tl u'; d.dataset.g = ''; const bt = (t, f, c = '', rep) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = c; if (rep) b.dataset.repete = ''; b.onclick = f; d.append(b); }; bt(maius ? 'Minúscula' : 'Maiúscula', () => { maius = !maius; pinta(); }); bt(nums ? 'Letras' : '123', () => { nums = !nums; pinta(); }); bt('Espaço', () => op.poe(' '), 'esp'); bt('Apagar', () => op.apaga(), '', true); raiz.replaceChildren(...l, d); raiz.className = 'tec ' + (nums ? 'num' : modo); };
  raiz.addEventListener('pointerdown', (e) => e.preventDefault()); pinta(); return { modo(m) { modo = m; pinta(); } };
}
