// A voz da conversa: o assistente fala, o cliente pode falar, e dá para conversar sem digitar.
import { el } from './papo.js?v=3';
const ICO = { som: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>', mudo: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', toca: '<path d="M8 5v14l11-7z" fill="currentColor"/>', para: '<path d="M8 5v14M16 5v14" stroke-width="3.500"/>' };
const ico = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const S = window.speechSynthesis; S?.getVoices();
let ctx; const som = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; };

/** Grava até a pessoa parar de falar e devolve WAV 16 kHz em base64, ou '' se ela não falou */
async function grava({ nivel, cancela, max = 25000 }) {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), c = som(), an = c.createAnalyser(), src = c.createMediaStreamSource(mic); an.fftSize = 1024; src.connect(an); const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)), mr = new MediaRecorder(mic, tipo ? { mimeType: tipo } : {}), ps = []; mr.ondataavailable = e => e.data.size && ps.push(e.data);
  const buf = new Float32Array(an.fftSize); let falou = 0, quieto = 0, ruido = .006, fim; const ini = performance.now(), parou = new Promise(k => { mr.onstop = k; }); mr.start(250); cancela(() => { fim = 'fim'; }); cancela.larga?.(() => { fim = 'larga'; });
  await new Promise(k => { let antes = ini; const t = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const v = Math.sqrt(s / buf.length), agora = performance.now(), dt = agora - antes; antes = agora; if (agora - ini < 300) ruido = Math.min(.02, Math.max(ruido, v)); const voz = v > Math.max(.012, ruido * 2.2); nivel(Math.min(1, v * 9)); if (voz) { falou += dt; quieto = 0; } else quieto += dt; if (fim || (falou > 250 && quieto > 1100) || (falou <= 250 && agora - ini > 9000) || agora - ini > max) { clearInterval(t); k(); } }, 60); });
  mr.stop(); await parou; mic.getTracks().forEach(t => t.stop()); src.disconnect(); nivel(0); if (fim === 'fim' || falou <= 250) return '';
  const a = await c.decodeAudioData(await new Blob(ps, { type: mr.mimeType }).arrayBuffer()), o = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), b = o.createBufferSource(); b.buffer = a; b.connect(o.destination); b.start(); const d = (await o.startRendering()).getChannelData(0), w = new DataView(new ArrayBuffer(44 + d.length * 2)), t = (p, s) => [...s].forEach((x, i) => w.setUint8(p + i, x.charCodeAt(0)));
  t(0, 'RIFF'); w.setUint32(4, 36 + d.length * 2, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 16000, true); w.setUint32(28, 32000, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); t(36, 'data'); w.setUint32(40, d.length * 2, true); d.forEach((x, i) => w.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true)); const u = new Uint8Array(w.buffer); let r = ''; for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(r);
}

/** opt: { voz(fala, texto) -> { audio }, ouvir(wav) -> { texto }, nome } */
export function voz(opt) {
  const tem = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.OfflineAudioContext), K = 'ps_som'; let liga = true, tocando = null, vez = 0, papo = null, viva = false, corta = null; try { liga = localStorage.getItem(K) !== '0'; } catch {}
  const A = new Audio(), cala = () => { vez++; A.pause(); S?.cancel(); tocando?.(); tocando = null; };
  const aparelho = (t, eu) => new Promise(k => { const v = S?.getVoices().filter(x => /^pt[-_]br/i.test(x.lang)).sort((a, b) => /natural|google|premium|enhanced/i.test(b.name) - /natural|google|premium|enhanced/i.test(a.name))[0]; if (!S || !v) return k(false); const u = new SpeechSynthesisUtterance(t.replace(/https?:\/\/\S+/g, '').slice(0, 420)); u.voice = v; u.lang = 'pt-BR'; const z = setTimeout(() => k(true), 4000 + t.length * 110); u.onend = u.onerror = () => { clearTimeout(z); k(true); }; if (eu !== vez) return k(false); S.speak(u); });
  const toca = (src, t, eu, barra) => new Promise(k => { if (eu !== vez) return k(false); if (!src) return aparelho(t, eu).then(k); A.src = src; A.ontimeupdate = () => { if (eu === vez && A.duration) barra.style.setProperty('--p', A.currentTime / A.duration); }; tocando = () => k(false); A.onended = () => k(true); A.onerror = () => k(false); A.play().catch(() => k('toque')); });
  /** põe o botão de ouvir na mensagem e, com o som ligado, já fala */
  function fala(p, id, auto = true) {
    const t = p.textContent, bt = el('button', { class: 'ov', type: 'button', 'aria-label': 'Ouvir a mensagem' }), barra = el('span', 'onda', Array.from({ length: 22 }, (_, i) => el('i', { style: `height:${28 + Math.abs(Math.sin(i * 1.7) * 46 + Math.sin(i * .6) * 24)}%` }))); let src, busca; const pinta = k => { bt.innerHTML = ico(k); bt.append(barra); }; pinta('toca'); p.append(bt);
    const vai = async () => { cala(); const eu = vez; pinta('para'); bt.classList.add('on'); estado('pensa'); busca ??= opt.voz(id, t).then(x => { src = x.audio ? 'data:audio/mpeg;base64,' + x.audio : ''; }, () => { src = ''; }); await busca; if (eu !== vez) { pinta('toca'); bt.classList.remove('on'); return false; } estado('fala'); const r = await toca(src, t, eu, barra); bt.classList.remove('on'); pinta('toca'); barra.style.setProperty('--p', 0); if (r === 'toque') p.classList.add('chame'); return r; };
    bt.onclick = () => { p.classList.remove('chame'); if (bt.classList.contains('on')) return cala(); som(); vai(); }; return auto && (liga || viva) ? vai() : Promise.resolve(false);
  }
  const bSom = el('button', { class: 'bt ic', type: 'button', onclick: () => { liga = !liga; try { localStorage.setItem(K, liga ? '1' : '0'); } catch {} if (!liga) cala(); mostra(); } }), mostra = () => { bSom.innerHTML = ico(liga ? 'som' : 'mudo'); bSom.setAttribute('aria-label', liga ? 'Desligar a voz' : 'Ligar a voz'); bSom.setAttribute('aria-pressed', liga); }; mostra();
  /* conversar sem digitar: escuta, responde em voz alta e escuta de novo */
  const bola = el('div', 'bola'), dito = el('p', { class: 'dz', role: 'status' }), painel = el('div', { class: 'viva', hidden: true }, bola, dito, el('div', 'fila', el('button', { class: 'bt', type: 'button', onclick: () => { corta?.larga?.(); } }, 'Enviar agora'), el('button', { class: 'bt', type: 'button', onclick: () => encerra() }, 'Encerrar'))), TX = { ouve: 'Pode falar, estou ouvindo', pensa: 'Um instante', fala: `${opt.nome} está falando` };
  function estado(e) { if (!viva) return; painel.dataset.e = e; dito.textContent = TX[e] || e; }
  function encerra(m) { viva = false; corta?.(); cala(); painel.hidden = true; papo.campo(true); if (m) papo.avisa(m); }
  async function conversa() {
    som(); cala(); viva = true; painel.hidden = false; papo.campo(false); let calado = 0;
    while (viva) {
      let w; estado('ouve'); try { const c = f => { corta = f; }; c.larga = f => { corta.larga = f; }; w = await grava({ nivel: v => bola.style.setProperty('--n', v), cancela: c }); } catch (e) { return encerra(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere nas permissões do navegador ou escreva a mensagem.' : 'Não consegui usar o microfone. Escreva a mensagem, por favor.'); }
      if (!viva) return; if (!w) { if (++calado > 1) return encerra(); continue; } estado('pensa'); let t; try { t = (await opt.ouvir(w)).texto; } catch (e) { return encerra(e.message); } if (!viva) return; if (!t) { if (++calado > 2) return encerra('Não entendi o áudio. Escreva a mensagem, por favor.'); continue; }
      calado = 0; const r = await papo.manda(t); if (!viva) return; if (!r) return encerra(); if (r.gente) return encerra(); await r.dita; if (r.compra || r.leva || r.envio?.tipo === 'video') return encerra(); await new Promise(k => setTimeout(k, 250));
    }
  }
  const bMic = tem ? el('button', { class: 'bt ic mic', type: 'button', 'aria-label': 'Conversar por voz', title: 'Conversar por voz', onclick: conversa, html: ico('mic') }) : null;
  return { ligada: () => liga || viva, fala, cala, bSom, bMic, painel, usa: x => { papo = x; }, encerra: () => viva && encerra() };
}
