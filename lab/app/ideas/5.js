/* Pomysł 5: Serie w rutynie.
   Przy każdym punkcie rutyny płomyk z liczbą dni z rzędu. Dni, w które punkt nie obowiązuje (np. trening tylko wt, śr, sb), nie przerywają serii.
   Gdy dziś jeszcze nie odhaczone, płomyk jest przygaszony: seria czeka. Przy 3, 7, 14, 30, 50, 100 i 365 dniach jest małe świętowanie. */
(function () {
  const P = window.P27;
  const css = `
.stk{display:inline-flex;align-items:center;gap:3px;flex:none;margin-left:auto;padding:3px 8px 3px 6px;border-radius:999px;font:700 12px/1 Inter,sans-serif;font-variant-numeric:tabular-nums;color:var(--ink);background:rgba(var(--fg),.06);border:1px solid rgba(var(--fg),.08);transition:opacity .2s}
.stk svg{width:14px;height:14px;flex:none}
.stk svg path{fill:#ff8a3d}
.stk.hot{background:linear-gradient(135deg,rgba(255,138,61,.2),rgba(var(--acc),.18));border-color:rgba(255,138,61,.4)}
.stk.hot svg path{fill:url(#stkG)}
.stk.wait{opacity:.5}
.stk.wait svg path{fill:var(--mute)}
.stk.pop{animation:stkPop .6s var(--spring)}
.stk.pop svg{animation:stkFl .6s ease-out}
#rt .rtb .rm{margin-left:8px}
#rt .rtb .stk+.rm{margin-left:8px}
.stkm{position:fixed;left:50%;top:30%;z-index:70;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px;padding:22px 30px 20px;border-radius:26px;background:rgba(var(--srf),.92);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border:1px solid rgba(255,138,61,.45);box-shadow:0 30px 80px -20px rgba(255,90,40,.6);pointer-events:none;animation:stkM 2.6s var(--spring) forwards;text-align:center}
.stkm svg{width:54px;height:54px;filter:drop-shadow(0 6px 16px rgba(255,120,40,.7))}
.stkm b{font:700 40px/1 Unbounded,Inter,sans-serif;color:var(--ink)}
.stkm span{font-size:14px;color:var(--mute);max-width:240px}
@keyframes stkPop{0%{transform:scale(1)}35%{transform:scale(1.35)}100%{transform:scale(1)}}
@keyframes stkFl{0%{transform:translateY(0) scale(1)}40%{transform:translateY(-3px) scale(1.25)}100%{transform:none}}
@keyframes stkM{0%{opacity:0;transform:translate(-50%,-40%) scale(.7)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-60%) scale(.96)}}
@media(prefers-reduced-motion:reduce){.stk.pop,.stk.pop svg{animation:none}.stkm{animation:stkMr 2.4s forwards}@keyframes stkMr{0%,85%{opacity:1}100%{opacity:0}}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // gradient dla płomyka
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.style.position = 'absolute';
  defs.innerHTML = '<defs><linearGradient id="stkG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff2d3a"/><stop offset=".55" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ffd24a"/></linearGradient></defs>';
  document.body.appendChild(defs);
  const FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.2c.4 3-1.3 4.6-2.8 6.2C8.2 10 6.8 11.6 6.8 14.3A5.2 5.2 0 0 0 12 19.5a5.2 5.2 0 0 0 5.2-5.2c0-1.8-.7-3.3-1.6-4.4-.2 1.3-.9 2.3-2 2.8.6-3.7-.3-7.5-1-10.5z" transform="translate(0 1.5)"/></svg>';
  const MS = [3, 7, 14, 30, 50, 100, 200, 365];

  const done = (k, key) => !!((P.day(key).rt || {})[k]);
  // seria liczona od podanego dnia wstecz; dni, w które punkt nie obowiązuje, pomijam
  function streak(r, from) {
    let n = 0, k = from, guard = 0;
    while (guard++ < 800) {
      if (r.on(k)) { if (done(r.k, k)) n++; else break }
      k = P.add(k, -1);
      if (k < '2000-01-01') break;
    }
    return n;
  }
  function best(r, upto) { // najdłuższa seria w ostatnim roku, do rekordu w podpowiedzi
    let b = 0, c = 0, k = P.add(upto, -400);
    for (let i = 0; i <= 400; i++, k = P.add(k, 1)) { if (!r.on(k)) continue; if (done(r.k, k)) { c++; if (c > b) b = c } else c = 0 }
    return b;
  }
  // minione dni bez odhaczenia: seria była wtedy przerwana, więc nic nie pokazuję; dziś seria „czeka”
  const info = (r, sel) => { const today = done(r.k, sel), on = r.on(sel); if (!today && on && sel < P.TODAY) return { n: 0, wait: false, today }; const n = today ? streak(r, sel) : streak(r, P.add(sel, -1)); return { n, wait: on && !today && n > 0, today } };
  const shown = new Set();

  let before = null;
  document.addEventListener('click', e => { const b = e.target.closest('[data-act="rt"]'); if (!b) return; const r = P.rtItems().find(x => x.k === b.dataset.k); if (!r) return; before = { k: r.k, n: info(r, P.sel).n, was: done(r.k, P.sel) } }, true);

  function draw() {
    if (P.view !== 'dzis') return;
    const items = P.rtItems(), sel = P.sel;
    document.querySelectorAll('#rt .rtb').forEach(b => {
      const r = items.find(x => x.k === b.dataset.k); if (!r) return;
      const { n, wait } = info(r, sel);
      let s = b.querySelector('.stk');
      if (!n) { if (s) s.remove(); return }
      if (!s) { s = document.createElement('span'); s.className = 'stk'; b.querySelector('.txt').after(s) }
      s.className = 'stk' + (n >= 7 ? ' hot' : '') + (wait ? ' wait' : '');
      s.innerHTML = FL + n;
      const bst = best(r, sel);
      s.title = (wait ? 'Seria czeka na dzisiejsze odhaczenie: ' : 'Seria: ') + n + ' ' + P.pl(n, 'dzień', 'dni', 'dni') + ' z rzędu' + (bst > n ? ' · rekord: ' + bst : n > 1 ? ' · to Twój rekord' : '');
      s.setAttribute('aria-label', s.title);
    });
    // świętowanie po odhaczeniu
    if (before) {
      const b0 = before; before = null;
      const r = items.find(x => x.k === b0.k); if (!r || b0.was) return;
      const n = info(r, sel).n, btn = document.querySelector('#rt .rtb[data-k="' + CSS.escape(r.k) + '"]'), s = btn && btn.querySelector('.stk');
      if (!s || n <= b0.n) return;
      s.classList.add('pop');
      if (MS.includes(n) && sel === P.TODAY && !shown.has(r.k + n)) { shown.add(r.k + n); celebrate(r, n, btn) }
    }
  }
  function celebrate(r, n, btn) {
    try { P.burst(btn.querySelector('.chk') || btn) } catch (e) { }
    P.buzz([12, 40, 18]);
    document.querySelectorAll('.stkm').forEach(x => x.remove());
    const m = document.createElement('div'); m.className = 'stkm'; m.setAttribute('role', 'status');
    m.innerHTML = FL.replace('<svg', '<svg style="--x:0"').replace('path d', 'path fill="url(#stkG)" d') + `<b>${n}</b><span>${n} ${P.pl(n, 'dzień', 'dni', 'dni')} z rzędu: ${P.esc(r.n)}</span>`;
    (document.querySelector('dialog[open]') || document.body).appendChild(m);
    setTimeout(() => m.remove(), 2700);
  }
  LAB.on(v => { if (v === 'dzis') draw() });
  draw();
})();
