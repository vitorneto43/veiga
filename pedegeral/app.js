import { el, pega, manda, foto, zap, agora, CASA, VEIGA } from './comum.js?v=3';
import { loja, estilo, exemplo } from './loja.js?v=3';
import { MODELOS, letra } from './modelos.js?v=2';
import { editor, novo } from './editor.js?v=2';
import { qr } from '/newbotnow/qr.js?v=1';
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), le = k => { try { return localStorage.getItem(k); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const PRECO = 'R$ 39 por mês'; let passe = le('gc_passe') || le('tv_passe'), eu = null, minha = null, cobra = '', depois = null, ed = null, rasc = null;
try { rasc = JSON.parse(le('pg_rascunho')); if (!rasc?.D?.visual) rasc = null; } catch {}
const recebe = x => { eu = x.eu; cobra = x.link; minha = x.loja; topo(); }, solta = d => ({ ...structuredClone(d), whats: d.whats.replace(/^55/, '') }), erroEl = () => el('p', { class: 'erro', role: 'alert' });
const mostra = n => { for (const x of ['inicio', 'tela', 'edita']) $(x).hidden = x !== n; document.body.classList.toggle('editando', n === 'edita'); };

/* ---------- busca ---------- */
const placa = l => { const st = agora(l.horario, l.uf); return el('li', '', el('a', { href: '?a=' + l.slug, style: estilo(l.visual) }, el('span', 'pi', l.foto && el('img', { src: foto(l.foto, 600), alt: '', loading: 'lazy' })), el('b', '', l.nome), el('span', '', [l.ramo, l.bairro].filter(Boolean).join(', ')), el('span', 'ab ' + (st.aberto ? 'sim' : ''), st.texto))); };
let espera, vez = 0;
async function procura() {
  const n = ++vez, r = $('res'); try {
    const x = await pega({ pedecana: 'lista', cidade: $('fCidade').value, ramo: $('fRamo').value, q: $('fQ').value }); if (n !== vez) return; if (x.cidades.length) { document.body.classList.add('tem'); $('procurar').hidden = false; }
    if ($('fCidade').options.length < 2) $('fCidade').append(...x.cidades.map(c => el('option', { value: c.nome }, `${c.nome}, ${c.uf}`))); if ($('fRamo').options.length < 2) $('fRamo').append(...x.ramos.map(c => el('option', { value: c.r }, c.r)));
    const l = $('fAberto').checked ? x.lojas.filter(k => agora(k.horario, k.uf).aberto) : [...x.lojas].sort((a, b) => agora(b.horario, b.uf).aberto - agora(a.horario, a.uf).aberto);
    r.replaceChildren(l.length ? el('ul', 'placas', l.map(placa)) : el('p', 'nada', $('fAberto').checked && x.lojas.length ? 'Nenhum aberto agora com essa busca. Tire o filtro para ver os horários.' : 'Nada com essa busca. Tente só o bairro ou só o produto.'));
  } catch (e) { if (n === vez && !$('procurar').hidden) r.replaceChildren(el('p', 'erro', e.message)); }
}
$('fQ').oninput = () => { clearTimeout(espera); espera = setTimeout(procura, 350); }; $('fCidade').onchange = $('fRamo').onchange = $('fAberto').onchange = procura; $('busca').onsubmit = e => { e.preventDefault(); procura(); };

/* ---------- o site de uma loja ---------- */
async function abre(slug) {
  mostra('tela'); document.body.classList.add('visita'); const t = $('tela'), k = slug === 'exemplo' ? 'lanche' : slug.replace(/^exemplo-/, '');
  if (slug.startsWith('exemplo') && MODELOS[k]) { const cx = el('div'); t.replaceChildren(el('p', 'faixa', 'Este site é um exemplo. ', el('a', { href: '?montar=' + k }, 'Usar este modelo no meu')), cx); loja(cx, 'exemplo', exemplo(k), { exemplo: true }); document.title = `Exemplo: ${MODELOS[k].nome}, no Pede Geral`; return; }
  t.replaceChildren(el('p', 'nada cheio', 'Abrindo.')); try {
    const x = await pega({ pedecana: slug }), d = x.dados, c = CASA + '?a=' + x.slug, cx = el('div'); t.replaceChildren(cx); loja(cx, x.slug, d); document.title = `${d.nome}, em ${d.bairro}, ${d.cidade}`; document.querySelector('meta[name=description]').content = `${d.nome}: horário, endereço, produtos e pedido pelo WhatsApp. ${d.rua}, ${d.bairro}, ${d.cidade}, ${d.uf}.`; document.querySelector('link[rel=canonical]').href = c; document.querySelector('meta[property="og:url"]').content = c; document.querySelector('meta[name=theme-color]').content = d.visual.marca;
    document.head.append(el('script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: d.nome, url: c, telephone: '+' + d.whats, address: { '@type': 'PostalAddress', streetAddress: d.rua, addressLocality: d.cidade, addressRegion: d.uf, addressCountry: 'BR' }, openingHoursSpecification: d.horario.map((h, i) => h && { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i], opens: h.a, closes: h.f }).filter(Boolean) }).replace(/</g, '\\u003c')));
    t.append(el('footer', 'pezinho', el('a', { href: './' }, 'Feito no Pede Geral'), el('button', { class: 'lk', type: 'button', onclick: () => avisa(x.slug, d.nome) }, 'Avisar um problema')));
  } catch (e) { t.replaceChildren(el('div', 'vazia', el('h1', '', e.s === 404 ? 'Este site não está no ar' : 'Não deu para abrir'), el('p', '', e.s === 404 ? 'O endereço pode ter mudado, ou o dono desligou a página.' : e.message), el('a', { class: 'bt pt', href: './' }, 'Ir para o Pede Geral'))); }
}
function avisa(slug, nome) {
  const d = $('porta'), t = el('textarea', { rows: 4, maxlength: 600 }), er = erroEl(); d.replaceChildren(el('h2', { id: 'pT' }, 'Avisar um problema'), el('form', { novalidate: true, onsubmit: async e => { e.preventDefault(); try { await manda({ action: 'denunciar', slug, texto: t.value }); d.replaceChildren(el('h2', { id: 'pT' }, 'Aviso enviado'), el('p', '', 'A Veiga Softwares vai olhar.'), el('button', { class: 'bt', type: 'button', onclick: () => d.close() }, 'Fechar')); } catch (x) { er.textContent = x.message; } } }, el('label', '', `O que há de errado com ${nome}?`, t), er, el('div', 'fila', el('button', { class: 'bt pt' }, 'Enviar'), el('button', { class: 'bt', type: 'button', onclick: () => d.close() }, 'Fechar')))); d.showModal();
}

/* ---------- editor e publicação ---------- */
const ctx = { D: null, passe: () => passe, guarda: D => { rasc = { D, de: minha?.slug || '', sujo: true }; poe('pg_rascunho', JSON.stringify(rasc)); }, comConta: f => comConta(f), sair: () => { location.href = './'; }, publicar };
function edita(k) {
  mostra('edita'); const outro = minha && rasc?.sujo && rasc.de !== minha.slug; if (outro) rasc = null;
  ctx.D = rasc?.sujo && !k ? rasc.D : minha && !k ? solta(minha.dados) : novo(MODELOS[k] ? k : 'lanche'); if (k && minha) ctx.D = rasc?.sujo ? rasc.D : solta(minha.dados); ed = editor($('edita'), ctx);
}
const copia = (t, v) => { const b = el('button', { class: 'bt', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(v); b.textContent = 'Copiado'; } catch { b.textContent = 'Segure no endereço para copiar'; } setTimeout(() => { b.textContent = t; }, 2000); } }, t); return b; };
const assinar = () => cobra ? el('a', { class: 'bt pt', href: `${cobra}?client_reference_id=pc_${eu.id}&prefilled_email=${encodeURIComponent(eu.email)}` }, `Assinar por ${PRECO}`) : el('a', { class: 'bt pt', target: '_blank', rel: 'noopener', href: zap(VEIGA, `Olá! Quero pôr no ar o site ${minha?.dados.nome || ''} no Pede Geral, por ${PRECO}. O e-mail da minha conta é ${eu.email}.`) }, 'Assinar pelo WhatsApp');
function publicar(painel, limpo) {
  const D = ctx.D, ex = D.itens.filter(x => x.ex), falta = [[!D.nome.trim(), 'o nome'], [D.whats.replace(/\D/g, '').length < 10, 'o WhatsApp com DDD'], [!D.rua.trim(), 'a rua'], [!D.bairro.trim(), 'o bairro'], [!D.cidade.trim(), 'a cidade'], [!D.horario.some(Boolean), 'o horário']].filter(x => x[0]).map(x => x[1]);
  if (falta.length) return painel('Publicar', el('p', '', `Falta só ${falta.length > 1 ? falta.slice(0, -1).join(', ') + ' e ' + falta.at(-1) : falta[0]}.`), el('button', { class: 'bt pt', type: 'button', onclick: () => ed.abre('dados') }, 'Preencher'));
  if (ex.length) return painel('Publicar', el('p', '', `${ex.length === 1 ? 'Um produto veio' : ex.length + ' produtos vieram'} do modelo e você não mexeu: ${ex.map(x => x.nome).join(', ')}. Você vende ${ex.length === 1 ? 'ele' : 'todos'}?`), el('div', 'fila', el('button', { class: 'bt pt', type: 'button', onclick: () => { D.itens = D.itens.filter(x => !x.ex); ctx.guarda(D); ed.troca(D); D.itens.length ? publicar(painel, limpo) : ed.abre('produtos'); } }, 'Tirar os do modelo'), el('button', { class: 'bt', type: 'button', onclick: () => { for (const x of ex) delete x.ex; ctx.guarda(D); publicar(painel, limpo); } }, 'Vendo sim, manter')));
  if (!D.itens.some(x => x.nome.trim())) return painel('Publicar', el('p', '', 'Coloque pelo menos um produto ou serviço.'), el('button', { class: 'bt pt', type: 'button', onclick: () => ed.abre('produtos') }, 'Colocar'));
  const er = erroEl(), ok = el('input', { type: 'checkbox' }), go = el('button', { class: 'bt pt', type: 'button', onclick: () => { if (!minha && !ok.checked) { er.textContent = 'Confirme que o negócio é seu ou que você cuida dele.'; return ok.focus(); } comConta(async () => { go.disabled = true; er.textContent = ''; try { recebe(await manda({ action: 'salvar', conta: passe, dados: { ...limpo(), whats: D.whats } })); ctx.D = solta(minha.dados); rasc = null; poe('pg_rascunho'); ed.troca(ctx.D); noar(painel); } catch (e) { er.textContent = e.message; if (e.s === 401) sai(); } go.disabled = false; }); } }, eu?.pro ? 'Publicar agora' : 'Guardar e continuar');
  painel('Publicar', el('p', '', minha ? 'As mudanças entram no ar assim que você tocar no botão.' : 'Guarde na sua conta. Depois, é só assinar e o site entra no ar.'), !minha && el('label', 'sim', ok, el('span', '', 'O negócio é meu ou eu cuido dele, e ele tem autorização para funcionar.')), er, go);
}
function noar(painel) {
  const link = CASA + '?a=' + minha.slug, er = erroEl(), age = async x => { try { recebe(await manda({ conta: passe, ...x })); if (!minha) { poe('pg_rascunho'); location.href = './'; } else noar(painel); } catch (e) { er.textContent = e.message; } }, apaga = el('button', { class: 'lk', type: 'button', onclick: () => { if (!apaga.dataset.ok) { apaga.dataset.ok = 1; apaga.textContent = 'Apagar o site e as fotos mesmo?'; return; } age({ action: 'apagar' }); } }, 'Apagar o site'), cancela = eu.assina && el('p', 'dica', 'Para cancelar a assinatura, chame ', el('a', { href: zap(VEIGA, 'Olá! Quero cancelar o Pede Geral.') }, 'no WhatsApp'), '. Sem multa.');
  if (minha.suspenso) return painel('Site fora do ar', el('p', '', 'A Veiga Softwares tirou do ar para conferir um problema. ', el('a', { href: zap(VEIGA, `Olá! O site ${minha.dados.nome} no Pede Geral saiu do ar.`) }, 'Fale com a gente'), '.'));
  if (!eu.pro) return painel('Assine e entra no ar', el('p', 'valor', PRECO), el('ul', 'tl', ['Site com endereço próprio e QR Code', 'Todos os modelos, letras e cores', 'Até 300 produtos, com foto e preço', 'Pedidos no seu WhatsApp, sem comissão', 'Seu negócio na busca do Pede Geral'].map(x => el('li', '', x))), assinar(), el('p', 'dica', 'O seu site já está guardado. Cancela quando quiser, sem multa.'), apaga, er);
  if (!minha.ligado) return painel('O site está desligado', el('p', '', 'Os clientes não veem nada agora.'), el('button', { class: 'bt pt', type: 'button', onclick: () => age({ action: 'ligar', valor: true }) }, 'Pôr no ar de novo'), cancela, apaga, er);
  const s = qr(link), baixa = () => { const a = el('a', { href: URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })), download: `qr-${minha.slug}.svg` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  painel('Está no ar', el('p', '', `Nos últimos 30 dias: ${minha.vistos} ${minha.vistos === 1 ? 'visita' : 'visitas'} e ${minha.pedidos} ${minha.pedidos === 1 ? 'pedido' : 'pedidos'} para o WhatsApp.`), el('code', 'cod', link), el('div', 'fila', el('a', { class: 'bt pt', href: link, target: '_blank', rel: 'noopener' }, 'Abrir o site'), copia('Copiar o endereço', link), el('a', { class: 'bt', href: `https://wa.me/?text=${encodeURIComponent(`${minha.dados.nome} agora tem site. Veja e peça por aqui: ${link}`)}`, target: '_blank', rel: 'noopener' }, 'Mandar para os clientes')), s && el('div', 'qr', el('div', { html: s, role: 'img', 'aria-label': 'QR Code do site' }), el('div', '', el('b', '', 'QR Code do balcão'), el('button', { class: 'bt', type: 'button', onclick: baixa }, 'Baixar'))), el('button', { class: 'bt', type: 'button', onclick: () => age({ action: 'ligar', valor: false }) }, 'Tirar do ar por enquanto'), cancela, apaga, er);
}

/* ---------- conta, a mesma dos outros sistemas ---------- */
const topo = () => { $('bConta').textContent = eu ? 'Conta' : 'Entrar'; $('bMontar').textContent = minha ? 'Meu site' : 'Criar meu site'; }, sai = () => { passe = null; eu = null; minha = null; poe('gc_passe'); poe('tv_passe'); topo(); };
const comConta = f => { if (passe && eu) return f(); depois = f; porta('criar'); };
const conta = async x => { const r = await fetch('https://www.clientprospect.online/api/ant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) }).catch(() => { throw new Error('A internet falhou. Tente de novo.'); }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Não deu certo. Tente de novo.'); return j; };
function porta(m) {
  const d = $('porta'), n = el('input', { maxlength: 60, autocomplete: 'name' }), e = el('input', { type: 'email', maxlength: 160, autocomplete: 'username' }), s = el('input', { type: 'password', autocomplete: m === 'criar' ? 'new-password' : 'current-password' }), a = el('input', { type: 'checkbox' }), er = erroEl(), go = el('button', { class: 'bt pt' }, { criar: 'Criar conta', login: 'Entrar', esqueci: 'Mandar o link' }[m]);
  const vai = async ev => {
    ev.preventDefault(); er.textContent = ''; go.disabled = true; try {
      if (m === 'esqueci') { await conta({ action: 'esqueci', email: e.value }); er.textContent = 'Se houver conta com esse e-mail, o link chega em instantes. Ele abre a página do ANT, que usa a mesma conta.'; go.disabled = false; return; }
      const r = await conta({ action: m, name: n.value, email: e.value, password: s.value, accept: a.checked }); passe = r.token; poe('gc_passe', passe); recebe(await manda({ action: 'eu', conta: passe })); d.close(); const f = depois; depois = null;
      if (minha && rasc?.sujo && rasc.de !== minha.slug) { rasc = null; poe('pg_rascunho'); edita(); return; } f ? f() : edita();
    } catch (x) { er.textContent = x.message; go.disabled = false; }
  };
  d.replaceChildren(el('div', 'cab', el('h2', { id: 'pT' }, { criar: 'Crie a sua conta', login: 'Entre', esqueci: 'Nova senha' }[m]), el('button', { class: 'bt mini', type: 'button', onclick: () => d.close() }, 'Fechar')), el('form', { novalidate: true, onsubmit: vai }, m === 'criar' && el('label', '', 'Seu nome', n), el('label', '', 'E-mail', e), m !== 'esqueci' && el('label', '', 'Senha', m === 'criar' && el('span', 'dica', 'Pelo menos 8 caracteres'), s), m === 'criar' && el('label', 'sim', a, el('span', '', 'Tenho 18 anos ou mais e li as ', el('a', { href: 'termos.html', target: '_blank' }, 'regras'), '.')), er, go), el('p', 'fila', m !== 'login' && el('button', { class: 'lk', type: 'button', onclick: () => porta('login') }, 'Já tenho conta'), m !== 'criar' && el('button', { class: 'lk', type: 'button', onclick: () => porta('criar') }, 'Criar conta'), m === 'login' && el('button', { class: 'lk', type: 'button', onclick: () => porta('esqueci') }, 'Esqueci a senha')), el('p', 'dica', 'É a mesma conta dos outros sistemas da Veiga Softwares.'));
  if (!d.open) d.showModal(); (m === 'criar' ? n : e).focus();
}
function verConta() { const d = $('porta'); d.replaceChildren(el('div', 'cab', el('h2', { id: 'pT' }, 'Conta'), el('button', { class: 'bt mini', type: 'button', onclick: () => d.close() }, 'Fechar')), el('p', '', `${eu.nome}, ${eu.email}`), el('p', '', eu.pro ? (eu.cortesia ? 'Cortesia: você usa sem pagar.' : eu.assina ? 'A sua assinatura está ativa.' : `Pago até ${new Date(eu.ate).toLocaleDateString('pt-BR')}.`) : 'Sem assinatura. O site fica guardado, mas não aparece para os clientes.'), el('div', 'fila', !eu.pro && minha && assinar(), el('button', { class: 'bt', type: 'button', onclick: () => { sai(); rasc = null; poe('pg_rascunho'); location.href = './'; } }, 'Sair'))); d.showModal(); }
$('bConta').onclick = () => eu ? verConta() : (depois = null, porta('login')); const monta = (e, k) => { e?.preventDefault(); history.replaceState(null, '', '?montar' + (k ? '=' + k : '')); edita(k); if (minha && !k && !rasc?.sujo) noar(ed.poe); }; $('bMontar').onclick = e => monta(e); document.querySelectorAll('[data-montar]').forEach(b => { b.onclick = e => monta(e, rasc || minha ? null : ''); });

/* ---------- começo ---------- */
const slug = Q.get('a'), quer = Q.has('montar');
if (slug) abre(slug); else if (quer) edita(MODELOS[Q.get('montar')] ? Q.get('montar') : null);
else {
  const g = $('galeria'), olho = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { olho.unobserve(x.target); loja(x.target, 'mini', exemplo(x.target.dataset.m), { mini: true }); } }), { rootMargin: '300px' });
  g.append(...Object.entries(MODELOS).map(([k, m]) => { const mn = el('div', { class: 'mn', 'data-m': k, inert: true }); olho.observe(mn); return el('li', '', el('a', { href: '?montar=' + k, onclick: e => monta(e, k) }, mn, el('b', '', m.nome), el('span', '', m.diz)), el('a', { class: 'ver', href: '?a=exemplo-' + k }, 'Ver o exemplo')); }));
  for (const [i, k] of [['m1', 'moda'], ['m2', 'lanche'], ['m3', 'placa']]) loja($(i), 'mini', exemplo(k), { mini: true }); procura();
}
if (passe) manda({ action: 'eu', conta: passe }).then(x => { recebe(x); if (quer && !slug && minha && (!rasc?.sujo || rasc.de !== minha.slug)) { rasc = null; poe('pg_rascunho'); edita(); noar(ed.poe); } }, e => { if (e.s === 401) sai(); });
