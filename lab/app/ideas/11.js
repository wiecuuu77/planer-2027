/* Pomysł 11: Motyw Hologram.
   Błękitny interfejs w stylu HUD: głęboki granat, chłodny cyjan, cienka siatka w tle i linie skanowania,
   karty z narożnikami jak w celowniku, pierścień dnia ze skalą i dwoma obracającymi się łukami,
   małe napisy wersalikami pismem maszynowym. Działa w całej aplikacji, także w trybie nocnym.
   Wybierasz go jak każdy motyw: Ustawienia → Motyw albo konfigurator. Przy pierwszym wejściu do labu włącza się sam. */
(function () {
  const P = window.P27, T = window.P27T;
  if (!P || !T) return;

  T.holo = {
    n: 'Hologram', d: 'Granat i błękitny HUD',
    bg: '#02070f', ink: '#e2f7ff', mute: '#8fb3c6', faint: '#5f8092',
    a: '#34d6ff', a2: '#86e8ff', g1: '#6ce6ff', g2: '#0b93d8', on: '#021220', tint: '#c4f2ff',
    b1: '0,140,210', b2: '52,214,255', b3: '0,50,95', srf: '6,22,36', srf2: '12,36,56',
    ar: ['#34d6ff', '#ffb547', '#5ef0c8', '#4d8dff', '#a98bff', '#86e8ff'],
    nt: { bg: '#010409', a: '#1aa9d4', a2: '#58c8e8', g1: '#2fb8e0', g2: '#066a9c', ink: '#c3dfeb', mute: '#7393a4', faint: '#4d6878' }
  };

  const H = 'html[data-theme=holo]';
  const css = `
${H}{--r:18px;--hud:52,214,255;--hmono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
${H}[data-mode=noc]{--hud:26,160,200}
/* tło: granat z poświatą u góry, siatka, linie skanowania i wolna wiązka */
${H} .bg{background:radial-gradient(120% 70% at 50% -12%,#0b2c47 0%,#03111e 46%,#01060c 100%)}
${H} .bg i{opacity:.55}
${H} .bg .dots{background-image:linear-gradient(rgba(var(--hud),.075) 1px,transparent 1px),linear-gradient(90deg,rgba(var(--hud),.075) 1px,transparent 1px);background-size:40px 40px;opacity:1}
${H} .bg::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(150,230,255,.03) 0 1px,transparent 1px 3px)}
${H} .bg::before{content:"";position:absolute;left:0;right:0;top:-30%;height:30%;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(var(--hud),.045) 70%,rgba(var(--hud),.12));animation:hScan 11s linear infinite}
@keyframes hScan{to{transform:translateY(440%)}}
/* karty: ciemne szkło, cienka obwódka i narożniki */
${H} .glass{background:linear-gradient(180deg,rgba(10,34,54,.68),rgba(3,14,26,.6));border:1px solid rgba(var(--hud),.2);box-shadow:inset 0 1px 0 rgba(var(--hud),.12),inset 0 0 44px -22px rgba(var(--hud),.3),0 24px 50px -30px rgba(0,0,0,.95)}
${H} .glass::before{background:radial-gradient(420px circle at var(--mx,20%) var(--my,-30%),rgba(var(--hud),.08),transparent 45%)}
${H} .glass::after{inset:-3px;padding:0;border-radius:0;-webkit-mask:none;mask:none;opacity:.8;background-repeat:no-repeat;
  --hc:linear-gradient(rgb(var(--hud)),rgb(var(--hud)));
  background-image:var(--hc),var(--hc),var(--hc),var(--hc),var(--hc),var(--hc),var(--hc),var(--hc);
  background-size:14px 1.5px,1.5px 14px,14px 1.5px,1.5px 14px,14px 1.5px,1.5px 14px,14px 1.5px,1.5px 14px;
  background-position:left top,left top,right top,right top,left bottom,left bottom,right bottom,right bottom;
  filter:drop-shadow(0 0 3px rgba(var(--hud),.9))}
${H} .kpi.glass::after,${H} .wstrip.glass::after{opacity:.45}
/* pismo */
${H} h1{text-shadow:0 0 26px rgba(var(--hud),.38)}
${H} h2{letter-spacing:.03em;text-shadow:0 0 14px rgba(var(--hud),.28)}
${H} .kick{font:500 12px/1.5 var(--hmono);letter-spacing:.16em;text-transform:uppercase;color:rgba(var(--hud),.82)}
${H} .kick::before{content:"▸ ";color:rgb(var(--hud))}
/* poświata cyfr na całym napisie: kolumny licznika mają overflow:hidden i ucinałyby text-shadow do prostokąta */
${H} .rc b,${H} .kpi b,${H} .big{filter:drop-shadow(0 0 9px rgba(var(--hud),.5))}
/* pierścień dnia: skala i obracające się łuki */
${H} .ring{transform:scale(.8)}
${H} .ring .trk{stroke:rgba(var(--hud),.32);stroke-width:4;stroke-dasharray:1.6 4.3}
${H} .ring .arc{stroke-width:8;filter:drop-shadow(0 0 7px rgba(var(--hud),.9))}
${H} .rw::before,${H} .rw::after{content:"";position:absolute;border-radius:50%;pointer-events:none}
${H} .rw::before{inset:7px;border:1px dashed rgba(var(--hud),.4);animation:hSpin 28s linear infinite}
${H} .rw::after{inset:1px;border:1.5px solid transparent;border-top-color:rgba(var(--hud),.8);border-right-color:rgba(var(--hud),.25);animation:hSpin 7s linear infinite reverse}
@keyframes hSpin{to{transform:rotate(1turn)}}
/* przyciski, pola, pasek */
${H} .btn,${H} .fabb{box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 0 22px -6px rgba(var(--hud),.85)}
${H} .ib{border-color:rgba(var(--hud),.24);background:rgba(var(--hud),.05)}
${H} .chk{border-radius:7px;border-color:rgba(var(--hud),.5)}
${H} input[type=text],${H} input[type=number],${H} input[type=date],${H} input[type=time],${H} textarea,${H} select{border-color:rgba(var(--hud),.22)}
${H} .tabs{background:rgba(3,16,28,.72);border-color:rgba(var(--hud),.26);box-shadow:inset 0 1px 0 rgba(var(--hud),.14),0 0 26px -10px rgba(var(--hud),.6)}
${H} .pill{box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 0 20px -2px rgba(var(--hud),.8)}
${H} .brand i{background:transparent;border:2px solid rgb(var(--hud));box-shadow:0 0 10px rgb(var(--hud)),inset 0 0 5px rgb(var(--hud))}
/* podgląd w wyborze motywu */
.thc[data-th=holo] .thp{background-image:linear-gradient(rgba(52,214,255,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(52,214,255,.14) 1px,transparent 1px);background-size:9px 9px}
@media (prefers-reduced-motion:reduce){${H} .bg::before,${H} .rw::before,${H} .rw::after{animation:none}}
`;
  const st = document.createElement('style'); st.id = 'labHolo'; st.textContent = css; document.head.appendChild(st);

  // karta motywu w Ustawieniach i w konfiguratorze: klon istniejącej, bo kliknięcia obsługuje już aplikacja
  const card = grid => {
    if (!grid || grid.querySelector('[data-th=holo]')) return;
    const src = grid.querySelector('[data-th]'); if (!src) return;
    const c = src.cloneNode(true), t = T.holo;
    c.dataset.th = 'holo';
    c.setAttribute('aria-pressed', document.documentElement.dataset.theme === 'holo');
    const p = c.querySelector('.thp'); if (p) p.style.cssText = `--tb:${t.bg};--ta:${t.a};--tf:${t.ink};--tg:rgba(${t.b1},.8)`;
    const n = c.querySelector('.tht b'), d = c.querySelector('.tht small');
    if (n) n.textContent = t.n; if (d) d.textContent = t.d;
    grid.appendChild(c);
    if (c.getAttribute('aria-pressed') === 'true') grid.querySelectorAll('[data-th]').forEach(x => { if (x !== c) x.setAttribute('aria-pressed', 'false') });
  };
  const scan = () => document.querySelectorAll('#sTh, #oBody .thg').forEach(card);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();

  // nowe dane labu (pierwsze wejście, pusty start, „Zacznij od nowa”): włącz raz, żeby było widać efekt;
  // znacznik siedzi w danych labu, więc gdy potem wybierzesz inny motyw, zostaje Twój wybór
  let done = false;
  const first = () => {
    if (done || !P.ready || !P.S.settings.setup) return;
    done = true;
    if (!P.S.settings.labHolo) {
      const was = P.S.settings.theme;
      P.editSettings({ theme: 'holo', labHolo: 1 });
      if (was !== 'holo') setTimeout(() => P.toast('Włączyłem motyw Hologram. Swój wybierzesz w Ustawieniach → Motyw.'), 700);
    }
    if (P.S.settings.theme === 'holo') window.p27Theme('holo', P.isNight());
  };
  P.on(first); first(); P.render();

  window.LAB_HOLO = { on: () => { P.editSettings({ theme: 'holo' }); window.p27Theme('holo', P.isNight()) }, off: () => { P.editSettings({ theme: 'red' }); window.p27Theme('red', P.isNight()) } };
})();
