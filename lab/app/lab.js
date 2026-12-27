/* LAB: wczytuje jeden pomysł (?idea=N) i pokazuje znaczek „Lab” z powrotem do listy. */
(function () {
  const Q = new URLSearchParams(location.search);
  const N = (Q.get('idea') || '').replace(/\D/g, '');
  const NAMES = { 1: 'Zdanie zamiast formularza', 2: 'Dni pod palcem', 3: 'Teraz i za chwilę', 4: 'Odliczanie', 5: 'Serie w rutynie', 6: 'Przerwa między seriami', 7: 'Twój tydzień', 9: 'Paleta poleceń', 10: 'Tagi w zadaniach', 11: 'Motyw Hologram' };
  // pomysły, które weszły już do Planera (siedzą w ../../ext.js albo, motyw 11, w index.html), nie ładują się drugi raz
  const IN_APP = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11];
  window.LAB = { idea: N, on: f => window.P27.on(f), data: window.LAB_DATA };

  const pill = document.createElement('div');
  pill.className = 'labpill';
  pill.innerHTML = `<button type="button" class="labb" aria-expanded="false" aria-label="Lab: ${NAMES[N] || 'bez pomysłu'}"><i></i>LAB${N ? '<span class="labn"> ' + N + '</span>' : ''}</button>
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

  if (N && NAMES[N] && !IN_APP.includes(+N)) {
    const s = document.createElement('script');
    s.src = 'ideas/' + N + '.js?v=2';
    document.body.appendChild(s);
  }
})();
