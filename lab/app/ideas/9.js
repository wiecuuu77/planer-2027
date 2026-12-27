/* Pomysł 9: Paleta poleceń.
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
    if (window.LAB_CD) a.push({ g: 'Polecenia', t: 'Dodaj odliczanie', k: 'data sesja wyjazd koncert urodziny countdown', ic: 'day', run: () => { toDay(P.TODAY); later(() => window.LAB_CD.open('+')) } });
    if (window.LAB_TY) a.push({ g: 'Polecenia', t: 'Twój tydzień', k: 'podsumowanie relacja tydzien story statystyki', ic: 'day', run: () => window.LAB_TY.open() });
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
    if (window.LAB_CD) (Array.isArray(S.settings.labCd) ? S.settings.labCd : []).forEach(c => {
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

  const RK = 'lab-cmd-recent';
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
      const nl = window.LAB_NLP && document.getElementById('tform') ? window.LAB_NLP(raw, P.TODAY) : null;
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
  window.LAB_CMD = { open, close, get res() { return res.map(r => r.g + ': ' + r.t) }, get act() { return act } };
})();
