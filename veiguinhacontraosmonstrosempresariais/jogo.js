// Veiguinha contra os Monstros Empresariais. Cada fase é uma linha desta lista.
// mc: cor do feitiço do monstro; acorda: o que a pessoa diz quando o poder a desperta; placa: o que o zumbi carrega; diz: o que ele fala; solo: cor do chão; link e cta: aparecem quando o monstro cai.
const V = 'veigasoftwares.com.br/posts/';
const FASES = [
  { m: 'Monstro dos Boletos', p: 'Real Condominimo', cor: '#ffc928', solo: '#b08a5e', placa: 'VENCIDO', mc: '#e8dcc0', acorda: 'Paguei em dia!', diz: ['Boleeeto…', 'Cadê o síndicooo…', 'Vazamentooo…'], link: 'realcondominimo.com.br', cta: '15 dias grátis para testar' },
  { m: 'Monstro dos Clientes Escondidos', p: 'Client Prospect', cor: '#59d8ff', solo: '#4b4470', placa: '0 CLIENTE', mc: '#8a3df0', acorda: 'Chegou cliente!', diz: ['Clieeente…', 'Ninguém ligouuu…', 'Loja vaziaaa…'], link: 'clientprospect.online', cta: 'Grátis com 50 empresas por mês' },
  { m: 'Monstro da Vidraçaria', p: 'FX', cor: '#3df0c0', solo: '#5b6f68', placa: 'QUEBROU', mc: '#2fae5a', acorda: 'Vidro certo!', diz: ['Vidro errado…', 'Atrasou de novooo…', 'Cadê o lucrooo…'], link: 'fxvidracarias.com', cta: '14 dias grátis, sem cartão' },
  { m: 'Monstro do PDF Travado', p: 'We Love PDF', cor: '#ff6b6b', solo: '#9c8468', placa: 'TRAVADO', mc: '#b9c6d2', acorda: 'Abriu!', diz: ['Não abreee…', 'Senhaaa…', 'Converteee…'], link: 'pdfwelove.com', cta: 'Grátis, sem cadastro' },
  { m: 'Monstro da Especulação', p: 'Search to Sold', cor: '#4aa3ff', solo: '#6d3a35', placa: 'SUBIU R$', mc: '#e0202c', acorda: 'Achei casa!', diz: ['Aluguel subiuuu…', 'Sem casaaa…', 'Caro demaaais…'], link: 'veigasoftwares.com.br', nome: 'Veiga Softwares', cta: 'Conheça os outros softwares' },
  { m: 'Monstro da Mentira', p: 'Ainulon', cor: '#38e8ff', solo: '#a5642f', placa: 'É FAKE', mc: '#6fdc7a', acorda: 'Era mentira!', diz: ['Recebi no zaaap…', 'É verdadeee…', 'Compartilhaaa…'], link: 'ainulon.com', cta: 'Pesquisar é grátis' },
  { m: 'Monstro da Falência', p: 'Empreenda!', cor: '#ffb020', solo: '#7d6a5c', placa: 'FECHADO', mc: '#ff3a2a', acorda: 'Abrimos de novo!', diz: ['Falimooos…', 'Caixa zerooo…', 'Sem estoqueee…'], link: 'veiganeto48.itch.io/empreenda-simulador-de-gesto', nome: 'Empreenda! no itch.io', cta: 'Aprenda gestão jogando' },
  { m: 'Monstro do Lixo', p: 'Lixo na Hora', cor: '#7dff5a', solo: '#574457', placa: 'FEDEU', mc: '#a6d32a', acorda: 'Rua limpa!', diz: ['Que cheirooo…', 'Já passouuu?', 'O caminhãooo…'], link: 'lixonahora.com', cta: 'Em breve' },
  { m: 'Monstro da Taxa', p: 'Doom', cor: '#35c9ff', solo: '#2d3450', placa: 'TAXADO', mc: '#7d8f86', acorda: 'Sobrou dinheiro!', diz: ['Taxaaa…', 'Sobrou nadaaa…', 'Rodei à toaaa…'], link: V + 'doom.html', nome: 'Doom', cta: 'Em breve: 10% de taxa para o motorista' },
  { m: 'Monstro do Currículo Ignorado', p: 'ATS Inteligente', cor: '#55e0ff', solo: '#3c4148', placa: 'RECUSADO', mc: '#4de06a', acorda: 'Me chamaram!', diz: ['Uma vagaaa…', 'Ninguém leuuu…', 'Entrevistaaa…'], link: V + 'ats-inteligente.html', nome: 'ATS Inteligente', cta: 'Compare seu currículo com a vaga' },
  { m: 'Monstro das Letras', p: 'Photo to Talk', cor: '#ff7be0', solo: '#c9a07c', placa: 'A?Ç@#', mc: '#8d4bff', acorda: 'Consigo ler!', diz: ['Que letra é essaaa…', 'Não consigo leeer…', 'Embaralhouuu…'], link: V + 'photo-to-talk.html', nome: 'Photo to Talk', cta: 'Grátis na Play Store' },
  { m: 'Monstro da Foto Chapada', p: 'Foto em 3D', cor: '#b98bff', solo: '#c0a584', placa: 'SÓ 2D', mc: '#7b3fe0', acorda: 'Ganhei volume!', diz: ['Fiquei planooo…', 'Virei papeeel…', 'Sem volumeee…'], link: V + 'foto-em-3d.html', nome: 'Foto em 3D', cta: 'Em breve' },
  { m: 'Monstro da Árvore Doente', p: 'PV Ambiental', cor: '#6dff4d', solo: '#77706a', placa: 'CUIDADO', mc: '#a87542', acorda: 'Árvore cuidada!', diz: ['Vai caiiir…', 'Meu carrooo…', 'Olha o galhooo…'], link: V + 'pv-ambiental.html', nome: 'PV Ambiental', cta: 'Em breve' },
  { m: 'Monstro da Neblina', p: 'Óculos Guia', cor: '#8fd8ff', solo: '#a08668', placa: 'NÃO VEJO', mc: '#aab4bd', acorda: 'Estou vendo!', diz: ['Quem está aííí…', 'Tudo embaçadooo…', 'Cadê a ruaaa…'], link: V + 'oculos-guia.html', nome: 'Óculos Guia', cta: 'Em teste' },
  { m: 'Monstro Engolidor de Ideias', p: 'Vision Market', cor: '#ffd84a', solo: '#ad8463', placa: 'SEM IDEIA', mc: '#a04be0', acorda: 'Tive uma ideia!', diz: ['Tive uma ideiaaa…', 'Esqueciii…', 'Roubaraaam…'], link: V + 'vision-market.html', nome: 'Vision Market', cta: 'Em breve' }
];
{
const $ = i => document.getElementById(i), cv = $('c'), x = cv.getContext('2d'), R = Math.random, TAU = Math.PI * 2;
const PELE = ['#8d5a3b', '#c98d62', '#e8b48c', '#6b4129'], ROUPA = ['#e5484d', '#f2a51a', '#2f7de1', '#8e4ec6', '#0fa37f', '#e93d82'];
let W, H, S, chao, est = 'capa', f = 0, F = FASES[0], g = null, ult = 0, salvo = { ate: 0, ok: [], rec: 0, mudo: 0 };
try { Object.assign(salvo, JSON.parse(localStorage.getItem('veiguinha') || '{}')); } catch {}
const gravar = () => { try { localStorage.setItem('veiguinha', JSON.stringify(salvo)); } catch {} };

// imagens
const IM = {}, im = n => IM[n] || (IM[n] = Object.assign(new Image(), { src: `img/${n}.webp` })), ok = i => i.complete && i.naturalWidth;
['corpo', 'perna1', 'perna2', 'pulo', 'fundo5'].forEach(im); FASES.forEach((_, i) => im('monstro' + (i + 1)));

function medir() {
  const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  H = 720; W = Math.min(H * w / h, 1280); S = h / H; if (H * w / h > 1280) S = w / 1280;
  H = h / S; W = w / S; cv.width = w * d; cv.height = h * d; x.setTransform(S * d, 0, 0, S * d, 0, 0); x.imageSmoothingQuality = 'high';
  chao = H - 150;
}
addEventListener('resize', medir); medir();

// som: tudo feito na hora, sem arquivos
let ac, comp = 0, prox = 0;
const nota = (fq, t, d = .12, tipo = 'square', v = .05, fim) => { if (!ac || salvo.mudo) return; const o = ac.createOscillator(), a = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(fq, t); if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .02); };
const som = { pulo: () => nota(300, ac?.currentTime, .16, 'square', .05, 700), tiro: () => nota(900, ac?.currentTime, .18, 'sawtooth', .05, 200), cura: () => [523, 659, 784].forEach((n, i) => nota(n, ac?.currentTime + i * .06, .14, 'triangle', .1)), dano: () => nota(220, ac?.currentTime, .35, 'sawtooth', .09, 60), moeda: () => [988, 1319].forEach((n, i) => nota(n, ac?.currentTime + i * .07, .16, 'square', .05)), super: () => { nota(120, ac?.currentTime, .9, 'sawtooth', .1, 1400); nota(60, ac?.currentTime, .9, 'square', .08, 300); }, vence: () => [523, 659, 784, 1047, 784, 1047].forEach((n, i) => nota(n, ac?.currentTime + i * .13, .26, 'square', .07)) };
const abrirSom = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => {}); } catch {} };
function musica() {
  if (!ac || salvo.mudo || est !== 'jogo') return; const t = ac.currentTime; if (prox < t) prox = t + .05;
  while (prox < t + .25) { const b = g.chefe ? [98, 98, 117, 98, 131, 98, 123, 117] : [131, 196, 165, 196, 147, 220, 175, 196], m = g.chefe ? [0, 392, 0, 370, 0, 392, 466, 0] : [523, 0, 659, 784, 0, 587, 698, 0], k = comp % 8, tr = 2 ** ((f % 5) / 12); nota(b[k] * tr, prox, .16, 'triangle', .11); if (m[k] && (comp >> 3) % 2) nota(m[k] * tr, prox, .1, 'square', .018); if (k % 2) nota(4000, prox, .03, 'square', .008); comp++; prox += g.chefe ? .155 : .175; }
}

function nova(i) {
  f = i; F = FASES[i]; im('fundo' + (i + 1)); document.documentElement.style.setProperty('--p', F.cor);
  g = { t: 0, vida: 3, pts: 0, cam: 0, carga: 100, sup: 0, inv: 0, y: 0, vy: 0, pulos: 0, coy: 0, tiroT: 0, z: [], tiro: [], bola: [], orbe: [], pt: [], txt: [], pz: 1.2, chefe: null, dur: 24 + i * .6, vel: 215 + i * 7, treme: 0, raio: 0, salvos: 0, fimT: 0 };
  $('np').textContent = F.p; est = 'jogo'; tela(); aviso(F.m + ' zumbizou todo mundo!', 2.4); hud();
}
let avT; const aviso = (t, s = 1.4) => { $('av').textContent = t; clearTimeout(avT); avT = setTimeout(() => $('av').textContent = '', s * 1000); };
function tela() {
  $('capa').hidden = est !== 'capa'; $('fases').hidden = est !== 'fases'; $('fim').hidden = !['venceu', 'perdeu', 'pausa'].includes(est);
  $('hud').hidden = $('ctl').hidden = est !== 'jogo'; if (est !== 'jogo') $('av').textContent = '';
}
function hud() {
  $('vidas').textContent = '♥'.repeat(Math.max(0, g.vida)) + '♡'.repeat(3 - Math.max(0, g.vida)); $('vidas').ariaLabel = g.vida + ' vidas'; $('pts').textContent = g.pts;
  $('barra').firstChild.style.width = (g.chefe ? g.chefe.hp : Math.min(100, g.t / g.dur * 100)) + '%'; $('barra').firstChild.style.background = g.chefe ? '#ff3b4e' : F.cor;
  $('carga').style.width = g.carga + '%'; const s = !!g.sup; $('poder').classList.toggle('super', s); $('poder').firstChild.textContent = s ? 'SUPER!' : 'PODER';
}
function fim(q) {
  est = q; const v = q === 'venceu', p = q === 'pausa', ult = f === FASES.length - 1;
  if (v) { if (!salvo.ok.includes(f)) salvo.ok.push(f); salvo.ate = Math.max(salvo.ate, Math.min(14, f + 1)); salvo.rec = Math.max(salvo.rec, g.pts); gravar(); som.vence(); }
  $('ft').textContent = p ? 'Pausa' : v ? (ult ? 'Você venceu os 15 monstros!' : 'Monstro destruído!') : 'Os zumbis pegaram você';
  $('fx').textContent = p ? F.m : v ? `${F.p} acabou com o ${F.m}. Você acordou ${g.salvos} ${g.salvos === 1 ? 'pessoa' : 'pessoas'} e fez ${g.pts} pontos.` : `Solte o poder ${F.p} para acordar as pessoas. Pule quem chegar perto demais.`;
  const c = $('cta'); c.hidden = !v; c.href = 'https://' + (/^(ainulon|searchtosold|lixonahora|veiganeto48)/.test(F.link) ? '' : 'www.') + F.link; c.children[0].textContent = F.nome || F.link; c.children[1].textContent = F.cta;
  $('seg').textContent = p ? 'Continuar' : v ? (ult ? 'Jogar de novo' : 'Próxima fase') : 'Tentar de novo'; tela();
}

// ações
const pular = () => { if (est !== 'jogo' || g.fimT) return; if (g.pulos < 2) { g.vy = g.pulos ? -640 : -780; g.pulos++; g.y -= 1; som.pulo(); po(hx(), chao + g.y, '#fff8', 6); } };
const solta = () => { if (est === 'jogo' && g.vy < -300) g.vy *= .55; };
const atirar = () => {
  if (est !== 'jogo' || g.fimT) return;
  if (g.sup) { g.sup = 0; g.raio = .9; g.tiroT = .9; g.treme = .8; som.super(); aviso('PODER ' + F.p.toUpperCase() + '!', 1.1); g.z.forEach(curar); g.bola.length = 0; if (g.chefe) bater(34); hud(); return; }
  if (g.carga < 22 || g.tiroT > .12) return; g.carga -= 22; g.tiroT = .28; som.tiro(); g.tiro.push({ x: hx() + 60, y: chao + g.y - 112, t: 0 });
};
const hx = () => Math.min(W * .2, 150) + 22;
const po = (X, Y, c, n = 10, v = 160) => { for (let i = 0; i < n; i++) g.pt.push({ x: X, y: Y, vx: (R() - .5) * v * 2, vy: -R() * v * 1.6, c, t: .5 + R() * .5, r: 3 + R() * 5 }); if (g.pt.length > 160) g.pt.splice(0, g.pt.length - 160); };
const curar = z => { if (z.ok) return; z.ok = .01; g.salvos++; g.pts += 10; som.cura(); po(z.x, chao - 70, F.cor, 14); g.txt.push({ x: z.x, y: chao - 150, s: '+10', t: .9 }); };
const bater = d => { const c = g.chefe; if (!c || c.hp <= 0) return; c.hp = Math.max(0, c.hp - d); c.dor = .3; g.pts += d; po(c.x, chao - 210, F.cor, d > 9 ? 40 : 10, d > 9 ? 330 : 160); if (!c.hp) { g.fimT = 2.4; g.bola.length = 0; g.treme = 1.6; som.super(); g.z.forEach(curar); aviso('BUUUM!', 1.6); } };
const ferir = () => { if (g.inv > 0 || g.fimT || g.raio > 0) return; g.vida--; g.inv = 1.7; g.treme = .35; som.dano(); po(hx(), chao + g.y - 60, '#ff4d5e', 12); if (g.vida <= 0) fim('perdeu'); };

function passo(d) {
  g.t += d; g.cam += g.vel * d * (g.chefe ? .55 : 1); g.carga = Math.min(100, g.carga + 26 * d); g.inv -= d; g.tiroT -= d; g.treme -= d; g.raio -= d;
  g.vy += (g.vy > 0 ? 2500 : 2000) * d; g.y += g.vy * d; if (g.y >= 0) { if (g.vy > 500) po(hx(), chao, '#fff6', 4, 80); g.y = 0; g.vy = 0; g.pulos = 0; } else if (!g.pulos) g.pulos = 1;
  if (!g.chefe && g.t > g.dur) { g.chefe = { x: W + 220, hp: 100, t: 0, a: 1.6, o: 3, dor: 0 }; aviso('Lá vem o ' + F.m + '!', 2); g.treme = 1; }
  // zumbis
  g.pz -= d; if (g.pz < 0 && !g.fimT && g.t < g.dur - 1.5 || g.pz < 0 && g.chefe && g.chefe.t > 3 && !g.fimT) {
    g.pz = (g.chefe ? 3.6 : Math.max(.95, 1.75 - f * .035)) * (.75 + R() * .6); const n = !g.chefe && R() < .22 + f * .02 ? 2 : 1;
    for (let i = 0; i < n; i++) g.z.push({ x: W + 60 + i * 62, v: 35 + R() * 40, k: R() * 9, pele: PELE[R() * 4 | 0], cor: ROUPA[R() * 6 | 0], mul: R() < .5, fala: i || R() < .35 ? '' : F.diz[R() * 3 | 0], ok: 0, h: .9 + R() * .16 });
  }
  if (!g.chefe && R() < d * .16 && g.t > 4 && !g.sup && !g.orbe.length) g.orbe.push({ x: W + 40, y: chao - 190 - R() * 50, k: 0 });
  const vm = g.vel * (g.chefe ? .55 : 1);
  for (const z of g.z) { z.k += d; if (z.ok) { z.ok += d; z.x -= (vm - 60) * d; } else { z.x -= (vm + z.v) * d; if (Math.abs(z.x - hx()) < 34 && g.y > -78) ferir(); else if (!z.passou && z.x < hx() - 40) { z.passou = 1; g.pts += 2; } } }
  g.z = g.z.filter(z => z.x > -90);
  for (const t of g.tiro) { t.t += d; t.x += 760 * d; for (const z of g.z) if (!z.ok && !t.f && Math.abs(z.x - t.x) < 42 && t.y > chao - 215) { curar(z); t.f = 1; } for (const b of g.bola) if (!t.f && !b.f && Math.hypot(b.x - t.x, b.y - t.y) < 48) { b.f = t.f = 1; po(b.x, b.y, F.cor, 10); g.pts += 5; } if (g.chefe && !t.f && t.x > g.chefe.x - 60) { t.f = 1; bater(4); } }
  g.tiro = g.tiro.filter(t => !t.f && t.x < W + 40);
  for (const o of g.orbe) { o.k += d; o.x -= vm * .9 * d; if (Math.hypot(o.x - hx(), o.y - (chao + g.y - 75)) < 72) { o.f = 1; g.sup = 1; g.pts += 15; som.moeda(); po(o.x, o.y, '#ffc928', 18); aviso('Super poder pronto!', 1.1); } }
  g.orbe = g.orbe.filter(o => !o.f && o.x > -40);
  const c = g.chefe; if (c) {
    c.t += d; c.dor -= d; const al = W - Math.min(W * .33, 260); c.x += (al - c.x) * Math.min(1, d * 1.6);
    if (!g.fimT && c.t > 1.8) {
      c.a -= d; if (c.a < 0) { c.a = Math.max(1.05, 2.1 - f * .05 - (100 - c.hp) * .006) * (.8 + R() * .4); const alto = R() < .3; g.bola.push({ x: c.x - 50, y: alto ? chao - 170 : chao - 26, v: 250 + f * 9 + R() * 50, alto, k: 0, y0: chao - 230 }); c.dor = Math.max(c.dor, .12); }
      c.o -= d; if (c.o < 0 && !g.sup) { c.o = 5.5; g.orbe.push({ x: W + 30, y: chao - 185 - R() * 40, k: 0 }); }
    }
  }
  for (const b of g.bola) { b.k += d; b.x -= b.v * d; if (!b.f && Math.hypot(b.x - hx(), b.y - (chao + g.y - 58)) < (b.alto ? 46 : 58) && (b.alto ? g.y < -40 : g.y > -62)) { b.f = 1; ferir(); } }
  g.bola = g.bola.filter(b => !b.f && b.x > -50);
  for (const p of g.pt) { p.t -= d; p.x += p.vx * d; p.y += p.vy * d; p.vy += 500 * d; } g.pt = g.pt.filter(p => p.t > 0);
  for (const t of g.txt) { t.t -= d; t.y -= 60 * d; } g.txt = g.txt.filter(t => t.t > 0);
  if (g.fimT) { g.fimT -= d; if (R() < .4) po(g.chefe.x + (R() - .5) * 200, chao - 100 - R() * 250, F.cor, 6, 260); if (g.fimT <= 0) fim('venceu'); }
}

// desenho
const cor = (c, k) => { const n = parseInt(c.slice(1), 16), q = s => Math.max(0, Math.min(255, (n >> s & 255) * k)) | 0; return `rgb(${q(16)},${q(8)},${q(0)})`; };
const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
function brilho(X, Y, r, c, a = 1) { const q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, '#fff'); q.addColorStop(.3, c); q.addColorStop(1, c + '00'); x.globalAlpha = a; x.fillStyle = q; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.globalAlpha = 1; }
function fundo(n, cam, y) {
  const b = im('fundo' + n); x.fillStyle = cor(FASES[n - 1].solo, .5); x.fillRect(0, 0, W, H);
  if (ok(b)) { const h = y + 6, w = b.naturalWidth * h / b.naturalHeight; let i = Math.floor(cam * .22 / w), X = -(cam * .22 - i * w); for (; X < W; X += w, i++) { x.save(); if (i & 1) { x.translate(X + w + .5, 0); x.scale(-1, 1); x.drawImage(b, 0, 0, w + 1, h); } else x.drawImage(b, X, 0, w + 1, h); x.restore(); } }
}
function piso(c, cam) {
  const q = x.createLinearGradient(0, chao - 14, 0, H); q.addColorStop(0, cor(c, 1.15)); q.addColorStop(.35, cor(c, .8)); q.addColorStop(1, cor(c, .35)); x.fillStyle = q; x.fillRect(0, chao - 14, W, H - chao + 14);
  x.fillStyle = '#0003'; x.fillRect(0, chao - 14, W, 5); x.strokeStyle = '#0003'; x.lineWidth = 3; x.beginPath(); const e = 120, o = cam % e; for (let X = -o - e * 2; X < W + e * 3; X += e) { x.moveTo(X, chao - 12); x.lineTo(W / 2 + (X - W / 2) * 1.9, H); } x.moveTo(0, chao + 34); x.lineTo(W, chao + 34); x.stroke();
}
const sombra = (X, w, a = .35) => { x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.ellipse(X, chao + 6, w, w * .2, 0, 0, TAU); x.fill(); };
function heroi(X, Y, t, ar, tiro, esc = 1) {
  x.save(); x.translate(X, Y); x.scale(esc, esc); const k = .44;
  if (ar && ok(im('pulo')) && !tiro) { const p = im('pulo'); x.scale(1.22, 1.22); x.rotate(Math.max(-.12, Math.min(.2, ar / 3500))); x.drawImage(p, -40, -176, 76, 195); x.restore(); return; }
  const c = im('corpo'), a = Math.sin(t * 13), bob = ar ? -6 : -Math.abs(Math.cos(t * 13)) * 7; x.translate(0, bob); x.rotate(.1); x.scale(k, k); x.translate(-105, -436);
  const pe = (n, px, base, an) => { const i = im(n); if (!ok(i)) return; x.save(); x.translate(px, 214); x.rotate(an); x.scale(1, 1 - Math.max(0, an * base) * .12); x.drawImage(i, -px, -214); x.restore(); };
  const am = ar ? .3 : a; pe('perna2', 127, 1, .16 - am * .62 + (ar ? -.4 : 0)); if (ok(c)) x.drawImage(c, 0, 0); pe('perna1', 94, -1, -.24 + am * .62); x.restore();
}
function zumbi(z) {
  const s = z.ok > 0, X = z.x, t = z.k, an = s ? 0 : Math.sin(t * 5), pul = s ? -Math.abs(Math.sin(z.ok * 9)) * 26 : 0; sombra(X, 30);
  if (!s) for (let i = 0; i < 5; i++) { const k = (t * .45 + i / 5) % 1; nevoa(X + Math.sin(t * 2 + i * 2.4) * 24, chao - 10 - k * 165, 26 + k * 16, F.mc, .5 * (1 - k)); }
  else if (z.ok < .7) { const k = z.ok / .7; brilho(X, chao - 75, 60 + k * 90, F.cor, 1 - k); x.strokeStyle = F.cor; x.lineWidth = 9 * (1 - k); x.beginPath(); x.arc(X, chao - 75, 30 + k * 120, 0, TAU); x.stroke(); }
  x.save(); x.translate(X, chao + pul); x.scale(z.h, z.h); x.rotate(s ? 0 : -.07 + an * .04); const pl = s ? z.pele : '#7fb069', pe = cor(s ? '#33507f' : '#3c4a45', 1), rp = s ? z.cor : cor(z.cor, .62); x.lineCap = 'round'; x.lineJoin = 'round';
  const lin = (c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  lin(pe, 13, 7, -46, 9 - an * 8, -24, 8 - an * 14, -4); lin(cor('#33507f', s ? .8 : .5), 13, -7, -46, -8 + an * 8, -24, -9 + an * 14, -4); x.fillStyle = '#222'; for (const q of [8 - an * 14, -9 + an * 14]) { x.beginPath(); x.ellipse(q - 3, -4, 11, 6, 0, 0, TAU); x.fill(); }
  // braço de trás
  if (s) lin(cor(pl, .85), 9, 14, -84, 26, -104, 22, -128); else lin(cor(pl, .75), 9, 8, -84, -16, -82 + an * 3, -36, -88 + an * 5);
  let q = x.createLinearGradient(-20, 0, 22, 0); q.addColorStop(0, cor(z.cor, s ? 1.15 : .8)); q.addColorStop(1, cor(z.cor, s ? .75 : .42)); x.fillStyle = q; if (z.mul) { x.beginPath(); x.moveTo(-15, -96); x.quadraticCurveTo(0, -102, 15, -96); x.lineTo(23, -36); x.quadraticCurveTo(0, -30, -23, -36); x.fill(); } else { rr(-19, -98, 38, 58, 12); x.fill(); }
  // placa do problema
  if (!s) { x.save(); x.rotate(.06); x.strokeStyle = '#eee'; x.lineWidth = 2; x.beginPath(); x.moveTo(-12, -92); x.lineTo(-22, -74); x.moveTo(12, -92); x.lineTo(22, -74); x.stroke(); x.fillStyle = '#fff'; rr(-29, -76, 58, 21, 3); x.fill(); x.fillStyle = '#d61f36'; x.font = '900 11.5px Nunito,sans-serif'; x.textAlign = 'center'; x.fillText(F.placa, 0, -61.5, 53); x.restore(); }
  if (s) lin(pl, 9, -14, -84, -26, -104, -22, -128); else lin(pl, 9, -12, -86, -34, -90 - an * 3, -54, -94 - an * 5);
  // cabeça
  x.translate(-2, -122); x.rotate(s ? 0 : an * .1 - .1); const cab = z.pele === '#e8b48c' ? '#7a4a22' : '#1d1512'; if (z.mul) { x.fillStyle = cab; x.beginPath(); x.ellipse(5, 6, 27, 32, 0, 0, TAU); x.fill(); }
  q = x.createRadialGradient(-9, -8, 3, 0, 0, 30); q.addColorStop(0, cor(pl, 1.25)); q.addColorStop(1, cor(pl, .78)); x.fillStyle = q; x.beginPath(); x.ellipse(0, 0, 23, 26, 0, 0, TAU); x.fill();
  x.fillStyle = cab; x.beginPath(); x.moveTo(-23, -6); x.quadraticCurveTo(-24, -31, 2, -31); x.quadraticCurveTo(27, -30, 24, -2); x.quadraticCurveTo(16, -17, -4, -17); x.quadraticCurveTo(-18, -16, -23, -6); x.fill();
  for (const e of [-11, 6]) { x.fillStyle = s ? '#fff' : '#f7ffd0'; x.beginPath(); x.ellipse(e, 0, 6.5, s ? 7.5 : 8, 0, 0, TAU); x.fill(); x.fillStyle = s ? '#2a1a10' : '#c21f2e'; x.beginPath(); x.arc(e - 1.5, s ? 0 : Math.sin(t * 3 + e) * 2, s ? 3.6 : 2.4, 0, TAU); x.fill(); }
  if (s) { x.fillStyle = '#fff'; x.beginPath(); x.arc(-3, 9, 9, .1, Math.PI - .1); x.fill(); } else { x.strokeStyle = F.mc; x.lineWidth = 3.5; x.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .48 - t * 5, q2 = 2 + i * .55; x.lineTo(Math.cos(a) * q2 * 1.3, -44 + Math.sin(a) * q2 * .7); } x.stroke(); x.fillStyle = '#2b0f14'; x.beginPath(); x.ellipse(-3, 14, 7, 4 + Math.abs(an) * 4, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillRect(-7, 11, 3, 4); x.fillRect(0, 11, 3, 4); lin('#3f6b34', 2, 12, -10, 18, -4); }
  x.restore();
  const fala = s && z.ok < 1.6 ? F.acorda : !s && t < 2.6 ? z.fala : ''; if (fala) { x.font = '900 15px Nunito,sans-serif'; const w = x.measureText(fala).width + 18, bx = Math.min(X, W - w / 2 - 6); x.fillStyle = '#fff'; rr(bx - w / 2, chao - 204 + pul, w, 27, 10); x.fill(); x.beginPath(); x.moveTo(X - 7, chao - 179 + pul); x.lineTo(X + 7, chao - 179 + pul); x.lineTo(X, chao - 169 + pul); x.fill(); x.fillStyle = '#16244d'; x.textAlign = 'center'; x.fillText(fala, bx, chao - 185.5 + pul); }
}
function nevoa(X, Y, r, c, a) { const q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); x.globalAlpha = a; x.fillStyle = q; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.globalAlpha = 1; }
function emblema(X, Y, r, c, rot = 0) { brilho(X, Y, r * 2, c, .75); x.save(); x.translate(X, Y); x.rotate(rot); x.fillStyle = '#1560d4'; x.strokeStyle = '#fff'; x.lineWidth = r * .16; rr(-r * .8, -r * .8, r * 1.6, r * 1.6, r * .45); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = r * .3; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r * .4, -r * .36); x.lineTo(0, r * .42); x.lineTo(r * .4, -r * .36); x.stroke(); x.restore(); }
function bola(b) {
  const Y = b.alto ? b.y + Math.sin(b.k * 6) * 10 : b.y; if (!b.alto) sombra(b.x, 24); x.save(); x.translate(b.x, Y); x.rotate(-b.k * 7); const q = x.createRadialGradient(-7, -8, 2, 0, 0, 27); q.addColorStop(0, '#fff6e0'); q.addColorStop(.5, '#d8443a'); q.addColorStop(1, '#4d0a1c'); x.fillStyle = q; x.beginPath(); for (let i = 0; i < 12; i++) { const r = i % 2 ? 27 : 20, a = i / 12 * TAU; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore();
  x.fillStyle = '#fff'; x.font = '400 20px "Lilita One"'; x.textAlign = 'center'; x.fillText(b.alto ? '↓' : '↑', b.x, Y - 32);
}
function monstro(n, X, base, h, t, dor = 0, al = 1) {
  const m = im('monstro' + n); if (!ok(m)) return; const w = m.naturalWidth * h / m.naturalHeight, s = 1 + Math.sin(t * 2.4) * .025; x.save(); x.globalAlpha = al; x.translate(X + (dor > 0 ? (R() - .5) * 14 : 0), base); x.rotate(Math.sin(t * 1.3) * .03); x.scale(2 - s, s); if (dor > 0) x.filter = 'brightness(1.5)'; x.drawImage(m, -w / 2, -h, w, h); x.restore();
}
function desenho() {
  if (est === 'capa' || est === 'fases') return capa();
  x.save(); if (g.treme > 0 && est === 'jogo') x.translate((R() - .5) * 12, (R() - .5) * 8);
  fundo(f + 1, g.cam, chao); const c = g.chefe;
  if (c) { const m = im('monstro' + (f + 1)), h = Math.min(chao * .74, 480, W * 1.02 * (ok(m) ? m.naturalHeight / m.naturalWidth : 1)); if (!(g.fimT && g.fimT < 1.2) && est !== 'venceu') monstro(f + 1, c.x, chao + 40, h, g.t, c.dor, g.fimT ? .75 : 1); }
  piso(F.solo, g.cam); g.z.forEach(zumbi); g.bola.forEach(bola); g.orbe.forEach(o => emblema(o.x, o.y + Math.sin(o.k * 4) * 8, 25, '#ffc928', Math.sin(o.k * 3) * .2));
  if (est !== 'venceu') { sombra(hx(), 34 * (1 + g.y / 400)); if (!(g.inv > 0 && (g.inv * 12 | 0) % 2 && est === 'jogo')) heroi(hx(), chao + g.y + 4, g.t, g.y < -2 ? g.vy || 1 : 0, g.tiroT > 0); }
  for (const t of g.tiro) { x.strokeStyle = F.cor; x.lineWidth = 9; x.globalAlpha = .45; x.beginPath(); x.moveTo(t.x - 60, t.y); x.lineTo(t.x, t.y); x.stroke(); x.globalAlpha = 1; emblema(t.x, t.y, 17, F.cor, t.t * 9); }
  if (g.raio > 0) { const y = chao + g.y - 166, X = hx() + 74, k = Math.min(1, g.raio * 3), h = 66 * k * (.85 + R() * .3); for (const [a, q, cc] of [[.35, 1.9, F.cor], [.8, 1, F.cor], [1, .5, '#ffffff']]) { x.globalAlpha = a; x.fillStyle = cc; x.beginPath(); x.moveTo(X, y); x.lineTo(W + 40, y - h * q - 50); x.lineTo(W + 40, y + h * q - 50); x.fill(); } x.globalAlpha = 1; brilho(X, y, 46 * k, F.cor); if (c) brilho(c.x, chao - 220, 170 * k, F.cor, .8); }
  for (const p of g.pt) { x.globalAlpha = Math.min(1, p.t * 2); x.fillStyle = p.c; x.fillRect(p.x, p.y, p.r, p.r); } x.globalAlpha = 1;
  x.font = '400 25px "Lilita One"'; x.textAlign = 'center'; for (const t of g.txt) { x.globalAlpha = Math.min(1, t.t * 2); x.fillStyle = '#fff'; x.fillText(t.s, t.x, t.y); } x.globalAlpha = 1;
  if (est === 'venceu') { brilho(W / 2, H * .33, 290, F.cor, .9); heroi(W / 2 + 6, H * .52, 0, 1, 0, Math.min(1.75, H / 460)); for (let i = 0; i < 40; i++) { const k = (ult / 1000 * .22 + i * .137) % 1; x.fillStyle = ROUPA[i % 6]; x.save(); x.translate((i * 97.3) % W, k * H); x.rotate(k * 20 + i); x.fillRect(-5, -3, 10, 6); x.restore(); } }
  x.restore();
}
function capa() {
  const t = ult / 1000, cy = H * .8; fundo(5, 60, H); const q = x.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#071a4acc'); q.addColorStop(.35, '#071a4a22'); q.addColorStop(.7, '#3a0a3055'); q.addColorStop(1, '#071a4af5'); x.fillStyle = q; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H * .58); x.rotate(t * .05); for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.fillStyle = '#ffc92818'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -900); x.lineTo(90, -900); x.fill(); } x.restore();
  const L = Math.min(W, 860), e = L / 390, P = [[13, -.40, .02, 250], [5, .02, .0, 235], [14, .38, .02, 215], [7, -.2, .05, 190], [8, .27, .06, 210], [10, .44, .15, 150], [15, -.45, .16, 150], [2, -.02, .10, 150], [1, -.27, .20, 170], [9, .3, .22, 150], [4, -.44, .29, 125], [12, .46, .29, 118], [3, .24, .33, 128], [6, -.24, .34, 112], [11, .43, .37, 88]];
  const z = Math.min(1.25, Math.max(1, e * .72)) * Math.min(1, H / 700); for (const [n, X, Y, h] of P) monstro(n, W / 2 + X * L, H * .47 + Y * H * .82, h * z, t + n);
  brilho(W / 2, H * .62, 170 * z, '#ffc928', .55); heroi(W / 2 - 4, H * .815, 0, 0, 1, 1.68 * z);
  const b = x.createLinearGradient(0, H * .72, 0, H); b.addColorStop(0, '#071a4a00'); b.addColorStop(.45, '#071a4ae0'); b.addColorStop(1, '#071a4a'); x.fillStyle = b; x.fillRect(0, H * .7, W, H * .3 + 2);
}
let hT = 0;
function quadro(t) { const d = Math.min(.034, (t - ult) / 1000 || 0); ult = t; if (est === 'jogo') { passo(d); musica(); if (est === 'jogo' && (hT += d) > .06) { hT = 0; hud(); } } desenho(); requestAnimationFrame(quadro); }

// controles
const tocar = (el, fn, up) => { el.addEventListener('pointerdown', e => { e.preventDefault(); abrirSom(); fn(); }); if (up) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, up); };
tocar($('pular'), pular, solta); tocar($('poder'), atirar);
cv.addEventListener('pointerdown', e => { abrirSom(); e.clientX < innerWidth / 2 ? pular() : atirar(); }); cv.addEventListener('pointerup', solta);
addEventListener('keydown', e => { const k = e.key; if (est !== 'jogo') return; if ([' ', 'ArrowUp', 'w', 'W'].includes(k)) { e.preventDefault(); if (!e.repeat) { abrirSom(); pular(); } } else if (['x', 'X', 'f', 'F', 'Enter', 'ArrowRight'].includes(k)) { e.preventDefault(); abrirSom(); atirar(); } else if (['p', 'P', 'Escape'].includes(k)) fim('pausa'); });
addEventListener('keyup', e => { if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) solta(); });
addEventListener('visibilitychange', () => { if (document.hidden && est === 'jogo') fim('pausa'); });
document.addEventListener('contextmenu', e => e.preventDefault());
$('jogar').onclick = () => { abrirSom(); nova(salvo.ok.length >= 15 ? 0 : salvo.ate); };
$('abrirFases').onclick = () => { est = 'fases'; $('gr').innerHTML = FASES.map((q, i) => `<button data-i="${i}" ${i > salvo.ate ? 'disabled' : ''} class="${salvo.ok.includes(i) ? 'ok' : ''}"><img src="img/monstro${i + 1}.webp" alt="">${i > salvo.ate ? 'Fase ' + (i + 1) : q.m.replace(/^Monstro (d[aoe]s? )?/, '')}</button>`).join(''); tela(); };
$('gr').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { abrirSom(); nova(+b.dataset.i); } };
$('voltar').onclick = $('menu').onclick = () => { est = 'capa'; tela(); };
$('seg').onclick = () => { abrirSom(); if (est === 'pausa') { est = 'jogo'; tela(); hud(); } else nova(est === 'venceu' ? (f + 1) % FASES.length : f); };
$('pausa').onclick = () => fim('pausa'); const ms = () => $('som').style.opacity = salvo.mudo ? .45 : 1; $('som').onclick = () => { salvo.mudo = salvo.mudo ? 0 : 1; gravar(); ms(); abrirSom(); }; ms();
window.jogo = { nova, pular, atirar, ver: () => ({ est, g, hx: hx(), chao, W }) };
tela(); requestAnimationFrame(quadro);
}
