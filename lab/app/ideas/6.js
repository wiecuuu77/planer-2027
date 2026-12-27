/* Pomysł 6 (wersja 2): Przerwa między seriami, liczona w górę.
   W dzienniku treningu, gdy wpiszesz powtórzenia serii, na dole okna rusza stoper przerwy od 0:00.
   Pierścień zapełnia się do celu (domyślnie 1:30). −15 / +15 zmienia cel i go zapamiętuje.
   Przy celu jeden sygnał (dźwięk i wibracja), a stoper liczy dalej, żeby było widać, ile naprawdę trwała przerwa.
   Następna wpisana seria zaczyna nową przerwę, Gotowe chowa pasek. */
(function () {
  const P = window.P27;
  const css = `
.rst{flex:none;display:flex;align-items:center;gap:12px;margin:0;padding:10px 16px 10px 14px;border-top:1px solid rgba(var(--fg),.08);background:linear-gradient(90deg,rgba(var(--acc),.16),rgba(var(--acc),.04));animation:rstIn .35s var(--spring)}
.rst[hidden]{display:none}
.rst .rr{position:relative;width:46px;height:46px;flex:none}
.rst .rr svg{width:100%;height:100%;transform:rotate(-90deg)}
.rst .rr circle{fill:none;stroke-width:4}
.rst .rr .rtk{stroke:rgba(var(--fg),.12)}
.rst .rr .rak{stroke:var(--red);stroke-linecap:round;transition:stroke-dashoffset .25s linear}
.rst .rr b{position:absolute;inset:0;display:grid;place-items:center;font:700 12.5px/1 Inter,sans-serif;font-variant-numeric:tabular-nums;color:var(--ink)}
.rst .ri{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.rst .ri b{font:600 14px Inter,sans-serif;color:var(--ink)}
.rst .ri b small{font:500 12.5px Inter,sans-serif;color:var(--mute);font-variant-numeric:tabular-nums}
.rst .ri span{font-size:12.5px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rst .rb{display:flex;gap:6px;flex:none}
.rst .rb button{min-width:44px;height:36px;padding:0 10px;border-radius:12px;border:1px solid rgba(var(--fg),.14);background:rgba(var(--fg),.06);color:var(--ink);font:600 13px Inter,sans-serif;cursor:pointer;font-variant-numeric:tabular-nums}
.rst .rb button:active{transform:scale(.95)}
.rst .rb .rsk{background:var(--red);border-color:transparent;color:var(--onacc,#fff)}
.rst.rov{background:linear-gradient(90deg,rgba(var(--acc),.34),rgba(var(--acc),.1))}
.rst.rov .rr .rak{stroke:var(--red2)}
.rst.rov .rr b{color:var(--red2)}
.rst.cue{animation:rstEnd .9s ease-in-out 2}
@keyframes rstIn{from{opacity:0;transform:translateY(10px)}}
@keyframes rstEnd{50%{filter:brightness(1.35)}}
@media(max-width:420px){.rst{gap:9px;padding:9px 12px}.rst .rb button{min-width:38px;padding:0 7px;font-size:12px}.rst .ri b{font-size:13px}.rst .ri b small{display:block;margin-top:1px}.rst .ri span{font-size:12px}.rst .rr{width:42px;height:42px}}
@media(prefers-reduced-motion:reduce){.rst,.rst.cue{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const dlg = document.getElementById('dlgW'), acts = dlg && dlg.querySelector('.wact'); if (!acts) return;
  const C = 2 * Math.PI * 20;
  const bar = document.createElement('div'); bar.className = 'rst'; bar.hidden = true; bar.setAttribute('role', 'timer'); bar.setAttribute('aria-live', 'off');
  bar.innerHTML = `<div class="rr"><svg viewBox="0 0 46 46" aria-hidden="true"><circle class="rtk" cx="23" cy="23" r="20"/><circle class="rak" cx="23" cy="23" r="20" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}"/></svg><b>0:00</b></div>
    <div class="ri"><b>Przerwa <small></small></b><span></span></div>
    <div class="rb"><button type="button" data-r="-15" aria-label="Skróć cel przerwy o 15 sekund">−15</button><button type="button" data-r="15" aria-label="Wydłuż cel przerwy o 15 sekund">+15</button><button type="button" class="rsk" data-r="done">Gotowe</button></div>`;
  acts.before(bar);
  const ring = bar.querySelector('.rak'), num = bar.querySelector('.rr b'), head = bar.querySelector('.ri b'), goal = head.querySelector('small'), sub = bar.querySelector('.ri span');
  const LS = 'lab-rest', MAX = 15 * 60; // po kwadransie uznaję, że ktoś zapomniał wyłączyć
  let target = Math.max(30, Math.min(300, +localStorage.getItem(LS) || 90)), t0 = 0, tm = 0, cued = false, cueT = 0, next = '';
  const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  const el = () => (Date.now() - t0) / 1000;
  // opis dla czytnika ekranu, odświeżany także po zmianie celu o 15 sekund
  const lbl = () => bar.setAttribute('aria-label', el() >= target ? 'Minęło ' + fmt(target) + ', czas na serię' : 'Przerwa, cel ' + fmt(target));
  function paint() {
    const s = el();
    if (s >= MAX) { stop(); return }
    const over = s >= target;
    num.textContent = fmt(s);
    ring.style.strokeDashoffset = (C * (1 - Math.min(1, s / target))).toFixed(2);
    bar.classList.toggle('rov', over);
    head.firstChild.textContent = over ? 'Czas na serię ' : 'Przerwa ';
    goal.textContent = over ? '+' + fmt(s - target) + ' ponad ' + fmt(target) : 'cel ' + fmt(target);
    if (over && !cued) cue();
  }
  function cue() {
    cued = true;
    bar.classList.remove('cue'); void bar.offsetWidth; bar.classList.add('cue');
    clearTimeout(cueT); cueT = setTimeout(() => bar.classList.remove('cue'), 2000);
    try { P.chime() } catch (e) { }
    P.buzz([180, 90, 180]);
    lbl();
  }
  function start(nextLbl) {
    clearInterval(tm);
    t0 = Date.now(); cued = false; next = nextLbl || '';
    bar.hidden = false; bar.classList.remove('rov', 'cue');
    sub.textContent = next ? 'Następna: ' + next : 'Ostatnia seria za Tobą';
    lbl();
    paint(); tm = setInterval(paint, 250);
  }
  function stop() { clearInterval(tm); clearTimeout(cueT); tm = 0; bar.hidden = true; bar.classList.remove('rov', 'cue') }
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    const v = b.dataset.r;
    if (v === 'done') { stop(); return }
    target = Math.max(30, Math.min(300, target + (+v))); localStorage.setItem(LS, target);
    // cel za tym, co już minęło: sygnał zabrzmi przy nowym celu; cel zmniejszony poniżej minionego czasu: bez dźwięku, bo właśnie klikasz
    if (tm) cued = el() >= target;
    if (tm) { paint(); lbl() }
    P.buzz(6);
  });
  // po wpisaniu powtórzeń: seria zrobiona, startuję przerwę (raz na serię)
  const doneSets = new Set();
  const keyOf = row => { const x = row.closest('.wx'); return x ? x.dataset.x + ':' + [...x.querySelectorAll('.wset')].indexOf(row) : '' };
  const label = row => {
    const all = [...dlg.querySelectorAll('#wEx .wset')], i = all.indexOf(row);
    const nx = all.slice(i + 1).find(r => !(+r.querySelector('.wr').value > 0)); if (!nx) return '';
    const x = nx.closest('.wx'), n = x.querySelector('.wox'), sn = nx.querySelector('.wsn');
    return (n ? n.textContent : 'ćwiczenie') + ', seria ' + (sn ? sn.textContent : '');
  };
  dlg.addEventListener('change', e => {
    const t = e.target; if (!t.classList || !t.classList.contains('wr')) return;
    const row = t.closest('.wset'); if (!row) return;
    const k = keyOf(row), v = +t.value;
    if (!(v > 0)) { doneSets.delete(k); return }
    if (doneSets.has(k)) return; doneSets.add(k);
    try { P.acUnlock() } catch (e) { }
    start(label(row));
  });
  // nowe otwarcie dziennika: wcześniej wpisane serie liczą się jako zrobione, stoper znika
  const mark = () => { doneSets.clear(); dlg.querySelectorAll('#wEx .wset').forEach(r => { if (+r.querySelector('.wr').value > 0) doneSets.add(keyOf(r)) }) };
  new MutationObserver(() => { if (dlg.open) mark() }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  // zdarzenie close przychodzi z opóźnieniem: gdy dziennik zdążył się już otworzyć ponownie, nie chowam nowej przerwy
  dlg.addEventListener('close', () => { if (!dlg.open) stop() });
  // dla testów: przesuwa start stopera w przeszłość o s sekund
  window.LAB_REST = { start, stop, skip: s => { t0 -= s * 1000; paint() }, get el() { return el() }, get target() { return target }, get cued() { return cued } };
})();
