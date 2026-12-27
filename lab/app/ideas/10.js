/* Pomysł 10 (wersja 2): Tagi w zadaniach, także własne.
   Wpisz w zadaniu #uczelnia albo #dom, a zamieni się w kolorową etykietę. Nad listą są filtry z liczbą zadań.
   Nowe: okno „Tagi”, w którym tworzysz własny tag z nazwą i kolorem, zmieniasz kolor albo nazwę (zmienia się też
   w zadaniach) i usuwasz tag. Pod polem zadania pojawiają się Twoje tagi do wstawienia jednym stuknięciem,
   bo na telefonie znak # jest schowany na drugiej klawiaturze. */
(function () {
  const P = window.P27;
  const css = `
.tg2{display:inline-flex;align-items:center;padding:1px 8px 2px;margin:0 1px;border-radius:999px;font-size:.86em;font-weight:600;line-height:1.35;vertical-align:1px;color:hsl(var(--th) 85% 74%);background:hsl(var(--th) 80% 60% / .16);border:1px solid hsl(var(--th) 80% 62% / .3);white-space:nowrap}
html[data-theme=indigo]:not([data-mode=noc]) .tg2{color:hsl(var(--th) 65% 36%);background:hsl(var(--th) 70% 55% / .14);border-color:hsl(var(--th) 60% 45% / .3)}
.task.done .tg2{opacity:.6}
.tgbar{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 0 8px;padding:1px}
.tgbar::-webkit-scrollbar{display:none}
.tgbar[hidden]{display:none}
.tgbar button{flex:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px solid rgba(var(--fg),.12);background:rgba(var(--fg),.04);color:var(--mute);font:500 13px Inter,sans-serif;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.tgbar button i{font-style:normal;font-size:11.5px;font-weight:700;color:var(--faint);font-variant-numeric:tabular-nums}
.tgdot{flex:none;width:8px;height:8px;border-radius:50%;background:hsl(var(--th) 80% 62%)}
.tgbar button[aria-pressed=true]{color:var(--ink);background:rgba(var(--acc),.16);border-color:rgba(var(--acc),.5)}
.tgbar button[aria-pressed=true] i{color:var(--mute)}
.tgbar .tgm{border-style:dashed;padding:0 9px}
.tgbar .tgm .ic,.tgsug .tgnew .ic{width:15px;height:15px}
.tgf .grip{visibility:hidden;pointer-events:none}
#tasks li.task[hidden]{display:none}
.tgnote{margin:-2px 0 8px;font-size:12.5px;color:var(--faint)}
.tgnote[hidden]{display:none}
.tgsug{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 0}
.tgsug[hidden]{display:none}
.tgsug button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border-radius:999px;border:1px solid rgba(var(--fg),.14);background:rgba(var(--fg),.04);color:var(--ink);font:500 13px Inter,sans-serif;cursor:pointer}
.tgsug.q button:first-child{border-color:rgba(var(--acc),.5);background:rgba(var(--acc),.1)}
.tgsug .tgnew{border-style:dashed;color:var(--mute)}
.tgsug small{font-size:11.5px;color:var(--faint)}
#dlgTg h2{margin:0;font:600 20px Unbounded,Inter,sans-serif}
#dlgTg h3{margin:18px 0 8px;font:600 13px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
#dlgTg .tgpal{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 2px}
#dlgTg .tgpal button{width:34px;height:34px;border-radius:50%;border:2px solid transparent;background:hsl(var(--th) 80% 60%);cursor:pointer;box-shadow:inset 0 0 0 3px rgba(0,0,0,.28);transition:transform .15s}
#dlgTg .tgpal button[aria-checked=true]{border-color:var(--ink);transform:scale(1.08)}
#dlgTg .tgpv{display:flex;align-items:center;gap:8px;min-height:30px;margin:10px 0 0;font-size:13px;color:var(--mute)}
#dlgTg .tgerr{margin:6px 0 0;font-size:13px;color:var(--red2)}
#dlgTg .tgerr[hidden]{display:none}
#dlgTg .tglist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
#dlgTg .tglist button{width:100%;display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(var(--fg),.08);background:rgba(var(--fg),.03);color:var(--ink);font:500 14px Inter,sans-serif;text-align:left;cursor:pointer}
#dlgTg .tglist button[aria-current=true]{border-color:rgba(var(--acc),.55);background:rgba(var(--acc),.1)}
#dlgTg .tglist .tgdot{width:10px;height:10px}
#dlgTg .tglist i{margin-left:auto;font-style:normal;font-size:12.5px;color:var(--faint)}
#dlgTg .tgempty{font-size:13px;color:var(--faint);margin:0}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const RE = /(^|[\s(,;])#([\p{L}\p{N}_-]{1,30})/gu;
  const OK = /^[\p{L}\p{N}_-]{1,30}$/u;
  const low = s => s.toLocaleLowerCase('pl');
  const PAL = [[6, 'czerwony'], [28, 'pomarańczowy'], [45, 'żółty'], [95, 'limonkowy'], [150, 'zielony'], [195, 'turkusowy'], [220, 'niebieski'], [265, 'fioletowy'], [300, 'różowy'], [330, 'malinowy']];
  const own = () => Array.isArray(P.S.settings.labTags) ? P.S.settings.labTags : [];
  const autoHue = t => { let h = 0; for (const c of low(t)) h = (h * 31 + c.codePointAt(0)) >>> 0; return [6, 28, 150, 195, 220, 265, 300, 330, 95, 45][h % 10] };
  const hue = t => { const o = own().find(x => x.n === t); return o ? o.h : autoHue(t) };
  const tagsOf = txt => { const a = []; String(txt || '').replace(RE, (m, p, t) => { a.push(low(t)); return m }); return [...new Set(a)] };
  // myślnika nie poprzedzam ukośnikiem: w trybie u to błąd składni, a poza nawiasem [ ] myślnik i tak znaczy sam siebie
  const reTag = n => new RegExp('(^|[\\s(,;])#' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}_-])', 'giu');
  const norm = s => low(String(s || '').trim().replace(/^#+/, '').replace(/\s+/g, '-')).replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 30);
  const pz = n => n + ' ' + P.pl(n, 'zadanie', 'zadania', 'zadań');
  const pzW = n => 'w ' + n + ' ' + (n === 1 ? 'zadaniu' : 'zadaniach'), pzZ = n => 'z ' + n + ' ' + (n === 1 ? 'zadania' : 'zadań');
  const ICT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.2V4.8c0-.7.6-1.3 1.3-1.3h7.4l8.3 8.3-8.7 8.7z"/><circle cx="8.3" cy="8.3" r="1.4"/></svg>';
  const PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  // wszystkie znane tagi: własne (nawet nieużyte) i te wpisane w zadaniach, z liczbą zadań
  function known() {
    const c = {}; own().forEach(o => { c[o.n] = 0 });
    P.S.tasks.forEach(t => tagsOf(t.text).forEach(g => { c[g] = (c[g] || 0) + 1 }));
    return c;
  }
  const sorted = c => Object.keys(c).sort((a, b) => c[b] - c[a] || a.localeCompare(b, 'pl'));
  let filter = null;

  function decorate() {
    const list = document.getElementById('tasks'); if (!list) return;
    const sig = own().map(o => o.n + o.h).join(',') + '|';
    list.querySelectorAll('li.task .txt').forEach(el => {
      if (el.dataset.tg === sig + el.textContent) return;
      const raw = el.textContent; if (!raw.includes('#')) return;
      let h = '', last = 0;
      raw.replace(RE, (m, p, t, i) => { const s = i + p.length; h += P.esc(raw.slice(last, s)) + `<span class="tg2" style="--th:${hue(low(t))}">#${P.esc(t)}</span>`; last = s + 1 + t.length; return m });
      h += P.esc(raw.slice(last));
      el.innerHTML = h; el.dataset.tg = sig + el.textContent;
    });
  }
  let bar = null, note = null;
  function filters() {
    const list = document.getElementById('tasks'); if (!list) return;
    if (!bar || !bar.isConnected) { bar = document.createElement('div'); bar.className = 'tgbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Filtruj zadania po tagach'); list.before(bar); note = document.createElement('p'); note.className = 'tgnote'; list.before(note) }
    const ts = P.tOf(P.sel), cnt = {};
    ts.forEach(t => tagsOf(t.text).forEach(g => { cnt[g] = (cnt[g] || 0) + 1 }));
    const tags = sorted(cnt);
    if (filter && !cnt[filter]) filter = null;
    bar.hidden = !tags.length;
    bar.innerHTML = tags.length ? `<button type="button" data-tg="" aria-pressed="${!filter}">Wszystkie <i>${ts.length}</i></button>` + tags.map(g => `<button type="button" data-tg="${P.esc(g)}" aria-pressed="${filter === g}" style="--th:${hue(g)}"><span class="tgdot"></span>#${P.esc(g)} <i>${cnt[g]}</i></button>`).join('') + `<button type="button" class="tgm" data-tgm="1" aria-label="Tagi: dodaj własny albo zmień kolor">${ICT}Tagi</button>` : '';
    // ukrywam zadania bez wybranego tagu
    let shown = 0;
    list.querySelectorAll('li.task').forEach(li => { const t = ts.find(x => x.id === li.dataset.id); const ok = !filter || (t && tagsOf(t.text).includes(filter)); li.hidden = !ok; if (ok) shown++ });
    list.classList.toggle('tgf', !!filter);
    note.hidden = !filter;
    if (filter) note.innerHTML = `Pokazuję ${shown} z ${ts.length}. Przeciąganie wyłączone, dopóki działa filtr.`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.tgbar button'); if (!b) return;
    if (b.dataset.tgm) { open(null, false); return }
    // ponowne stuknięcie aktywnego filtra wyłącza go, jak „Wszystkie”
    const g = b.dataset.tg || null; filter = g && g === filter ? null : g; filters(); P.buzz(5);
  });

  // podpowiedzi pod polem zadania: przy # pasujące tagi, a po samym stuknięciu w pole Twoje tagi
  let sug = null;
  const tin = () => document.getElementById('tin');
  function word(inp) { const v = inp.value, p = inp.selectionStart ?? v.length, m = v.slice(0, p).match(/(^|\s)#([\p{L}\p{N}_-]*)$/u); return m ? { start: p - m[2].length - 1, end: p, q: low(m[2]) } : null }
  const chip = g => `<button type="button" data-g="${P.esc(g)}" style="--th:${hue(g)}"><span class="tgdot"></span>#${P.esc(g)}</button>`;
  const NEW = l => `<button type="button" class="tgnew" data-new="1">${PLUS}${l}</button>`;
  function suggest() {
    const inp = tin(); if (!inp || !sug) return;
    const c = known(), w = word(inp);
    if (w) {
      // nowe konto bez tagów: kilka przykładów, żeby było widać, jak to działa
      if (!Object.keys(c).length) ['uczelnia', 'dom', 'praca', 'zakupy', 'zdrowie'].forEach((g, i) => { c[g] = 5 - i });
      const list = sorted(c).filter(g => g.startsWith(w.q) && g !== w.q).slice(0, 6);
      sug.classList.add('q');
      if (!list.length) { sug.hidden = !w.q || w.q in c; sug.innerHTML = NEW('Utwórz #' + P.esc(w.q)); return }
      sug.hidden = false;
      sug.innerHTML = list.map(chip).join('') + (w.q ? '' : NEW('Nowy tag')) + (matchMedia('(pointer:fine)').matches ? '<small>Tab wstawia pierwszy</small>' : '');
      return;
    }
    sug.classList.remove('q');
    const have = tagsOf(inp.value), list = sorted(c).filter(g => !have.includes(g)).slice(0, 8);
    sug.hidden = false;
    sug.innerHTML = list.map(chip).join('') + NEW('Nowy tag') + (Object.keys(c).length ? '' : '<small>Tagi porządkują zadania, np. #uczelnia</small>');
  }
  // w: miejsce wpisywanego #słowa; bez niego dopisuję tag na końcu (chyba że już tam jest)
  function insert(g, w) {
    const inp = tin(); if (!inp) return;
    if (w === undefined) w = word(inp);
    const v = inp.value, add = '#' + g + ' ';
    let p;
    if (w) { inp.value = v.slice(0, w.start) + add + v.slice(w.end).replace(/^\s+/, ''); p = w.start + add.length }
    else if (tagsOf(v).includes(g)) p = v.length;
    else { const pre = v.replace(/\s+$/, ''); inp.value = pre + (pre ? ' ' : '') + add; p = inp.value.length }
    inp.focus(); try { inp.setSelectionRange(p, p) } catch (e) { }
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    P.buzz(5);
  }
  function mount() {
    const f = document.getElementById('tform'); if (!f || (sug && sug.isConnected)) return;
    sug = document.createElement('div'); sug.className = 'tgsug'; sug.hidden = true; sug.setAttribute('role', 'group'); sug.setAttribute('aria-label', 'Tagi do wstawienia'); f.after(sug);
    const inp = tin();
    inp.addEventListener('input', suggest);
    inp.addEventListener('focus', suggest);
    inp.addEventListener('click', suggest);
    inp.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey && !sug.hidden && sug.classList.contains('q')) { const b = sug.querySelector('button[data-g]'); if (b) { e.preventDefault(); insert(b.dataset.g) } } else if (e.key === 'Escape' && !sug.hidden) { sug.hidden = true } });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp && !sug.matches(':hover') && !dlg.open) sug.hidden = true }, 150));
    sug.addEventListener('pointerdown', e => e.preventDefault());
    sug.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.new) { const w = word(inp); open(null, true, w ? w.q : '', w); return }
      insert(b.dataset.g);
    });
    f.addEventListener('submit', () => { sug.hidden = true });
  }

  // okno „Tagi”
  const dlg = document.createElement('dialog'); dlg.className = 'sheet'; dlg.id = 'dlgTg'; dlg.tabIndex = -1; dlg.setAttribute('aria-labelledby', 'tgHead');
  dlg.innerHTML = `<form method="dialog" id="tgForm" novalidate><h2 id="tgHead">Nowy tag</h2>
    <label class="f">Nazwa<input type="text" id="tgN" maxlength="31" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="np. uczelnia"></label>
    <div class="tgpal" id="tgP" role="radiogroup" aria-label="Kolor tagu">${PAL.map(([h, n]) => `<button type="button" role="radio" aria-checked="false" aria-label="${n}" data-h="${h}" style="--th:${h}"></button>`).join('')}</div>
    <p class="tgpv" id="tgV" aria-live="polite"></p>
    <p class="tgerr" id="tgE" role="alert" hidden></p>
    <div class="acts"><button type="button" class="btn ghost" id="tgDel" hidden>Usuń</button><span class="sp"></span><button type="button" class="btn ghost" id="tgX">Zamknij</button><button class="btn" id="tgOk">Dodaj tag</button></div>
    <h3>Twoje tagi</h3><ul class="tglist" id="tgL"></ul></form>`;
  document.body.appendChild(dlg);
  // jak pozostałe okna Planera: stuknięcie obok zamyka, a powiadomienia wracają na stronę
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
  dlg.addEventListener('close', () => setTimeout(() => { const top = [...document.querySelectorAll('dialog[open]')].pop() || document.body, box = document.getElementById('toasts'); if (box && box.parentNode !== top) top.appendChild(box) }));
  const $ = id => document.getElementById(id);
  let edit = null, fromInput = false, picked = false, h = 220, delArm = false, pend = null;
  function pick(x, byUser) { h = x; if (byUser) picked = true; $('tgP').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.h === h))); preview() }
  function preview() { const n = norm($('tgN').value); $('tgV').innerHTML = n ? `Podgląd: <span class="tg2" style="--th:${h}">#${P.esc(n)}</span>` : '' }
  function err(m) { $('tgE').textContent = m || ''; $('tgE').hidden = !m }
  function drawList() {
    const c = known(), keys = sorted(c);
    $('tgL').innerHTML = keys.length ? keys.map(g => `<li><button type="button" data-e="${P.esc(g)}" aria-current="${edit === g}"><span class="tgdot" style="--th:${hue(g)}"></span>#${P.esc(g)}<i>${c[g] ? pz(c[g]) : 'jeszcze bez zadań'}</i></button></li>`).join('') : '<li><p class="tgempty">Nie masz jeszcze tagów.</p></li>';
  }
  const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  function setMode(g) {
    edit = g; delArm = false; err('');
    $('tgHead').textContent = g ? 'Zmień tag' : 'Nowy tag';
    $('tgOk').textContent = g ? 'Zapisz' : 'Dodaj tag';
    $('tgX').textContent = g ? 'Wróć' : 'Zamknij';
    $('tgDel').hidden = !g; $('tgDel').textContent = 'Usuń';
    $('tgN').value = g || ''; picked = !!g; pick(g ? hue(g) : 220, false);
    drawList();
  }
  function open(g, fromTin, pre, w) {
    if (!P.ready) return;
    fromInput = !!fromTin; setMode(g || null);
    // okno zabiera kursor z pola zadania, więc zapamiętuję, gdzie stało wpisywane #słowo
    pend = w && tin() ? { ...w, raw: tin().value.slice(w.start, w.end) } : null;
    if (!g && pre) { $('tgN').value = pre; pick(autoHue(norm(pre)), false) }
    dlg.showModal();
    // kursor od razu tylko z myszą; na telefonie klawiatura wypchnęłaby pole nazwy nad ekran, więc pole stuka się samemu (jak w wyborze ćwiczeń)
    if (!g && fine()) $('tgN').focus(); else dlg.focus({ preventScroll: true });
  }
  $('tgN').addEventListener('input', () => { err(''); if (!picked) pick(autoHue(norm($('tgN').value) || 'x'), false); else preview() });
  $('tgP').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick(+b.dataset.h, true); P.buzz(4) } });
  $('tgL').addEventListener('click', e => { const b = e.target.closest('button[data-e]'); if (b) { setMode(b.dataset.e); if (fine()) $('tgN').focus({ preventScroll: true }) } });
  $('tgX').addEventListener('click', () => { if (edit) setMode(null); else dlg.close() });
  // zmiana zadań z tagiem: zwraca kopie sprzed zmiany, żeby dało się cofnąć
  function retag(from, to) {
    const old = [];
    P.S.tasks.forEach(t => {
      const re = reTag(from); if (!re.test(t.text)) return;
      let x = t.text.replace(reTag(from), (m, p) => to ? p + '#' + to : p).replace(/\s{2,}/g, ' ').trim();
      if (!x) x = from;
      old.push({ ...t }); P.putItem('tasks', { ...t, text: x });
    });
    return old;
  }
  // na telefonie chowam klawiaturę po zapisie, bo zasłania powiadomienie z „Cofnij”; na komputerze kursor zostaje w polu
  const kbHide = () => { if (matchMedia('(pointer: coarse)').matches && document.activeElement && document.activeElement !== document.body) document.activeElement.blur() };
  const restore = (old, tags) => {
    old.forEach(t => P.putItem('tasks', t)); P.editSettings({ labTags: tags }); P.render();
    // okno Tagi może być dalej otwarte: lista w nim też ma pokazać stan po cofnięciu
    if (dlg.open) { if (edit && !tags.some(o => o.n === edit) && !(edit in known())) setMode(null); else drawList() }
  };
  $('tgDel').addEventListener('click', () => {
    if (!edit) return;
    const n = known()[edit] || 0;
    if (n && !delArm) { delArm = true; $('tgDel').textContent = 'Na pewno? Zniknie ' + pzZ(n); return }
    const g = edit, prev = own().slice(), old = retag(g, null);
    P.editSettings({ labTags: prev.filter(o => o.n !== g) });
    if (filter === g) filter = null;
    setMode(null); P.render(); kbHide();
    P.toast('Usunięto #' + g + (old.length ? ' ' + pzZ(old.length) : ''), () => restore(old, prev), 'Cofnij');
  });
  $('tgForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = norm($('tgN').value);
    if (!n || !OK.test(n)) { err('Wpisz nazwę: litery, cyfry, - albo _.'); $('tgN').focus(); return }
    const c = known(), prev = own().slice();
    if (n !== edit && n in c) { err('Masz już tag #' + n + '.'); $('tgN').focus(); return }
    if (!edit) {
      if (!P.editSettings({ labTags: [...prev, { n, h }] })) return;
      if (fromInput) { dlg.close(); const v = tin() ? tin().value : ''; insert(n, pend && v.slice(pend.start, pend.end) === pend.raw ? pend : null); P.toast('Dodano #' + n + ' do zadania.'); return }
      setMode(null); kbHide(); P.toast('Dodano tag #' + n + '. Stuknij pole zadania, żeby go wstawić.');
      return;
    }
    const g = edit, old = n !== g ? retag(g, n) : [];
    P.editSettings({ labTags: prev.filter(o => o.n !== g && o.n !== n).concat({ n, h }) });
    if (filter === g) filter = n;
    setMode(null); P.render(); kbHide();
    if (old.length) P.toast('Zmieniono na #' + n + ' ' + pzW(old.length), () => restore(old, prev), 'Cofnij');
    else P.toast('Zapisano #' + n + '.');
  });
  dlg.addEventListener('close', () => { if (fromInput && tin()) tin().focus({ preventScroll: true }) });

  LAB.on(v => { if (v !== 'dzis') return; mount(); decorate(); filters() });
  mount(); decorate(); filters();
  window.LAB_TAG = { get filter() { return filter }, set filter(v) { filter = v; filters() }, tagsOf, open: g => open(g || null, false), known };
})();
