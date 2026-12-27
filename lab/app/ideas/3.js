/* Pomysł 3: Teraz i za chwilę.
   Na górze karty „Plan dnia” (tylko dla dzisiejszego dnia) żywa karta: co trwa teraz, ile zostało, pasek postępu
   i co jest następne. Odświeża się sama co kilka sekund, bez przeładowania strony. */
(function () {
  const P = window.P27;
  const css = `
.nowc{position:relative;overflow:hidden;margin:0 0 12px;padding:14px 16px 14px;border-radius:18px;background:linear-gradient(135deg,rgba(var(--acc),.2),rgba(var(--acc),.06));border:1px solid rgba(var(--acc),.32);animation:nowIn .4s var(--spring) both}
.nowc.idle{background:rgba(var(--fg),.04);border-color:var(--line)}
.nowc .nwl{display:flex;align-items:center;gap:7px;font:700 10.5px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--red2)}
.nowc.idle .nl{color:var(--mute)}
.nowc .nwl i{width:7px;height:7px;border-radius:50%;background:var(--red);box-shadow:0 0 0 0 rgba(var(--acc),.7);animation:nowPulse 1.8s infinite}
.nowc.idle .nl i{background:var(--faint);animation:none}
.nowc .nwt{margin:7px 0 2px;font:600 17px/1.25 Inter,sans-serif;color:var(--ink);overflow-wrap:anywhere}
.nowc .nwm{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums}
.nowc .nwm b{color:var(--ink);font-weight:600}
.nowc .nwb{height:6px;margin:10px 0 2px;border-radius:99px;background:rgba(var(--fg),.1);overflow:hidden}
.nowc .nwb i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--red),var(--red2));transform-origin:left;transition:transform 1s linear}
.nowc .nwn{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid rgba(var(--fg),.1);font-size:13.5px;color:var(--mute)}
.nowc .nwn b{color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.nowc .nwn span{flex:none;font-variant-numeric:tabular-nums}
.nowc .nwn .pc{flex:none;width:4px;min-height:16px;align-self:stretch}
@keyframes nowIn{from{opacity:0;transform:translateY(-6px) scale(.98)}}
@keyframes nowPulse{70%{box-shadow:0 0 0 7px rgba(var(--acc),0)}100%{box-shadow:0 0 0 0 rgba(var(--acc),0)}}
@media(prefers-reduced-motion:reduce){.nowc,.nowc .nwl i{animation:none}.nowc .nwb i{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const left = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : (m < 1 ? 'mniej niż minutę' : r + ' min') };
  let sig = '', box = null, lastCur = null;
  const blocks = () => P.S.blocks.filter(b => b.date === P.TODAY).sort((a, b) => a.start - b.start);
  function state() {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, bl = blocks();
    const cur = bl.filter(b => m >= b.start && m < b.start + b.dur).pop() || null;
    const nxt = bl.find(b => b.start > m && b !== cur) || null;
    return { m, bl, cur, nxt };
  }
  function draw(force) {
    const plan = document.getElementById('plan'); if (!plan) return;
    if (P.view !== 'dzis' || P.sel !== P.TODAY || P.loading()) { if (box) { box.remove(); box = null } sig = ''; return }
    const { m, bl, cur, nxt } = state();
    if (!bl.length) { if (box) { box.remove(); box = null } sig = ''; return }
    if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'nowc'; box.setAttribute('role', 'status'); plan.before(box); sig = '' }
    // pełne przerysowanie tylko, gdy zmienia się treść; co sekundę ruszam samym paskiem i liczbami
    const s = (cur ? cur.id + cur.start + cur.dur + cur.title : '-') + '|' + (nxt ? nxt.id + nxt.start + nxt.title : '-');
    const col = b => b.color === 'rose' || b.color === 'ember' || b.color === 'steel' ? b.color : 'red';
    if (s !== sig || force) {
      sig = s;
      box.classList.toggle('idle', !cur);
      const nn = nxt ? `<div class="nwn"><span class="pc c-${col(nxt)}"></span><span data-n="n">Potem ${P.hm(nxt.start)}</span><b>${P.esc(nxt.title)}</b></div>` : '';
      if (cur) box.innerHTML = `<div class="nwl"><i></i>Teraz · do ${P.hm(cur.start + cur.dur)}</div><p class="nwt">${P.esc(cur.title)}</p><div class="nwb"><i></i></div><div class="nwm"><span data-n="l"></span><span data-n="p"></span></div>${nn}`;
      else if (nxt) box.innerHTML = `<div class="nwl"><i></i>Wolne</div><p class="nwt">${P.esc(nxt.title)} <span style="color:var(--mute);font-weight:500">o ${P.hm(nxt.start)}</span></p><div class="nwm"><span data-n="w"></span></div>`;
      else { const last = bl[bl.length - 1]; box.innerHTML = `<div class="nwl"><i></i>Na dziś koniec</div><p class="nwt" style="font-size:15px;font-weight:500;color:var(--mute)">Ostatni blok, ${P.esc(last.title)}, skończył się o ${P.hm(last.start + last.dur)}.</p>` }
    }
    if (cur) {
      const p = Math.min(1, (m - cur.start) / cur.dur);
      const bar = box.querySelector('.nwb i'); if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const l = box.querySelector('[data-n=l]'); if (l) l.innerHTML = 'Zostało <b>' + left(cur.start + cur.dur - m) + '</b>';
      const pp = box.querySelector('[data-n=p]'); if (pp) pp.textContent = Math.floor(p * 100) + '%';
      const nn = box.querySelector('[data-n=n]'); if (nn && nxt) nn.textContent = 'Za ' + left(nxt.start - m) + ' · ' + P.hm(nxt.start);
    } else if (nxt) {
      const w = box.querySelector('[data-n=w]'); if (w) w.innerHTML = 'Zaczyna się za <b>' + left(nxt.start - m) + '</b>';
    }
    // gdy blok się kończy albo zaczyna, odświeżam też listę planu (kolory „teraz” i „minione”)
    const ck = cur ? cur.id : '';
    if (lastCur !== null && ck !== lastCur) { lastCur = ck; P.render(); return }
    lastCur = ck;
  }
  LAB.on(() => draw(true));
  setInterval(() => { if (document.visibilityState === 'visible') draw(false) }, 1000);
  draw(true);
  window.LAB_NOW = draw;
})();
