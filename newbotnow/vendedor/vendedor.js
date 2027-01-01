// O New BOT Now vendendo o New BOT Now, por voz. O que ele sabe fica no servidor (_prosa_casa.js)
import { papo, pede } from '../papo.js?v=3';
import { voz } from '../voz.js?v=1';
const sala = document.getElementById('sala'), bot = { nome: 'Bento', empresa: 'New BOT Now', recado: false, atalhos: ['Quanto custa?', 'Me mostre na prática', 'Por que não usar o da Meta?', 'E se ele errar?'], saudacao: 'Oi! Eu sou o Bento, um assistente virtual, e fui feito no New BOT Now. Você vai falar comigo do jeito que os seus clientes falariam. Me conta: qual é o seu negócio?' };
const oi = pede({ action: 'casa-voz', fala: 'oi' }).catch(() => ({ audio: null })); // já busca a saudação, para ela tocar assim que a pessoa tocar no botão
function abre(falando) {
  const V = voz({ nome: bot.nome, voz: (fala, texto) => fala === 'oi' ? oi : pede({ action: 'casa-voz', fala, texto }), ouvir: audio => pede({ action: 'casa-ouvir', audio }) }), fala = V.fala; let ola;
  V.fala = (p, id, auto) => { const r = fala(p, id, auto && (falando || id !== 'oi')); if (id === 'oi') ola = r; return r; };
  papo(sala, bot, (texto, falas) => pede({ action: 'casa-falar', texto, falas: falas.slice(-10).map(({ bot, texto }) => ({ bot, texto })) }), { voz: V });
  if (falando) ola.then(r => { if (r !== 'toque' && V.bMic?.isConnected && sala.querySelector('.viva')?.hidden) V.bMic.click(); });
}
document.getElementById('fala').onclick = () => abre(true); document.getElementById('escreve').onclick = () => abre(false);
