/* Pomysł 10: Tagi w zadaniach.
   Wpisz w zadaniu #uczelnia albo #dom, a zamieni się w kolorową etykietę. Nad listą pojawiają się filtry z liczbą zadań,
   a przy wpisywaniu # podpowiadam tagi, których już używasz (Tab albo stuknięcie wstawia). Każdy tag ma stały kolor. */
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
.tgbar button .tgdot{width:8px;height:8px;border-radius:50%;background:hsl(var(--th) 80% 62%)}
.tgbar button[aria-pressed=true]{color:var(--ink);background:rgba(var(--acc),.16);border-color:rgba(var(--acc),.5)}
.tgbar button[aria-pressed=true] i{color:var(--mute)}
.tgf .grip{visibility:hidden;pointer-events:none}
#tasks li.task[hidden]{display:none}
.tgnote{margin:-2px 0 8px;font-size:12.5px;color:var(--faint)}
.tgnote[hidden]{display:none}
.tgsug{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0}
.tgsug[hidden]{display:none}
.tgsug button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px dashed rgba(var(--fg),.2);background:transparent;color:var(--ink);font:500 13px Inter,sans-serif;cursor:pointer}
.tgsug button:first-child{border-style:solid;border-color:rgba(var(--acc),.5);background:rgba(var(--acc),.1)}
.tgsug button .tgdot{width:8px;height:8px;border-radius:50%;background:hsl(var(--th) 80% 62%)}
.tgsug small{font-size:11.5px;color:var(--faint);align-self:center}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const RE = /(^|[\s(,;])#([\p{L}\p{N}_-]{1,30})/gu;
  const low = s => s.toLocaleLowerCase('pl');
  const hue = t => { let h = 0; for (const c of low(t)) h = (h * 31 + c.codePointAt(0)) >>> 0; return [6, 28, 150, 195, 220, 265, 300, 330, 95, 45][h % 10] };
  const tagsOf = txt => { const a = []; String(txt || '').replace(RE, (m, p, t) => { a.push(low(t)); return m }); return [...new Set(a)] };
  let filter = null;

  function decorate() {
    const list = document.getElementById('tasks'); if (!list) return;
    list.querySelectorAll('li.task .txt').forEach(el => {
      if (el.dataset.tg === el.textContent) return;
      const raw = el.textContent; if (!raw.includes('#')) return;
      let h = '', last = 0;
      raw.replace(RE, (m, p, t, i) => { const s = i + p.length; h += P.esc(raw.slice(last, s)) + `<span class="tg2" style="--th:${hue(t)}">#${P.esc(t)}</span>`; last = s + 1 + t.length; return m });
      h += P.esc(raw.slice(last));
      el.innerHTML = h; el.dataset.tg = el.textContent;
    });
  }
  let bar = null, note = null;
  function filters() {
    const list = document.getElementById('tasks'); if (!list) return;
    if (!bar || !bar.isConnected) { bar = document.createElement('div'); bar.className = 'tgbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Filtruj zadania po tagach'); list.before(bar); note = document.createElement('p'); note.className = 'tgnote'; list.before(note) }
    const ts = P.tOf(P.sel), cnt = {};
    ts.forEach(t => tagsOf(t.text).forEach(g => { cnt[g] = (cnt[g] || 0) + 1 }));
    const tags = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b, 'pl'));
    if (filter && !cnt[filter]) filter = null;
    bar.hidden = !tags.length;
    bar.innerHTML = tags.length ? `<button type="button" data-tg="" aria-pressed="${!filter}">Wszystkie <i>${ts.length}</i></button>` + tags.map(g => `<button type="button" data-tg="${P.esc(g)}" aria-pressed="${filter === g}" style="--th:${hue(g)}"><span class="tgdot"></span>#${P.esc(g)} <i>${cnt[g]}</i></button>`).join('') : '';
    // ukrywam zadania bez wybranego tagu
    let shown = 0;
    list.querySelectorAll('li.task').forEach(li => { const t = ts.find(x => x.id === li.dataset.id); const ok = !filter || (t && tagsOf(t.text).includes(filter)); li.hidden = !ok; if (ok) shown++ });
    list.classList.toggle('tgf', !!filter);
    note.hidden = !filter;
    if (filter) note.innerHTML = `Pokazuję ${shown} z ${ts.length}. Przeciąganie wyłączone, dopóki działa filtr.`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.tgbar button'); if (!b) return;
    filter = b.dataset.tg || null; filters(); P.buzz(5);
  });
  // podpowiedzi przy wpisywaniu #
  let sug = null;
  const allTags = () => { const c = {}; P.S.tasks.forEach(t => tagsOf(t.text).forEach(g => { c[g] = (c[g] || 0) + 1 })); return c };
  function word(inp) { const v = inp.value, p = inp.selectionStart ?? v.length, m = v.slice(0, p).match(/(^|\s)#([\p{L}\p{N}_-]*)$/u); return m ? { start: p - m[2].length - 1, end: p, q: low(m[2]) } : null }
  function suggest() {
    const inp = document.getElementById('tin'); if (!inp || !sug) return;
    const w = word(inp); if (!w) { sug.hidden = true; return }
    const c = allTags();
    // nowe konto bez tagów: kilka przykładów, żeby było widać, jak to działa
    if (!Object.keys(c).length) ['uczelnia', 'dom', 'praca', 'zakupy', 'zdrowie'].forEach((g, i) => { c[g] = 5 - i });
    const list = Object.keys(c).filter(g => g.startsWith(w.q) && g !== w.q).sort((a, b) => c[b] - c[a]).slice(0, 6);
    if (!list.length) { sug.hidden = true; return }
    sug.hidden = false;
    sug.innerHTML = list.map(g => `<button type="button" data-g="${P.esc(g)}" style="--th:${hue(g)}"><span class="tgdot"></span>#${P.esc(g)}</button>`).join('') + (matchMedia('(pointer:fine)').matches ? '<small>Tab wstawia pierwszy</small>' : '');
  }
  function insert(g) {
    const inp = document.getElementById('tin'), w = word(inp); if (!w) return;
    const v = inp.value, add = '#' + g + ' ';
    inp.value = v.slice(0, w.start) + add + v.slice(w.end).replace(/^\s+/, '');
    const p = w.start + add.length; inp.focus(); try { inp.setSelectionRange(p, p) } catch (e) { }
    inp.dispatchEvent(new Event('input', { bubbles: true })); sug.hidden = true;
  }
  function mount() {
    const f = document.getElementById('tform'); if (!f || (sug && sug.isConnected)) return;
    sug = document.createElement('div'); sug.className = 'tgsug'; sug.hidden = true; sug.setAttribute('aria-label', 'Podpowiedzi tagów'); f.after(sug);
    const inp = document.getElementById('tin');
    inp.addEventListener('input', suggest);
    inp.addEventListener('click', suggest);
    inp.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey && !sug.hidden) { const b = sug.querySelector('button'); if (b) { e.preventDefault(); insert(b.dataset.g) } } else if (e.key === 'Escape' && !sug.hidden) { sug.hidden = true } });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp && !sug.matches(':hover')) sug.hidden = true }, 150));
    sug.addEventListener('pointerdown', e => e.preventDefault());
    sug.addEventListener('click', e => { const b = e.target.closest('button'); if (b) insert(b.dataset.g) });
    document.getElementById('tform').addEventListener('submit', () => { sug.hidden = true });
  }
  LAB.on(v => { if (v !== 'dzis') return; mount(); decorate(); filters() });
  mount(); decorate(); filters();
  window.LAB_TAG = { get filter() { return filter }, set filter(v) { filter = v; filters() }, tagsOf };
})();
