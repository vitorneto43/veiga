// A conversa: usada na página do bot, dentro dos sites e no teste de quem está montando.
import { figura } from './figura.js?v=1';
export const el = (t, a = '', ...f) => { const e = document.createElement(t); if (typeof a === 'string') { if (a) e.className = a; } else for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; k.startsWith('on') ? e[k] = v : k === 'html' ? e.innerHTML = v : e.setAttribute(k, v === true ? '' : v); } e.append(...f.flat(9).filter(x => x != null && x !== false)); return e; };
export const API = 'https://www.clientprospect.online/api/traco';
export async function pede(x) { let r; try { r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prosa: true, ...x }) }); } catch { throw new Error('A internet falhou. Tente de novo.'); } const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'O servidor não respondeu. Tente de novo.'), { s: r.status }); return j; }
let vozes = []; const pega = () => { vozes = window.speechSynthesis?.getVoices() || []; }; pega(); window.speechSynthesis?.addEventListener?.('voiceschanged', pega);
export const temVoz = () => !!window.speechSynthesis;
export function fala(t, voz, comeca, acaba) {
  if (!temVoz()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\p{Extended_Pictographic}|https?:\/\/\S+/gu, '')), br = vozes.filter(v => /^pt[-_]BR/i.test(v.lang)), v = br.find(x => /natural|google|luciana|francisca|online/i.test(x.name)) || br[0] || vozes.find(x => /^pt/i.test(x.lang));
  u.lang = 'pt-BR'; if (v) u.voice = v; u.pitch = voz.tom; u.rate = voz.ritmo; u.onstart = comeca; u.onend = u.onerror = acaba; speechSynthesis.speak(u);
}
const comLinks = t => t.split(/(https?:\/\/[^\s<>"]+)/).map((p, i) => i % 2 ? el('a', { href: p, target: '_blank', rel: 'noopener nofollow' }, p) : p);
export const zap = (n, t) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;

/** raiz: onde entra. bot: o que é público. envia(texto, falas) devolve { texto, chama }. opt.recado(dados), opt.fecha() */
export function papo(raiz, bot, envia, opt = {}) {
  const falas = [...(opt.falas || [])], log = el('div', { class: 'pp-log', role: 'log', 'aria-live': 'polite' }), tx = el('input', { maxlength: 600, 'aria-label': 'Sua mensagem', placeholder: 'Escreva aqui', autocomplete: 'off', enterkeyhint: 'send' }), ir = el('button', { class: 'bt pt', type: 'submit' }, 'Enviar'), at = el('div', 'pp-at'), rosto = el('div', { class: 'pp-ro', html: figura(bot.rosto) }), pe = el('div', 'pp-pe'), ff = el('form', { class: 'pp-f', onsubmit: e => { e.preventDefault(); manda(tx.value); } }, tx, ir); let som = bot.voz.liga, ocupado = false;
  const fala1 = t => { if (som) fala(t, bot.voz, () => rosto.classList.add('falando'), () => rosto.classList.remove('falando')); };
  const poe = (b, t) => { const p = el('p', b ? 'dele' : 'meu', comLinks(t)); log.append(p); log.scrollTop = log.scrollHeight; return p; };
  const bs = temVoz() ? el('button', { class: 'bt mini', type: 'button', onclick: () => { som = !som; mostraSom(); if (som) fala1(falas.filter(x => x.bot).at(-1)?.texto || bot.saudacao || 'Oi!'); else { speechSynthesis.cancel(); rosto.classList.remove('falando'); } } }) : null, mostraSom = () => { if (bs) { bs.textContent = som ? 'Calar' : 'Ouvir'; bs.setAttribute('aria-pressed', String(som)); } }; mostraSom();
  function chama() {
    ff.hidden = false; pe.replaceChildren(bot.whats && el('a', { class: 'bt pt', target: '_blank', rel: 'noopener', href: zap(bot.whats, `Olá! Vim do atendimento com ${bot.nome}.`) }, 'Chamar no WhatsApp') || '', bot.recado && opt.recado && el('button', { class: 'bt', type: 'button', onclick: form }, 'Deixar um recado') || '');
  }
  function form() {
    const n = el('input', { maxlength: 60, autocomplete: 'name', required: true }), c = el('input', { maxlength: 80, required: true, autocomplete: 'tel' }), r = el('textarea', { maxlength: 800, rows: 3, required: true }), e = el('p', { class: 'erro', role: 'alert' }), go = el('button', { class: 'bt pt' }, 'Enviar recado');
    ff.hidden = true; pe.replaceChildren(el('form', { class: 'pp-rec', onsubmit: async x => { x.preventDefault(); go.disabled = true; e.textContent = ''; try { await opt.recado({ nome: n.value, contato: c.value, recado: r.value }); pe.replaceChildren(); chama(); poe(true, `Recado anotado, ${n.value.trim().split(' ')[0]}. ${bot.empresa || 'A empresa'} vai ver e falar com você.`); } catch (y) { e.textContent = y.message; go.disabled = false; } } }, el('label', '', 'Seu nome', n), el('label', '', 'Telefone ou e-mail', c), el('label', '', 'Recado', r), e, el('div', 'fila', go, el('button', { class: 'bt', type: 'button', onclick: chama }, 'Cancelar')))); n.focus();
  }
  async function manda(t) {
    t = t.trim(); if (!t || ocupado) return; ocupado = true; ir.disabled = true; at.replaceChildren(); poe(false, t); const antes = [...falas]; falas.push({ bot: false, texto: t }); tx.value = ''; const esp = el('p', { class: 'dele esp', 'aria-label': `${bot.nome} está escrevendo` }, el('i'), el('i'), el('i')); log.append(esp); log.scrollTop = log.scrollHeight; rosto.classList.add('pensando');
    try { const r = await envia(t, antes); esp.remove(); const p = poe(true, r.texto); falas.push({ bot: true, texto: r.texto }); if (r.chama) pe.classList.add('pisca'), setTimeout(() => pe.classList.remove('pisca'), 1600); fala1(r.texto); opt.depois?.(r, t, p, falas); } catch (e) { esp.remove(); falas.pop(); log.append(el('p', { class: 'erro', role: 'alert' }, e.message)); tx.value = t; }
    rosto.classList.remove('pensando'); ocupado = false; ir.disabled = false; log.scrollTop = log.scrollHeight; if (matchMedia('(pointer:fine)').matches) tx.focus();
  }
  const oi = bot.saudacao || `Oi! Eu sou ${bot.nome}. Como posso ajudar?`; raiz.replaceChildren(el('div', 'pp', el('div', 'pp-topo', rosto, el('div', '', el('b', 'lo', bot.nome || 'Seu bot'), el('span', '', `Assistente virtual${bot.empresa ? ' de ' + bot.empresa : ''}`)), el('div', 'pp-bs', bs, opt.fecha && el('button', { class: 'bt mini', type: 'button', onclick: () => { window.speechSynthesis?.cancel(); opt.fecha(); } }, 'Fechar'))), log, at, ff, pe, el('p', 'pp-n', 'Você fala com uma inteligência artificial, que pode errar. Não mande senha, cartão nem documento.', bot.marca && !opt.teste ? [' ', el('a', { href: 'https://www.veigasoftwares.com.br/newbotnow/', target: '_blank', rel: 'noopener' }, 'Feito no New BOT Now')] : '', opt.rodape)));
  poe(true, oi); falas.forEach(x => poe(x.bot, x.texto)); if (!falas.length) at.replaceChildren(...(bot.atalhos || []).map(a => el('button', { class: 'bt mini', type: 'button', onclick: () => manda(a) }, a))); chama(); return { manda, foco: () => tx.focus() };
}
