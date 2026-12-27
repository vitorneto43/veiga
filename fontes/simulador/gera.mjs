// Cria as páginas dos simuladores a partir de assets/simuladores.js e assets/produtos.js. Rode na raiz: node fontes/simulador/gera.mjs
import fs from 'fs'; import vm from 'vm';
const w = {}; vm.createContext({ window: w }); const c = vm.createContext({ window: w }); for (const f of ['produtos', 'simuladores']) vm.runInContext(fs.readFileSync(`assets/${f}.js`, 'utf8'), c);
const S = w.VEIGA_SIMS, P = w.VEIGA_PRODUTOS, U = 'https://www.veigasoftwares.com.br', V = 1, e = (t) => String(t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
const cab = (t, d, u, x = '') => `<!doctype html>
<html lang="pt-br"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t)} | Veiga Softwares</title><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/img/icone.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/img/icone.png">
<meta name="description" content="${e(d)}"><link rel="canonical" href="${U}${u}"><meta property="og:title" content="${e(t)}"><meta property="og:description" content="${e(d)}"><meta property="og:url" content="${U}${u}"><meta property="og:image" content="${U}/img/veiga.png">
<link rel="stylesheet" href="/assets/simulador.css?v=${V}">${x}</head>`;
const li = (s) => `<li><a href="/simulador/${s.id}/"><i style="--k:${s.cor}"></i><span><b>${e(s.nec)}</b><small>${e(s.prod)}</small></span><em>Testar</em></a></li>`;
const fim = `<script src="/assets/produtos.js?v=12"></script><script src="/assets/simuladores.js?v=${V}"></script><script src="/assets/simulador.js?v=${V}"></script><script src="/assets/veiguinha.js?v=5" defer></script><script src="/assets/contador.js?v=3" defer></script></body></html>\n`;
fs.writeFileSync('simulador/index.html', cab('Encontre o seu simulador e teste agora', 'Diga o que a sua empresa faz e teste o sistema certo com os seus próprios dados. Sem cadastro.', '/simulador/') + `
<body><div class="w"><div class="top"><a href="/">Veiga Softwares</a></div>
<h1>Encontre o seu simulador</h1><p class="lead">Diga o que você faz ou o que precisa. Teste com os seus dados, sem cadastro.</p>
<form class="acha" id="acha" role="search"><input type="search" name="q" maxlength="80" placeholder="Ex.: vidraçaria" aria-label="O que você faz ou precisa?" autocomplete="off"><button>Achar</button></form><div class="ach" id="ach" aria-live="polite"></div>
<h2>Para a sua empresa</h2><ul class="lin">${S.filter((s) => s.emp).map(li).join('')}</ul>
<h2>Para você e a sua família</h2><ul class="lin">${S.filter((s) => !s.emp).map(li).join('')}</ul>
<h2>Não achou o seu?</h2><p class="lead">Escolha as funções e veja o seu próprio software aparecer na tela, com o preço na hora.</p><div class="fim"><a class="go" href="/monte-seu-software/">Montar o meu software</a></div></div>
` + fim);
for (const s of S) { const p = P.find((x) => x.nome === s.prod); if (!p) throw Error(s.prod); const u = `/simulador/${s.id}/`, D = [...s.duv, ['Quanto custa?', p.preco, '', 1]], lk = s.link || p.link, fora = /^http/.test(lk) ? ' target="_blank" rel="noopener"' : '';
  fs.mkdirSync('simulador/' + s.id, { recursive: true });
  fs.writeFileSync(`simulador/${s.id}/index.html`, cab(s.tit, s.desc, u) + `
<body data-sim="${s.id}" data-prod="${e(s.prod)}" style="--c:${s.cor}"><div class="w"><div class="top"><a href="/simulador/">Todos os simuladores</a><a href="/">Veiga Softwares</a></div>
<h1>${e(s.h)}</h1><p class="lead">${e(s.sub)}</p>
<div class="jan" id="sim"><noscript><div class="cor"><p>Para usar o simulador, ligue o JavaScript do navegador.</p></div></noscript></div><p class="nt">O que você digita aqui fica só no seu aparelho.${s.id === 'google' ? ' Ao tocar em Analisar, os dados vão para a análise.' : ' É uma amostra simples do que o sistema faz.'}</p>
<h2>Quer continuar?</h2><div class="fim"><a class="go" href="${lk}"${fora}>${e(s.bt)}</a><a id="zap" href="https://wa.me/5581992512747" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
<h2>Ficou alguma dúvida?</h2><form class="acha per" id="per"><input maxlength="200" placeholder="Pergunte sobre o ${e(s.prod)}" aria-label="Sua pergunta sobre o ${e(s.prod)}" autocomplete="off"><button>Perguntar</button></form><div class="pr" id="pr" role="status"></div>
<div class="dv" id="dv">${D.map(([q, r, k, pr]) => `<details${pr ? ' data-preco' : ''} data-k="${e(k)}"><summary>${e(q)}</summary><p>${e(r)}</p></details>`).join('')}</div>
<h2>Outros simuladores</h2><ul class="lin">${S.filter((x) => x !== s && !!x.emp === !!s.emp).slice(0, 4).map(li).join('')}</ul></div>
` + fim); }
// mapa do site
let m = fs.readFileSync('sitemap.xml', 'utf8').replace(/  <url><loc>[^<]*\/simulador\/[^\n]*\n/g, ''); const h = new Date().toISOString().slice(0, 10);
m = m.replace('</urlset>', ['', ...S.map((s) => s.id + '/')].map((x) => `  <url><loc>${U}/simulador/${x}</loc><lastmod>${h}</lastmod></url>\n`).join('') + '</urlset>'); fs.writeFileSync('sitemap.xml', m); console.log(S.length, 'simuladores');
