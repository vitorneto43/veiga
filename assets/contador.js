// Conta as visitas do site para o painel. Não usa cookies e não guarda nome, e-mail nem endereço de internet.
(() => {
  try { if (localStorage.getItem('vg_dono')) return; } catch {} // aparelho do dono (já entrou no painel): não conta
  if (navigator.webdriver) return;
  const API = 'https://www.clientprospect.online/api/veiga', feito = new Set();
  let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
  const p = new URLSearchParams(location.search), tag = (p.get('utm_source') || '').slice(0, 60);
  // de qual divulgação a pessoa veio: vale só para esta visita (some ao fechar a aba)
  let camp = (p.get('utm_campaign') || '').slice(0, 30); try { camp ? sessionStorage.setItem('vg_camp', camp) : camp = sessionStorage.getItem('vg_camp') || ''; } catch {}
  const abre = document.currentScript?.dataset.abre; // página do próprio software: abrir já conta
  const post = (location.pathname.match(/^\/posts\/([\w-]+?)(?:\.html)?$/) || [])[1];
  const contar = (type, product) => {
    const k = type + (product || ''); if (feito.has(k)) return; feito.add(k);
    fetch(API, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'visita', type, product, post, ref, tag, camp }) }).catch(() => {});
  };
  if (window.top !== window) return; // simulador aberto dentro da pesquisa: a pesquisa já conta
  if (location.pathname.startsWith('/opiniao')) { window.VeigaConta = contar; return; }
  if (abre) { contar('clique', abre); return; }
  // quem abre o simulador de um software já abriu o software
  const simula = /^\/simulador\/[\w-]+/.test(location.pathname) ? document.body?.dataset.prod : location.pathname.startsWith('/topo-da-busca') ? 'Topo da Busca' : ''; if (simula) contar('clique', simula);
  contar('visita'); window.VeigaConta = contar; // a vitrine avisa qual cartão foi aberto
  const nome = e => {
    const v = e.closest('.vd[data-soft]'); if (v) return v.dataset.soft; // tela cheia da vitrine
    if (post) return ({ 'ainulon': 'Ainulon', 'client-prospect': 'Client Prospect', 'empreenda': 'Empreenda!', 'real-condominimo': 'Real Condominimo', 'search-to-sold': 'Search to Sold', 'sob-medida': 'Software sob medida', 'we-love-pdf': 'We Love PDF' })[post];
    const t = e.closest('#cards article')?.querySelector('.title'); if (t) return t.textContent.split('•')[0].trim();
    if (e.closest('#teste')) return e.textContent.trim();
    if (e.closest('.fim') && document.body.dataset.prod) return document.body.dataset.prod; // página de simulador
    if (e.closest('#sob-medida')) return 'Software sob medida';
  };
  const jogo = location.pathname.includes('veiguinhacontraosmonstrosempresariais') && 'Jogo do Veiguinha'; // página do jogo: conta só quem apertou Jogar
  document.addEventListener('click', ev => {
    if (jogo) { if (ev.target.closest?.('#jogar')) contar('clique', jogo); return; }
    const a = ev.target.closest?.('a[href^="http"], .vd-b a, .vt-resp, .rv-conv'); if (!a) return;
    const n = nome(a); if (n) contar('clique', n);
  });
  document.addEventListener('play', ev => { if (ev.target.muted) return; const n = nome(ev.target); if (n) contar('video', n); }, true);
})();
