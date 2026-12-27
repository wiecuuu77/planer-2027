/* Pomysł 7: Twój tydzień.
   Podsumowanie ostatnich 7 dni jak relacja na Instagramie: zadania, rutyna, trening, sen, nastrój, fokus.
   Stuknij w prawo albo w lewo, przytrzymaj, żeby zatrzymać, przesuń w dół, żeby zamknąć. Na końcu można zapisać obrazek. */
(function () {
  const P = window.P27;
  const css = `
.tyb{display:inline-flex;align-items:center;gap:10px;margin-top:14px;padding:6px 14px 6px 6px;border-radius:999px;border:1px solid rgba(var(--fg),.12);background:rgba(var(--srf),.5);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:var(--ink);font:600 13.5px Inter,sans-serif;cursor:pointer;transition:transform .25s var(--spring),border-color .2s}
.tyb:hover{border-color:rgba(var(--acc),.45);transform:translateY(-1px)}.tyb:active{transform:scale(.97)}
.tyb i{position:relative;width:34px;height:34px;border-radius:50%;padding:2px;background:conic-gradient(from 200deg,var(--red),#ff8a3d,#ffd24a,var(--red2),var(--red));flex:none}
.tyb i::after{content:"7";position:absolute;inset:2px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font:700 13px Unbounded,Inter,sans-serif;color:var(--ink)}
.tyb.seen i{background:rgba(var(--fg),.25)}
.tyb small{font-weight:500;color:var(--mute);font-size:12.5px}
dialog.tys{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;color:#fff;overflow:hidden}
dialog.tys::backdrop{background:#000}
.tys .tyf:focus{outline:none}
.tys .tyf{position:absolute;inset:0;margin:auto;width:100vw;height:100dvh;max-height:100dvh;overflow:hidden;background:var(--bg);touch-action:none;user-select:none;-webkit-user-select:none}
@media(min-width:700px){.tys .tyf{height:min(92dvh,860px);width:calc(min(92dvh,860px) * .5625);border-radius:26px;box-shadow:0 40px 120px -20px rgba(var(--acc),.5)}}
.tys .tyg{position:absolute;inset:-20%;background:radial-gradient(40% 35% at 20% 15%,rgba(var(--acc),.55),transparent 70%),radial-gradient(45% 40% at 85% 85%,rgba(var(--acc),.35),transparent 70%);filter:blur(10px);animation:tyG 14s ease-in-out infinite alternate}
@keyframes tyG{to{transform:translate(4%,-3%) rotate(8deg) scale(1.08)}}
.tys .typ{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:12px;right:12px;display:flex;gap:4px;z-index:3}
.tys .typ i{flex:1;height:3px;border-radius:3px;background:rgba(var(--fg),.22);overflow:hidden}
.tys .typ i b{display:block;height:100%;width:100%;background:var(--ink);transform:scaleX(0);transform-origin:left}
.tys .tyh{position:absolute;top:calc(env(safe-area-inset-top) + 24px);left:16px;right:10px;display:flex;align-items:center;gap:10px;z-index:3;font:600 13px Inter,sans-serif;color:var(--ink);opacity:.85}
.tys .tyh .lg{font:700 13px Unbounded,Inter,sans-serif;color:var(--red2)}
.tys .tyh span{flex:1}
.tys .tyh button{width:40px;height:40px;border:0;border-radius:50%;background:rgba(var(--fg),.1);color:var(--ink);display:grid;place-items:center;cursor:pointer}
.tys .tyh button svg{width:20px;height:20px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.tys .tyc{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:90px 28px 70px;color:var(--ink)}
.tys .tyc>*{animation:tyIn .6s var(--spring) both}
.tys .tyc>*:nth-child(2){animation-delay:.08s}.tys .tyc>*:nth-child(3){animation-delay:.16s}.tys .tyc>*:nth-child(4){animation-delay:.24s}.tys .tyc>*:nth-child(5){animation-delay:.32s}
@keyframes tyIn{from{opacity:0;transform:translateY(22px)}}
.tys .k{font:700 12px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--red2);margin:0 0 10px}
.tys .tyn{font:700 clamp(64px,22vw,112px)/.92 Unbounded,Inter,sans-serif;letter-spacing:-.04em;margin:0}
.tys .tyn small{font-size:.38em;letter-spacing:-.01em;margin-left:6px}
.tys .t1{font:600 22px/1.25 Unbounded,Inter,sans-serif;margin:12px 0 6px}
.tys .t2{font-size:15.5px;line-height:1.45;color:var(--mute);margin:0}
.tys .t2 b{color:var(--ink);font-weight:600}
.tys .tybars{display:flex;align-items:flex-end;gap:8px;height:110px;margin:26px 0 6px}
.tys .tybars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
.tys .tybars i{width:100%;border-radius:8px 8px 4px 4px;background:rgba(var(--fg),.16);animation:tyBar .8s var(--spring) both;transform-origin:bottom}
.tys .tybars i.tyok{background:linear-gradient(180deg,var(--red2),var(--red))}
.tys .tybars span{font-size:11.5px;color:var(--mute)}
@keyframes tyBar{from{transform:scaleY(0)}}
.tys .tyl{list-style:none;margin:22px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.tys .tyl li{display:flex;align-items:center;gap:10px;font-size:15px}
.tys .tyl li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tys .tyl li b{font-variant-numeric:tabular-nums}
.tys .tyl li em{flex:none;width:90px;height:6px;border-radius:6px;background:rgba(var(--fg),.14);overflow:hidden;font-style:normal}
.tys .tyl li em u{display:block;height:100%;background:var(--red);border-radius:inherit;text-decoration:none}
.tys .tyface{width:120px;height:120px;margin-bottom:8px}
.tys .tyface circle:first-child{fill:rgba(var(--acc),.2);stroke:var(--red);stroke-width:1.6}
.tys .tyface .e{fill:var(--ink)}
.tys .tyface path{fill:none;stroke:var(--ink);stroke-width:1.8;stroke-linecap:round}
.tys .tydots{display:flex;gap:8px;margin-top:22px}
.tys .tydots i{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;font-style:normal;font-size:11.5px;color:var(--mute)}
.tys .tydots i b{width:26px;height:26px;border-radius:50%;background:rgba(var(--fg),.1);display:grid;place-items:center;font:700 11px Inter,sans-serif;color:var(--ink)}
.tys .tydots i b.tm1{background:#5a6170}.tys .tydots i b.tm2{background:#8a6a70}.tys .tydots i b.tm3{background:rgba(var(--acc),.45)}.tys .tydots i b.tm4{background:var(--red)}.tys .tydots i b.tm5{background:linear-gradient(135deg,var(--red2),#ffd24a);color:#1a0d0e}
.tys .tygrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px}
.tys .tygrid div{padding:14px;border-radius:18px;background:rgba(var(--srf),.6);border:1px solid rgba(var(--fg),.1);display:flex;flex-direction:column;gap:4px}
.tys .tygrid b{font:700 26px/1 Unbounded,Inter,sans-serif;letter-spacing:-.02em}
.tys .tygrid span{font-size:12.5px;color:var(--mute)}
.tys .tyact{display:flex;gap:10px;margin-top:22px}
.tys .tyact .btn{flex:1;justify-content:center}
.tys .tyhint{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 22px);text-align:center;font-size:12.5px;color:var(--mute);z-index:3;pointer-events:none}
.tys.paused .tyhint::after{content:" · pauza"}
@media(prefers-reduced-motion:reduce){.tys .tyg,.tys .tyc>*,.tys .tybars i{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const face = m => `<svg class="tyface" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><circle class="e" cx="11.5" cy="13" r="1.5"/><circle class="e" cx="20.5" cy="13" r="1.5"/><path d="M10.5 20.5Q16 ${(20.5 + (m - 3) * 2.6).toFixed(1)} 21.5 20.5"/></svg>`;
  const range = end => Array.from({ length: 7 }, (_, i) => P.add(end, i - 6));
  const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const hrs = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min' };
  const rl = ks => { const a = P.parse(ks[0]), b = P.parse(ks[6]); return a.getMonth() === b.getMonth() ? a.getDate() + '–' + b.getDate() + ' ' + P.MS[b.getMonth()] : a.getDate() + ' ' + P.MS[a.getMonth()] + ' – ' + b.getDate() + ' ' + P.MS[b.getMonth()] };

  function stats(end) {
    const ks = range(end), prev = range(P.add(end, -7)), S = P.S, inR = (k, a) => k >= a[0] && k <= a[6];
    const tk = S.tasks.filter(t => inR(P.tDate(t), ks)), tp = S.tasks.filter(t => inR(P.tDate(t), prev));
    const done = tk.filter(t => t.done).length, doneP = tp.filter(t => t.done).length;
    const perDay = ks.map(k => S.tasks.filter(t => t.done && P.tDate(t) === k).length), bestI = perDay.indexOf(Math.max(...perDay));
    let rtT = 0, rtD = 0; const items = {};
    ks.forEach(k => { const rd = (P.day(k).rt) || {}; P.rtOn(k).forEach(r => { rtT++; const ok = !!rd[r.k]; if (ok) rtD++; const it = items[r.k] = items[r.k] || { n: r.n, d: 0, t: 0 }; it.t++; if (ok) it.d++ }) });
    const logs = S.log.filter(l => inR(l.id, ks)).sort((a, b) => a.id < b.id ? -1 : 1);
    let sets = 0, vol = 0; logs.forEach(l => Object.values(l.x || {}).forEach(a => (a || []).forEach(s => { if (s && s.r > 0) { sets++; vol += (+s.k || 0) * s.r } })));
    const sl = ks.map(k => P.day(k).sleep), slv = sl.filter(v => typeof v === 'number'), goal = S.settings.sleep || 8;
    const md = ks.map(k => P.day(k).mood), mdv = md.filter(v => v >= 1 && v <= 5);
    const fo = ks.reduce((a, k) => a + (+P.day(k).focus || 0), 0), foP = prev.reduce((a, k) => a + (+P.day(k).focus || 0), 0);
    return { ks, tk: tk.length, done, doneP, perDay, bestI, rtT, rtD, items: Object.values(items), logs, sets, vol, sl, slv, goal, md, mdv, fo, foP };
  }
  const vs = (a, b, unit) => { if (!b && !a) return ''; const d = a - b; if (!b) return ''; if (Math.abs(d) < (unit === 'min' ? 5 : 1)) return 'Tyle samo co tydzień wcześniej.'; return (d > 0 ? '<b>+' : '<b>−') + (unit === 'min' ? hrs(Math.abs(d)) : Math.abs(d)) + '</b> względem poprzedniego tygodnia.' };
  function slides(s) {
    const out = [], M = P.mod, dl = k => P.DOW[P.parse(k).getDay()];
    out.push({ id: 'intro', h: `<p class="k">Podsumowanie</p><p class="tyn" style="font-size:clamp(46px,14vw,76px)">Twój<br>tydzień</p><p class="t1">${rl(s.ks)}</p><p class="t2">Stuknij z prawej, żeby przejść dalej. Przytrzymaj, żeby zatrzymać.</p>` });
    if (s.tk) out.push({ id: 'tasks', h: `<p class="k">Zadania</p><p class="tyn">${s.done}</p><p class="t1">${P.pl(s.done, 'zadanie zrobione', 'zadania zrobione', 'zadań zrobionych')}</p><p class="t2">z ${s.tk} zaplanowanych, to <b>${Math.round(s.done / s.tk * 100)}%</b>. ${s.perDay[s.bestI] ? 'Najwięcej ' + ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'][P.parse(s.ks[s.bestI]).getDay()] + ': ' + s.perDay[s.bestI] + '.' : ''} ${vs(s.done, s.doneP)}</p>
      <div class="tybars">${s.perDay.map((n, i) => `<div><i class="${n ? 'tyok' : ''}" style="height:${Math.max(6, n / Math.max(1, ...s.perDay) * 100)}%;animation-delay:${i * 50}ms"></i><span>${dl(s.ks[i])}</span></div>`).join('')}</div>` });
    if (M('rutyna') && s.rtT) out.push({ id: 'rt', h: `<p class="k">Rutyna</p><p class="tyn">${Math.round(s.rtD / s.rtT * 100)}<small>%</small></p><p class="t1">rutyny odhaczone</p><p class="t2">${s.rtD} z ${s.rtT} punktów w tym tygodniu.</p>
      <ul class="tyl">${s.items.map(it => `<li><span>${P.esc(it.n)}</span><b>${it.d}/${it.t}</b><em><u style="width:${it.t ? it.d / it.t * 100 : 0}%"></u></em></li>`).join('')}</ul>` });
    if (M('trening') && s.logs.length) out.push({ id: 'tr', h: `<p class="k">Trening</p><p class="tyn">${s.logs.length}</p><p class="t1">${P.pl(s.logs.length, 'trening', 'treningi', 'treningów')}</p><p class="t2">${s.sets} ${P.pl(s.sets, 'seria', 'serie', 'serii')}${s.vol ? ', łącznie <b>' + nf(s.vol) + ' kg</b> podniesione' : ''}.</p>
      <ul class="tyl">${s.logs.map(l => `<li><span>${P.esc(l.wn || 'Trening')}</span><b>${P.cap(P.DOWL[P.parse(l.id).getDay()])}</b></li>`).join('')}</ul>` });
    if (M('sen') && s.slv.length) { const av = s.slv.reduce((a, b) => a + b, 0) / s.slv.length, ok = s.slv.filter(v => v >= s.goal).length; out.push({ id: 'sl', h: `<p class="k">Sen</p><p class="tyn">${P.f1(av)}<small>h</small></p><p class="t1">średnio na noc</p><p class="t2"><b>${ok} z ${s.slv.length}</b> ${P.pl(s.slv.length, 'nocy', 'nocy', 'nocy')} z celem ${P.f1(s.goal)} h. Najdłużej: ${P.f1(Math.max(...s.slv))} h.</p>
      <div class="tybars">${s.sl.map((v, i) => `<div><i class="${v >= s.goal ? 'tyok' : ''}" style="height:${typeof v === 'number' ? Math.max(6, v / 10 * 100) : 3}%;animation-delay:${i * 50}ms"></i><span>${dl(s.ks[i])}</span></div>`).join('')}</div>` }) }
    if (M('nastroj') && s.mdv.length) { const av = s.mdv.reduce((a, b) => a + b, 0) / s.mdv.length, r = Math.round(av); out.push({ id: 'md', h: `${face(r)}<p class="k">Nastrój</p><p class="t1" style="font-size:34px;margin-top:0">Przeważnie ${P.ML[r - 1].toLowerCase()}</p><p class="t2">Średnio <b>${P.f1(av)}</b> na 5, z ${s.mdv.length} ${P.pl(s.mdv.length, 'dnia', 'dni', 'dni')} z wpisem.</p>
      <div class="tydots">${s.md.map((m, i) => `<i><b class="${m ? 'tm' + m : ''}">${m || '–'}</b>${dl(s.ks[i])}</i>`).join('')}</div>` }) }
    if (M('fokus') && s.fo) out.push({ id: 'fo', h: `<p class="k">Fokus</p><p class="tyn" style="font-size:clamp(52px,17vw,88px)">${hrs(s.fo).replace(/ (h|min)/g, '<small>$1</small>')}</p><p class="t1">skupienia</p><p class="t2">To około ${Math.round(s.fo / 25)} ${P.pl(Math.round(s.fo / 25), 'sesja', 'sesje', 'sesji')} po 25 minut. ${vs(s.fo, s.foP, 'min')}</p>` });
    const tiles = [];
    if (s.tk) tiles.push([s.done + '/' + s.tk, 'zadań']);
    if (M('rutyna') && s.rtT) tiles.push([Math.round(s.rtD / s.rtT * 100) + '%', 'rutyny']);
    if (M('trening') && s.logs.length) tiles.push([s.logs.length, P.pl(s.logs.length, 'trening', 'treningi', 'treningów')]);
    if (M('sen') && s.slv.length) tiles.push([P.f1(s.slv.reduce((a, b) => a + b, 0) / s.slv.length) + ' h', 'snu na noc']);
    if (M('nastroj') && s.mdv.length) tiles.push([P.ML[Math.round(s.mdv.reduce((a, b) => a + b, 0) / s.mdv.length) - 1], 'nastrój']);
    if (M('fokus') && s.fo) tiles.push([hrs(s.fo), 'fokusu']);
    out.push({ id: 'end', last: true, tiles, h: tiles.length
      ? `<p class="k">${rl(s.ks)}</p><p class="t1" style="font-size:30px;margin-top:0">Tak minął Ci tydzień</p><div class="tygrid">${tiles.map(t => `<div><b>${P.esc(String(t[0]))}</b><span>${t[1]}</span></div>`).join('')}</div><div class="tyact"><button type="button" class="btn" data-ty="img">Zapisz obrazek</button><button type="button" class="btn ghost" data-ty="x">Zamknij</button></div>`
      : `<p class="k">${rl(s.ks)}</p><p class="t1" style="font-size:30px;margin-top:0">Ten tydzień dopiero się zaczyna</p><p class="t2">Odhaczaj zadania, rutynę i sen, a w niedzielę zobaczysz tu swoje podsumowanie.</p><div class="tyact"><button type="button" class="btn ghost" data-ty="x">Zamknij</button></div>` });
    return out;
  }

  // okno relacji
  const dlg = document.createElement('dialog'); dlg.className = 'tys'; dlg.setAttribute('aria-label', 'Twój tydzień');
  dlg.innerHTML = `<div class="tyf" tabindex="-1"><div class="tyg"></div><div class="typ"></div><div class="tyh"><span class="lg">2027</span><span>Twój tydzień</span><button type="button" data-ty="x" aria-label="Zamknij">${X}</button></div><div class="tyc" aria-live="polite"></div><p class="tyhint">${matchMedia('(hover:hover) and (pointer:fine)').matches ? '← → albo stuknięcie' : 'Przesuń w dół, żeby zamknąć'}</p></div>`;
  document.body.appendChild(dlg);
  const fr = dlg.querySelector('.tyf'), pr = dlg.querySelector('.typ'), ct = dlg.querySelector('.tyc');
  const DUR = 6000;
  let SL = [], cur = 0, t0 = 0, acc = 0, paused = false, raf = 0, data = null;
  function show(i) {
    cur = Math.max(0, Math.min(SL.length - 1, i)); acc = 0; t0 = performance.now();
    ct.innerHTML = SL[cur].h;
    [...pr.children].forEach((x, j) => { x.firstChild.style.transform = 'scaleX(' + (j < cur ? 1 : 0) + ')' });
    dlg.querySelector('.tyhint').hidden = !!SL[cur].last;
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (paused || !dlg.open) { t0 = now; return }
    acc += now - t0; t0 = now;
    const b = pr.children[cur] && pr.children[cur].firstChild; if (b) b.style.transform = 'scaleX(' + Math.min(1, acc / DUR).toFixed(4) + ')';
    if (acc >= DUR && !SL[cur].last) show(cur + 1);
  }
  function open() {
    if (!P.ready || P.loading()) return;
    data = stats(P.TODAY); SL = slides(data);
    pr.innerHTML = SL.map(() => '<i><b></b></i>').join('');
    paused = false; dlg.classList.remove('paused');
    dlg.showModal(); fr.focus({ preventScroll: true }); show(0);
    cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(loop);
    try { localStorage.setItem('lab-ty', P.TODAY) } catch (e) { }
    document.querySelectorAll('.tyb').forEach(b => b.classList.add('seen'));
  }
  function close() { cancelAnimationFrame(raf); if (dlg.open) dlg.close() }
  dlg.addEventListener('close', () => cancelAnimationFrame(raf));
  dlg.addEventListener('cancel', e => { e.preventDefault(); close() });
  // dotyk i mysz: krótkie stuknięcie przewija, przytrzymanie pauzuje, przesunięcie w dół zamyka
  let pd = null, holdT = 0;
  fr.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    pd = { x: e.clientX, y: e.clientY, t: Date.now(), held: false };
    holdT = setTimeout(() => { if (pd) { pd.held = true; paused = true; dlg.classList.add('paused') } }, 220);
  });
  const up = e => {
    clearTimeout(holdT); if (!pd) return; const p = pd; pd = null;
    if (p.held) { paused = false; dlg.classList.remove('paused') }
    const dy = e.clientY - p.y, dx = e.clientX - p.x;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { close(); return }
    if (p.held || Math.abs(dx) > 30 || Math.abs(dy) > 30) return;
    const r = fr.getBoundingClientRect();
    if (e.clientX - r.left < r.width * .3) show(cur - 1); else if (!SL[cur].last) show(cur + 1);
  };
  fr.addEventListener('pointerup', up); fr.addEventListener('pointercancel', () => { clearTimeout(holdT); if (pd && pd.held) { paused = false; dlg.classList.remove('paused') } pd = null });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); if (!SL[cur].last) show(cur + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1) }
    else if (e.key === ' ') { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); paused = !paused; dlg.classList.toggle('paused', paused) }
  });
  dlg.addEventListener('click', e => { const b = e.target.closest('[data-ty]'); if (!b) return; if (b.dataset.ty === 'x') close(); else if (b.dataset.ty === 'img') saveImg(b) });

  // obrazek do zapisania albo udostępnienia
  const col = v => { const d = document.createElement('i'); d.style.color = v; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c };
  async function saveImg(btn) {
    const s = SL[SL.length - 1]; if (!s.tiles || !s.tiles.length) return;
    btn.disabled = true; const old = btn.textContent; btn.textContent = 'Przygotowuję…';
    try {
      try { const PLc = 'Mój tydzień ąćęłńóśźżĄĆĘŁŃÓŚŹŻ0123456789'; await Promise.all([document.fonts.load('700 80px Unbounded', PLc), document.fonts.load('600 30px Inter', PLc), document.fonts.load('500 30px Inter', PLc)]) } catch (e) { }
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const bg = col('var(--bg)'), ink = col('var(--ink)'), red = col('var(--red)'), red2 = col('var(--red2)'), mute = col('var(--mute)'), srf = col('rgba(var(--srf),.75)'), line = col('rgba(var(--fg),.14)');
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      let g = x.createRadialGradient(200, 160, 0, 200, 160, 700); g.addColorStop(0, red); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .55; x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createRadialGradient(950, 1250, 0, 950, 1250, 650); g.addColorStop(0, red2); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .35; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      x.fillStyle = red2; x.font = '700 34px Unbounded, Inter, sans-serif'; x.fillText('2027', 80, 120);
      x.fillStyle = mute; x.font = '600 30px Inter, sans-serif'; x.fillText(rl(data.ks).toUpperCase(), 80, 230);
      x.fillStyle = ink; x.font = '700 76px Unbounded, Inter, sans-serif'; x.fillText('Mój tydzień', 80, 320);
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath() };
      const cw = (W - 160 - 30) / 2, chh = 230;
      s.tiles.slice(0, 6).forEach((t, i) => {
        const X = 80 + (i % 2) * (cw + 30), Y = 400 + Math.floor(i / 2) * (chh + 30);
        rr(X, Y, cw, chh, 36); x.fillStyle = srf; x.fill(); x.strokeStyle = line; x.lineWidth = 2; x.stroke();
        x.fillStyle = ink; let fs = 72; x.font = `700 ${fs}px Unbounded, Inter, sans-serif`; while (x.measureText(String(t[0])).width > cw - 70 && fs > 30) { fs -= 4; x.font = `700 ${fs}px Unbounded, Inter, sans-serif` }
        x.fillText(String(t[0]), X + 36, Y + 120); x.fillStyle = mute; x.font = '500 32px Inter, sans-serif'; x.fillText(t[1], X + 36, Y + 180);
      });
      x.fillStyle = mute; x.font = '500 26px Inter, sans-serif'; x.fillText('Planer 2027', 80, H - 70);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const name = 'tydzien-' + data.ks[6] + '.png', file = new File([blob], name, { type: 'image/png' });
      window.LAB_TY_LAST = { w: c.width, h: c.height, size: blob.size, name };
      if (window.LAB_TY_DRY) { window.LAB_TY_LAST.url = URL.createObjectURL(blob) /* test: bez pobierania */ }
      else if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [file], title: 'Mój tydzień' }) } catch (e) { } }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500); P.toast('Zapisano obrazek ' + name) }
    } catch (e) { console.error(e); P.toast('Nie udało się przygotować obrazka.') }
    btn.disabled = false; btn.textContent = old;
  }

  // przycisk na ekranie Dziś i w Statystykach
  const mk = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tyb'; let seen = ''; try { seen = localStorage.getItem('lab-ty') } catch (e) { } if (seen === P.TODAY) b.classList.add('seen'); b.innerHTML = '<i aria-hidden="true"></i><span>Twój tydzień <small>· ' + rl(range(P.TODAY)) + '</small></span>'; b.addEventListener('click', open); return b };
  function mount() {
    const a = document.querySelector('#v-dzis .hero .hl'); if (a && !a.querySelector('.tyb')) a.appendChild(mk());
    const b = document.querySelector('#v-statystyki .vhead .hl'); if (b && !b.querySelector('.tyb')) b.appendChild(mk());
  }
  LAB.on(mount); mount();
  window.LAB_TY = { open, close, stats, get slides() { return SL.map(s => s.id) }, get cur() { return cur } };
})();
