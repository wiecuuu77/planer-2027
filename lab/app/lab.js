/* LAB: wczytuje jeden pomysł (?idea=N) i pokazuje znaczek „Lab” z powrotem do listy. */
(function () {
  const Q = new URLSearchParams(location.search);
  const N = (Q.get('idea') || '').replace(/\D/g, '');
  const NAMES = { 1: 'Zdanie zamiast formularza', 2: 'Dni pod palcem', 3: 'Teraz i za chwilę', 4: 'Odliczanie', 5: 'Serie w rutynie', 6: 'Przerwa między seriami', 7: 'Twój tydzień', 8: 'Dźwięki skupienia', 9: 'Paleta poleceń', 10: 'Tagi w zadaniach' };
  const hooks = [];
  window.LAB = { idea: N, on: f => { hooks.push(f) }, data: window.LAB_DATA };
  window.LABHOOK = v => hooks.forEach(f => { try { f(v) } catch (e) { console.error('lab', e) } });

  const pill = document.createElement('div');
  pill.className = 'labpill';
  pill.innerHTML = `<button type="button" class="labb" aria-expanded="false" aria-label="Lab: ${NAMES[N] || 'bez pomysłu'}"><i></i>LAB${N ? ' ' + N : ''}</button>
    <div class="labm" hidden><p><b>${NAMES[N] || 'Kopia aplikacji'}</b><span>Dane demo w tej karcie. Nic nie trafia na Twoje konto.</span></p>
    <a href="../">← Wszystkie pomysły</a><button type="button" data-r>Zacznij od nowa</button><a href="?idea=${N}&data=${Q.get('data') === 'empty' ? 'full' : 'empty'}">${Q.get('data') === 'empty' ? 'Przykładowe dane' : 'Pusty start'}</a></div>`;
  document.body.appendChild(pill);
  // komputer: w pasku narzędzi; telefon: w nagłówku zaraz za logo, żeby nie zasłaniał przycisków
  const place = () => {
    const t = document.querySelector('header.top .tools'), br = document.querySelector('header.top .brand'), wide = matchMedia('(min-width:760px)').matches;
    if (wide && t) { if (pill.parentNode !== t) t.insertBefore(pill, t.firstChild) }
    else if (br) { if (pill.previousElementSibling !== br) br.after(pill) }
    else if (pill.parentNode !== document.body) document.body.appendChild(pill);
  };
  place(); matchMedia('(min-width:760px)').addEventListener('change', place);
  const b = pill.querySelector('.labb'), m = pill.querySelector('.labm');
  const tog = o => { m.hidden = !o; b.setAttribute('aria-expanded', o) };
  b.onclick = e => { e.stopPropagation(); tog(m.hidden) };
  document.addEventListener('click', e => { if (!pill.contains(e.target)) tog(false) });
  pill.querySelector('[data-r]').onclick = () => window.LAB_RESET && window.LAB_RESET();

  if (N && NAMES[N]) {
    const s = document.createElement('script');
    s.src = 'ideas/' + N + '.js?v=1';
    document.body.appendChild(s);
  }
})();
