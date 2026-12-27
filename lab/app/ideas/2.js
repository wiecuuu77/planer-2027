/* Pomysł 2: Dni pod palcem.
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
