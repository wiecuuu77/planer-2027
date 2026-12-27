/* Pomysł 1: Zdanie zamiast formularza.
   W polu „Dodaj zadanie…” można napisać np. „jutro 18 siłownia 1,5h” albo „pt 10:15-11:45 kolokwium”.
   Z godziną powstaje blok w kalendarzu, z samą datą zadanie na ten dzień. Podgląd pokazuje, co zrozumiałem. */
(function () {
  const P = window.P27;
  const css = `
.nlp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-2px 0 2px;min-height:0;font-size:13px;color:var(--mute)}
.nlp[hidden]{display:none}
.nlp .nk{display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(var(--acc),.14);border:1px solid rgba(var(--acc),.32);color:var(--ink);font-weight:600;font-size:12.5px;animation:nlpIn .25s var(--ease) both}
.nlp .nk .ic{width:15px;height:15px;color:var(--red2)}
.nlp .nt{color:var(--ink);font-weight:500}
.nlp .nx{font-size:12px;color:var(--faint)}
.nlph{margin:2px 0 0;font-size:12.5px;color:var(--faint)}
.nlph b{color:var(--mute);font-weight:600;cursor:pointer;border-bottom:1px dashed rgba(var(--fg),.25)}
@keyframes nlpIn{from{opacity:0;transform:translateY(-3px)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  const WD = [['niedziel', 'nd', 'ndz', 'niedz'], ['poniedzial', 'pn', 'pon'], ['wtor', 'wt'], ['srod', 'sr'], ['czwart', 'czw', 'cz'], ['piat', 'pt', 'pia'], ['sobot', 'sb', 'sob']];
  const MO = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paz', 'lis', 'gru'];
  const SHORT = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];

  /* zwraca {date, start, dur, title, has:{date,time}} albo null, gdy nic nie rozpoznałem */
  function parse(raw, base) {
    let t = ' ' + raw.trim() + ' ';
    let n = norm(t);
    const cut = (re, fn) => { const m = n.match(re); if (!m) return false; const r = fn(m); if (r === false) return false; const i = m.index, j = i + m[0].length; t = t.slice(0, i) + ' ' + t.slice(j); n = n.slice(0, i) + ' ' + n.slice(j); return true };
    let date = null, start = null, end = null, dur = null;
    const today = base;
    const addD = k => P.add(today, k);
    // daty względne
    cut(/\s(dzis|dzisiaj)\s/, () => { date = today });
    if (!date) cut(/\s(pojutrze)\s/, () => { date = addD(2) });
    if (!date) cut(/\s(jutro)\s/, () => { date = addD(1) });
    if (!date) cut(/\sza\s+(\d{1,2})\s+(dni|dzien|tydz\w*|tygodn\w*)\s/, m => { const k = +m[1]; date = addD(/^ty/.test(m[2]) ? k * 7 : k) });
    if (!date) cut(/\sza\s+(tydzien)\s/, () => { date = addD(7) });
    // dzień tygodnia: „w piątek”, „pt”, „w przyszły wtorek”
    if (!date) cut(/\s(?:(?:w|we|na)\s+)?(?:(nastepn\w*|przysz\w*)\s+)?(niedziel\w*|poniedzial\w*|wtor\w*|srod\w*|czwart\w*|piat\w*|sobot\w*|pn|pon|wt|sr|czw|pt|sb|sob|nd|ndz)\.?\s/, m => {
      const w = m[2]; const d = WD.findIndex(a => a.some(p => p.length > 3 ? w.startsWith(p) : w === p)); if (d < 0) return false;
      const cur = P.parse(today).getDay(); let k = (d - cur + 7) % 7; if (m[1] && k === 0) k = 7; else if (m[1] && k < 7) k += 0; date = addD(k);
    });
    // data: 12.01, 12.01.2027, 12/01, 12 stycznia
    if (!date) cut(/\s(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\s/, m => {
      const d = +m[1], mo = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
      const td = P.parse(today); let y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : td.getFullYear();
      const ok = yy => new Date(yy, mo - 1, d).getDate() === d; if (!ok(y) && (m[3] || !ok(y + 1))) return false;
      let k = P.key(new Date(y, mo - 1, d)); if (!m[3] && (k < today || !ok(y))) k = P.key(new Date(y + 1, mo - 1, d)); date = k;
    });
    if (!date) cut(/\s(\d{1,2})\s+(sty\w*|lut\w*|mar\w*|kwi\w*|maj\w*|cze\w*|lip\w*|sie\w*|wrz\w*|paz\w*|lis\w*|gru\w*)\s/, m => {
      const d = +m[1], mo = MO.findIndex(p => m[2].startsWith(p)); if (mo < 0) return false;
      const td = P.parse(today), ok = yy => new Date(yy, mo, d).getDate() === d, y = td.getFullYear(); if (!ok(y) && !ok(y + 1)) return false;
      let k = P.key(new Date(y, mo, d)); if (k < today || !ok(y)) k = P.key(new Date(y + 1, mo, d)); date = k;
    });
    const hmv = (h, m) => (+h) * 60 + (+(m || 0));
    // przedział godzin: 10-12, 10:15–11:45, od 10 do 12
    cut(/\s(od\s+|o\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|do)\s*(\d{1,2})(?:[:.](\d{2}))?\s/, m => {
      if (!m[1] && !m[3] && !m[5] && !date) return false;
      const a = hmv(m[2], m[3]), b = hmv(m[4], m[5]); if (+m[2] > 23 || +m[4] > 24 || (m[3] && +m[3] > 59) || (m[5] && +m[5] > 59) || b <= a) return false; start = a; end = b;
    });
    // pojedyncza godzina: „o 18”, „o 18:30”, „18:30”, „o 7.45”
    if (start == null) cut(/\so\s+(\d{1,2})(?:[:.](\d{2}))?\s/, m => { if (+m[1] > 23 || (m[2] && +m[2] > 59)) return false; start = hmv(m[1], m[2]) });
    if (start == null) cut(/\s(\d{1,2}):(\d{2})\s/, m => { if (+m[1] > 23 || +m[2] > 59) return false; start = hmv(m[1], m[2]) });
    if (start == null) cut(/\s(rano)\s/, () => { start = 8 * 60 });
    if (start == null) cut(/\s(po poludniu)\s/, () => { start = 15 * 60 });
    if (start == null) cut(/\s(wieczorem)\s/, () => { start = 19 * 60 });
    // czas trwania: 1h, 1,5 h, 90 min, przez 2 godziny
    cut(/\s(?:przez\s+)?(\d+(?:[.,]\d+)?)\s*(h|godz\w*|godzin\w*|min\w*)\.?\s/, m => { const v = parseFloat(m[1].replace(',', '.')); if (!v) return false; dur = /^m/.test(m[2]) ? Math.round(v) : Math.round(v * 60); if (dur < 5 || dur > 16 * 60) return false });
    // godzina bez „o” na początku zdania: „18 siłownia”
    // sama liczba przy dacie: „jutro 18 siłownia”, ale nie „jutro 10 pompek” z jednostką
    if (start == null && date) cut(/\s(\d{1,2})\s(?!(?:kg|zl|x|razy|%|stron\w*|str|szt\w*|l|km|m|pomp\w*|przysiad\w*|powt\w*|seri\w*|zadan\w*|rozdz\w*)\s)/, m => { if (+m[1] > 23 || +m[1] < 5) return false; start = hmv(m[1]) });
    if (date == null && start == null) return null;
    let title = t.replace(/\s+/g, ' ').trim().replace(/^(w|we|na|o|od|do)\s+/i, '').replace(/\s+(w|we|na|o|od|do)$/i, '').trim();
    if (!title && start == null) return null; // samo „jutro” to zwykłe zadanie o tej treści
    if (!title) title = 'Blok';
    title = title.charAt(0).toUpperCase() + title.slice(1);
    if (start != null && end == null) end = start + (dur || 60);
    if (start != null) dur = Math.min(end, 24 * 60) - start;
    // blok w kalendarzu nie ma tagów: #sport z „jutro 18 siłownia #sport” zostaje tylko w zadaniach
    let bt = title.replace(/(^|\s)#[\p{L}\p{N}_-]+/gu, ' ').replace(/\s+/g, ' ').trim() || title.replace(/#/g, '').trim() || title;
    bt = bt.charAt(0).toUpperCase() + bt.slice(1);
    return { date: date || P.sel, start, dur, title, bt, has: { date: !!date, time: start != null } };
  }
  window.LAB_NLP = parse;

  const dayLabel = k => { const dd = P.diff(k, P.TODAY), d = P.parse(k); const base = SHORT[d.getDay()] + ' ' + d.getDate() + ' ' + P.MS[d.getMonth()]; return dd === 0 ? 'dziś' : dd === 1 ? 'jutro, ' + base : dd === 2 ? 'pojutrze, ' + base : base };
  const ICB = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  const ICT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  let box, hint;
  function mount() {
    const f = document.getElementById('tform'); if (!f || box) return;
    box = document.createElement('div'); box.className = 'nlp'; box.hidden = true; box.setAttribute('aria-live', 'polite');
    f.after(box);
    hint = document.createElement('p'); hint.className = 'nlph';
    hint.innerHTML = 'Napisz zdaniem, np. <b>jutro 18 siłownia 1,5h</b> albo <b>pt 10:15-11:45 kolokwium</b>.';
    box.after(hint);
    hint.addEventListener('click', e => { const b = e.target.closest('b'); if (!b) return; const i = document.getElementById('tin'); i.value = b.textContent; i.focus(); upd() });
    document.getElementById('tin').addEventListener('input', upd);
  }
  function upd() {
    const v = document.getElementById('tin').value, r = v.trim() ? parse(v, P.TODAY) : null;
    if (!r) { box.hidden = true; box.innerHTML = ''; return }
    box.hidden = false;
    box.innerHTML = r.has.time
      ? `<span class="nk">${ICB}Blok · ${dayLabel(r.date)} · ${P.hm(r.start)}–${P.hm(r.start + r.dur)}</span><span class="nt">${P.esc(r.bt)}</span>`
      : `<span class="nk">${ICT}Zadanie · ${dayLabel(r.date)}</span><span class="nt">${P.esc(r.title)}</span>`;
  }
  // przechwytuję wysłanie formularza zanim zrobi to aplikacja
  document.addEventListener('submit', e => {
    if (e.target.id !== 'tform') return;
    const inp = document.getElementById('tin'), r = parse(inp.value, P.TODAY); if (!r) return;
    e.preventDefault(); e.stopPropagation();
    if (r.has.time) {
      const o = { id: P.uid(), date: r.date, start: r.start, dur: r.dur, title: r.bt.slice(0, 120), color: 'red' };
      if (!P.putItem('blocks', o)) return;
      inp.value = ''; upd(); P.render();
      P.toast('Dodano blok: ' + dayLabel(r.date) + ', ' + P.hm(r.start) + ' · ' + r.bt, () => { P.delItem('blocks', o.id, 'Usunięto blok.') }, 'Cofnij');
    } else {
      const o = { id: P.uid(), text: r.title.slice(0, 200), done: false, created: Date.now(), date: r.date, order: Date.now() };
      if (!P.putItem('tasks', o)) return;
      inp.value = ''; upd(); P.render();
      if (r.date !== P.sel) P.toast('Dodano zadanie na ' + dayLabel(r.date) + '.', () => { P.sel = r.date; P.render() }, 'Pokaż');
    }
  }, true);
  LAB.on(v => { if (v === 'dzis') mount() });
  mount();
})();
