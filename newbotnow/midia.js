// Imagem, vídeo e áudio da empresa: como aparecem na conversa e como são enviados no painel.
import { el, API, pede } from './papo.js?v=3';
const cofre = new Map(), daqui = a => /^m:/.test(a || '');
/** Baixa uma vez e guarda na página. Assim o vídeo toca em qualquer celular */
export const abre = a => { if (!cofre.has(a)) cofre.set(a, fetch(`${API}?midia=${a.slice(2)}`).then(r => { if (!r.ok) throw new Error('O arquivo não abriu.'); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { cofre.delete(a); throw e; })); return cofre.get(a); };
const yt = u => /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u)?.[1];
let tocando = null; export const cala = () => { tocando?.pause(); tocando = null; };
/** O quadro de vídeo, do arquivo enviado, do YouTube ou de um link direto */
export function quadro(a, toca = true) {
  const y = yt(a); if (y) return el('iframe', { class: 'vd', src: `https://www.youtube-nocookie.com/embed/${y}?autoplay=${toca ? 1 : 0}&playsinline=1&rel=0`, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, title: 'Vídeo' });
  if (!daqui(a) && !/\.(mp4|webm)(\?|$)/i.test(a)) return null; const v = el('video', { class: 'vd', controls: true, playsinline: true, preload: 'metadata' }); v.onplay = () => { if (tocando !== v) { cala(); tocando = v; } }; const pronto = s => { v.src = s; if (toca) v.play().catch(() => {}); }; daqui(a) ? abre(a).then(pronto, () => v.replaceWith(el('p', 'erro', 'O vídeo não abriu.'))) : pronto(a); return v;
}
const minuto = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function som(a) {
  const A = new Audio(), bt = el('button', { class: 'bt ic pt', type: 'button', 'aria-label': 'Tocar o áudio' }, '▶'), b = el('progress', { max: 1, value: 0, 'aria-label': 'Andamento' }), t = el('span', '', 'Áudio'); let fim = null; const toca = async () => { cala(); try { A.src ||= await abre(a); tocando = A; await A.play(); return true; } catch { return false; } };
  A.onplay = () => { bt.textContent = '❚❚'; bt.setAttribute('aria-label', 'Parar o áudio'); }; A.onpause = A.onended = () => { bt.textContent = '▶'; bt.setAttribute('aria-label', 'Tocar o áudio'); fim?.(true); fim = null; }; A.ontimeupdate = () => { if (Number.isFinite(A.duration)) { b.value = A.currentTime / A.duration; t.textContent = minuto(A.duration - A.currentTime); } }; bt.onclick = () => A.paused ? toca() : A.pause();
  return { e: el('div', 'au', bt, b, t), toca: () => new Promise(async k => { fim = k; if (!(await toca())) { fim = null; k(false); } }) };
}
/** Põe o arquivo na conversa. Devolve { e, toca }: toca só existe no áudio */
export function mostra({ tipo, arquivo }) {
  if (tipo === 'audio') return som(arquivo); if (tipo === 'video') return { e: el('div', 'arqv', quadro(arquivo, false)) };
  const i = el('img', { alt: 'Imagem enviada pela empresa' }), b = el('button', { class: 'arqi', type: 'button', 'aria-label': 'Ampliar a imagem', onclick: () => { const d = el('dialog', { class: 'amplia', onclick: () => d.close(), onclose: () => d.remove() }, el('img', { src: i.src, alt: i.alt }), el('button', { class: 'bt', type: 'button' }, 'Fechar')); document.body.append(d); d.showModal(); } }, i); abre(arquivo).then(s => { i.src = s; }, () => b.replaceWith(el('p', 'erro', 'A imagem não abriu.'))); return { e: b, pronta: new Promise(k => { i.onload = i.onerror = k; }) };
}

/* ---------- envio, no painel ---------- */
const MAX = 3.1e6, b64 = b => new Promise((k, n) => { const r = new FileReader(); r.onload = () => k(String(r.result).split(',')[1]); r.onerror = n; r.readAsDataURL(b); });
async function foto(f) {
  const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode(); } catch { throw new Error('Não consegui abrir esta imagem. Use JPG, PNG ou WEBP.'); } finally { setTimeout(() => URL.revokeObjectURL(u), 3000); }
  const e = Math.min(1, 1280 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); for (const q of [.84, .7, .5]) { const b = await new Promise(k => c.toBlob(k, 'image/jpeg', q)); if (b && b.size < 7e5) return b; } throw new Error('Esta imagem é pesada demais.');
}
/** Qualquer áudio vira WAV leve, que toca em todo celular. MP3 e M4A pequenos entram como estão */
async function audio(f) {
  const t = /mpeg|mp3/.test(f.type) ? 'audio/mpeg' : /mp4|m4a|aac/.test(f.type) ? 'audio/mp4' : ''; if (t && f.size < MAX) return new Blob([f], { type: t }); const C = new (window.AudioContext || window.webkitAudioContext)(); let a; try { a = await C.decodeAudioData(await f.arrayBuffer()); } catch { throw new Error('Não consegui abrir este áudio. Use MP3, M4A, OGG ou WAV.'); } finally { C.close(); } if (a.duration > 65) throw new Error('O áudio pode ter até 1 minuto.');
  const H = 22050, o = new OfflineAudioContext(1, Math.ceil(a.duration * H), H), s = o.createBufferSource(); s.buffer = a; s.connect(o.destination); s.start(); const d = (await o.startRendering()).getChannelData(0), w = new DataView(new ArrayBuffer(44 + d.length * 2)), e = (p, x) => [...x].forEach((c, i) => w.setUint8(p + i, c.charCodeAt(0))); e(0, 'RIFF'); w.setUint32(4, 36 + d.length * 2, true); e(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, H, true); w.setUint32(28, H * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); e(36, 'data'); w.setUint32(40, d.length * 2, true); d.forEach((x, i) => w.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true)); return new Blob([w.buffer], { type: 'audio/wav' });
}
/** Vídeo de celular é pesado: ele é tocado e regravado menor aqui no aparelho, no tempo do próprio vídeo */
async function video(f, conta) {
  const u = URL.createObjectURL(f), v = el('video', { playsinline: true, preload: 'auto' }); let C; try {
    await new Promise((k, n) => { v.onloadeddata = k; v.onerror = () => n(new Error('Este aparelho não abre este vídeo. Tente em MP4 ou use um link do YouTube.')); v.src = u; }); if (!(v.videoWidth > 0)) throw new Error('Este aparelho não abre a imagem deste vídeo. Use um link do YouTube.'); if (Number.isFinite(v.duration) && v.duration > 62) throw new Error('O vídeo pode ter até 1 minuto. Para um maior, use um link do YouTube.');
    if (f.type === 'video/mp4' && f.size < MAX) { const cab = new TextDecoder('latin1').decode(await f.slice(0, f.size).arrayBuffer()); if (/avc1|avc3/.test(cab)) return new Blob([f], { type: 'video/mp4' }); }
    const tipo = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t)), c = document.createElement('canvas'); if (!tipo || !c.captureStream) throw new Error('Este vídeo é grande demais para este navegador. Tente no Chrome do computador ou use um link do YouTube.');
    const e = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * e / 2) * 2; c.height = Math.round(v.videoHeight * e / 2) * 2; const x = c.getContext('2d'), st = c.captureStream(24); C = new (window.AudioContext || window.webkitAudioContext)(); await C.resume(); const d = C.createMediaStreamDestination(); C.createMediaElementSource(v).connect(d); d.stream.getAudioTracks().forEach(t => st.addTrack(t));
    const dur = Number.isFinite(v.duration) ? v.duration : 60, r = new MediaRecorder(st, { mimeType: tipo, videoBitsPerSecond: Math.min(1.1e6, Math.max(2e5, 2.4e6 * 8 / dur - 64e3)), audioBitsPerSecond: 64e3 }), ps = []; r.ondataavailable = z => z.data.size && ps.push(z.data); const parou = new Promise(k => { r.onstop = k; }); x.drawImage(v, 0, 0, c.width, c.height); r.start(500); v.currentTime = 0; await v.play();
    await new Promise((k, n) => { let visto = performance.now(), pos = -1; const t = setInterval(() => { x.drawImage(v, 0, 0, c.width, c.height); const g = performance.now(); if (v.currentTime !== pos) { pos = v.currentTime; visto = g; } conta(Math.min(99, Math.round(pos / dur * 100))); if (v.ended || pos > 62) { clearInterval(t); k(); } else if (g - visto > 8000) { clearInterval(t); n(new Error('A preparação parou. Deixe esta tela aberta até terminar e tente de novo.')); } }, 41); });
    r.stop(); await parou; const b = new Blob(ps, { type: tipo.split(';')[0] }); if (b.size > MAX) throw new Error('O vídeo ficou pesado demais. Corte um pedaço ou use um link do YouTube.'); return b;
  } finally { v.pause(); C?.close(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
}
const ACEITA = { imagem: 'image/*', video: 'video/*', audio: 'audio/*' }, O = { imagem: 'a imagem', video: 'o vídeo', audio: 'o áudio' };
/** Botão de enviar um arquivo. ctx.conta() devolve a conta ou abre o cadastro */
export function enviador(tipo, atual, muda, ctx) {
  const cx = el('div', 'envia'), st = el('p', { role: 'status' }), manda = async f => { const conta = ctx.conta(); if (!f || !conta) return; st.className = ''; const diz = t => { st.textContent = t; }; diz('Preparando'); cx.querySelectorAll('button,input').forEach(x => { x.disabled = true; }); try { const b = tipo === 'imagem' ? await foto(f) : tipo === 'audio' ? await audio(f) : await video(f, p => diz(`Preparando o vídeo: ${p}%. Deixe esta tela aberta.`)); diz('Enviando'); const r = await pede({ action: 'midia-subir', conta, mime: b.type.split(';')[0], dados: await b64(b) }); cofre.set(r.arquivo, Promise.resolve(URL.createObjectURL(b))); atual = r.arquivo; muda(atual); pinta(); } catch (e) { pinta(); st.className = 'erro'; diz(e.message); } };
  function pinta() {
    st.textContent = ''; const a = el('input', { type: 'file', accept: ACEITA[tipo], class: 'arq', onchange: () => manda(a.files[0]) }), tem = !!atual, g = tipo === 'audio' && navigator.mediaDevices?.getUserMedia && window.MediaRecorder ? el('button', { class: 'bt', type: 'button', onclick: gravar }, 'Gravar agora') : null;
    cx.replaceChildren(...[tem && el('div', 'amo', mostra({ tipo, arquivo: atual }).e), el('div', 'fila', el('label', 'bt', `${tem ? 'Trocar' : 'Enviar'} ${O[tipo]}`, a), g, tem && el('button', { class: 'lk', type: 'button', onclick: () => { atual = ''; muda(''); pinta(); } }, 'Tirar')), st].filter(Boolean)); cx.querySelectorAll('.fila').forEach(x => x.childNodes.forEach(n => n.nodeValue === 'null' && n.remove()));
  }
  async function gravar(e) {
    if (!ctx.conta()) return; const b = e.target; let m; try { m = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { st.className = 'erro'; st.textContent = 'O microfone está bloqueado neste navegador.'; return; }
    const r = new MediaRecorder(m), ps = [], ini = Date.now(); r.ondataavailable = x => x.data.size && ps.push(x.data); r.start(); const t = setInterval(() => { const s = (Date.now() - ini) / 1000; b.textContent = `Parar e usar (${minuto(s)})`; if (s >= 60) r.stop(); }, 300); b.onclick = () => r.stop(); r.onstop = () => { clearInterval(t); m.getTracks().forEach(x => x.stop()); manda(new Blob(ps, { type: 'audio/gravado' })); };
  } pinta(); return cx;
}
const novoId = () => [...crypto.getRandomValues(new Uint8Array(3))].map(x => x.toString(16).padStart(2, '0')).join('');
/** A lista "se perguntar isso, mande este arquivo" */
export function regras(L, mudou, ctx) {
  const l = el('div'), linha = x => {
    const q = el('textarea', { rows: 2, maxlength: 400, placeholder: 'Ex.: como é o espaço?\nvocês têm fotos do salão?', oninput: () => { x.quando = q.value; mudou(); } }), d = el('input', { maxlength: 400, placeholder: 'Ex.: Olha só como ficou o nosso salão!', oninput: () => { x.dizer = d.value; mudou(); } }), s = el('select', { onchange: () => { x.tipo = s.value; x.arquivo = ''; mudou(); arq(); } }, [['imagem', 'Uma imagem'], ['video', 'Um vídeo'], ['audio', 'Um áudio']].map(([v, t]) => el('option', { value: v }, t))), cx = el('div', 'vit'); q.value = x.quando; d.value = x.dizer; s.value = x.tipo;
    const arq = () => { const y = x.tipo === 'video' ? el('input', { type: 'url', maxlength: 200, placeholder: 'https://', oninput: () => { x.arquivo = y.value.trim(); mudou(); } }) : null; if (y && !daqui(x.arquivo)) y.value = x.arquivo; cx.replaceChildren(enviador(x.tipo, daqui(x.arquivo) ? x.arquivo : '', a => { x.arquivo = a; if (y) y.value = ''; mudou(); }, ctx), ...(y ? [el('label', '', 'Ou cole um link do YouTube', y)] : [])); }; arq();
    return el('div', 'cxm regra', el('label', '', 'Se o cliente perguntar', el('span', 'dica', 'Uma pergunta por linha. Ele entende mesmo com outras palavras.'), q), el('label', '', 'O assistente manda', s), cx, el('label', '', 'E diz junto, se quiser', d), el('div', '', el('button', { class: 'lk', type: 'button', onclick: () => { L.splice(L.indexOf(x), 1); mudou(); pinta(); } }, 'Tirar esta regra')));
  }, mais = el('button', { class: 'bt', type: 'button', onclick: () => { L.push({ id: novoId(), quando: '', tipo: 'imagem', arquivo: '', dizer: '' }); mudou(); pinta(); l.lastChild.querySelector('textarea').focus(); } }, 'Adicionar regra'), pinta = () => { l.replaceChildren(...L.map(linha)); mais.hidden = L.length >= 20; }; pinta(); l.className = 'vit';
  return [el('h2', '', 'Mandar imagem, vídeo ou áudio'), el('p', '', 'Escolha o que o assistente envia em cada pergunta: a foto do produto, o vídeo mostrando como funciona, o áudio do dono explicando. Aparece dentro da conversa.'), l, el('div', '', mais), el('p', 'dica', 'Vídeo e áudio de até 1 minuto, 20 MB ao todo na conta. Vale no site, no link e no QR Code. Envie só o que for seu ou que você possa usar.')];
}
