// Liga dois celulares: vídeo e texto direto de um para o outro (WebRTC). O servidor só entrega os primeiros recados.
const API = globalThis.CSL_API || 'https://www.clientprospect.online/api/veiga';
const sorte = (n) => { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => a[x % 32]).join(''); };
// o código do link: 14 letras dizem qual é a chamada, o resto é a chave que cifra os recados e nunca vai para o servidor
export const novaSala = () => sorte(34);
const b64 = (u) => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, un64 = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
const espera = (ms) => new Promise((k) => setTimeout(k, ms));
export class Chamada {
  // op: sala, fluxo, tipo ('sinais' | 'voz'), mudou(estado), chegou(mensagem), video(MediaStream)
  constructor(op) { Object.assign(this, op); this.chave = crypto.subtle.digest('SHA-256', new TextEncoder().encode('csl' + this.sala.slice(14))).then((h) => crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt'])); this.sala = this.sala.slice(0, 14); this.eu = sorte(10); this.ponte = false; this.envio = Promise.resolve(); this.pend = []; this.vivo = true; this.pc = null; this.outro = null; this.ligado = false; this.ultimo = '0'; this.inicio = Date.now(); this.fila = Promise.resolve(); }
  async _api(op, x = {}) { const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'csl', op, sala: this.sala, eu: this.eu, ...x }), keepalive: op === 'manda' && JSON.stringify(x).length < 2000 }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'servidor'); return j; }
  async _manda(m, para) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.chave, new TextEncoder().encode(JSON.stringify(m))); return this._api('manda', { corpo: { i: b64(iv), c: b64(new Uint8Array(c)) }, para }); }
  async _abre(c) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(c.i) }, await this.chave, un64(c.c)))); }
  async abre() { const r = await this._api('entra'); this.ultimo = r.id; this.ice = r.ice; await this._manda({ t: 'oi' }); this.mudou('esperando'); this._ouve(); }
  async _ouve() {
    let falhas = 0;
    while (this.vivo) {
      try { const { l } = await this._api('ouve', { de: this.ultimo }); falhas = 0; for (const m of l) { this.ultimo = m.id; try { await this._recado({ eu: m.eu, corpo: await this._abre(m.corpo) }); } catch (e) { console.error(e); } } if (this.ponte) { if (l.length) this._limpa(); if (Date.now() - this.pulso > 20000) { this.pulso = Date.now(); this._manda({ t: 'ponte' }, this.outro).catch(() => {}); } if (Date.now() - this.sinalDele > 60000) { this.ponte = this.ligado = false; this.inicio = Date.now(); this.mudou('caiu'); this._manda({ t: 'oi', volta: 1 }).catch(() => {}); } } } catch (e) { if (++falhas === 5) this.mudou('semrede'); }
      const p = Date.now() - this.inicio; if (!this.ligado && !this.pc && p > 25 * 60e3) { this.vivo = false; this.mudou('cansou'); return; }
      // esperando: a cada 2 s. Conversando: só confere de vez em quando se a outra pessoa abriu de novo
      this.acorda = null; await Promise.race([espera(this.ponte ? 1100 : this.ligado ? 15000 : p < 180e3 || this.pc ? 1700 : 4000), new Promise((k) => this.acorda = k)]);
    }
  }
  async _recado({ eu, corpo: m }) {
    if (!this.vivo) return;
    if (m.t === 'ponte') { if (eu !== this.outro || this.ligado && !this.ponte) return; this._ponte(); this.sinalDele = Date.now(); if (m.m) this._chega(m.m); return; }
    if (this.ponte && (m.t === 'oi' || m.t === 'oferta')) { if (eu === this.outro && !m.volta) return; /* recado atrasado, de antes da ponte */ if (eu !== this.outro && Date.now() - this.sinalDele < 25000) return this._manda({ t: 'cheia' }, eu); this.ponte = this.ligado = false; }
    if (m.t === 'oi') { if (this.ligado && eu !== this.outro) { await espera(2500); if (this.ligado && this.pc?.connectionState === 'connected') return this._manda({ t: 'cheia' }, eu); } return this._oferece(eu); }
    if (m.t === 'cheia') { if (!this.ligado) { this.fim(false); this.mudou('cheia'); } return; }
    if (m.t === 'oferta') {
      if (this.ligado && eu !== this.outro && this.pc?.connectionState === 'connected') return; if (this.oferta && this.outro === eu && this.eu < eu) return; // os dois ofereceram juntos: vale a do código menor
      const pc = this._novo(eu, false); await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); this._sons(); await pc.setLocalDescription(); await this._junta(pc); if (pc === this.pc) { await this._manda({ t: 'resposta', n: m.n, sdp: pc.localDescription.sdp }, eu); if (pc === this.pc && pc.connectionState !== 'connected') this._prazo(25000); } return;
    }
    if (m.t === 'resposta' && this.oferta === m.n && this.outro === eu) { this.oferta = null; if (!this.pc) return; await this.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); if (this.pc && this.pc.connectionState !== 'connected') this._prazo(15000); }
  }
  async _oferece(eu) { const pc = this._novo(eu, true), n = this.oferta = sorte(6); await pc.setLocalDescription(); await this._junta(pc); if (pc === this.pc) await this._manda({ t: 'oferta', n, sdp: pc.localDescription.sdp }, eu); }
  _junta(pc) { return pc.iceGatheringState === 'complete' ? null : Promise.race([new Promise((k) => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && k())), espera(3500)]); }
  // o relógio curto só começa quando os dois já trocaram os dados: aparelho lento demora para responder
  _prazo(ms) { clearTimeout(this.prazo); const pc = this.pc; this.prazo = setTimeout(() => { if (pc && pc === this.pc && pc.connectionState !== 'connected') this._ponte(); }, ms); }
  _limpa() { return this._api('limpa', { de: this.ultimo }).catch(() => {}); }
  // o vídeo não passou direto: segue só com texto, pelo servidor
  _ponte() { if (this.ponte || !this.vivo) return; this._larga(); this.ponte = this.ligado = true; this.pulso = 0; this.sinalDele = Date.now(); this.mudou('ponte'); this.diz({ t: 'sou', tipo: this.tipo }); this._pendentes(); this.acorda?.(); }
  _chega(m) { if (!m || typeof m !== 'object') return; if (m.t === 'tchau') { this.fim(false); this.mudou('acabou'); } else this.chegou(m); }
  _novo(eu, dono) {
    this._larga(); this.outro = eu; this.oferta = null; const pc = this.pc = new RTCPeerConnection({ iceServers: this.ice }), vem = new MediaStream(); this.mudou('ligando');
    if (dono) { const cam = this.fluxo.getVideoTracks()[0]; pc.addTransceiver(cam, { direction: 'sendrecv', streams: [this.fluxo] }); this.som = pc.addTransceiver('audio', { direction: 'sendrecv', streams: [this.fluxo] }); this._canal(pc.createDataChannel('conversa')); }
    else pc.ondatachannel = (e) => this._canal(e.channel);
    pc.ontrack = (e) => { vem.addTrack(e.track); this.video(vem); };
    this._prazo(45000);
    pc.onconnectionstatechange = () => { if (pc !== this.pc || !this.vivo) return; const s = pc.connectionState; clearTimeout(this.caiu);
      if (s === 'connected') { clearTimeout(this.prazo); const a = this.ligado; this.ligado = true; if (!a) setTimeout(() => this._limpa(), 3000); this.mudou('ligado'); for (const t of pc.getSenders()) if (t.track?.kind === 'video') { const p = t.getParameters(); if (p.encodings?.[0]) { p.encodings[0].maxBitrate = 700000; t.setParameters(p).catch(() => {}); } } }
      else if (s === 'failed' || s === 'disconnected') { this.mudou('oscilou'); this.caiu = setTimeout(() => { if (pc !== this.pc || !this.vivo) return; this.ligado = false; this._larga(); this.inicio = Date.now(); this.mudou('caiu'); this._manda({ t: 'oi', volta: 1 }).catch(() => {}); this.acorda?.(); }, s === 'failed' ? 300 : 5000); } };
    return pc;
  }
  // quem recebe a oferta põe a própria câmera nas trilhas que chegaram
  _sons() { for (const t of this.pc.getTransceivers()) { t.direction = 'sendrecv'; t.sender.setStreams?.(this.fluxo); if (t.receiver.track.kind === 'video') t.sender.replaceTrack(this.fluxo.getVideoTracks()[0]); else this.som = t; } }
  _canal(c) { this.canal = c; c.onopen = () => { if (c !== this.canal) return; this.diz({ t: 'sou', tipo: this.tipo }); this._pendentes(); }; c.onmessage = (e) => { if (c !== this.canal) return; let m; try { m = JSON.parse(e.data); } catch { return; } this._chega(m); }; }
  // mensagem escrita enquanto a ligação está caída espera aqui e vai assim que voltar
  _pendentes() { const l = this.pend; this.pend = []; for (const m of l) this.diz(m); }
  diz(m) { if (this.ponte) { if (m.t === 'parte') return true; const p = this.outro; this.pulso = Date.now(); this.envio = this.envio.then(() => this._manda({ t: 'ponte', m }, p)).catch(() => this._manda({ t: 'ponte', m }, p)).catch(() => this.mudou('semrede')); return true; } if (this.canal?.readyState !== 'open') { if (m.t === 'texto' && this.vivo && this.outro) { this.pend.push(m); return true; } return false; } try { this.canal.send(JSON.stringify(m)); return true; } catch { return false; } }
  microfone(t) { return this.som?.sender.replaceTrack(t).catch(() => {}); }
  camera(t) { for (const x of this.pc?.getSenders() || []) if (x.track?.kind === 'video') x.replaceTrack(t).catch(() => {}); }
  _larga() { clearTimeout(this.prazo); clearTimeout(this.caiu); const p = this.pc; this.pc = this.canal = this.som = null; if (p) { p.onconnectionstatechange = p.ontrack = p.ondatachannel = null; p.close(); } }
  fim(avisar = true) { if (avisar) this.diz({ t: 'tchau' }); this.vivo = this.ligado = this.ponte = false; this.acorda?.(); const l = () => this._larga(); avisar ? setTimeout(l, 250) : l(); }
}
