// Botão do ANT para colocar em qualquer software da Veiga:
// <script src="https://www.veigasoftwares.com.br/ant/botao.js" data-software="FX" defer></script>
(() => {
  const s = document.currentScript, onde = (s && s.dataset.software) || '', base = new URL('./', s ? s.src : 'https://www.veigasoftwares.com.br/ant/').href;
  if (window.__ant) return; window.__ant = true;
  const caixa = document.createElement('div'), r = caixa.attachShadow({ mode: 'open' });
  r.innerHTML = `<style>
    button{position:fixed;right:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;min-height:52px;padding:0 20px;border:0;border-radius:26px;background:#A63A1B;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 14px rgba(0,0,0,.3)}
    button:focus-visible{outline:3px solid #17301D;outline-offset:3px}
    iframe{position:fixed;z-index:2147482999;right:16px;bottom:84px;width:400px;height:min(640px,calc(100dvh - 110px));border:0;border-radius:20px;box-shadow:0 8px 40px rgba(0,0,0,.35);background:#EDF3DF}
    @media(max-width:560px){iframe{inset:0 0 76px;width:100%;height:calc(100dvh - 76px);border-radius:0}} [hidden]{display:none}</style><button type="button" aria-expanded="false">Falar com o ANT</button>`;
  const b = r.querySelector('button'); let q = null;
  b.onclick = () => { if (!q) { q = document.createElement('iframe'); q.title = 'ANT'; q.src = base + '?em=' + encodeURIComponent(onde); r.append(q); } else q.hidden = !q.hidden; b.textContent = q.hidden ? 'Falar com o ANT' : 'Fechar'; b.setAttribute('aria-expanded', String(!q.hidden)); };
  document.body.append(caixa);
})();
