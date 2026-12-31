// Peças usadas pela busca, pelo site da loja e pelo editor.
export const el = (t, a = '', ...f) => { const e = document.createElement(t); if (typeof a === 'string') { if (a) e.className = a; } else for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; k.startsWith('on') ? e[k] = v : k === 'html' ? e.innerHTML = v : e.setAttribute(k, v === true ? '' : v); } e.append(...f.flat(9).filter(x => x != null && x !== false)); return e; };
export const API = 'https://www.clientprospect.online/api/traco', CASA = 'https://www.veigasoftwares.com.br/pedegeral/', VEIGA = '5581920013218';
const le = async p => { let r; try { r = await p; } catch { throw new Error('A internet falhou. Tente de novo.'); } const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'O servidor não respondeu. Tente de novo.'), { s: r.status }); return j; };
export const pega = o => le(fetch(API + '?' + new URLSearchParams(o)));
export const manda = x => le(fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pedecana: true, ...x }) }));
export const foto = (id, w = 700) => !id ? '' : id.startsWith('px:') ? `https://images.pexels.com/photos/${id.slice(3)}/pexels-photo-${id.slice(3)}.jpeg?auto=compress&cs=tinysrgb&w=${w}` : id.startsWith('data:') || id.startsWith('/') ? id : `${API}?pedecana=foto&id=${id}`;
export const zap = (n, t) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
export const chapa = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const real = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const PAGA = ['Pix', 'Dinheiro', 'Débito', 'Crédito', 'Vale-alimentação'], DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');

// As mesmas listas estão no servidor (_pedecana.js), que é quem decide
const SEM = /sem alcool|zero alcool|alcool zero|\b0[.,]0\b|\b0 ?%/, FALSO = /^(vinagre|abridor|saca.?rolha|taca|isopor|balde|cooler|caixa termica|rapadura)\b|caldo de cana|(vestido|blusa|calca|saia|camis|short|bolsa|sapato|sandalia|batom|esmalte|tinta|cor|lenco|gravata)\b.*\bvinho|guarana antar|(soda|tonica) antar|ice tea|root beer|ginger ale/;
const ALCOOL = /cervej|chopp?\b|\bchope|\bbeer|cachac|aguardente|\bpinga\b|caninha|\bcana\b|vodk|vodca|whisk|uisque|\bgin\b|\brum\b|tequila|conhaque|brandy|licor|vinho|espumante|champan|prosecco|sidra|\bsake\b|vermute|catuaba|corote|jurupinga|quentao|caipir|batida de|\bdrinks?\b|\bice\b|alcoolic|\bskol|brahma|heineken|budweiser|\bbud\b|itaipava|devassa|\bamstel|spaten|stella artois|\bcorona\b|eisenbahn|bohemia|antarctica|\bpitu\b|ypioca|velho barreiro|pirassununga|smirnoff|\babsolut\b|orloff|askov|tanqueray|beefeater|gordon|red label|black label|johnnie|jack daniel|old parr|ballantine|chivas|teacher'?s|passport|natu nobilis|campari|aperol|martini|dreher|domecq|montilla|bacardi|carta (branca|ouro)|jagermeister|cantina da serra|chapinha|quinta do morgado|cabare|sao joao da barra|matuta|long ?neck|\boriginal 600/;
export const temAlcool = n => { const t = chapa(n); return !SEM.test(t) && !FALSO.test(t) && ALCOOL.test(t); };

// Aberto agora: conta no fuso do estado da loja e entende quem fecha depois da meia-noite
const FUSO = { AC: 'America/Rio_Branco', AM: 'America/Manaus', RO: 'America/Porto_Velho', RR: 'America/Boa_Vista', MT: 'America/Cuiaba', MS: 'America/Campo_Grande' }, min = h => +h.slice(0, 2) * 60 + +h.slice(3), curta = h => h.endsWith(':00') ? +h.slice(0, 2) + 'h' : +h.slice(0, 2) + 'h' + h.slice(3);
export function agora(hor, uf, d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: FUSO[uf] || 'America/Recife', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])), dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = +p.hour * 60 + +p.minute;
  const hj = hor[dia], on = hor[(dia + 6) % 7]; if (on && min(on.f) < min(on.a) && m < min(on.f)) return { aberto: true, dia, texto: 'Aberto até ' + curta(on.f) };
  if (hj && m >= min(hj.a) && (min(hj.f) < min(hj.a) || m < min(hj.f))) return { aberto: true, dia, texto: 'Aberto até ' + (hj.f === '00:00' || hj.f === '23:59' ? 'meia-noite' : curta(hj.f)) };
  if (hj && m < min(hj.a)) return { aberto: false, dia, texto: 'Fechado, abre às ' + curta(hj.a) };
  for (let i = 1; i < 8; i++) { const k = (dia + i) % 7; if (hor[k]) return { aberto: false, dia, texto: `Fechado, abre ${i === 1 ? 'amanhã' : DIAS[k].toLowerCase()} às ${curta(hor[k].a)}` }; }
  return { aberto: false, dia, texto: 'Sem horário' };
}
export const faixa = h => h ? `${curta(h.a)} às ${h.f === '00:00' || h.f === '23:59' ? 'meia-noite' : curta(h.f)}` : 'Fechado';
// Letra clara ou escura, conforme a cor da parede
export const tinta = c => { const n = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), l = .2126 * n[0] + .7152 * n[1] + .0722 * n[2]; return l > .24 ? '#14261b' : '#fff'; };
