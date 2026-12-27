/* Pomysł 8: Dźwięki skupienia.
   W karcie Fokus wybierasz tło: deszcz, szum albo fale (generowane na żywo w przeglądarce, bez plików).
   Gra tylko, gdy odlicza się czas skupienia; na przerwie i po pauzie łagodnie cichnie. Stuknięcie w dźwięk bez timera to krótki podgląd. */
(function () {
  const P = window.P27;
  const css = `
.snd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid rgba(var(--fg),.08)}
.snd .sl{font-size:12.5px;color:var(--mute);margin-right:2px}
.snd .sc{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px 0 9px;border-radius:999px;border:1px solid rgba(var(--fg),.12);background:rgba(var(--fg),.04);color:var(--ink);font:500 13px Inter,sans-serif;cursor:pointer;transition:background .2s,border-color .2s,transform .2s var(--spring)}
.snd .sc:active{transform:scale(.95)}
.snd .sc svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.snd .sc[aria-pressed=true]{background:rgba(var(--acc),.18);border-color:rgba(var(--acc),.55)}
.snd .sc[aria-pressed=true] svg{color:var(--red2)}
.snd .sv{display:flex;align-items:center;gap:8px;flex:1 1 140px;min-width:120px}
.snd .sv svg{width:16px;height:16px;flex:none;fill:none;stroke:var(--mute);stroke-width:1.8;stroke-linecap:round}
.snd input[type=range]{flex:1;accent-color:var(--red);height:20px;margin:0}
.snd .eq{display:inline-flex;align-items:flex-end;gap:2px;height:12px;width:14px}
.snd .eq i{flex:1;background:var(--red2);border-radius:1px;height:30%;transition:height .2s}
.snd.on .eq i{animation:sndEq .9s ease-in-out infinite alternate}
.snd.on .eq i:nth-child(2){animation-delay:-.3s}.snd.on .eq i:nth-child(3){animation-delay:-.6s}
.snd .st{font-size:12px;color:var(--faint);width:100%;margin:-2px 0 0}
@keyframes sndEq{from{height:20%}to{height:100%}}
@media(prefers-reduced-motion:reduce){.snd.on .eq i{animation:none;height:70%}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const SND = [
    { id: 'off', n: 'Cisza', i: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>' },
    { id: 'rain', n: 'Deszcz', i: '<path d="M7 15a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17 15"/><path d="M9 18l-1 2.5M13 17l-1 3M17 18l-1 2.5"/>' },
    { id: 'noise', n: 'Szum', i: '<path d="M3 12h2l2-5 3 10 3-8 2 6 2-3h4"/>' },
    { id: 'waves', n: 'Fale', i: '<path d="M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 15c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/>' }];
  const LS = 'lab-snd';
  let cfg = { s: 'rain', v: .55 };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(LS) || '{}') } } catch (e) { }
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)) } catch (e) { } };

  // dźwięk: szumy generowane raz do bufora, potem tylko filtry i głośność
  let ac = null, master = null, cur = null, bufs = {};
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination) } catch (e) { ac = null } }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => { });
    return ac;
  }
  function noise(kind) {
    if (bufs[kind]) return bufs[kind];
    const len = ac.sampleRate * 6, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let l = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'brown') { l = (l + .02 * w) / 1.02; d[i] = l * 3.2 }
        else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926 }
      }
      // łagodne sklejenie końca z początkiem, żeby pętla nie trzaskała
      const f = Math.floor(ac.sampleRate * .05); for (let i = 0; i < f; i++) { const t = i / f; d[len - f + i] = d[len - f + i] * (1 - t) + d[i] * t }
    }
    return bufs[kind] = b;
  }
  function build(id) {
    const out = ac.createGain(), nodes = [];
    const src = k => { const s = ac.createBufferSource(); s.buffer = noise(k); s.loop = true; s.loopStart = 0; s.loopEnd = s.buffer.duration - .05; nodes.push(s); return s };
    const flt = (type, f, q) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x };
    if (id === 'rain') {
      const a = src('pink'), hp = flt('highpass', 450), lp = flt('lowpass', 7000), g = ac.createGain(); g.gain.value = .9;
      a.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out);
      const b = src('pink'), bp = flt('bandpass', 2600, .7), g2 = ac.createGain(); g2.gain.value = .35;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .23; lg.gain.value = .15; lfo.connect(lg); lg.connect(g2.gain); nodes.push(lfo);
      b.connect(bp); bp.connect(g2); g2.connect(out);
    } else if (id === 'noise') {
      const a = src('brown'), lp = flt('lowpass', 900), g = ac.createGain(); g.gain.value = .9; a.connect(lp); lp.connect(g); g.connect(out);
    } else if (id === 'waves') {
      const a = src('brown'), lp = flt('lowpass', 700), g = ac.createGain(); g.gain.value = .55;
      const lfo = ac.createOscillator(); lfo.frequency.value = .085;
      const lg = ac.createGain(); lg.gain.value = .45; lfo.connect(lg); lg.connect(g.gain);
      const lf = ac.createGain(); lf.gain.value = 500; lfo.connect(lf); lf.connect(lp.frequency);
      a.connect(lp); lp.connect(g); g.connect(out); nodes.push(lfo);
    }
    out.connect(master); nodes.forEach(n => n.start());
    return { id, out, stop() { nodes.forEach(n => { try { n.stop() } catch (e) { } }); setTimeout(() => out.disconnect(), 50) } };
  }
  const vol = () => Math.pow(cfg.v, 1.6) * .9;
  function play(id, fade) {
    if (!ctx() || id === 'off') return silence(fade);
    if (!cur || cur.id !== id) { const old = cur; cur = build(id); if (old) { const g = old.out.gain; g.setTargetAtTime(0, ac.currentTime, .25); setTimeout(() => old.stop(), 1200) } }
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(vol(), ac.currentTime, fade || .6);
    playing = true; ui();
  }
  function silence(fade) {
    playing = false; ui();
    if (!ac || !master) return;
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, fade || .35);
    const c = cur; clearTimeout(stopT); stopT = setTimeout(() => { if (!playing && cur === c && c) { c.stop(); cur = null } }, 2500);
  }
  let playing = false, stopT = 0, prevT = 0, preview = false;

  // interfejs w karcie Fokus
  let box = null;
  function mount() {
    const card = document.getElementById('cFocus'); if (!card || box) return;
    box = document.createElement('div'); box.className = 'snd'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Dźwięk w tle podczas fokusu');
    box.innerHTML = `<span class="sl">Tło</span>${SND.map(s => `<button type="button" class="sc" data-s="${s.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${s.i}</svg>${s.n}</button>`).join('')}
      <label class="sv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/></svg><input type="range" min="0" max="1" step="0.01" aria-label="Głośność tła"></label><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><p class="st"></p>`;
    const hint = card.querySelector('#fToday'); (hint || card.lastElementChild).before(box);
    box.querySelector('input').value = cfg.v;
    box.addEventListener('click', e => {
      const b = e.target.closest('.sc'); if (!b) return;
      cfg.s = b.dataset.s; keep(); ctx();
      if (running()) play(cfg.s, .4);
      else if (cfg.s === 'off') { preview = false; silence(.2) }
      else { preview = true; play(cfg.s, .3); clearTimeout(prevT); prevT = setTimeout(() => { if (!running()) { preview = false; silence(.6) } }, 4000) }
      ui();
    });
    box.querySelector('input').addEventListener('input', e => { cfg.v = +e.target.value; keep(); if (ac && master && playing) master.gain.setTargetAtTime(vol(), ac.currentTime, .08) });
    ui();
  }
  function ui() {
    if (!box) return;
    box.querySelectorAll('.sc').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === cfg.s));
    box.classList.toggle('on', playing);
    const s = box.querySelector('.st');
    s.textContent = cfg.s === 'off' ? 'Bez dźwięku.' : playing && preview ? 'Podgląd. Pełne granie włączy się z timerem fokusu.' : playing ? 'Gra, dopóki trwa fokus.' : 'Włączy się sam, gdy wystartujesz fokus.';
  }
  const running = () => { const F = P.F; return !!(F && F.run && F.mode === 'focus') };
  // dźwięk potrzebuje gestu (iPhone): odblokowuję go przy każdym stuknięciu w kartę Fokus
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#cFocus')) ctx() }, true);
  document.addEventListener('keydown', () => { if (ac && ac.state === 'suspended') ac.resume().catch(() => { }) }, true);
  let was = false;
  setInterval(() => {
    const r = running();
    if (r && !was) { preview = false; clearTimeout(prevT); if (cfg.s !== 'off') play(cfg.s, 1.2) }
    else if (!r && was && !preview) silence(.5);
    was = r;
  }, 300);
  LAB.on(v => { if (v === 'dzis') { if (box && !box.isConnected) box = null; mount() } });
  mount();
  window.LAB_SND = { get playing() { return playing }, get gain() { return master ? master.gain.value : 0 }, get state() { return ac ? ac.state : 'none' }, get cur() { return cur ? cur.id : null } };
})();
