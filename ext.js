/* Planer 2027: dodatki, które przeszły testy w labie.
   Każdy blok to osobny moduł; korzysta z window.P27 (most z index.html) i P.on(f), który woła f(widok) po każdym renderze.
   Plik jest generowany z lab/app/ideas/N.js (mkext.py), nie edytuj go ręcznie. */

/* Dodatek: Zdanie zamiast formularza.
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
  window.P27_NLP = parse;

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
  P.on(v => { if (v === 'dzis') mount() });
  mount();
})();

/* Dodatek: Dni pod palcem.
   Na ekranie Dziś przesuń palcem w lewo albo w prawo po górze ekranu (tytuł, kółko, pasek tygodnia), żeby przejść na następny lub poprzedni dzień.
   Na komputerze to samo robią strzałki ← i →. Zadania dalej odhacza się przesunięciem, bo gest dnia nie działa na liście zadań. */
(function () {
  const P = window.P27;
  const css = `
#v-dzis .hero,#v-dzis .wstrip{touch-action:pan-y}
.dswh{position:fixed;top:50%;z-index:40;display:flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;background:rgba(var(--srf),.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(var(--acc),.4);color:var(--ink);font:600 13px Inter,sans-serif;pointer-events:none;opacity:0;transition:opacity .15s;box-shadow:0 10px 30px -12px rgba(var(--acc),.8)}
.dswh.l{left:12px}.dswh.r{right:12px}
.dswh .ic{width:16px;height:16px;color:var(--red2)}
.dswk{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translateX(-50%);z-index:40;padding:7px 12px;border-radius:999px;background:rgba(var(--srf),.92);border:1px solid rgba(var(--fg),.14);font:500 12.5px Inter,sans-serif;color:var(--mute);pointer-events:none;opacity:0;transition:opacity .3s}
.dswk.on{opacity:1}
.dswk b{color:var(--ink);font-weight:600}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const L = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>', R = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const hl = document.createElement('div'); hl.className = 'dswh l'; hl.setAttribute('aria-hidden', 'true'); document.body.appendChild(hl);
  const hr = document.createElement('div'); hr.className = 'dswh r'; hr.setAttribute('aria-hidden', 'true'); document.body.appendChild(hr);
  const kb = document.createElement('div'); kb.className = 'dswk'; kb.setAttribute('aria-hidden', 'true'); kb.innerHTML = 'Dni zmienisz też strzałkami <b>←</b> <b>→</b>'; document.body.appendChild(kb);
  const lbl = k => { const dd = P.diff(k, P.TODAY); if (dd === 0) return 'Dziś'; if (dd === 1) return 'Jutro'; if (dd === -1) return 'Wczoraj'; const d = P.parse(k); return P.cap(P.DOW[d.getDay()]) + ' ' + d.getDate() + ' ' + P.MS[d.getMonth()] };
  const parts = () => ['#v-dzis .hero', '#v-dzis .wstrip', '#v-dzis .grid'].map(s => document.querySelector(s)).filter(Boolean);

  // stan zmieniam od razu, animacja jest tylko ozdobą (w tle karty przeglądarka może jej nie odegrać)
  let busyT = 0;
  function step(n, fromX) {
    if (P.view !== 'dzis' || P.loading()) return;
    const now = Date.now(); if (now - busyT < 140) return; busyT = now;
    P.sel = P.add(P.sel, n); P.render(); P.buzz(8);
    if (P.RM.matches) return;
    const dir = n > 0 ? 1 : -1;
    parts().forEach((el, i) => { try { el.animate([{ transform: `translateX(${dir * 56}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }) } catch (e) { } });
  }

  // gest na górze ekranu Dziś
  let sx = 0, sy = 0, t0 = 0, on = false, lock = null, dx = 0;
  const zone = e => e.target.closest && e.target.closest('#v-dzis .hero, #v-dzis .wstrip') && !e.target.closest('input,textarea,select');
  document.addEventListener('touchstart', e => {
    if (P.view !== 'dzis' || e.touches.length !== 1 || !zone(e)) { on = false; return }
    const t = e.touches[0]; if (t.clientX < 22 || t.clientX > innerWidth - 22) { on = false; return }
    sx = t.clientX; sy = t.clientY; t0 = Date.now(); on = true; lock = null; dx = 0;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!on) return; const t = e.touches[0]; dx = t.clientX - sx; const dy = t.clientY - sy;
    if (!lock && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) lock = Math.abs(dx) > Math.abs(dy) * 1.3 ? 'x' : 'y';
    if (lock !== 'x') return;
    const r = dx * 0.35; parts().slice(0, 2).forEach(el => { el.style.transform = `translateX(${r}px)`; el.style.transition = 'none' });
    const go = Math.abs(dx) > 70, k = P.add(P.sel, dx < 0 ? 1 : -1);
    const h = dx < 0 ? hr : hl, o = dx < 0 ? hl : hr; o.style.opacity = 0;
    h.innerHTML = dx < 0 ? lbl(k) + R : L + lbl(k); h.style.opacity = Math.min(1, Math.abs(dx) / 70) * (go ? 1 : .7);
  }, { passive: true });
  const end = e => {
    if (!on) return; on = false; hl.style.opacity = hr.style.opacity = 0;
    const els = parts().slice(0, 2);
    const fast = Date.now() - t0 < 300 && Math.abs(dx) > 40;
    // przerwany dotyk (np. system przejął gest) tylko wraca na miejsce
    if (e.type !== 'touchcancel' && lock === 'x' && (Math.abs(dx) > 70 || fast)) { els.forEach(el => { el.style.transform = ''; el.style.transition = '' }); step(dx < 0 ? 1 : -1, dx * 0.35) }
    else els.forEach(el => { el.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; setTimeout(() => { el.style.transition = '' }, 260) });
  };
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', end, { passive: true });

  // strzałki na komputerze
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector('dialog[open]') || P.view !== 'dzis') return;
    e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1);
  });
  // jednorazowa podpowiedź o strzałkach na komputerze: raz, przy pierwszym wejściu na Dziś po konfiguracji
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const KK = P.LS + 'dsw'; let shown = false; try { shown = !!localStorage.getItem(KK) } catch (e) { }
    if (!shown) P.on(v => {
      if (shown || v !== 'dzis' || !P.ready || !P.S.settings.setup || document.querySelector('dialog[open]')) return;
      shown = true; try { localStorage.setItem(KK, '1') } catch (e) { }
      setTimeout(() => { kb.classList.add('on'); setTimeout(() => kb.classList.remove('on'), 4200) }, 1200);
    });
  }
})();

/* Dodatek: Teraz i za chwilę.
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
  P.on(() => draw(true));
  setInterval(() => { if (document.visibilityState === 'visible') draw(false) }, 1000);
  draw(true);
  window.P27_NOW = draw;
})();

/* Dodatek: Odliczanie.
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
  const list = () => (Array.isArray(P.S.settings.countdowns) ? P.S.settings.countdowns : []).filter(x => x && x.id && x.d && x.n);
  const save = a => P.editSettings({ countdowns: a.slice(0, 24) });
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
  P.on(v => { if (v === 'dzis') draw() });
  draw();
  window.P27_CD = { open: id => open(id || '+') }; // dla palety poleceń
})();

/* Dodatek: Serie w rutynie.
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
  P.on(v => { if (v === 'dzis') draw() });
  draw();
})();

/* Dodatek: Przerwa między seriami, liczona w górę.
   W dzienniku treningu, gdy wpiszesz powtórzenia serii, na dole okna rusza stoper przerwy od 0:00.
   Pierścień zapełnia się do celu (domyślnie 3:00). −15 / +15 zmienia cel i go zapamiętuje.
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
@media(prefers-reduced-motion:reduce){.rst,.rst.cue{animation:none}}
.wsheet.kpOn .rst .rsk{display:none}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const dlg = document.getElementById('dlgW'), acts = dlg && dlg.querySelector('.wact'); if (!acts) return;
  const C = 2 * Math.PI * 20;
  const bar = document.createElement('div'); bar.className = 'rst'; bar.hidden = true; bar.setAttribute('role', 'timer'); bar.setAttribute('aria-live', 'off');
  bar.innerHTML = `<div class="rr"><svg viewBox="0 0 46 46" aria-hidden="true"><circle class="rtk" cx="23" cy="23" r="20"/><circle class="rak" cx="23" cy="23" r="20" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}"/></svg><b>0:00</b></div>
    <div class="ri"><b>Przerwa <small></small></b><span></span></div>
    <div class="rb"><button type="button" data-r="-15" aria-label="Skróć cel przerwy o 15 sekund">−15</button><button type="button" data-r="15" aria-label="Wydłuż cel przerwy o 15 sekund">+15</button><button type="button" class="rsk" data-r="done">Gotowe</button></div>`;
  acts.before(bar);
  const ring = bar.querySelector('.rak'), num = bar.querySelector('.rr b'), head = bar.querySelector('.ri b'), goal = head.querySelector('small'), sub = bar.querySelector('.ri span');
  const LS = P.LS + 'rest', MAX = 15 * 60; // po kwadransie uznaję, że ktoś zapomniał wyłączyć
  // od wersji 2.4 domyślny cel to 3:00; cel zapamiętany wcześniej przestawiam raz na 3:00, potem −15/+15 działa jak dotąd
  try { if (!localStorage.getItem(LS + '3')) { localStorage.setItem(LS, '180'); localStorage.setItem(LS + '3', '1') } } catch (e) { }
  let target = Math.max(30, Math.min(300, +localStorage.getItem(LS) || 180)), t0 = 0, tm = 0, cued = false, cueT = 0, next = '';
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
    if (v === 'done') {
      // przypadkowe stuknięcie nie kasuje przerwy: Cofnij przywraca ją z tym samym czasem
      const keep = { t0, cued, next }; stop();
      P.toast('Przerwa schowana.', () => { if (!dlg.open || Date.now() - keep.t0 >= MAX * 1000) return; t0 = keep.t0; cued = keep.cued; next = keep.next; bar.hidden = false; sub.textContent = next ? 'Następna: ' + next : 'Ostatnia seria za Tobą'; lbl(); paint(); clearInterval(tm); tm = setInterval(paint, 250) }, 'Cofnij');
      return
    }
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
  window.P27_REST = { start, stop, skip: s => { t0 -= s * 1000; paint() }, get el() { return el() }, get target() { return target }, get cued() { return cued } };
})();

/* Dodatek: Twój tydzień.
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
    try { localStorage.setItem(P.LS + 'ty', P.TODAY) } catch (e) { }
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
      window.P27_TY_LAST = { w: c.width, h: c.height, size: blob.size, name };
      if (window.P27_TY_DRY) { window.P27_TY_LAST.url = URL.createObjectURL(blob) /* test: bez pobierania */ }
      else if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [file], title: 'Mój tydzień' }) } catch (e) { } }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500); P.toast('Zapisano obrazek ' + name) }
    } catch (e) { console.error(e); P.toast('Nie udało się przygotować obrazka.') }
    btn.disabled = false; btn.textContent = old;
  }

  // przycisk na ekranie Dziś i w Statystykach
  const mk = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tyb'; let seen = ''; try { seen = localStorage.getItem(P.LS + 'ty') } catch (e) { } if (seen === P.TODAY) b.classList.add('seen'); b.innerHTML = '<i aria-hidden="true"></i><span>Twój tydzień <small>· ' + rl(range(P.TODAY)) + '</small></span>'; b.addEventListener('click', open); return b };
  function mount() {
    const a = document.querySelector('#v-dzis .hero .hl'); if (a && !a.querySelector('.tyb')) a.appendChild(mk());
    const b = document.querySelector('#v-statystyki .vhead .hl'); if (b && !b.querySelector('.tyb')) b.appendChild(mk());
  }
  P.on(mount); mount();
  window.P27_TY = { open, close, stats, get slides() { return SL.map(s => s.id) }, get cur() { return cur } };
})();

/* Dodatek: Paleta poleceń.
   ⌘K (Ctrl+K na Windowsie), klawisz / albo lupa w górnym pasku otwiera jedno pole, które szuka wszędzie:
   w zadaniach, blokach kalendarza, celach i treningach, i wykonuje polecenia (przejdź do widoku, nowy blok, start fokusu, motyw, tryb nocny).
   Strzałki wybierają, Enter wykonuje, Esc zamyka. Wpisany tekst bez wyniku można od razu dodać jako zadanie. */
(function () {
  const P = window.P27;
  const css = `
.cmdb .kb{display:none}
@media(hover:hover) and (pointer:fine){.cmdb{width:auto;display:inline-flex;flex-direction:row;align-items:center;padding:0 12px 0 11px;gap:7px;border-radius:999px}.cmdb .kb{display:inline;font:600 11px Inter,sans-serif;color:var(--faint);letter-spacing:.04em}}
dialog.cmdd{border:0;padding:0;background:transparent;color:var(--ink);width:min(620px,calc(100vw - 20px));max-width:none;margin:calc(env(safe-area-inset-top) + 9vh) auto auto;max-height:calc(100dvh - 12vh - env(safe-area-inset-top));overflow:visible}
dialog.cmdd::backdrop{background:rgba(0,0,0,.5);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
.cmdp{display:flex;flex-direction:column;max-height:inherit;border-radius:22px;background:rgba(var(--srf),.94);-webkit-backdrop-filter:blur(30px) saturate(160%);backdrop-filter:blur(30px) saturate(160%);border:1px solid rgba(var(--fg),.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 40px 90px -20px #000;overflow:hidden}
.cmdd[open] .cmdp{animation:cmdIn .28s var(--spring)}
@keyframes cmdIn{from{opacity:0;transform:translateY(-10px) scale(.98)}}
.cmdi{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(var(--fg),.1)}
.cmdi svg{width:20px;height:20px;flex:none;fill:none;stroke:var(--mute);stroke-width:2;stroke-linecap:round}
.cmdi input{flex:1;min-width:0;border:0;background:transparent;color:var(--ink);font:500 17px Inter,sans-serif;outline:none;padding:4px 0;height:auto;box-shadow:none}
.cmdi input::placeholder{color:var(--faint)}
dialog.cmdd .cmdi input,dialog.cmdd .cmdi input:focus,dialog.cmdd .cmdi input:focus-visible{border:0;background:transparent;box-shadow:none;outline:none;border-radius:0;min-height:0}
.cmdi kbd{font:600 11px Inter,sans-serif;color:var(--faint);border:1px solid rgba(var(--fg),.14);border-radius:6px;padding:3px 6px}
.cmdl{list-style:none;margin:0;padding:6px;overflow-y:auto;overscroll-behavior:contain;flex:1}
.cmdl .cg{padding:10px 10px 4px;font:700 10.5px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
.cmdl .ci{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;cursor:pointer;color:var(--ink);font-size:14.5px}
.cmdl .ci[aria-selected=true]{background:rgba(var(--acc),.16)}
.cmdl .ci .cx{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(var(--fg),.07);flex:none}
.cmdl .ci[aria-selected=true] .cx{background:rgba(var(--acc),.25);color:var(--red2)}
.cmdl .ci .cx svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.cmdl .ci .ct{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmdl .ci .ct mark{background:none;color:var(--red2);font-weight:600}
.cmdl .ci .ct.dn{text-decoration:line-through;color:var(--mute)}
.cmdl .ci .cm{flex:none;font-size:12.5px;color:var(--mute)}
.cmdl .ci .cm kbd{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 5px;border-radius:6px;border:1px solid rgba(var(--fg),.18);background:rgba(var(--fg),.06);font:600 11.5px Inter,sans-serif;color:var(--ink)}
@media(hover:none){.cmdl .ci .cm kbd{display:none}}
.cmdl .ce{padding:26px 14px;text-align:center;color:var(--mute);font-size:14px}
.cmdf{display:flex;gap:14px;padding:9px 16px;border-top:1px solid rgba(var(--fg),.08);font-size:12px;color:var(--faint)}
.cmdf b{font-weight:600;color:var(--mute)}
@media(pointer:coarse){.cmdf{display:none}.cmdi kbd{display:none}}
.cmdflash{animation:cmdFl 1.6s ease-out}
@keyframes cmdFl{0%,30%{box-shadow:0 0 0 2px var(--red),0 0 30px -4px var(--red)}100%{box-shadow:0 0 0 0 transparent}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const I = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    go: '<path d="M5 12h13M13 6l6 6-6 6"/>', task: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 5-6"/>',
    block: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', goal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
    gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>', plus: '<path d="M12 5v14M5 12h14"/>', focus: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M10 2.5h4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', set: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
    theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/>', day: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || I.go}</svg>`;
  const norm = s => String(s || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const VN = { dzis: 'Dziś', tydzien: 'Tydzień', cele: 'Cele', trening: 'Trening', znajomi: 'Znajomi', statystyki: 'Statystyki' };
  // nazwy motywów prosto z Planera, żeby nowy motyw sam trafił do poleceń
  const THN = Object.fromEntries(Object.entries(window.P27T || {}).map(([k, t]) => [k, t.n]));
  const dlab = k => { const d = P.diff(k, P.TODAY); if (d === 0) return 'dziś'; if (d === 1) return 'jutro'; if (d === -1) return 'wczoraj'; const x = P.parse(k); return P.DOW[x.getDay()] + ' ' + x.getDate() + ' ' + P.MS[x.getMonth()] };
  const flash = el => { if (!el) return; el.scrollIntoView({ block: 'center', behavior: P.RM.matches ? 'auto' : 'smooth' }); el.classList.remove('cmdflash'); void el.offsetWidth; el.classList.add('cmdflash'); setTimeout(() => el.classList.remove('cmdflash'), 1700) };
  const later = f => setTimeout(f, 60);
  // widok może dorysować listę z opóźnieniem: szukam elementu kilka razy
  const flashSel = sel => { let n = 0; const t = () => { const el = document.querySelector(sel); if (el) flash(el); else if (++n < 15) setTimeout(t, 80) }; setTimeout(t, 60) };
  const toDay = k => { P.sel = k; if (P.view !== 'dzis') P.go('dzis'); else P.render() };

  function commands() {
    const a = [];
    Object.keys(VN).forEach((v, i) => { if (v !== 'dzis' && !P.mod(v)) return; a.push({ g: 'Przejdź', t: VN[v], k: 'widok ekran ' + v, ic: 'go', run: () => { P.go(v) } }) });
    a.push({ g: 'Polecenia', t: 'Nowe zadanie', k: 'dodaj task todo', ic: 'plus', m: 'N', run: () => { toDay(P.sel); later(() => { const i = document.getElementById('tin'); i && i.focus() }) } });
    if (P.mod('tydzien')) a.push({ g: 'Polecenia', t: 'Nowy blok w kalendarzu', k: 'dodaj wydarzenie plan', ic: 'block', m: 'B', run: () => P.openBlock({ date: P.sel }) });
    // dodatki, gdy są w aplikacji: odliczanie i podsumowanie tygodnia
    if (window.P27_CD) a.push({ g: 'Polecenia', t: 'Dodaj odliczanie', k: 'data sesja wyjazd koncert urodziny countdown', ic: 'day', run: () => { toDay(P.TODAY); later(() => window.P27_CD.open('+')) } });
    if (window.P27_TY) a.push({ g: 'Polecenia', t: 'Twój tydzień', k: 'podsumowanie relacja tydzien story statystyki', ic: 'day', run: () => window.P27_TY.open() });
    if (P.mod('fokus')) a.push({ g: 'Polecenia', t: P.F.run ? 'Zatrzymaj fokus' : 'Start fokusu 25 min', k: 'pomodoro skupienie timer', ic: 'focus', run: () => { toDay(P.sel); later(() => { const b = document.getElementById('fGo'); if (b) { b.click(); flash(document.getElementById('cFocus')) } }) } });
    if (P.mod('trening') && P.cwList().length) a.push({ g: 'Polecenia', t: 'Zapisz dzisiejszy trening', k: 'dziennik silownia log serie', ic: 'gym', run: () => P.openLog() });
    a.push({ g: 'Polecenia', t: 'Idź do dziś', k: 'today dzisiaj', ic: 'day', run: () => toDay(P.TODAY) });
    a.push({ g: 'Polecenia', t: 'Jutro', k: 'nastepny dzien', ic: 'day', run: () => toDay(P.add(P.TODAY, 1)) });
    a.push({ g: 'Polecenia', t: 'Wczoraj', k: 'poprzedni dzien', ic: 'day', run: () => toDay(P.add(P.TODAY, -1)) });
    a.push({ g: 'Polecenia', t: P.isNight() ? 'Wyłącz tryb nocny' : 'Włącz tryb nocny', k: 'ciemny noc dark', ic: 'moon', run: () => document.getElementById('nightBtn').click() });
    Object.keys(THN).forEach(id => a.push({ g: 'Polecenia', t: 'Motyw: ' + THN[id], k: 'kolor theme ' + id, ic: 'theme', m: (P.S.settings.theme || 'red') === id ? 'obecny' : '', run: () => { if (P.editSettings({ theme: id })) { try { window.p27Theme(id, P.isNight()) } catch (e) { } P.render() } } }));
    a.push({ g: 'Polecenia', t: 'Ustawienia', k: 'opcje moduly konto', ic: 'set', run: () => document.getElementById('setBtn').click() });
    return a;
  }
  function items() {
    const S = P.S, a = [];
    S.tasks.forEach(t => a.push({ g: 'Zadania', t: t.text, ic: 'task', dn: t.done, m: dlab(P.tDate(t)), d: P.tDate(t), run: () => { toDay(P.tDate(t)); flashSel('#tasks li[data-id="' + CSS.escape(t.id) + '"]') } }));
    S.blocks.forEach(b => a.push({ g: 'Kalendarz', t: b.title, ic: 'block', m: dlab(b.date) + ', ' + P.hm(b.start), d: b.date, run: () => P.openBlock(b) }));
    if (window.P27_CD) (Array.isArray(S.settings.countdowns) ? S.settings.countdowns : []).forEach(c => {
      if (!c || !c.id || !c.d || !c.n) return; const n = P.diff(c.d, P.TODAY);
      a.push({ g: 'Odliczanie', t: c.n, ic: 'day', m: n === 0 ? 'dziś' : n > 0 ? 'za ' + n + ' ' + P.pl(n, 'dzień', 'dni', 'dni') : dlab(c.d), d: c.d, run: () => { toDay(P.TODAY); flashSel('.cdw [data-cd="' + CSS.escape(c.id) + '"]') } });
    });
    if (P.mod('cele')) S.goals.forEach(g => a.push({ g: 'Cele', t: g.title, ic: 'goal', m: (g.progress || 0) + '%', run: () => { P.go('cele'); later(() => { const ab = document.querySelector('[data-act="goarea"][data-area="' + CSS.escape(g.area || '') + '"]'); if (ab && ab.getAttribute('aria-current') !== 'true') ab.click(); flashSel('#goals li[data-id="' + CSS.escape(g.id) + '"]') }) } }));
    if (P.mod('trening')) S.workouts.forEach(w => a.push({ g: 'Trening', t: w.n, ic: 'gym', m: (w.days || []).map(d => P.DOW[d]).join(' · '), run: () => P.go('trening') }));
    return a;
  }
  function score(q, it) {
    const t = norm(it.t), k = norm(it.k || ''), words = q.split(/\s+/).filter(Boolean);
    let s = 0;
    for (const w of words) {
      const i = t.indexOf(w);
      if (i === 0) s += 4; else if (i > 0 && /[\s#(\-„"]/.test(t[i - 1])) s += 3; else if (i > 0) s += 1.5;
      else if (k.includes(w)) s += 1;
      else return 0;
    }
    if (it.dn) s -= .6;
    if (it.d) s -= Math.min(1, Math.abs(P.diff(it.d, P.TODAY)) / 60);
    return s;
  }
  const hl = (txt, q) => {
    let h = P.esc(txt); if (!q) return h;
    const n = norm(txt), words = [...new Set(q.split(/\s+/).filter(w => w.length > 0))];
    // podświetlam na oryginalnym tekście według pozycji w wersji bez ogonków (ta sama długość)
    const marks = Array(txt.length).fill(false);
    words.forEach(w => { let i = n.indexOf(w); while (i >= 0) { for (let j = i; j < i + w.length; j++)marks[j] = true; i = n.indexOf(w, i + w.length) } });
    if (n.length !== txt.length) return h;
    let out = '', on = false;
    for (let i = 0; i < txt.length; i++) { if (marks[i] && !on) { out += '<mark>'; on = true } if (!marks[i] && on) { out += '</mark>'; on = false } out += P.esc(txt[i]) }
    return out + (on ? '</mark>' : '');
  };

  const RK = P.LS + 'cmd';
  const recent = () => { try { return JSON.parse(localStorage.getItem(RK) || '[]') } catch (e) { return [] } };
  const remember = t => { try { localStorage.setItem(RK, JSON.stringify([t, ...recent().filter(x => x !== t)].slice(0, 4))) } catch (e) { } };

  const dlg = document.createElement('dialog'); dlg.className = 'cmdd'; dlg.setAttribute('aria-label', 'Szukaj i polecenia');
  dlg.innerHTML = `<div class="cmdp"><div class="cmdi">${svg('search')}<input type="text" id="cmdQ" placeholder="Szukaj albo wpisz polecenie…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdL" aria-autocomplete="list" enterkeyhint="go"><kbd>Esc</kbd></div>
    <ul class="cmdl" id="cmdL" role="listbox" aria-label="Wyniki"></ul><div class="cmdf"><span><b>↑↓</b> wybór</span><span><b>Enter</b> wykonaj</span><span><b>Esc</b> zamknij</span></div></div>`;
  document.body.appendChild(dlg);
  const q = dlg.querySelector('#cmdQ'), L = dlg.querySelector('#cmdL');
  let res = [], act = 0;
  function build() {
    const v = norm(q.value.trim());
    if (!v) {
      const c = commands(), r = recent().map(t => c.find(x => x.t === t)).filter(Boolean);
      res = [...r.map(x => ({ ...x, g: 'Ostatnio' })), ...c.filter(x => !r.includes(x))];
    } else {
      const all = [...commands(), ...items()].map(it => ({ it, s: score(v, it) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
      const per = {}; res = [];
      all.forEach(({ it }) => { per[it.g] = (per[it.g] || 0) + 1; if (per[it.g] <= 6) res.push(it) });
      const order = ['Przejdź', 'Polecenia', 'Zadania', 'Kalendarz', 'Odliczanie', 'Cele', 'Trening'];
      const best = res[0] && res[0].g;
      res.sort((a, b) => (a.g === best ? -1 : 0) - (b.g === best ? -1 : 0) || order.indexOf(a.g) - order.indexOf(b.g));
      const raw = q.value.trim();
      // z dodatkiem „Zdanie zamiast formularza” paleta rozumie też „jutro 18 siłownia 1,5h”: wysyłam to przez pole zadania
      const nl = window.P27_NLP && document.getElementById('tform') ? window.P27_NLP(raw, P.TODAY) : null;
      if (nl) res.push({ g: 'Dodaj', t: (nl.has.time ? 'Dodaj blok „' + (nl.bt || nl.title) : 'Dodaj zadanie „' + nl.title).slice(0, 94) + '”', ic: nl.has.time ? 'block' : 'plus', m: dlab(nl.date) + (nl.has.time ? ', ' + P.hm(nl.start) + '–' + P.hm(nl.start + nl.dur) : ''), add: raw, run: () => { toDay(P.sel); later(() => { const i = document.getElementById('tin'), f = document.getElementById('tform'); if (!i || !f) return; i.value = raw; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) }) } });
      else res.push({ g: 'Dodaj', t: 'Dodaj zadanie „' + raw.slice(0, 80) + '”', ic: 'plus', m: dlab(P.sel), add: raw, run: () => { const o = { id: P.uid(), text: raw.slice(0, 200), done: false, created: Date.now(), date: P.sel, order: Date.now() }; if (P.putItem('tasks', o)) { toDay(P.sel); P.toast('Dodano zadanie na ' + dlab(P.sel) + '.'); flashSel('#tasks li[data-id="' + CSS.escape(o.id) + '"]') } } });
    }
    act = 0; paint();
  }
  function paint() {
    let g = '', h = '';
    res.forEach((it, i) => {
      if (it.g !== g) { g = it.g; h += `<li class="cg" role="presentation">${P.esc(g)}</li>` }
      h += `<li class="ci" role="option" id="cmdO${i}" data-i="${i}" aria-selected="${i === act}"><span class="cx">${svg(it.ic)}</span><span class="ct${it.dn ? ' dn' : ''}">${it.add ? P.esc(it.t) : hl(it.t, norm(q.value.trim()))}</span>${it.m ? `<span class="cm">${/^[A-Z]$/.test(it.m) ? `<kbd title="Skrót klawiszowy">${it.m}</kbd>` : P.esc(it.m)}</span>` : ''}</li>`;
    });
    L.innerHTML = h || '<li class="ce">Brak wyników.</li>';
    q.setAttribute('aria-activedescendant', res.length ? 'cmdO' + act : '');
  }
  function move(d) { if (!res.length) return; act = (act + d + res.length) % res.length; L.querySelectorAll('.ci').forEach(x => x.setAttribute('aria-selected', +x.dataset.i === act)); const el = L.querySelector('#cmdO' + act); el && el.scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', 'cmdO' + act) }
  function run(i) { const it = res[i]; if (!it) return; if (!it.add && it.g !== 'Zadania' && it.g !== 'Kalendarz' && it.g !== 'Odliczanie' && it.g !== 'Cele' && it.g !== 'Trening') remember(it.t); close(); setTimeout(() => { try { it.run() } catch (e) { console.error(e) } }, 30) }
  function open() { if (!P.ready || P.loading()) { P.toast('Chwilka, wczytuję…'); return } if (document.querySelector('dialog[open]')) return; q.value = ''; build(); dlg.showModal(); q.focus() }
  function close() { if (dlg.open) dlg.close() }
  q.addEventListener('input', build);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1) } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
    else if (e.key === 'Enter') { e.preventDefault(); if (!e.isComposing) run(act) }
  });
  L.addEventListener('mousemove', e => { const o = e.target.closest('.ci'); if (o && +o.dataset.i !== act) { act = +o.dataset.i; L.querySelectorAll('.ci').forEach(x => x.setAttribute('aria-selected', +x.dataset.i === act)) } });
  L.addEventListener('click', e => { const o = e.target.closest('.ci'); if (o) run(+o.dataset.i) });
  dlg.addEventListener('click', e => { if (e.target === dlg) close() });
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); dlg.open ? close() : open(); return }
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) { const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; e.preventDefault(); open() }
  }, true);
  // lupa w górnym pasku
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  function mount() {
    const tools = document.querySelector('header.top .tools'); if (!tools || tools.querySelector('.cmdb')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ib cmdb'; b.setAttribute('aria-label', 'Szukaj i polecenia'); b.title = 'Szukaj (' + (mac ? '⌘K' : 'Ctrl+K') + ')';
    b.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I.search}</svg><span class="kb">${mac ? '⌘K' : 'Ctrl K'}</span>`;
    b.addEventListener('click', open);
    const nb = document.getElementById('nightBtn'); tools.insertBefore(b, nb || null);
  }
  mount();
  window.P27_CMD = { open, close, get res() { return res.map(r => r.g + ': ' + r.t) }, get act() { return act } };
})();

/* Dodatek: Tagi w zadaniach, także własne.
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
  const own = () => Array.isArray(P.S.settings.tags) ? P.S.settings.tags : [];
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
    old.forEach(t => P.putItem('tasks', t)); P.editSettings({ tags: tags }); P.render();
    // okno Tagi może być dalej otwarte: lista w nim też ma pokazać stan po cofnięciu
    if (dlg.open) { if (edit && !tags.some(o => o.n === edit) && !(edit in known())) setMode(null); else drawList() }
  };
  $('tgDel').addEventListener('click', () => {
    if (!edit) return;
    const n = known()[edit] || 0;
    if (n && !delArm) { delArm = true; $('tgDel').textContent = 'Na pewno? Zniknie ' + pzZ(n); return }
    const g = edit, prev = own().slice(), old = retag(g, null);
    P.editSettings({ tags: prev.filter(o => o.n !== g) });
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
      if (!P.editSettings({ tags: [...prev, { n, h }] })) return;
      if (fromInput) { dlg.close(); const v = tin() ? tin().value : ''; insert(n, pend && v.slice(pend.start, pend.end) === pend.raw ? pend : null); P.toast('Dodano #' + n + ' do zadania.'); return }
      setMode(null); kbHide(); P.toast('Dodano tag #' + n + '. Stuknij pole zadania, żeby go wstawić.');
      return;
    }
    const g = edit, old = n !== g ? retag(g, n) : [];
    P.editSettings({ tags: prev.filter(o => o.n !== g && o.n !== n).concat({ n, h }) });
    if (filter === g) filter = n;
    setMode(null); P.render(); kbHide();
    if (old.length) P.toast('Zmieniono na #' + n + ' ' + pzW(old.length), () => restore(old, prev), 'Cofnij');
    else P.toast('Zapisano #' + n + '.');
  });
  dlg.addEventListener('close', () => { if (fromInput && tin()) tin().focus({ preventScroll: true }) });

  P.on(v => { if (v !== 'dzis') return; mount(); decorate(); filters() });
  mount(); decorate(); filters();
  window.P27_TAG = { get filter() { return filter }, set filter(v) { filter = v; filters() }, tagsOf, open: g => open(g || null, false), known };
})();
