/* Pomysł 6: Przerwa między seriami.
   W dzienniku treningu, gdy wpiszesz powtórzenia serii, na dole okna startuje odliczanie przerwy (domyślnie 1:30).
   −15 / +15 zmienia czas (zapamiętuje ostatni wybór), Pomiń kończy. Na koniec dźwięk i wibracja: czas na następną serię. */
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
.rst .ri span{font-size:12.5px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rst .rb{display:flex;gap:6px;flex:none}
.rst .rb button{min-width:44px;height:36px;padding:0 10px;border-radius:12px;border:1px solid rgba(var(--fg),.14);background:rgba(var(--fg),.06);color:var(--ink);font:600 13px Inter,sans-serif;cursor:pointer;font-variant-numeric:tabular-nums}
.rst .rb button:active{transform:scale(.95)}
.rst .rb .rsk{background:var(--red);border-color:transparent;color:var(--onacc,#fff)}
.rst.end{background:linear-gradient(90deg,rgba(var(--acc),.4),rgba(var(--acc),.12));animation:rstEnd .9s ease-in-out 2}
.rst.end .rr .rak{stroke:var(--red2)}
@keyframes rstIn{from{opacity:0;transform:translateY(10px)}}
@keyframes rstEnd{50%{filter:brightness(1.35)}}
@media(max-width:420px){.rst{gap:9px;padding:9px 12px}.rst .rb button{min-width:38px;padding:0 7px;font-size:12px}.rst .ri b{font-size:13px}.rst .ri span{font-size:12px;line-height:1.3;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.rst .rr{width:42px;height:42px}}
@media(prefers-reduced-motion:reduce){.rst,.rst.end{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const dlg = document.getElementById('dlgW'), acts = dlg && dlg.querySelector('.wact'); if (!acts) return;
  const C = 2 * Math.PI * 20;
  const bar = document.createElement('div'); bar.className = 'rst'; bar.hidden = true; bar.setAttribute('role', 'timer'); bar.setAttribute('aria-live', 'off');
  bar.innerHTML = `<div class="rr"><svg viewBox="0 0 46 46" aria-hidden="true"><circle class="rtk" cx="23" cy="23" r="20"/><circle class="rak" cx="23" cy="23" r="20" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="0"/></svg><b>1:30</b></div>
    <div class="ri"><b>Przerwa</b><span></span></div>
    <div class="rb"><button type="button" data-r="-15" aria-label="Skróć przerwę o 15 sekund">−15</button><button type="button" data-r="15" aria-label="Wydłuż przerwę o 15 sekund">+15</button><button type="button" class="rsk" data-r="skip">Pomiń</button></div>`;
  acts.before(bar);
  const ring = bar.querySelector('.rak'), num = bar.querySelector('.rr b'), head = bar.querySelector('.ri b'), sub = bar.querySelector('.ri span');
  const LS = 'lab-rest';
  let len = Math.max(30, Math.min(300, +localStorage.getItem(LS) || 90)), end = 0, total = len, tm = 0, hideT = 0;
  const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  function paint() {
    const left = (end - Date.now()) / 1000;
    num.textContent = fmt(left);
    ring.style.strokeDashoffset = (C * (1 - Math.max(0, left) / total)).toFixed(2);
    if (left <= 0) finish();
  }
  function start(nextLbl) {
    clearInterval(tm); clearTimeout(hideT);
    total = len; end = Date.now() + len * 1000;
    bar.hidden = false; bar.classList.remove('end'); head.textContent = 'Przerwa';
    sub.textContent = nextLbl ? 'Następna: ' + nextLbl : 'Ostatnia seria za Tobą';
    bar.setAttribute('aria-label', 'Przerwa ' + fmt(len));
    paint(); tm = setInterval(paint, 250);
  }
  function finish() {
    clearInterval(tm); tm = 0;
    bar.classList.add('end'); head.textContent = 'Czas na serię!'; num.textContent = '0:00'; ring.style.strokeDashoffset = C.toFixed(2);
    try { P.chime() } catch (e) { }
    P.buzz([180, 90, 180]);
    hideT = setTimeout(stop, 5000);
  }
  function stop() { clearInterval(tm); clearTimeout(hideT); tm = 0; bar.hidden = true; bar.classList.remove('end') }
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    const v = b.dataset.r;
    if (v === 'skip') { stop(); return }
    const d = +v;
    len = Math.max(30, Math.min(300, len + d)); localStorage.setItem(LS, len);
    // w trakcie przerwy zmieniam bieżące odliczanie; po końcu tylko zapamiętuję długość następnej przerwy
    if (tm) { end += d * 1000; total = Math.max(1, total + d); if (end < Date.now()) end = Date.now(); paint() }
    else if (bar.classList.contains('end')) { clearTimeout(hideT); hideT = setTimeout(stop, 5000); sub.textContent = 'Następna przerwa: ' + fmt(len) }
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
  // nowe otwarcie dziennika: wcześniej wpisane serie liczą się jako zrobione, timer znika
  const mark = () => { doneSets.clear(); dlg.querySelectorAll('#wEx .wset').forEach(r => { if (+r.querySelector('.wr').value > 0) doneSets.add(keyOf(r)) }) };
  new MutationObserver(() => { if (dlg.open) mark() }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  // zdarzenie close przychodzi z opóźnieniem: gdy dziennik zdążył się już otworzyć ponownie, nie chowam nowej przerwy
  dlg.addEventListener('close', () => { if (!dlg.open) stop() });
  window.LAB_REST = { start, stop, get left() { return (end - Date.now()) / 1000 }, get len() { return len } };
})();
