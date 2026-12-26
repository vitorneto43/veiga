import * as V from './visao.js?v=2';
import * as Boneco from './boneco.js?v=2';
import { Chamada, novaSala } from './chamada.js?v=6';
const VERSAO = 13;
fetch('versao.txt?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.text()).then((t) => { const n = parseInt(t, 10); if (n > VERSAO && !location.search.includes('n=' + n)) location.replace(location.pathname + '?n=' + n + location.hash); }).catch(() => {});
const $ = (i) => document.getElementById(i), E = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f); return e; };
const v = $('v'), c = $('c'), g = c.getContext('2d'), N = 238, LADO = ['a', 'b'];
const LINGUAS = [['libras', 'Libras (Brasil)'], ['asl', 'Americana'], ['lsm', 'Mexicana'], ['lsa', 'Argentina'], ['lse', 'Espanhola'], ['lgp', 'Portuguesa'], ['lsf', 'Francesa'], ['bsl', 'Britânica'], ['lis', 'Italiana'], ['dgs', 'Alemã'], ['isl', 'Indiana'], ['jsl', 'Japonesa'], ['outra', 'Outra']];
let nomes = [], porNome = {}, ls = 'libras', lf = 'pt-BR', ens = [], olhos = null, modo = null, duas = true, frente = true, fluxo = null, voz = true, gravando = null, prova = null, passo = 0, tempoAv, conv = 0, filaN = 0;
const le = (k, d) => { try { return JSON.parse(localStorage['csl-' + k]) ?? d; } catch { return d; } }, poe = (k, x) => { try { localStorage['csl-' + k] = JSON.stringify(x); } catch {} };
const avisa = (t, ms = 4500) => { $('av').textContent = t; $('av').hidden = false; clearTimeout(tempoAv); tempoAv = setTimeout(() => $('av').hidden = true, ms); };
const est = (t) => { $('est').textContent = t || ''; };
const mostra = (w) => { const n = porNome[w]; return n ? n[lf === 'pt-BR' ? 1 : 2] : w; };

/* ---------- guardado no aparelho ---------- */
const banco = new Promise((k, n) => { const r = indexedDB.open('csl', 1); r.onupgradeneeded = () => r.result.createObjectStore('sinais', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => k(r.result); r.onerror = () => n(r.error); }).catch(() => null);
let memoria = [], idM = 1; const db = async (f, m = 'readwrite') => { const b = await banco; if (!b) return null; return new Promise((k, n) => { const t = b.transaction('sinais', m), r = f(t.objectStore('sinais')); t.oncomplete = () => k(r.result); t.onerror = () => n(t.error); }); };
const todos = async () => (await db((s) => s.getAll(), 'readonly')) ?? memoria;
const junta = async (x) => { const r = await db((s) => s.add(x)); if (r === null) memoria.push({ ...x, id: idM++ }); return r; };
const tira = async (id) => { await db((s) => s.delete(id)); memoria = memoria.filter((x) => x.id !== id); };
async function recarrega() { ens = (await todos()).filter((x) => x.lingua === ls); w.postMessage({ tipo: 'ajusta', usaRede: ls === 'asl', usaLibras: ls === 'libras', ensinados: ens.map((x) => ({ palavra: x.palavra, e: x.e })) }); pintaEns(); }

/* ---------- trabalhador ---------- */
const w = new Worker('trabalho.js?v=2', { type: 'module' }), esperas = new Map(); let idA = 0; let motorOk; const motor = new Promise((k) => motorOk = k);
w.onmessage = ({ data: m }) => {
  if (m.tipo === 'pronto') motorOk(true); else if (m.tipo === 'erro') { motorOk(false); avisa('O tradutor não carregou. Confira a internet e abra a página de novo.', 9000); }
  else if (m.tipo === 'aprendeu' || m.tipo === 'fechou') { esperas.get(m.id)?.(m); esperas.delete(m.id); } else if (m.tipo === 'semlibras') avisa('Os sinais de Libras não carregaram. Confira a internet e abra a página de novo.', 9000); else if (m.tipo === 'fila') filaN = m.n; else if (m.tipo === 'frase') chegou(m);
}; w.onerror = () => { motorOk(false); avisa('Este navegador não consegue rodar o tradutor. Tente no Chrome ou no Safari atualizado.', 9000); };
const pede = (m) => new Promise((k) => { const id = ++idA; esperas.set(id, k); w.postMessage({ ...m, id }); });

/* ---------- câmera e vídeo ---------- */
let solta = false; function destrava() { if (solta || !window.speechSynthesis) return; solta = true; try { const u = new SpeechSynthesisUtterance('.'); u.volume = 0; u.lang = lf; speechSynthesis.speak(u); } catch {} }
let abrindo; const abreOlhos = () => abrindo ??= V.abre((t) => { if (!olhos && !$('est').dataset.fixo) est(t + '. Só demora na primeira vez.'); }).then(() => { olhos = true; }).catch((e) => { abrindo = null; throw e; });
async function prepara() {
  est('Abrindo o tradutor'); $('ini').hidden = true; 
  if (!olhos) { try { await abreOlhos(); } catch (e) { console.error(e); est(''); $('ini').hidden = false; avisa('Não consegui baixar o leitor de mãos. Confira a internet e tente de novo.', 8000); return false; } }
  if (!await motor) return false; await V.gente(duas && !liga ? 2 : 1); return true;
}
const medida = () => { c.width = v.videoWidth; c.height = v.videoHeight; };
async function camera() {
  if (!navigator.mediaDevices?.getUserMedia) return avisa('Este navegador não abre a câmera. Tente no Chrome ou no Safari.');
  const pedeMic = liga && !micPedido, cfg = (a) => ({ audio: a, video: { facingMode: frente ? 'user' : 'environment', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
  try { if (pedeMic) { micPedido = true; try { fluxo = await navigator.mediaDevices.getUserMedia(cfg(true)); for (const t of fluxo.getAudioTracks()) { t.stop(); fluxo.removeTrack(t); } micOk = true; } catch { micOk = false; fluxo = await navigator.mediaDevices.getUserMedia(cfg(false)); } } else fluxo = await navigator.mediaDevices.getUserMedia(cfg(false)); }
  catch (e) { $('ini').hidden = false; est(''); return avisa(e.name === 'NotAllowedError' ? 'A câmera está bloqueada. Permita nas configurações do navegador e tente de novo.' : 'Não consegui abrir a câmera.', 7000); }
  v.src = ''; v.srcObject = fluxo; v.muted = true; await v.play(); $('palco').classList.toggle('esp', frente); $('meu').classList.toggle('esp', frente); // na chamada, primeiro liga os dois aparelhos e só depois abre o leitor de mãos, que pesa em celular fraco
  if (liga && !criei && !olhos) { const k = liga, t0 = Date.now(); while (liga === k && !k.ligado && Date.now() - t0 < 20000) await new Promise((f) => setTimeout(f, 200)); if (liga !== k) return; await new Promise((f) => setTimeout(f, 800)); if (liga !== k) return; }
  if (!await prepara()) { if (!liga) return para(); modo = 'camera'; est(''); avisa('Os sinais não abriram neste aparelho, mas a fala e a escrita funcionam.', 8000); return; } medida(); modo = 'camera'; $('ctl').hidden = false; $('bVira').hidden = $('bGente').hidden = false; w.postMessage({ tipo: 'zera', asp: v.videoWidth / v.videoHeight }); V.esquece(); est(''); const eu = ++passo; let ult = -1, livre = 0;
  const laco = () => { if (eu !== passo) return; const h = performance.now(); if (v.readyState >= 2 && v.currentTime !== ult && h >= livre && !(liga && !liga.ligado)) { ult = v.currentTime; quadro(h); if (liga) { const d = performance.now() - h; livre = d > 45 ? h + d * 1.2 : 0; } } requestAnimationFrame(laco); }; laco();
}
function para() { passo++; modo = null; fluxo?.getTracks().forEach((t) => t.stop()); fluxo = null; v.pause(); v.srcObject = null; v.removeAttribute('src'); v.load(); v.controls = false; $('fimV').hidden = true; g.clearRect(0, 0, c.width, c.height); $('ctl').hidden = true; $('ini').hidden = false; $('palco').classList.remove('esp'); est(''); legenda(0); legenda(1); if (gravando) { gravando.fim?.(null); gravando = null; } w.postMessage({ tipo: 'zera' }); }
function quadro(t) {
  let r; try { r = V.olha(v, v.videoWidth, v.videoHeight); } catch (e) { console.error(e); return []; }
  desenha(g, r, c.width, c.height);
  if (gravando) { if (gravando.q) { const x = r.filter((z) => z.p.some((a) => a === a)).sort((a, b) => maos(b.p) - maos(a.p))[0]; if (x) gravando.q.push({ t, p: x.p, repouso: x.repouso }); } }
  else if (modo !== 'camera' || filaN < 40) for (const x of r) w.postMessage({ tipo: 'quadro', quem: x.quem, t, p: x.p, repouso: x.repouso });
  if (modo === 'camera' && !liga) { if (!r.length) est('Não estou vendo ninguém'); else if (filaN > 30) est('Aparelho lento: faça uma pausa entre as frases'); else est(''); }
  return r;
}
const maos = (p) => (p[80] === p[80] ? 1 : 0) + (p[122] === p[122] ? 1 : 0);
const COR = ['#5b8bff', '#ff5fa2'];
function desenha(g, r, W, H) {
  g.clearRect(0, 0, W, H); const e = Math.max(2, W / 220); for (const { quem, p } of r) { g.strokeStyle = g.fillStyle = COR[quem]; g.lineWidth = e; g.lineCap = 'round'; for (const b of [40, 61]) { if (p[b * 2] !== p[b * 2]) continue; g.beginPath(); for (const [i, j] of V.OSSOS) { g.moveTo(p[(b + i) * 2] * W, p[(b + i) * 2 + 1] * H); g.lineTo(p[(b + j) * 2] * W, p[(b + j) * 2 + 1] * H); } g.stroke(); } }
}
// O vídeo toca e é lido ao mesmo tempo. No fim, dá para ver de novo com a legenda e a voz no lugar certo.
let arquivo = null, leu = 0; const quadroNovo = (f) => v.requestVideoFrameCallback ? v.requestVideoFrameCallback((_, m) => f(m.mediaTime)) : requestAnimationFrame(() => f(v.currentTime));
async function video(f) {
  if (arquivo) URL.revokeObjectURL(arquivo); v.srcObject = null; v.src = arquivo = URL.createObjectURL(f); v.muted = true; v.loop = false; $('ini').hidden = true; $('fimV').hidden = true; $('palco').classList.remove('esp');
  try { await new Promise((k, n) => { v.onloadeddata = k; v.onerror = n; v.load(); }); } catch { para(); return avisa('Não consegui abrir este vídeo. Tente em MP4.'); }
  if (!await prepara()) return para(); medida(); modo = 'video'; $('ctl').hidden = false; $('bVira').hidden = $('bGente').hidden = true; w.postMessage({ tipo: 'zera', asp: v.videoWidth / v.videoHeight }); V.esquece(); linhas = []; leu = 0; const eu = ++passo; let vi = 0, ult = -1, custo = 0, n = 0, lento = false;
  est('Lendo o vídeo'); v.playbackRate = .5; v.currentTime = 0;
  await new Promise((fim) => {
    const z = setInterval(() => { if (eu !== passo || v.ended || lento) { clearInterval(z); fim(); } }, 150);
    const vai = (t) => { if (eu !== passo) return; if (t !== ult && t >= ult) { ult = t; const a = performance.now(); if (quadro(t * 1000).length) vi++; custo = custo ? custo * .85 + (performance.now() - a) * .15 : performance.now() - a; // aparelho lento: o vídeo anda mais devagar, para não perder sinais
      if (++n === 5 && custo > 120) { lento = true; v.pause(); return; } if (n % 8 === 0) { const q = Math.max(.25, Math.min(1, 1000 / (custo + 8) / 16)); if (Math.abs(q - v.playbackRate) > .08) v.playbackRate = q; } } if (!v.ended) quadroNovo(vai); };
    quadroNovo(vai); v.play().catch(() => { avisa('Toque no vídeo para começar.', 9000); v.controls = true; });
  });
  // aparelho muito lento: para em cada quadro e espera a leitura
  if (lento && eu === passo) { w.postMessage({ tipo: 'zera', asp: v.videoWidth / v.videoHeight }); V.esquece(); const D = v.duration; for (let t = 0; t < D; t += 1 / 12) { await new Promise((k) => { const z = setTimeout(k, 3000); v.onseeked = () => { clearTimeout(z); k(); }; v.currentTime = t; }); if (eu !== passo) return; if (quadro(t * 1000).length) vi++; est('Lendo o vídeo: ' + Math.round(100 * t / D) + '%. Aparelho lento, demora um pouco'); } v.onseeked = null; }
  if (eu !== passo) return; await pede({ tipo: 'fecha', t: (v.duration || ult) * 1000 }); if (eu !== passo) return; g.clearRect(0, 0, c.width, c.height); legenda(0); legenda(1); linhas.sort((a, b) => a.de - b.de);
  est(''); $('fimT').textContent = linhas.length ? linhas.map((x) => x.txt).join('. ') : !vi ? 'Não encontrei ninguém neste vídeo.' : leu ? 'Não tive certeza dos sinais. Veja os palpites.' : 'Vi a pessoa, mas não reconheci nenhum sinal que eu sei.'; $('bOuve').hidden = !linhas.length; $('bPal').hidden = !leu; $('fimV').hidden = false; v.playbackRate = 1;
}
function deNovo() {
  const l = linhas, eu = ++passo, dito = new Set(); $('fimV').hidden = true; est(''); try { speechSynthesis.cancel(); } catch {} v.playbackRate = 1; v.currentTime = 0;
  const laco = () => { if (eu !== passo) return; const t = v.currentTime * 1000; for (const q of [0, 1]) { const x = l.filter((x) => x.quem === q && t >= x.de && t < x.ate + 1800).pop(); legenda(q, x?.txt, true); } for (const x of l) if (t >= x.ate - 60 && !dito.has(x)) { dito.add(x); diz(x.txt, x.quem); } if (v.ended) { for (const x of l) if (!dito.has(x)) diz(x.txt, x.quem); legenda(0); legenda(1); $('fimV').hidden = false; return; } requestAnimationFrame(laco); };
  v.play().then(() => laco()).catch(() => { $('fimV').hidden = false; });
}
let linhas = [];
const apaga = [0, 0]; function legenda(q, t, fica) { const e = $('l' + q); if (!t) { e.hidden = true; return; } e.textContent = t; e.hidden = false; e.classList.toggle('so', $('l' + (1 - q)).hidden); clearTimeout(apaga[q]); if (!fica) apaga[q] = setTimeout(() => e.hidden = true, 6000); }

/* ---------- chegou uma frase ---------- */
const ultimaF = {};
function chegou(m) {
  const t = m.sinais.map((x) => mostra(x.palavra)).join(' ');
  if (!m.fim) { if (modo === 'camera' && t) { legenda(m.quem, t + '…'); if (liga) liga.diz({ t: 'parte', x: t }); } return; }
  if (prova) { corrige(m); return; }
  if (t && ultimaF[m.quem]?.t === t && m.sinais.length === 1 && m.t - m.T * 1000 / 30 - ultimaF[m.quem].fim < 1700) return; ultimaF[m.quem] = { t, fim: m.t };
  if (!t) { if (m.palpites || (liga && m.T >= 14)) palpite({ ...m, palpites: m.palpites || [] }); else if (modo === 'camera' && m.T > 30) legenda(m.quem, 'Não entendi'); return; }
  if (liga) { legenda(0, t); if (liga.ligado) { envia(t, 'sinais'); souDe('sinais'); } return; }
  const dur = m.T * 1000 / 30; if (modo === 'video') linhas.push({ quem: m.quem, txt: t, de: m.t - dur, ate: m.t }); legenda(m.quem, t);
  balao(m.quem, m.sinais); diz(t, m.quem);
}
// não teve certeza: mostra os mais parecidos. Quem toca no certo ensina o aparelho
function palpite(m) {
  if (liga) return palpiteL(m);
  leu++; if (modo === 'camera') { $('conv').querySelector('li.pal')?.remove(); legenda(m.quem, 'Não tenho certeza'); } else if ($('conv').querySelectorAll('li.pal').length > 5) return;
  const li = E('li', { className: 'pal ' + LADO[m.quem] }), p = E('div', { className: 'w' }), dur = m.T * 1000 / 30, ins = modo === 'video', x = { L: m.tudo };
  const certo = async (t, b) => { li.className = LADO[m.quem]; li.firstChild.textContent = m.quem ? 'Pessoa da direita' : 'Pessoa da esquerda'; p.replaceChildren(E('span', { textContent: t })); diz(t, m.quem); if (ins) { linhas.push({ quem: m.quem, txt: t, de: m.t - dur, ate: m.t }); linhas.sort((a, b) => a.de - b.de); $('fimT').textContent = linhas.map((x) => x.txt).join('. '); $('bOuve').hidden = false; } };
  for (const t of m.palpites) { const b = E('button', { type: 'button', textContent: t }); b.onclick = async () => { await certo(t); await aprende(t, m.tudo); }; p.append(b); }
  const o = E('button', { type: 'button', textContent: 'Outro', className: 'du' }); o.onclick = () => corrigir(o, x, certo); p.append(o); li.append(E('small', { textContent: 'Não tenho certeza. Foi um destes? Toque para ensinar.' }), p); poeLi(li);
}
function balao(q, s) {
  const p = E('div', { className: 'w' }); for (const x of s) { const b = E('button', { type: 'button', textContent: mostra(x.palavra), className: x.certeza < .55 ? 'du' : '', title: 'Corrigir' }); b.onclick = () => corrigir(b, x); p.append(b); }
  poeLi(E('li', { className: LADO[q] }, E('small', { textContent: q ? 'Pessoa da direita' : 'Pessoa da esquerda' }), p));
}
function poeLi(l) { $('conv').querySelector('.vazio')?.remove(); $('conv').prepend(l); while ($('conv').children.length > 80) $('conv').lastChild.remove(); conv++; }
function corrigir(b, x, certo) {
  const li = b.closest('li'); li.querySelector('form')?.remove(); const i = E('input', { placeholder: 'O que era?', maxLength: 40, ariaLabel: 'Palavra certa' }), f = E('form', {}, i, E('button', { textContent: 'Ensinar' })); li.append(f); i.focus();
  f.onsubmit = async (e) => { e.preventDefault(); const p = i.value.trim().toLowerCase(); if (!p) return; await aprende(p, x.L); if (certo) certo(p); else { b.textContent = p; b.className = ''; } f.remove(); avisa('Aprendi: “' + p + '”.'); };
}
let vozes = []; const lv = () => { vozes = window.speechSynthesis?.getVoices() || []; }; lv(); window.speechSynthesis?.addEventListener?.('voiceschanged', lv);
const RUINS = /eddy|reed|rocko|grandma|grandpa|flo\b|sandy|shelley/i; let mudo = false;
function diz(t, q, tenta = 0) {
  if (!voz || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t), l = vozes.filter((x) => x.lang.replace('_', '-').startsWith(lf.slice(0, 2)) && !RUINS.test(x.name)), z = l.filter((x) => x.lang.replace('_', '-') === lf), k = z.length ? z : l; u.lang = lf; if (k.length && !tenta) u.voice = k[q % k.length]; u.pitch = q ? 1.25 : .9; let foi = false; u.onstart = () => { foi = true; };
  try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch { return; }
  setTimeout(() => { if (foi || speechSynthesis.speaking && tenta === 0 && speechSynthesis.pending) return; if (!tenta) { speechSynthesis.cancel(); diz(t, q, 1); } else if (!mudo) { mudo = true; avisa('A voz não saiu. Aumente o volume e toque em Ouvir.', 7000); } }, 3000);
}

/* ---------- ensinar ---------- */
const cod = (L) => { const a = new Int16Array(L.length); for (let i = 0; i < L.length; i++) a[i] = L[i] === L[i] ? Math.max(-32767, Math.min(32767, Math.round(L[i] * 10000))) : -32768; return a; }, dec = (a) => Float32Array.from(a, (x) => x === -32768 ? NaN : x / 10000);
async function aprende(palavra, L) { const { e } = await pede({ tipo: 'aprende', L }); await junta({ lingua: ls, palavra, e, clipe: cod(L), quando: Date.now() }); await recarrega(); }
function regular(q) { const T = Math.max(2, Math.round((q.at(-1).t - q[0].t) * .03) + 1), r = new Float32Array(T * N); let a = 0; for (let i = 0; i < T; i++) { const t = q[0].t + i / .03; while (a < q.length - 2 && q[a + 1].t <= t) a++; const A = q[a], B = q[a + 1], f = Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t || 1))); for (let j = 0; j < N; j++) { const x = A.p[j], y = B.p[j]; r[i * N + j] = x === x && y === y ? x + (y - x) * f : (f < .5 ? x : y); } } return r; }
async function grava(palavra) {
  if (modo !== 'camera') { await camera(); if (modo !== 'camera') return; } $('palco').scrollIntoView({ block: 'center' }); const eu = passo; gravando = {}; $('conta').hidden = false;
  for (const n of [3, 2, 1]) { $('conta').textContent = n; est('Prepare-se: ' + palavra); await new Promise((k) => setTimeout(k, 800)); if (eu !== passo) { $('conta').hidden = true; return; } }
  $('conta').hidden = true; est('Faça o sinal agora e abaixe as mãos'); gravando.q = []; const t0 = performance.now(); let viu = 0;
  await new Promise((k) => { const z = setInterval(() => { const q = gravando?.q, t = performance.now(); if (!q || eu !== passo) { clearInterval(z); return k(); } const m = q.filter((x) => maos(x.p) && !x.repouso); if (m.length) viu = m.at(-1).t; if ((m.length > 5 && t - viu > 600) || t - t0 > 6000) { clearInterval(z); k(); } }, 80); });
  const q = (gravando?.q || []); gravando = null; est(''); if (eu !== passo) return; const s = q.findIndex((x) => maos(x.p) && !x.repouso); let f = q.length - 1; while (f > 0 && (!maos(q[f].p) || q[f].repouso)) f--;
  if (s < 0 || f - s < 5) return avisa('Não vi as suas mãos. Chegue um pouco para trás e tente de novo.');
  await aprende(palavra, regular(q.slice(Math.max(0, s - 1), f + 2))); const k = ens.filter((x) => x.palavra === palavra).length; avisa(k < 3 ? `Gravado ${k} de 3. Grave de novo para ele acertar mais.` : `Pronto: “${palavra}” tem ${k} gravações.`); $('iE').value = palavra;
}
const REAIS = ['acontecer', 'aluno', 'amarelo', 'América', 'aproveitar', 'bala', 'banco', 'banheiro', 'barulho', 'cinco', 'conhecer', 'espelho', 'esquina', 'filho', 'maçã', 'medo', 'ruim', 'sapo', 'vacina', 'vontade'];
function pintaEns() {
  $('sabe').textContent = (ls === 'asl' ? 'Já vem com 250 sinais da língua americana. ' : ls === 'libras' ? 'Fala sozinho estes 20 sinais: ' + REAIS.join(', ') + '. Conhece mais 214 do dia a dia, como oi, obrigado e ajudar, mas neles só dá palpites: toque no certo e ele aprende. ' : 'Esta língua ainda está vazia: ensine os primeiros sinais. ') + (ens.length ? '' : 'Três gravações de cada sinal já bastam para testar.'); const m = new Map(); for (const x of ens) m.set(x.palavra, [...(m.get(x.palavra) || []), x]);
  $('ens').replaceChildren(...[...m].sort().map(([p, l]) => { const a = E('button', { textContent: 'Ver' }), b = E('button', { textContent: 'Gravar' }), d = E('button', { textContent: 'Apagar' }); a.onclick = () => sinaliza(p, true); b.onclick = () => grava(p); d.onclick = async () => { if (d.dataset.ok) { for (const x of l) await tira(x.id); recarrega(); } else { d.dataset.ok = 1; d.textContent = 'Apagar mesmo?'; setTimeout(() => { delete d.dataset.ok; d.textContent = 'Apagar'; }, 3000); } }; return E('li', {}, E('b', { textContent: p }, E('small', { textContent: l.length + (l.length > 1 ? ' gravações' : ' gravação') })), a, b, d); }));
}
const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0)).buffer;

/* ---------- da fala para os sinais ---------- */
const limpa = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(); let tocando = 0;
let filaB = Promise.resolve(), naFila = 0, atras = 0;
// Libras: o boneco faz os sinais, uma frase depois da outra
function boneco(t, n) {
  const eu = tocando; naFila++; Boneco.separa(t).then((p) => { atras += p.length; Boneco.adianta(p); return p; }).catch(() => {}); filaB = filaB.then(async () => { if (eu !== tocando) return; let p; try { p = await Boneco.separa(t); } catch { avisa('Os sinais do boneco não carregaram. A frase aparece por escrito.'); return; } if (eu !== tocando) return; $('sinal').hidden = $('cs').hidden = false; recibo(n, 'sinais'); $('sinT').replaceChildren(...p.flatMap((x) => [E('span', { textContent: x.txt }), ' '])); const sp = $('sinT').querySelectorAll('span');
    await Boneco.toca($('cs'), p, (i) => { atras = Math.max(0, atras - (i ? 1 : 0)); sp.forEach((e, k) => e.classList.toggle('ja', k === i)); }, () => eu === tocando, () => 1 + Math.min(1.2, Math.max(0, atras - 5) / 10)); atras = Math.max(0, atras - 1); if (eu === tocando) sp.forEach((e) => e.classList.add('ja')); }).catch((e) => console.error(e)).finally(() => { naFila--; if (!naFila) atras = 0; if (liga) setTimeout(() => { if (liga && !naFila) $('sinal').hidden = true; }, 2500); });
}
async function sinaliza(t, ensinado, n) {
  if (ls === 'libras' && !ensinado) { if (!liga) tocando++; return boneco(t, n); }
  const orig = t.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean), pal = orig.map(limpa), dic = new Map(); for (const x of ens) dic.set(limpa(x.palavra), x); const r = []; for (let i = 0; i < pal.length;) { let k = Math.min(4, pal.length - i), a; for (; k > 0; k--) if (a = dic.get(pal.slice(i, i + k).join(' '))) break; k = Math.max(1, k); r.push([orig.slice(i, i + k).join(' '), a]); i += k; }
  const tem = r.some((x) => x[1]); $('sinal').hidden = false; $('cs').hidden = !tem; $('sinT').replaceChildren(...r.flatMap(([p, a]) => [E('span', { textContent: p, className: a ? '' : 'nao', title: a ? '' : 'Sinal ainda não ensinado' }), ' '])); const sp = $('sinT').querySelectorAll('span'), eu = ++tocando, h = $('cs').getContext('2d');
  for (let i = 0; i < r.length; i++) { sp[i].classList.add('ja'); if (r[i][1]) await toca(h, dec(r[i][1].clipe), () => eu === tocando); else if (tem) await new Promise((k) => setTimeout(k, 500)); if (eu !== tocando) return; if (i < r.length - 1) sp[i].classList.remove('ja'); }
}
function toca(h, L, vale) {
  let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (let i = 0; i < L.length; i += 2) if (L[i] === L[i]) { x0 = Math.min(x0, L[i]); x1 = Math.max(x1, L[i]); y0 = Math.min(y0, L[i + 1]); y1 = Math.max(y1, L[i + 1]); } { const a = L.findIndex((x, i) => i % N === 172 && x === x); if (a >= 0) y0 -= Math.hypot(L[a] - L[a + 32], L[a + 1] - L[a + 33]) * 1.1; } const e = 420 / Math.max(x1 - x0, y1 - y0, .05), X = (v) => 240 + (v - (x0 + x1) / 2) * e, Y = (v) => 240 + (v - (y0 + y1) / 2) * e, T = L.length / N, t0 = performance.now(), boca = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  return new Promise((k) => { const f = () => { const t = Math.floor((performance.now() - t0) / 1000 * 26); if (t >= T || !vale()) return k(); h.clearRect(0, 0, 480, 480); const o = t * N, P = (i) => [X(L[o + i * 2]), Y(L[o + i * 2 + 1])]; h.lineCap = h.lineJoin = 'round';
    if (L[o + 172] === L[o + 172]) { const [ax, ay] = P(86), [bx, by] = P(102), [mx, my] = P(118), l = Math.hypot(ax - bx, ay - by), cx = (ax + bx) / 2, cy = (ay + by) / 2 * .55 + my * .45; h.fillStyle = '#cfe5dc'; h.beginPath(); h.ellipse(cx, cy, l * .82, l * 1.08, 0, 0, 7); h.fill(); h.fillStyle = '#10151c'; for (const b of [86, 102]) { let sx = 0, sy = 0; for (let i = 0; i < 16; i++) { const q = P(b + i); sx += q[0] / 16; sy += q[1] / 16; } h.beginPath(); h.arc(sx, sy, l * .07, 0, 7); h.fill(); } h.strokeStyle = '#10151c'; h.lineWidth = 4; h.beginPath(); for (const i of [1, 2, 3, 4, 5, 0, 6, 7, 8, 9, 10, 19, 18, 17, 16, 15, 14, 13, 12, 11]) h.lineTo(...P(i)); h.closePath(); h.stroke(); }
    for (const [b, cor] of [[40, '#0b46d9'], [61, '#006b4f']]) if (L[o + b * 2] === L[o + b * 2]) { h.strokeStyle = cor; h.lineWidth = 11; h.beginPath(); for (const [i, j] of V.OSSOS) { h.moveTo(...P(b + i)); h.lineTo(...P(b + j)); } h.stroke(); } requestAnimationFrame(f); }; f(); });
}
function ouvinte(t) { t = t.trim(); if (!t) return; poeLi(E('li', { className: 'o' }, E('small', { textContent: 'Falou' }), E('div', { className: 'w', textContent: t }))); sinaliza(t); }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
$('bFala').onclick = () => {
  if (!SR) { $('iT').focus(); return avisa('Este navegador não escuta a fala. Escreva a frase.'); } if (rec) { rec.stop(); return; }
  try { speechSynthesis.cancel(); } catch {} rec = new SR(); rec.lang = lf; rec.interimResults = true; const s = $('bFala').lastElementChild, b = $('bFala'); let fim = ''; b.classList.add('on'); s.textContent = 'Ouvindo…';
  rec.onresult = (e) => { let t = ''; fim = ''; for (const r of e.results) { t += r[0].transcript; if (r.isFinal) fim += r[0].transcript; } s.textContent = t || 'Ouvindo…'; }; rec.onerror = (e) => { if (e.error === 'not-allowed') avisa('O microfone está bloqueado. Permita nas configurações do navegador.'); else if (e.error === 'no-speech') avisa('Não ouvi nada. Toque e fale de novo.'); else if (e.error !== 'aborted') avisa('A escuta falhou. Tente de novo ou escreva.'); };
  rec.onend = () => { rec = null; b.classList.remove('on'); s.textContent = 'Falar em sinais'; ouvinte(fim); }; try { rec.start(); } catch { rec.onend(); }
};
$('fT').onsubmit = (e) => { e.preventDefault(); ouvinte($('iT').value); $('iT').value = ''; };

/* ---------- teste de acerto ---------- */
const COMUNS = ['hello', 'thankyou', 'please', 'yes', 'no', 'drink', 'mom', 'dad', 'home', 'water', 'happy', 'sad', 'dog', 'cat', 'book', 'milk', 'apple', 'sleep', 'airplane', 'bird'];
function proximo() { const l = [...new Set([...ens.map((x) => x.palavra), ...(ls === 'asl' ? COMUNS : ls === 'libras' ? REAIS : [])])].filter((x) => x !== prova.alvo || prova.n === 0); prova.alvo = l[Math.floor(Math.random() * l.length)]; $('pede').replaceChildren('Faça o sinal: ', E('b', { textContent: mostra(prova.alvo) + (porNome[prova.alvo] && lf === 'pt-BR' ? ` (${porNome[prova.alvo][2]})` : '') })); $('nota').textContent = prova.n ? `Acertos: ${prova.ok} de ${prova.n}` : ''; }
function corrige(m) { if (m.T < 8 || prova.vez) return; prova.vez = 1; const s = m.sinais.map((x) => x.palavra), ok = s.includes(prova.alvo); prova.n++; prova.ok += ok; prova.l.push({ pedido: prova.alvo, entendeu: s.join(' '), ok }); legenda(m.quem, ok ? '✓ ' + mostra(prova.alvo) : s.length ? '✗ entendi ' + s.map(mostra).join(' ') : '✗ não entendi'); const p = prova; setTimeout(() => { if (prova === p) { proximo(); p.vez = 0; } }, 1500); }
$('bProva').onclick = async () => { if (ls !== 'asl' && ls !== 'libras' && new Set(ens.map((x) => x.palavra)).size < 2) return avisa('Ensine pelo menos 2 sinais nesta língua antes do teste.'); if (modo !== 'camera') { await camera(); if (modo !== 'camera') return; } prova = { n: 0, ok: 0, l: [], alvo: '' }; $('prova').hidden = false; $('bProva').hidden = true; $('palco').scrollIntoView({ block: 'start' }); proximo(); $('palco').after($('prova')); };
$('bPula').onclick = () => proximo(); $('bPara').onclick = () => { const p = prova; prova = null; $('prova').hidden = true; $('bProva').hidden = false; if (!p.n) { $('nota').textContent = ''; return; } const er = p.l.filter((x) => !x.ok).map((x) => `${mostra(x.pedido)}${x.entendeu ? ' → ' + x.entendeu.split(' ').map(mostra).join(' ') : ''}`); $('nota').textContent = `Resultado: ${p.ok} de ${p.n} (${Math.round(100 * p.ok / p.n)}%).` + (er.length ? ' Errou: ' + er.join(', ') + '.' : ''); $('nota').scrollIntoView({ block: 'center' }); const h = le('provas', []); h.push({ quando: Date.now(), lingua: ls, ok: p.ok, n: p.n, l: p.l }); poe('provas', h.slice(-50)); };

/* ---------- chamada entre dois aparelhos ---------- */
let micPedido = false, micOk = true, micLa = true, liga = null, tipo = null, direto = false, sinalEm = 0, ouvidos = [], outroTipo = null, sala = null, criei = false, micro = null, ouvindo = false, esc = null, falando = 0, tela = null;
const passoC = (n) => { for (const i of ['cQuem', 'cEsp', 'cFim']) $(i).hidden = i !== n; }, dizC = (t) => { $('cEst').textContent = t || ''; $('cEst').hidden = !t; };
const enderecoSala = () => location.origin + location.pathname + '#c=' + sala;
function abreChamada(cod) {
  if (modo) { if (prova) $('bPara').click(); para(); } sala = cod || novaSala(); criei = !cod; $('cha').hidden = false; document.body.classList.add('emcha'); $('cQt').textContent = cod ? 'Alguém chamou você para conversar' : 'Chamar outra pessoa'; $('cMsgs').replaceChildren(); $('cVideo').hidden = true; $('meu').hidden = true; $('cBarra').hidden = true; dizC(''); passoC('cQuem'); $('cQuem').querySelector('button').focus();
}
async function entra() {
  solta = false; destrava(); avisou = false; vozC = true; pintaVozC(); $('cSom').hidden = true; tipo = outroTipo = null; direto = false; micPedido = false; micOk = micLa = true; $('cDir').hidden = $('cMic').hidden = true; sinalEm = 0; ouvidos = []; passoC(''); dizC('Abrindo a câmera'); $('meu').prepend(v, c, $('l0')); $('meu').hidden = false; $('meu').className = 'grande'; $('cha').append($('sinal')); $('sinal').hidden = true;
  frente = true; const k = liga = new Chamada({ sala, tipo, mudou: (e) => liga === k && mudouC(e), chegou: (m) => liga === k && chegouC(m), video: (s) => { if (liga !== k) return; const o = $('cVideo'); if (o.srcObject !== s) o.srcObject = s; o.play().catch(() => {}); } });
  // a pessoa que sinaliza já entra na chamada enquanto o leitor de mãos termina de abrir
  const cam = camera(); await new Promise((f) => { const z = setInterval(() => { if (fluxo || liga !== k) { clearInterval(z); f(); } }, 60); cam.then(() => { clearInterval(z); f(); }); }); if (liga !== k) return; if (!fluxo) { liga = null; devolve(); dizC(''); fimC('Preciso da câmera para a chamada. Permita no navegador e tente de novo.'); return; }
  k.fluxo = fluxo; $('cFala').hidden = false; if (ls === 'libras') Boneco.prepara(); history.replaceState(null, '', '#c=' + sala);
  try { tela = await navigator.wakeLock?.request('screen'); } catch {}
  try { await k.abre(); } catch (e) { if (liga !== k) return; console.error(e); encerra(false); fimC('Não consegui abrir a chamada. Confira a internet e tente de novo.'); }
  cam.then(() => { if (liga === k && !fluxo) { encerra(true); fimC('A câmera ou o leitor de mãos não abriu. Tente de novo.'); } });
}
function mudouC(e) {
  if (e === 'esperando') { if (liga.pc) return; if (criei) { pintaPessoas(); $('cNovo').hidden = true; passoC('cEsp'); dizC(''); } else dizC('Esperando a outra pessoa'); }
  else if (e === 'ligando') { passoC(''); dizC('Ligando os dois aparelhos'); }
  else if (e === 'ligado') { passoC(''); dizC(''); $('cVideo').hidden = $('cBarra').hidden = false; $('meu').className = 'canto'; $('meu').classList.toggle('esp', frente); $('cVideo').play().catch(() => {}); }
  else if (e === 'oscilou') dizC('A internet oscilou. Voltando'); else if (e === 'caiu') { outroTipo = null; soltaMic(); calaEscuta(); dizC('A ligação caiu. Esperando a outra pessoa voltar'); }
  else if (e === 'semrede') avisa('Sem internet agora. Continuo tentando.'); else if (e === 'ponte') { passoC(''); $('cVideo').hidden = true; $('cBarra').hidden = false; $('meu').className = 'canto'; $('meu').classList.toggle('esp', frente); dizC('O vídeo não passou nesta internet, mas a conversa continua aqui embaixo. Para ter vídeo, tentem no Wi-Fi.'); }
  else if (e === 'cheia') { encerra(false); fimC('Já há duas pessoas nesta chamada.'); } else if (e === 'cansou') { encerra(false); fimC('Ninguém entrou por 25 minutos. Chame de novo quando quiser.'); } else if (e === 'acabou') { encerra(false); fimC('A outra pessoa saiu da chamada.'); }
}
const devolve = () => { $('palco').prepend(v, c); $('palco').append($('l0')); $('fT').after($('sinal')); $('sinal').hidden = true; $('meu').hidden = true; };
function encerra(avisar) { soltaMic(); calaEscuta(); const k = liga; liga = null; k?.fim(avisar); tela?.release?.().catch(() => {}); tela = null; try { speechSynthesis.cancel(); } catch {} falando = 0; filaV.length = 0; dizendo = false; $('cSom').hidden = $('cDir').hidden = $('cMic').hidden = true; tocando++; para(); devolve(); $('cVideo').srcObject = null; $('cVideo').hidden = true; $('cBarra').hidden = true; dizC(''); }
function fimC(t) { $('cFimT').textContent = t; passoC('cFim'); }
function fechaC() { if (liga) encerra(true); $('cha').hidden = true; document.body.classList.remove('emcha'); history.replaceState(null, '', location.pathname); }
// voz com voz: o som passa direto. Se um dos dois sinaliza, a fala vira texto e sinais
async function acertaSom() {
  const k = liga; $('cDir').hidden = !(tipo === 'voz' && outroTipo === 'voz' && !liga?.ponte); $('cDir').textContent = direto ? 'Voltar aos sinais' : 'Ouvir a voz da pessoa'; if (!direto || liga?.ponte) { soltaMic(); $('cFala').hidden = false; ligaEscuta(); return; } calaEscuta(); $('cFala').hidden = true;
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (liga !== k || !direto) return s.getTracks().forEach((t) => t.stop()); micro = s; await k.microfone(s.getAudioTracks()[0]); } catch { avisa('O microfone está bloqueado. Escreva para conversar, ou permita nas configurações.', 8000); }
}
function soltaMic() { micro?.getTracks().forEach((t) => t.stop()); micro = null; liga?.microfone(null); }
// os dois ficam sabendo quando o áudio de um lado está desligado
let porque = '', falhasE = 0; const MOTIVO = { network: 'O reconhecimento de fala deste navegador não funciona. Abra o link no Chrome (Android) ou no Safari (iPhone).', 'service-not-allowed': 'A escuta está desligada neste celular. No iPhone, ligue a Siri e o Ditado nos Ajustes. No Android, abra no Chrome.', 'language-not-supported': 'Este celular não escuta português neste navegador. Abra no Chrome.' };
function pintaMic() { const m = $('cMic'); m.textContent = !SR ? 'Este navegador não escuta a fala. Abra o link no Chrome (Android) ou no Safari (iPhone).' : !micOk ? MOTIVO[porque] || 'Seu microfone está desligado. Toque aqui para ligar.' : !micLa ? 'O celular da outra pessoa não está escutando a fala. Peça para ela tocar no aviso amarelo.' : ''; m.hidden = !m.textContent || !liga?.ligado; m.disabled = micOk; }
function meuMic(ok) { micOk = ok; liga?.diz({ t: 'mic', on: ok && !!SR }); pintaMic(); }
function linhaC(meu, t, parte) {
  const l = $('cMsgs'), cl = meu ? 'eu' : 'ele'; let e = l.querySelector('.parte.' + cl); if (!t) { e?.remove(); return; } if (!e) { e = E('li', {}, E('small', { textContent: meu ? 'Você' : 'Outra pessoa' }), E('span')); l.append(e); } e.className = cl + (parte ? ' parte' : ''); e.lastChild.textContent = t; while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = l.scrollHeight; return e;
}
let nMsg = 0; const enviadas = new Map(), recibo = (n, r) => { if (n && liga) liga.diz({ t: 'recibo', n, r }); };
const RECIBO = { chegou: 'Chegou', voz: 'A voz saiu lá', sinais: 'Os sinais apareceram lá', muda: 'A voz do outro celular não saiu' };
function envia(t, como) { if (!liga) return false; const n = ++nMsg; if (!liga.diz({ t: 'texto', n, x: String(t).slice(0, 600), l: lf, como })) { avisa('Ainda não há ninguém do outro lado.'); return false; } if (como !== 'fala') lembra(t); { const e = linhaC(true, t); enviadas.set(n, e); if (enviadas.size > 60) enviadas.delete(enviadas.keys().next().value); } return true; }
// Ninguém escolhe nada: quem faz sinal é percebido pela câmera, quem fala é percebido pelo microfone
function souDe(t) { if (t === 'sinais') { sinalEm = Date.now(); calaEscuta(); clearTimeout(souDe.z); souDe.z = setTimeout(() => { if (liga?.ligado && !micro) ligaEscuta(); }, 7000); if (direto) { direto = false; liga?.diz({ t: 'direto', on: false }); tipo = null; } } if (t === tipo || (t === 'voz' && tipo === 'sinais' && Date.now() - sinalEm < 25000)) return; tipo = t; if (liga) { liga.tipo = t; liga.diz({ t: 'sou', tipo: t }); acertaSom(); } }
// dois celulares na mesma sala ouvem a mesma pessoa, e um ouve a voz do outro: não repete o que acabou de ser dito
const palavrasDe = (t) => limpa(t).split(' ').filter(Boolean), lembra = (t) => { ouvidos.push([Date.now(), palavrasDe(t)]); ouvidos = ouvidos.slice(-12); };
const eco = (t) => { const a = palavrasDe(t); return ouvidos.some(([q, b]) => Date.now() - q < (a.length < 3 ? 4000 : 9000) && a.filter((x) => b.includes(x)).length >= Math.max(1, .6 * Math.max(a.length, Math.min(b.length, a.length + 3)))); };
function chegouC(m) {
  if (m.t === 'sou') { outroTipo = m.tipo === 'sinais' || m.tipo === 'voz' ? m.tipo : null; $('cSom').hidden = false; meuMic(micOk); acertaSom(); if (!avisou) { avisou = true; const t = lf === 'pt-BR' ? 'Chamada ligada' : 'Call connected'; fala(t, lf); } return; }
  const x = String(m.x || '').slice(0, 600); if (m.t === 'recibo') { const e = enviadas.get(m.n); if (e && RECIBO[m.r]) { const atual = e.dataset.r; if (m.r !== 'chegou' || !atual) { e.dataset.r = m.r; e.firstChild.textContent = 'Você · ' + RECIBO[m.r]; } } return; } if (m.t === 'mic') { micLa = !!m.on; return pintaMic(); } if (m.t === 'direto') { direto = !!m.on; return acertaSom(); } if (m.t === 'parte') return linhaC(false, x, true); if (m.t !== 'texto' || !x) return;
  const e = linhaC(false, x); e.onclick = () => fala(x, m.l, true); e.title = 'Ouvir'; recibo(m.n, 'chegou');
  if (m.como === 'sinais' || (m.como !== 'fala' && tipo !== 'sinais') || (liga.ponte && tipo === 'voz')) fala(x, m.l, false, m.n); // sinal feito lá vira voz aqui
  if (m.como !== 'sinais' && (m.como === 'fala' || tipo !== 'voz')) sinaliza(x, false, m.n).then(() => { if (ls !== 'libras') $('sinal').hidden = $('cs').hidden; }); // fala de lá vira sinais aqui
}
// enquanto o aparelho fala, a escuta para, senão ele escuta a si mesmo
let vozC = true, avisou = false; const pintaVozC = () => { $('cSom').textContent = vozC ? 'Voz ligada' : 'Voz desligada'; $('cSom').setAttribute('aria-pressed', vozC); };
const filaV = []; let dizendo = false;
function fala(t, l, pediu, n) {
  if (!window.speechSynthesis) { recibo(n, 'muda'); avisa('Este navegador não tem voz. Abra o link no Chrome ou no Safari.', 9000); return; } if (!vozC && !pediu) return recibo(n, 'muda'); if (pediu) filaV.length = 0; filaV.push([t, l, n]); falando = 1; if (esc) { soltaEsc(); setTimeout(proximaV, 350); } else proximaV();
}
// no iPhone, depois do microfone o som sai baixinho no ouvido: pede a caixa de som
const caixa = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
function proximaV() {
  if (dizendo) return; const x = filaV.shift(); if (!x || !liga) { filaV.length = 0; falando = 0; caixa('auto'); if (ouvindo) setTimeout(escuta, 250); return; } dizendo = true; lembra(x[0]); caixa('playback'); const [t, l, n] = x, lang = l === 'en-US' ? 'en-US' : 'pt-BR'; lv(); const a = vozes.filter((v) => v.lang.replace('_', '-') === lang && !RUINS.test(v.name)); let feito = false;
  const segue = () => { if (feito) return; feito = true; dizendo = false; proximaV(); };
  // a voz do aparelho pode levar vários segundos para começar na primeira vez: esperar, e nunca cancelar antes da hora
  const tenta = (k) => { let foi = false, fora = false; const u = window.vozAtual = new SpeechSynthesisUtterance(t); u.lang = lang; u.volume = 1; if (k ? a.length === 0 && vozes.length : a[0]) u.voice = a[0] || null;
    u.onstart = () => { foi = true; recibo(n, 'voz'); }; u.onend = () => { if (!fora) segue(); }; u.onerror = (e) => { if (fora) return; if (foi || k) { if (!foi) { recibo(n, 'muda'); mudaV(e.error); } segue(); } else { fora = true; setTimeout(() => tenta(1), 300); } };
    try { if (speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); } catch { return segue(); }
    setTimeout(() => { if (foi || fora || feito) return; fora = true; try { speechSynthesis.cancel(); } catch {} if (!k) return setTimeout(() => tenta(1), 500); recibo(n, 'muda'); mudaV('não começou'); segue(); }, 9000); setTimeout(() => { if (foi && !feito) { fora = true; segue(); } }, 14000 + t.length * 150); }; tenta(0);
}
function mudaV(e) { avisa(e === 'not-allowed' ? 'O celular só libera a voz depois de um toque. Toque na mensagem para ouvir.' : 'A voz deste celular não saiu (' + e + '). Aumente o volume e toque na mensagem para ouvir.', 12000); }
// No Android, uma escuta cancelada antes de começar não avisa que acabou: solta na hora, sem esperar aviso
function soltaEsc() { const r = esc; esc = null; if (!r) return; clearTimeout(r.z); clearTimeout(r.vig); r.solta?.(); r.onresult = r.onend = r.onaudiostart = r.onstart = r.onspeechstart = null; r.onerror = () => {}; try { r.abort(); } catch {} }
const rotulo = (t) => { $('cFala').lastElementChild.textContent = t; }; let mudas = 0;
function escuta() {
  if (!ouvindo || esc || falando || !liga) return; const r = esc = new SR(); r.lang = lf; r.interimResults = true; r.continuous = false; let dito = '', erro = '', t0 = Date.now();
  let foram = 0, palavras = [];
  // alguns celulares repetem o texto inteiro em cada resultado: junta sem duplicar
  const junta_ = (rs) => { let t = ''; for (const x of rs) { const y = x[0].transcript.trim(); if (!y) continue; t = !t || limpa(y).startsWith(limpa(t)) ? y : t + ' ' + y; } return t; };
  const solta_ = (ate) => { const p = palavras.slice(foram, ate).join(' '); foram = Math.max(foram, ate); if (p && !eco(p)) { envia(p, 'fala'); souDe('voz'); } };
  r.solta = () => { solta_(palavras.length); linhaC(true, ''); liga?.diz({ t: 'parte', x: '' }); };
  // vigia: se a escuta não começa ou para de dar notícia, troca por uma nova
  const vigia = (ms) => { clearTimeout(r.vig); r.vig = setTimeout(() => { if (esc !== r) return; soltaEsc(); rotulo('Ligando o microfone'); if (++mudas === 4) avisa('O microfone não está respondendo. Feche outros aplicativos que usam o microfone.', 9000); setTimeout(escuta, 400 * Math.min(mudas, 5)); }, ms); }; vigia(6000);
  r.onspeechstart = () => vigia(20000); r.onstart = () => { vigia(20000); if (ouvindo) rotulo('Ouvindo. Toque para parar'); };
  r.onresult = (e) => { vigia(20000); mudas = 0; const t = junta_(e.results), fim = e.results[e.results.length - 1]?.isFinal; palavras = t.split(/\s+/).filter(Boolean); dito = t; clearTimeout(r.z); if (palavras.length - foram >= 7) solta_(palavras.length - 2); if (fim) solta_(palavras.length); else r.z = setTimeout(() => solta_(palavras.length), 1300); const resto = palavras.slice(foram).join(' '); if (resto && eco(resto)) return; linhaC(true, resto, true); liga?.diz({ t: 'parte', x: resto }); }; r.onerror = (e) => { erro = e.error; };
  r.onend = () => { if (esc === r) esc = null; clearTimeout(r.z); clearTimeout(r.vig); solta_(palavras.length); linhaC(true, ''); liga?.diz({ t: 'parte', x: '' }); if (erro === 'not-allowed' || erro === 'service-not-allowed' || erro === 'audio-capture') { porque = erro; calaEscuta(); meuMic(false); return; } if (erro === 'network' || erro === 'language-not-supported') { if (++falhasE >= 3) { porque = erro; calaEscuta(); meuMic(false); return; } } else if (palavras.length) falhasE = 0; if (ouvindo) setTimeout(escuta, Date.now() - t0 < 700 ? 1500 : 120); };
  r.onaudiostart = () => { vigia(20000); if (ouvindo) rotulo('Ouvindo. Toque para parar'); if (!micOk) { porque = ''; meuMic(true); } };
  try { r.start(); } catch { soltaEsc(); setTimeout(escuta, 1500); }
}
let sozinha = false; function ligaEscuta() { if (ouvindo || !SR || !liga) return; sozinha = true; ouvindo = true; $('cFala').classList.add('on'); $('cFala').setAttribute('aria-pressed', true); rotulo('Ligando o microfone'); escuta(); }
function calaEscuta() { ouvindo = false; soltaEsc(); $('cFala').classList.remove('on'); $('cFala').lastElementChild.textContent = 'Toque para falar'; $('cFala').setAttribute('aria-pressed', false); }
function palpiteL(m) {
  if (!$('cPal').hidden && $('cPal').contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // está escrevendo a palavra do sinal anterior
  if (!liga.ligado) return;
  const d = $('cPal'), x = { L: m.tudo }, some = () => { d.hidden = true; clearTimeout(d.z); }; clearTimeout(d.z); d.replaceChildren(E('p', { textContent: m.palpites.length ? 'Que sinal foi este? Toque e a voz sai lá.' : 'Não conheço este sinal. Escreva o que é e a voz sai lá.' })); for (const t of m.palpites) { const b = E('button', { type: 'button', textContent: t }); b.onclick = async () => { some(); envia(t, 'sinais'); souDe('sinais'); legenda(0, t); await aprende(t, m.tudo); }; d.append(b); } const n = E('button', { type: 'button', textContent: 'Fechar', className: 'du' }), i = E('input', { placeholder: 'Outra palavra', maxLength: 40, ariaLabel: 'Palavra deste sinal', autocomplete: 'off' }), f = E('form', {}, i, E('button', { textContent: 'Falar' })); n.onclick = some; i.onfocus = () => clearTimeout(d.z); f.onsubmit = async (e) => { e.preventDefault(); const t = i.value.trim().toLowerCase(); if (!t) return; some(); envia(t, 'sinais'); souDe('sinais'); legenda(0, t); await aprende(t, m.tudo); avisa('Aprendi: “' + t + '”. Da próxima vez falo sozinho.'); }; d.append(n, f); d.hidden = false; d.z = setTimeout(some, 25000);
}
$('cMic').onclick = async () => { try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop()); porque = ''; falhasE = 0; meuMic(true); calaEscuta(); setTimeout(ligaEscuta, 300); } catch { avisa('O navegador bloqueou o microfone. Toque no cadeado ao lado do endereço, abra Permissões e ligue o Microfone. Depois entre de novo.', 14000); } }; $('cDir').onclick = () => { direto = !direto; liga?.diz({ t: 'direto', on: direto }); acertaSom(); }; $('cSom').onclick = () => { vozC = !vozC; pintaVozC(); if (vozC) fala('Voz ligada', 'pt-BR', true); else { filaV.length = 0; try { speechSynthesis.cancel(); } catch {} } }; $('bCha').onclick = () => { abreChamada(); entra(); }; $('cEntra').onclick = entra; for (const b of document.querySelectorAll('.cSai')) b.onclick = fechaC; $('cDeNovo').onclick = () => { const s = sala, k = criei; abreChamada(s); criei = k; entra(); };
const TEXTO = () => 'Vamos conversar por vídeo no CSL? Toque no link para entrar: ' + enderecoSala(), CEL = /android|iphone|ipad/i.test(navigator.userAgent), zap = (n) => (CEL ? 'whatsapp://send?' : 'https://wa.me/' + (n || '') + '?') + (CEL && n ? 'phone=' + n + '&' : '') + 'text=' + encodeURIComponent(TEXTO());
// números do Brasil sem +55 ganham o 55; sem DDD não dá para chamar
const numero = (t) => { let n = String(t || '').replace(/[^\d+]/g, ''); if (n.startsWith('+')) return n.slice(1); if (n.startsWith('00')) return n.slice(2); n = n.replace(/^0(\d{2})?(?=\d{10,11}$)/, '').replace(/^0+/, ''); return n.length === 10 || n.length === 11 ? '55' + n : n.length >= 12 && n.length <= 15 ? n : ''; };
function pintaPessoas(novo) {
  const l = le('pessoas', []); $('cPes').replaceChildren(...l.map((p) => { const a = E('a', { className: 'bt' + (p.n === novo ? ' go' : ''), href: zap(p.n), textContent: 'Chamar ' + p.nome }), x = E('button', { type: 'button', textContent: 'Tirar', ariaLabel: 'Tirar ' + p.nome + ' da lista' }); if (!CEL) { a.target = '_blank'; a.rel = 'noopener'; } a.onclick = () => { poe('pessoas', [p, ...le('pessoas', []).filter((y) => y.n !== p.n)]); }; x.onclick = () => { poe('pessoas', le('pessoas', []).filter((y) => y.n !== p.n)); pintaPessoas(); }; return E('li', {}, a, x); })); $('cPes').hidden = !l.length;
}
function guarda(nome, tel) { const n = numero(tel); if (!n) { avisa('Este número está sem DDD. Escreva com o DDD, assim: 81 99999-9999.', 7000); $('cNovo').hidden = false; $('cNom').value = nome; $('cTel').value = tel; $('cTel').focus(); return; } poe('pessoas', [{ nome: (nome || tel).trim().slice(0, 40), n }, ...le('pessoas', []).filter((y) => y.n !== n)].slice(0, 30)); pintaPessoas(n); $('cNovo').hidden = $('av').hidden = true; $('cPes').querySelector('a').focus(); }
const temAgenda = 'contacts' in navigator && 'ContactsManager' in window; $('cAgenda').textContent = temAgenda ? 'Abrir meus contatos' : 'Guardar uma pessoa'; if (!temAgenda) { $('cAgenda').classList.remove('go'); $('cManda').classList.add('go'); $('cPes').after($('cManda')); $('cManda').textContent = 'Escolher nos contatos do WhatsApp'; }
$('cAgenda').onclick = async () => { if (!temAgenda) { $('cNovo').hidden = !$('cNovo').hidden; if (!$('cNovo').hidden) $('cNom').focus(); return; } try { const [p] = await navigator.contacts.select(['name', 'tel'], { multiple: false }); if (!p) return; const t = (p.tel || []).find((x) => numero(x)) || p.tel?.[0]; if (!t) return avisa('Este contato não tem telefone.'); guarda(p.name?.[0] || '', t); } catch (e) { console.error(e); $('cNovo').hidden = false; avisa('A agenda não abriu. Escreva o nome e o número.'); } };
$('cNovo').onsubmit = (e) => { e.preventDefault(); guarda($('cNom').value, $('cTel').value); }; $('cManda').onclick = () => { if (CEL) location.href = zap(); else open(zap(), '_blank', 'noopener'); }; $('cOutro').onclick = async () => { try { await navigator.share({ text: TEXTO() }); } catch {} }; $('cOutro').hidden = !navigator.share; $('cCopia').onclick = async () => { try { await navigator.clipboard.writeText(enderecoSala()); avisa('Link copiado. Mande para a outra pessoa.'); } catch { avisa(enderecoSala(), 15000); } };
$('cT').onsubmit = (e) => { e.preventDefault(); const t = $('cI').value.trim(); if (t && envia(t, 'escrito')) $('cI').value = ''; }; $('cFala').onclick = () => { if (!SR) { $('cI').focus(); return avisa('Este navegador não escuta a fala. Escreva a frase, ou use o Chrome.'); } if (ouvindo) return calaEscuta(); ligaEscuta(); sozinha = false; };
const outraCam = (vira) => { if (!liga) return; if (vira) frente = !frente; const velho = fluxo; passo++; velho?.getTracks().forEach((t) => t.stop()); fluxo = null; const k = liga; camera(); const z = setInterval(() => { if (liga !== k) return clearInterval(z); if (fluxo) { clearInterval(z); k.fluxo = fluxo; k.camera(fluxo.getVideoTracks()[0]); } }, 80); };
$('meu').onclick = () => { if (liga?.ligado) outraCam(true); };
document.addEventListener('visibilitychange', async () => { if (document.hidden || !liga) return; if (fluxo && fluxo.getVideoTracks()[0]?.readyState === 'ended') outraCam(false); liga.acorda?.(); v.play().catch(() => {}); $('cVideo').play().catch(() => {}); try { tela = await navigator.wakeLock?.request('screen'); } catch {} });
const doLink = () => { const m = /^#c=([a-z0-9]{30,40})$/.exec(location.hash); if (m && !liga) abreChamada(m[1]); }; addEventListener('hashchange', doLink); addEventListener('pagehide', () => liga?.diz({ t: 'tchau' }));

/* ---------- botões ---------- */
$('bCam').onclick = () => { destrava(); camera(); }; $('bDeNovo').onclick = deNovo; $('bPal').onclick = () => $('conv').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('bOuve').onclick = () => { try { speechSynthesis.cancel(); } catch {} mudo = false; for (const x of linhas) diz(x.txt, x.quem); }; $('bOutro').onclick = () => { destrava(); $('arq').click(); };
// enquanto a pessoa escolhe o vídeo, o leitor já vai sendo aberto
$('arq').addEventListener('click', () => { destrava(); $('est').dataset.fixo = 1; abreOlhos().catch(() => {}).finally(() => delete $('est').dataset.fixo); }); $('arq').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; delete $('est').dataset.fixo; if (f) video(f); }; $('bFecha').onclick = () => { if (prova) $('bPara').click(); para(); };
$('bVira').onclick = () => { frente = !frente; passo++; fluxo?.getTracks().forEach((t) => t.stop()); camera(); }; $('bGente').onclick = async () => { duas = !duas; $('bGente').textContent = duas ? 'Uma pessoa' : 'Duas pessoas'; poe('duas', duas); await V.gente(duas ? 2 : 1); V.esquece(); };
$('bVoz').onclick = () => { voz = !voz; $('bVoz').textContent = voz ? 'Voz ligada' : 'Voz desligada'; $('bVoz').setAttribute('aria-pressed', voz); poe('voz', voz); if (!voz) try { speechSynthesis.cancel(); } catch {} };
$('fE').onsubmit = (e) => { e.preventDefault(); const p = $('iE').value.trim().toLowerCase(); if (!p) return avisa('Escreva a palavra do sinal primeiro.'); grava(p); };
$('bExp').onclick = async () => { const t = await todos(); if (!t.length) return avisa('Ainda não há sinais ensinados para guardar.'); const a = E('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ csl: 1, sinais: t.map((x) => ({ lingua: x.lingua, palavra: x.palavra, e: b64(x.e), clipe: b64(x.clipe), quando: x.quando })) })], { type: 'application/json' })), download: 'csl-sinais.json' }); a.click(); };
$('imp').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); if (j.csl !== 1) throw 0; const ja = new Set((await todos()).map((x) => x.lingua + x.palavra + x.quando)); let n = 0; for (const x of j.sinais) { const y = { lingua: String(x.lingua), palavra: String(x.palavra).slice(0, 40), e: new Float32Array(un(x.e)), clipe: new Int16Array(un(x.clipe)), quando: +x.quando }; if (y.e.length !== 384 || y.clipe.length % N || !LINGUAS.some((l) => l[0] === y.lingua)) throw 0; if (!ja.has(y.lingua + y.palavra + y.quando)) { await junta(y); n++; } } await recarrega(); avisa(n ? n + ' gravações novas.' : 'Esses sinais já estavam aqui.'); } catch { avisa('Este arquivo não é de sinais do CSL.'); } };
$('ls').append(...LINGUAS.map(([i, n]) => E('option', { value: i, textContent: n }))); $('ls').value = ls = le('ls', 'libras'); if (!$('ls').value) $('ls').value = ls = 'libras'; $('lf').value = lf = le('lf', 'pt-BR'); voz = le('voz', true); duas = le('duas', true); $('bVoz').textContent = voz ? 'Voz ligada' : 'Voz desligada'; $('bGente').textContent = duas ? 'Uma pessoa' : 'Duas pessoas';
$('ls').onchange = () => { ls = $('ls').value; poe('ls', ls); if (prova) $('bPara').click(); tocando++; $('sinal').hidden = true; recarrega(); }; $('lf').onchange = () => { lf = $('lf').value; poe('lf', lf); };
addEventListener('pagehide', () => fluxo?.getTracks().forEach((t) => t.stop()));
fetch('nomes.json?v=1').then((r) => r.json()).then((n) => { nomes = n; porNome = Object.fromEntries(n.map((x) => [x[0], x])); }); recarrega();
doLink();
