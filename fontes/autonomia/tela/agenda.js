// Agenda: entende datas escritas do jeito que se fala, repete compromissos e transforma datas em fala.
const semAc = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const DS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], DN = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MS = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], MN = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const NU = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, meia: 30 };
const num = (x) => /^\d+$/.test(x) ? +x : NU[x], Q = '(\\d{1,2}|' + Object.keys(NU).filter((x) => x !== 'meia').join('|') + ')';
const p2 = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
export const deIso = (s) => { const [a, m, d, h, n] = s.split(/[-T:]/).map(Number); return new Date(a, m - 1, d, h || 0, n || 0); };
const dia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), soma = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());

// "reunião com Ana amanhã às 15h" -> { t: 'Reunião com Ana', quando: Date, rep: '', hora: true }
export function entende(txt, agora = new Date()) {
  let s = ' ' + txt.trim().replace(/\s+/g, ' ') + ' ', n = semAc(s), data = null, h = null, m = 0, rep = '';
  if (n.length !== s.length) { s = s.normalize('NFC'); n = [...s].map((c) => semAc(c)[0] || c).join(''); }
  const tira = (r, f) => { const x = n.match(r); if (!x) return false; if (f(x) === false) return false; const i = x.index, k = x[0].length; n = n.slice(0, i) + ' ' + n.slice(i + k); s = s.slice(0, i) + ' ' + s.slice(i + k); return true; };
  // repetição
  tira(/ (?:de segunda a sexta|(?:todos os )?dias uteis|todo dia util)(?= )/, () => { rep = 'util'; }) || tira(/ (?:todo dia|todos os dias|diariamente)(?= )/, () => { rep = 'dia'; }) || tira(/ (?:todo mes|mensalmente)(?= )/, () => { rep = 'mes'; }) || tira(/ (?:toda semana|semanalmente)(?= )/, () => { rep = 'semana'; });
  tira(/ tod[ao]s?(?: [ao]s)? (domingo|segunda|terca|quarta|quinta|sexta|sabado)s?(?:-feiras?)?(?= |,)/, (x) => { rep = 'semana'; const d = DS.indexOf(x[1]); data = soma(dia(agora), (d - agora.getDay() + 7) % 7); });
  // daqui a
  let rel = null; tira(new RegExp(` (?:daqui a|em) ${Q} (minutos?|horas?|dias?|semanas?|mes|meses)(?= |,|\\.)`), (x) => { const q = num(x[1]), u = x[2]; if (u.startsWith('min')) rel = new Date(+agora + q * 6e4); else if (u.startsWith('hora')) rel = new Date(+agora + q * 36e5); else data = u.startsWith('dia') ? soma(dia(agora), q) : u.startsWith('sem') ? soma(dia(agora), 7 * q) : new Date(agora.getFullYear(), agora.getMonth() + q, agora.getDate()); }) || tira(/ daqui a meia hora(?= )/, () => { rel = new Date(+agora + 18e5); });
  // hora
  const tarde = (x) => { if (/tarde|noite/.test(x || '') && h < 12) h += 12; if (/noite/.test(x || '') && h === 24) h = 0; if (/manha/.test(x || '') && h === 12) h = 0; }, per = '( (?:da|de|a) (?:manha|tarde|noite|madrugada))?';
  if (!rel) tira(/ (?:ao |a |às |as )?meio[- ]dia(?: e meia)?(?= |,|\.)/, (x) => { h = 12; m = /e meia/.test(x[0]) ? 30 : 0; }) || tira(/ (?:a |as )?meia[- ]noite(?= |,|\.)/, () => { h = 0; }) ||
    tira(new RegExp(` (?:as |a |para as )?(\\d{1,2})(?:h|:|hs)(\\d{2})(?:min|h)?${per}(?= |,|\\.)`), (x) => { if (+x[1] > 23 || +x[2] > 59) return false; h = +x[1]; m = +x[2]; tarde(x[3]); }) ||
    tira(new RegExp(` (?:as |a |para as )?(\\d{1,2}) ?h(?:s|oras?)?${per}(?= |,|\\.)`), (x) => { if (+x[1] > 23) return false; h = +x[1]; tarde(x[2]); }) ||
    tira(new RegExp(` (?:as|a) ${Q}(?: horas?)?(?: e (meia|quinze|quarenta e cinco|dez|vinte|trinta|quarenta))?(?: horas?)?${per}(?= |,|\\.)`), (x) => { if (num(x[1]) > 23) return false; h = num(x[1]); m = x[2] === 'quarenta e cinco' ? 45 : NU[x[2]] || 0; tarde(x[3]); }) ||
    tira(new RegExp(` ${Q}(?: e (meia|quinze))? (?:da|de) (manha|tarde|noite)(?= |,|\\.)`), (x) => { h = num(x[1]); m = NU[x[2]] || 0; tarde(x[3]); });
  // dia
  if (!data) tira(/ depois de amanha(?= |,|\.)/, () => { data = soma(dia(agora), 2); }) || tira(/ amanha(?= |,|\.)/, () => { data = soma(dia(agora), 1); }) || tira(/ hoje(?= |,|\.)/, () => { data = dia(agora); }) ||
    tira(/ (?:no |em |para o )?(?:dia )?(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2,4}))?(?= |,|\.)/, (x) => { let a = x[3] ? +x[3] : agora.getFullYear(); if (a < 100) a += 2000; const d = new Date(a, +x[2] - 1, +x[1]); if (d.getMonth() !== +x[2] - 1) return false; if (!x[3] && d < dia(agora)) d.setFullYear(a + 1); data = d; }) ||
    tira(new RegExp(` (?:no |em |para o )?(?:dia )?(\\d{1,2}|primeiro)[oº]? de (${MS.join('|')})(?: de (\\d{4}))?(?= |,|\\.)`), (x) => { const q = x[1] === 'primeiro' ? 1 : +x[1], mm = MS.indexOf(x[2]), d = new Date(x[3] ? +x[3] : agora.getFullYear(), mm, q); if (d.getMonth() !== mm) return false; if (!x[3] && d < dia(agora)) d.setFullYear(d.getFullYear() + 1); data = d; }) ||
    tira(/ (?:no |em |para o )?dia (\d{1,2})(?= |,|\.)/, (x) => { let d = new Date(agora.getFullYear(), agora.getMonth(), +x[1]); if (d < dia(agora)) d = new Date(agora.getFullYear(), agora.getMonth() + 1, +x[1]); if (d.getDate() !== +x[1]) return false; data = d; }) ||
    tira(/ (?:n[ao] |para (?:a |o )?)?(?:proxim[ao] )?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira| feira)?( que vem| da semana que vem)?(?= |,|\.)/, (x) => { const d = DS.indexOf(x[1]); let k = (d - agora.getDay() + 7) % 7; if (!k && (h === null || h * 60 + m <= agora.getHours() * 60 + agora.getMinutes())) k = 7; if (x[2] === ' da semana que vem') { const seg = 7 - ((agora.getDay() + 6) % 7); k = seg + (d + 6) % 7; } data = soma(dia(agora), k); });
  if (h === null) tira(/ (?:de|pela) (manha)(?= |,|\.)| (?:a|de) (tarde|noite)(?= |,|\.)/, (x) => { h = x[1] ? 9 : x[2] === 'tarde' ? 14 : 19; });
  let q = rel; const temHora = h !== null || !!rel; if (!q) { q = data ? new Date(data) : dia(agora); if (h !== null) q.setHours(h, m); else q.setHours(9, 0); if (!data && h !== null && q < agora) q = soma(q, 1); if (rep === 'util') while ([0, 6].includes(q.getDay())) q = soma(q, 1); if (rep === 'semana' && q < agora) q = soma(q, 7); }
  let t = s.replace(/\s+/g, ' ').replace(/^[\s,.-]+|[\s,.-]+$/g, '').replace(/^(?:tenho|marcar|marque|lembrar de|me lembre de|lembrete:?|anotar|agendar)\s+/i, '').replace(/\s+(?:no|na|em|às|as|a|para|para o|para a|de|e)$/i, '').trim();
  return { t: t ? t[0].toUpperCase() + t.slice(1) : '', quando: q, rep, hora: temHora, dia: !!data || !!rel || !!rep };
}
// próximas vezes de um compromisso, a partir de uma data
export function vezes(c, de, ate, max = 400) {
  const r = [], t0 = deIso(c.q); let i = 0; if (!c.rep) { if (t0 >= de && t0 <= ate) r.push(t0); return r; }
  const faltam = Math.floor((de - t0) / 864e5); if (c.rep !== 'mes' && faltam > 8) i = c.rep === 'semana' ? Math.floor(faltam / 7) - 1 : faltam - 1; else if (faltam > 62) i = Math.floor(faltam / 31) - 1;
  const fora = new Set(c.fora || []);
  for (; r.length < max; i++) { let d; if (c.rep === 'mes') { const a = new Date(t0.getFullYear(), t0.getMonth() + i, 1, t0.getHours(), t0.getMinutes()), u = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(); d = new Date(a.getFullYear(), a.getMonth(), Math.min(t0.getDate(), u), t0.getHours(), t0.getMinutes()); } else d = soma(t0, c.rep === 'semana' ? 7 * i : i); if (d > ate) break; if (d < de || (c.rep === 'util' && [0, 6].includes(d.getDay())) || fora.has(iso(d))) continue; r.push(d); }
  return r;
}
export const proximos = (l, de = new Date(), dias = 60, max = 200) => l.flatMap((c) => vezes(c, de, soma(de, dias)).map((d) => ({ c, d }))).sort((a, b) => a.d - b.d).slice(0, max);
export const horaFala = (d) => { const h = d.getHours(), m = d.getMinutes(); if (h === 12 && !m) return 'ao meio-dia'; if (!h && !m) return 'à meia-noite'; const n = h === 1 ? 'à uma' : 'às ' + (h === 2 ? 'duas' : h === 21 ? 'vinte e uma' : h === 22 ? 'vinte e duas' : h); return n + (m === 30 ? ' e meia' : m ? ' e ' + m : h === 1 ? ' hora' : ' horas'); };
export const diaFala = (d, agora = new Date()) => { const k = Math.round((dia(d) - dia(agora)) / 864e5); return k === 0 ? 'hoje' : k === 1 ? 'amanhã' : k === 2 ? 'depois de amanhã' : k > 2 && k < 7 ? (d.getDay() % 6 ? 'na ' : 'no ') + DN[d.getDay()] : `${DN[d.getDay()]}, dia ${d.getDate() === 1 ? 'primeiro' : d.getDate()} de ${MN[d.getMonth()]}`; };
export const horaTela = (d) => p2(d.getHours()) + ':' + p2(d.getMinutes());
export const diaTela = (d, agora = new Date()) => { const s = diaFala(d, agora).replace(/^n[ao] /, ''); return s[0].toUpperCase() + s.slice(1); };
export const REP = { '': 'Uma vez', dia: 'Todo dia', util: 'De segunda a sexta', semana: 'Toda semana', mes: 'Todo mês' };
// arquivo .ics do Google Agenda, Outlook ou iPhone
export function deIcs(txt) {
  const l = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), r = []; let e = null; const lim = (s) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  const data = (k, v) => { const m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/); if (!m) return null; return m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], m[4] ? +m[4] : 9, m[5] ? +m[5] : 0); };
  for (const x of l) { if (x === 'BEGIN:VEVENT') e = {}; else if (x === 'END:VEVENT') { if (e?.q && e.t) r.push({ t: e.t, q: iso(e.q), rep: e.rep || '', onde: e.onde || '', fora: e.fora, ate: e.ate }); e = null; } else if (e) { const i = x.indexOf(':'), k = x.slice(0, i), v = x.slice(i + 1), n = k.split(';')[0]; if (n === 'SUMMARY') e.t = lim(v); else if (n === 'LOCATION') e.onde = lim(v); else if (n === 'DTSTART') e.q = data(k, v); else if (n === 'EXDATE') (e.fora ??= []).push(...v.split(',').map((z) => data(k, z)).filter(Boolean).map(iso)); else if (n === 'RRULE') { const f = v.match(/FREQ=(\w+)/)?.[1], int = +(v.match(/INTERVAL=(\d+)/)?.[1] || 1), by = v.match(/BYDAY=([\w,]+)/)?.[1]; e.rep = int > 1 ? '' : f === 'DAILY' ? 'dia' : f === 'WEEKLY' ? (by && ['MO', 'TU', 'WE', 'TH', 'FR'].every((z) => by.includes(z)) && !/SA|SU/.test(by) ? 'util' : 'semana') : f === 'MONTHLY' ? 'mes' : ''; const u = v.match(/UNTIL=(\w+)/); if (u) e.ate = +data('', u[1]); } } }
  return r.filter((x) => x.rep ? !(x.ate < Date.now()) : deIso(x.q) > Date.now() - 864e5).map(({ ate, ...x }) => x);
}
