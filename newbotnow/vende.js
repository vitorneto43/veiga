// Modo Vendedor: o cartão do produto, o pedido e o pagamento, tudo dentro da conversa.
import { el } from './papo.js?v=3';
import { pixqr } from './pixqr.js?v=1';
export const real = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dia = d => d.split('-').reverse().slice(0, 2).join('/');
const video = u => { const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u); return m ? el('iframe', { class: 'vd', src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&playsinline=1&rel=0`, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, title: 'Vídeo de demonstração' }) : /\.(mp4|webm)(\?|$)/i.test(u) ? el('video', { class: 'vd', src: u, controls: true, autoplay: true, playsinline: true }) : null; };
const copiar = (t, v) => { const b = el('button', { class: 'bt pt', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(v); b.textContent = 'Código copiado'; } catch { b.textContent = 'Segure no código para copiar'; } setTimeout(() => { b.textContent = t; }, 2500); } }, t); return b; };

/** log: a área da conversa. opt: { vitrine, pedir, paguei, diz(texto), teste } */
export function loja(log, opt) {
  const V = opt.vitrine, acha = id => V.produtos.find(x => x.id === id), desce = e => { requestAnimationFrame(() => { log.scrollTop = e ? Math.max(0, e.offsetTop - log.offsetTop - 12) : log.scrollHeight; }); };
  const preco = p => el('p', 'pv', el('b', '', real(p.agora)), p.antes ? [el('s', '', real(p.antes)), el('span', '', `até ${dia(p.ate)}`)] : null);
  function cartao(p) {
    const c = el('article', { class: 'pc', 'aria-label': p.nome }), fx = el('div', 'pf', p.foto && el('img', { src: p.foto, alt: p.nome })), v = p.video ? el('button', { class: 'bt mini', type: 'button', onclick: () => { const q = video(p.video); if (!q) return open(p.video, '_blank', 'noopener'); fx.replaceChildren(q); v.remove(); } }, 'Ver demonstração') : null;
    c.append(...[(p.foto || p.video) && fx, el('div', 'pi', el('h3', '', p.nome), preco(p), p.texto && el('p', 'px', p.texto), el('div', 'fila', el('button', { class: 'bt pt mini', type: 'button', onclick: () => pedido(p) }, 'Comprar'), v))].filter(Boolean)); return c;
  }
  const mostra = ids => { const l = ids.map(acha).filter(Boolean); if (!l.length) return; const cx = el('div', 'pcs', l.map(cartao)); log.append(cx); desce(cx.previousElementSibling); };
  const fecha = () => log.querySelectorAll('.pd:not(.feito)').forEach(x => x.remove());
  function pedido(p) {
    fecha(); let q = 1; const n = el('input', { maxlength: 60, autocomplete: 'name' }), t = el('input', { maxlength: 80, autocomplete: 'tel' }), e = el('input', { maxlength: 240, autocomplete: 'street-address' }), o = el('input', { maxlength: 300 }), st = el('p', { class: 'erro', role: 'alert' }), tot = el('b', { 'aria-live': 'polite' }), num = el('b', ''), pg = el('fieldset', 'op'), go = el('button', { class: 'bt pt' }, 'Fazer o pedido'); let forma = V.formas[0] || 'cartao';
    const NOMES = { pix: 'Pix', cartao: 'Cartão, no link da loja', combinar: 'Combinar com a equipe' }, pinta = () => { num.textContent = q; tot.textContent = real(p.agora * q); const l = [...V.formas]; if (p.cartao && q === 1 && !p.antes) l.splice(l[0] === 'pix' ? 1 : 0, 0, 'cartao'); if (!l.includes(forma)) forma = l[0]; pg.replaceChildren(el('legend', '', 'Como quer pagar'), ...l.map(k => el('label', '', el('input', { type: 'radio', name: 'fp', checked: k === forma, onchange: () => { forma = k; } }), NOMES[k]))); }, mais = d => { q = Math.min(99, Math.max(1, q + d)); pinta(); };
    const f = el('form', { class: 'pd', novalidate: true, onsubmit: async x => { x.preventDefault(); st.textContent = ''; go.disabled = true; try { const r = await opt.pedir({ produto: p.id, preco: p.agora, qtd: q, nome: n.value, contato: t.value, endereco: e.value, obs: o.value, forma }); f.replaceWith(recibo(r, p, q)); } catch (y) { st.textContent = y.message; go.disabled = false; } } },
      el('h3', '', 'Seu pedido'), el('div', 'pl', el('div', '', el('b', '', p.nome), el('span', '', real(p.agora))), el('div', 'qt', el('button', { class: 'bt mini', type: 'button', 'aria-label': 'Diminuir', onclick: () => mais(-1) }, '−'), num, el('button', { class: 'bt mini', type: 'button', 'aria-label': 'Aumentar', onclick: () => mais(1) }, '+'))),
      el('label', '', 'Seu nome', n), el('label', '', 'Telefone com DDD ou e-mail', t), V.entrega && el('label', '', 'Endereço de entrega', e), el('label', '', 'Observação, se tiver', o), pg, el('p', 'pt2', 'Total ', tot), st, el('div', 'fila', go, el('button', { class: 'bt', type: 'button', onclick: () => f.remove() }, 'Cancelar')));
    pinta(); log.append(f); desce(f);
  }
  function recibo(r, p, q) {
    const c = el('section', { class: 'pd feito', role: 'status' }, el('h3', '', `Pedido ${r.codigo}`), el('p', '', `${q} x ${p.nome}. Total ${real(r.total)}.`));
    if (r.pix) { const ja = el('button', { class: 'bt', type: 'button', onclick: async () => { ja.disabled = true; try { await opt.paguei(r.codigo); ja.replaceWith(el('p', 'ok', 'Avisamos a equipe. Ela confere o pagamento e confirma por aqui.')); } catch (x) { ja.disabled = false; ja.textContent = x.message; } } }, 'Já paguei'); c.append(el('p', '', `Pague com Pix para ${r.recebe}. Confira esse nome no aplicativo do banco antes de confirmar.`), el('div', { class: 'qr', html: pixqr(r.pix) || '' }), el('code', 'cod', r.pix), el('div', 'fila', copiar('Copiar código Pix', r.pix), ja)); }
    else if (r.link) c.append(el('p', '', 'O pagamento abre na página segura da loja. Esta conversa continua aqui.'), el('a', { class: 'bt pt', href: r.link, target: '_blank', rel: 'noopener' }, 'Pagar com cartão'));
    else c.append(el('p', '', r.aviso || 'A equipe recebeu o pedido e vai combinar o pagamento com você.'));
    if (opt.teste) c.append(el('p', 'dica', 'Isto é um teste: nenhum pedido foi enviado.')); opt.diz(`Pedido ${r.codigo}: ${q} x ${p.nome}, ${real(r.total)}.`); desce(); return c;
  }
  return { mostra, pedido: id => { const p = acha(id); if (p) pedido(p); }, todos: () => mostra(V.produtos.map(x => x.id)) };
}
