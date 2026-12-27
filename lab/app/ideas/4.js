/* Pomysł 4: Odliczanie.
   Pod paskiem tygodnia rząd kafelków z ważnymi datami: ile dni zostało do sesji, wyjazdu, urodzin.
   Plus dodaje nową datę, stuknięcie w kafelek pozwala ją zmienić albo usunąć. Zapisuje się w ustawieniach konta. */
(function () {
  const P = window.P27;
  const css = `
.cdw{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;margin:0 0 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.cdw::-webkit-scrollbar{display:none}
.cdt{flex:none;min-width:132px;max-width:190px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:18px;background:rgba(var(--srf),.55);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(var(--fg),.1);color:var(--ink);text-align:left;cursor:pointer;font:inherit;transition:transform .25s var(--spring),border-color .2s;animation:cdIn .45s var(--spring) both;animation-delay:calc(var(--i)*45ms)}
.cdt:hover{border-color:rgba(var(--acc),.4);transform:translateY(-2px)}
.cdt:active{transform:scale(.97)}
.cdt b{font:700 30px/1 Unbounded,Inter,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,var(--ink),rgba(var(--fg),.6));-webkit-background-clip:text;background-clip:text;color:transparent}
.cdt b small{font:600 12px Inter,sans-serif;letter-spacing:0;margin-left:4px;color:var(--mute);-webkit-text-fill-color:var(--mute)}
.cdt .cdn{font-size:13.5px;font-weight:600;color:var(--ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:6px}
.cdt .cdd{font-size:12px;color:var(--mute)}
.cdt.soon{border-color:rgba(var(--acc),.45);background:linear-gradient(160deg,rgba(var(--acc),.22),rgba(var(--srf),.55))}
.cdt.soon b{background:none;color:var(--red2);-webkit-text-fill-color:var(--red2)}
.cdt.cdy b{font-size:22px}
.cdt.cdp{opacity:.55}
.cdt.cda{min-width:96px;align-items:center;justify-content:center;border-style:dashed;background:transparent;color:var(--mute);gap:6px;font-size:13px;font-weight:600}
.cdt.cda .ic{width:22px;height:22px}
.cdt.cda.cdwi{min-width:220px;flex-direction:row;justify-content:flex-start;gap:10px}
.cdt.cda.cdwi span{display:flex;flex-direction:column;gap:2px;text-align:left}.cdt.cda.cdwi span i{font-style:normal;font-weight:500;color:var(--faint);font-size:12px}
#dlgCd .cde{display:flex;flex-wrap:wrap;gap:6px}
#dlgCd .cde button{padding:7px 11px;border-radius:999px;border:1px solid rgba(var(--fg),.14);background:rgba(var(--fg),.05);color:var(--ink);font:500 13px Inter,sans-serif;cursor:pointer}
#dlgCd .cde button:hover{border-color:rgba(var(--acc),.5)}
#dlgCd h2{margin:0;font:600 20px Unbounded,Inter,sans-serif}
@keyframes cdIn{from{opacity:0;transform:translateX(14px) scale(.96)}}
@media(prefers-reduced-motion:reduce){.cdt{animation:none;transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const list = () => (Array.isArray(P.S.settings.labCd) ? P.S.settings.labCd : []).filter(x => x && x.id && x.d && x.n);
  const save = a => P.editSettings({ labCd: a.slice(0, 24) });
  const dl = k => { const d = P.parse(k); return d.getDate() + ' ' + P.MON[d.getMonth()] + (d.getFullYear() !== P.parse(P.TODAY).getFullYear() ? ' ' + d.getFullYear() : '') };
  function tile(x, i) {
    const n = P.diff(x.d, P.TODAY), cls = n < 0 ? ' cdp' : n === 0 ? ' cdy' : n <= 7 ? ' soon' : '';
    const big = n === 0 ? 'Dziś!' : n === 1 ? 'Jutro' : Math.abs(n) + '<small>' + (n < 0 ? (Math.abs(n) === 1 ? 'dzień temu' : 'dni temu') : 'dni') + '</small>';
    const lab = n === 0 ? 'dziś' : n === 1 ? 'jutro' : n < 0 ? Math.abs(n) + ' ' + P.pl(Math.abs(n), 'dzień', 'dni', 'dni') + ' temu' : 'za ' + n + ' ' + P.pl(n, 'dzień', 'dni', 'dni');
    return `<button type="button" class="cdt${cls}" style="--i:${i}" data-cd="${P.esc(x.id)}" aria-label="${P.esc(x.n)}, ${dl(x.d)}, ${lab}. Zmień"><b>${big}</b><span class="cdn">${P.esc(x.n)}</span><span class="cdd">${dl(x.d)}</span></button>`;
  }
  let host = null, lastSig = '';
  function draw() {
    const ws = document.querySelector('#v-dzis .wstrip'); if (!ws) return;
    if (!P.ready || P.loading()) return;
    if (!host || !host.isConnected) { host = document.createElement('div'); host.className = 'cdw'; host.setAttribute('aria-label', 'Odliczanie do ważnych dat'); host.setAttribute('role', 'group'); ws.after(host); lastSig = '' }
    // kolejność: najbliższe przyszłe, potem minione (z ostatnich 3 dni), starsze chowam
    const a = list().filter(x => P.diff(x.d, P.TODAY) >= -3).sort((p, q) => { const a = P.diff(p.d, P.TODAY), b = P.diff(q.d, P.TODAY); return (a < 0) - (b < 0) || (a < 0 ? b - a : a - b) });
    const sig = P.TODAY + JSON.stringify(a);
    if (sig === lastSig) return; lastSig = sig;
    host.innerHTML = a.map(tile).join('') + (a.length
      ? `<button type="button" class="cdt cda" style="--i:${a.length}" data-cd="+" aria-label="Dodaj odliczanie">${PLUS}Dodaj</button>`
      : `<button type="button" class="cdt cda cdwi" style="--i:0" data-cd="+">${PLUS}<span>Dodaj odliczanie<i>np. do sesji albo wyjazdu</i></span></button>`);
  }
  // okno dodawania i edycji
  const dlg = document.createElement('dialog'); dlg.className = 'sheet'; dlg.id = 'dlgCd'; dlg.setAttribute('aria-labelledby', 'cdHead');
  dlg.innerHTML = `<form method="dialog" id="cdForm"><h2 id="cdHead">Odliczanie</h2>
    <label class="f">Do czego odliczać<input type="text" id="cdN" maxlength="40" autocomplete="off" placeholder="np. Sesja egzaminacyjna" required></label>
    <div class="cde" id="cdS"><button type="button">Sesja</button><button type="button">Kolokwium</button><button type="button">Wyjazd</button><button type="button">Urodziny</button><button type="button">Koncert</button></div>
    <label class="f">Data<input type="date" id="cdD" required></label>
    <div class="acts"><button type="button" class="btn ghost" id="cdDel" hidden>Usuń</button><span class="sp"></span><button type="button" class="btn ghost" id="cdX">Anuluj</button><button class="btn" id="cdOk" value="ok">Zapisz</button></div></form>`;
  document.body.appendChild(dlg);
  // jak pozostałe okna Planera: stuknięcie obok zamyka, a powiadomienia wracają na stronę
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
  dlg.addEventListener('close', () => setTimeout(() => { const top = [...document.querySelectorAll('dialog[open]')].pop() || document.body, box = document.getElementById('toasts'); if (box && box.parentNode !== top) top.appendChild(box) }));
  const $ = id => document.getElementById(id);
  let edit = null;
  function open(id) {
    if (!P.ready) return;
    const x = id && id !== '+' ? list().find(y => y.id === id) : null; edit = x ? x.id : null;
    $('cdHead').textContent = x ? 'Zmień odliczanie' : 'Nowe odliczanie';
    $('cdN').value = x ? x.n : ''; $('cdD').value = x ? x.d : P.add(P.TODAY, 14); $('cdD').min = P.add(P.TODAY, -3);
    $('cdDel').hidden = !x; dlg.showModal(); if (!x) $('cdN').focus();
  }
  $('cdS').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('cdN').value = b.textContent; $('cdN').focus() });
  $('cdX').addEventListener('click', () => dlg.close());
  $('cdDel').addEventListener('click', () => {
    const a = list(), x = a.find(y => y.id === edit); if (!x) return dlg.close();
    if (save(a.filter(y => y.id !== edit))) { dlg.close(); P.render(); P.toast('Usunięto odliczanie: ' + x.n, () => { save([...list(), x]); P.render() }, 'Cofnij') }
  });
  $('cdForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('cdN').value.trim().slice(0, 40), d = $('cdD').value;
    if (!n) { $('cdN').focus(); return }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { $('cdD').focus(); return }
    const a = list(); let ok;
    if (edit) ok = save(a.map(y => y.id === edit ? { ...y, n, d } : y));
    else ok = save([...a, { id: 'cd' + P.uid(), n, d }]);
    if (!ok) return;
    dlg.close(); P.render();
    const k = P.diff(d, P.TODAY);
    P.toast(edit ? 'Zapisano.' : (k > 0 ? 'Do „' + n + '” zostało ' + k + ' ' + P.pl(k, 'dzień', 'dni', 'dni') + '.' : 'Dodano.'));
    if (!edit && host) setTimeout(() => { const t = host.querySelector('[data-cd="' + CSS.escape(a.length ? (list().slice(-1)[0] || {}).id : '') + '"]'); t && t.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }) }, 60);
  });
  document.addEventListener('click', e => { const t = e.target.closest('.cdt'); if (!t || !host || !host.contains(t)) return; open(t.dataset.cd) });
  LAB.on(v => { if (v === 'dzis') draw() });
  draw();
  window.LAB_CD = { open: id => open(id || '+') }; // dla palety poleceń
})();
