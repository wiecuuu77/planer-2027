/* LAB: zamiast Firebase. Konto demo bez logowania, dane tylko w tej karcie przeglądarki (sessionStorage).
   Nic nie wysyła do sieci. ?data=empty daje pusty start, domyślnie są przykładowe dane z ostatnich miesięcy. */
const Q = new URLSearchParams(location.search);
const DATA = Q.get('data') === 'empty' ? 'empty' : 'full';
const IDEA = (Q.get('idea') || '0').replace(/\W/g, '');
const SK = 'planer-lab-v1-' + IDEA + '-' + DATA;
const U = 'users/demo/';
const wait = ms => new Promise(r => setTimeout(r, ms));

const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const NOW = new Date(), TODAY = key(NOW);
const dk = n => { const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n); return key(d) };
const dow = n => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n).getDay();
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const xid = n => n.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function seed(kind) {
  const D = {};
  const put = (c, id, v) => { D[U + c + '/' + id] = v };
  const mods = { tydzien: true, rutyna: true, trening: true, cele: true, sen: true, fokus: true, nastroj: true, znajomi: false, kalorie: true, statystyki: true };
  if (kind === 'empty') {
    put('settings', 'main', { setup: 1, name: '', mods, routine: [], sleep: 8, theme: 'red', seen: '2.3' });
    return D;
  }
  const R = rng(2027);
  const routine = [
    { id: 'r-wit', n: 'Witaminy', days: [], from: dk(-300) },
    { id: 'r-kre', n: 'Kreatyna', days: [], from: dk(-300) },
    { id: 'r-roz', n: 'Rozciąganie', days: [1, 3, 5], from: dk(-300) }];
  put('settings', 'main', { setup: 1, name: '', mods, routine, sleep: 8, theme: 'red', seen: '2.3', trFrom: dk(-140),
    kal: { sex: 'm', age: 22, h: 180, w0: 82, wg: 77, rate: 0.5, steps: 8000 },
    countdowns: [{ id: 'cd1', n: 'Kolokwium z analizy', d: dk(1) }, { id: 'cd2', n: 'Sesja egzaminacyjna', d: dk(29) }, { id: 'cd3', n: 'Wyjazd w góry', d: dk(48) }, { id: 'cd4', n: 'Koncert', d: dk(6) }, { id: 'cd5', n: 'Koniec semestru', d: dk(61) }] });
  // plan treningowy: wtorek, środa, sobota
  const W = [
    { id: 'w-arms', n: 'Ręce', days: [2], x: [['Dumbbell Bicep Curl', 3, '10-12', 40], ['Triceps Pushdown', 3, '10-12', 25], ['Hammer Curls', 3, '10', 12], ['Dips - Triceps Version', 3, '8-10', 0]] },
    { id: 'w-cb', n: 'Klatka i plecy', days: [3], x: [['Barbell Bench Press - Medium Grip', 4, '6-8', 70], ['Bent Over Barbell Row', 4, '8', 60], ['Incline Dumbbell Press', 3, '10', 24], ['Wide-Grip Lat Pulldown', 3, '10', 55]] },
    { id: 'w-up', n: 'Góra', days: [6], x: [['Standing Military Press', 4, '6-8', 40], ['Pullups', 3, '6-8', 0], ['Side Lateral Raise', 3, '12-15', 10], ['Seated Cable Rows', 3, '10', 55]] }];
  W.forEach((w, i) => put('workouts', w.id, { n: w.n, days: w.days, created: 1700000000000 + i, x: w.x.map(([n, c, r]) => ({ id: xid(n), n, c, r, ri: '2', d: false })) }));
  // dziennik: ostatnie 18 tygodni, rosnące ciężary
  for (let i = -126; i <= -1; i++) {
    const wd = dow(i), w = W.find(w => w.days.includes(wd)); if (!w || R() < .12) continue;
    const wkN = (126 + i) / 7, x = {};
    w.x.forEach(([n, c, r, base]) => {
      const kg = base ? Math.round((base + wkN * (base > 30 ? 1.1 : 0.45)) * 2) / 2 : null;
      x[xid(n)] = Array.from({ length: c }, (_, s) => ({ k: kg, r: Math.max(5, (+String(r).split('-').pop()) - s - (R() < .3 ? 1 : 0)) }));
    });
    put('log', dk(i), { w: w.id, wn: w.n, x, u: 1700000000000 + i });
  }
  // dni: rutyna, sen, nastrój, fokus, waga
  for (let i = -170; i <= 0; i++) {
    const k = dk(i), wd = dow(i), o = {};
    if (i < 0) {
      const rt = {};
      // serie pod pokaz: witaminy 29 dni (odhaczenie dziś daje 30), kreatyna 6 dni (dziś 7)
      rt['r-wit'] = i >= -29 ? true : i === -30 ? false : R() < .86;
      rt['r-kre'] = i >= -6 ? true : i === -7 ? false : R() < .8;
      if ([1, 3, 5].includes(wd)) rt['r-roz'] = R() < .6;
      if (D[U + 'log/' + k]) rt.trening = true;
      o.rt = rt;
      o.sleep = Math.round((6.1 + R() * 2.6) * 4) / 4;
      o.mood = 2 + Math.floor(R() * 4) + (R() < .2 ? -1 : 0);
      if (R() < .55) o.focus = 25 * (1 + Math.floor(R() * 4));
      if (wd === 1) o.wt = Math.round((82 - (170 + i) / 7 * 0.22) * 10) / 10;
      if (R() < .4) o.st = 5000 + Math.floor(R() * 7000);
    } else { o.rt = { 'r-wit': false }; o.sleep = 7.25 }
    put('days', k, o);
  }
  // zadania
  let ord = 1;
  const T = (date, text, done) => put('tasks', 't' + (ord++), { text, done, created: 1700000000000 + ord, order: ord, date });
  [['Oddać sprawozdanie z fizyki #uczelnia', true], ['Przeczytać rozdział 3 do ćwiczeń #uczelnia', false], ['Zakupy na weekend #dom', false], ['Zadzwonić do dentysty', true], ['Rozpisać plan na sesję #uczelnia', false]].forEach(([t, d]) => T(TODAY, t, d));
  T(dk(1), 'Kolokwium z analizy, powtórka #uczelnia', false); T(dk(1), 'Oddać książkę do biblioteki', false);
  T(dk(-1), 'Opłacić akademik #dom', false);
  const PT = ['Notatki z wykładu #uczelnia', 'Pranie #dom', 'Odpisać na maile', 'Lista zadań z algebry #uczelnia', 'Posprzątać biurko #dom', 'Kupić prezent', 'Projekt z programowania #uczelnia', 'Umówić fryzjera'];
  for (let i = -140; i <= -2; i++) { const n = Math.floor(R() * 4); for (let j = 0; j < n; j++)T(dk(i), PT[Math.floor(R() * PT.length)], true) }
  // bloki: dziś wokół bieżącej godziny, plus reszta tygodnia
  let bo = 1;
  const Bk = (date, start, dur, title, color) => put('blocks', 'b' + (bo++), { date, start, dur, title, color });
  const nm = NOW.getHours() * 60 + NOW.getMinutes(), r5 = m => Math.round(m / 5) * 5;
  // wieczorem cały ciąg (ostatni blok kończy się 390 min po pierwszym) przesuwam wcześniej, żeby nie wychodził za północ
  const s1 = Math.min(Math.max(0, r5(nm - 35)), 24 * 60 - 390);
  Bk(TODAY, Math.max(0, s1 - 120), 45, 'Śniadanie i plan dnia', 'steel');
  Bk(TODAY, s1, 90, 'Wykład: Analiza matematyczna', 'red');
  Bk(TODAY, s1 + 105, 90, 'Laboratorium: Programowanie', 'steel');
  Bk(TODAY, Math.max(s1 + 240, 18 * 60), 75, 'Siłownia', 'ember');
  Bk(TODAY, Math.max(s1 + 330, 20 * 60 + 30), 60, 'Nauka do kolokwium', 'rose');
  for (let i = -6; i <= 7; i++) { if (!i) continue; const wd = dow(i); if (wd === 0 || wd === 6) continue;
    Bk(dk(i), 8 * 60 + 15, 90, ['Wykład: Analiza matematyczna', 'Wykład: Fizyka', 'Ćwiczenia: Algebra', 'Wykład: Programowanie', 'Ćwiczenia: Fizyka'][wd - 1], 'red');
    Bk(dk(i), 10 * 60 + 15, 90, ['Laboratorium: Programowanie', 'Ćwiczenia: Analiza', 'Laboratorium: Fizyka', 'Seminarium', 'Ćwiczenia: Programowanie'][wd - 1], 'steel');
    if ([2, 3].includes(wd)) Bk(dk(i), 18 * 60, 75, 'Siłownia', 'ember') }
  // cele
  [['zdrowie', 'Przysiad 120 kg', 65], ['zdrowie', 'Spać średnio 7,5 h', 40], ['rozwoj', 'Przeczytać 24 książki', 30], ['finanse', 'Odłożyć 5000 zł', 45], ['kariera', 'Zdać sesję bez poprawek', 20], ['podroze', 'Wyjazd w góry z ekipą', 10]]
    .forEach(([area, title, progress], i) => put('goals', 'g' + i, { area, title, progress, created: 1700000000000 + i }));
  return D;
}

let D;
try { D = JSON.parse(sessionStorage.getItem(SK) || 'null') } catch (e) { D = null }
if (!D || D.__day !== TODAY) { D = seed(DATA); D.__day = TODAY }
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { sessionStorage.setItem(SK, JSON.stringify(D)) } catch (e) { } }, 150) };
save();
window.LAB_RESET = () => { try { sessionStorage.removeItem(SK) } catch (e) { } location.reload() };
window.LAB_DATA = DATA;

const err = c => Object.assign(new Error(c), { code: c });
const cl = v => JSON.parse(JSON.stringify(v));
export const configured = true;
export const projectInfo = { projectId: 'lab-demo', apiKey: 'LAB' };
export async function start() { await wait(20) }
const USER = { uid: 'demo', email: 'demo@lab.planer', metadata: { creationTime: '2026-01-01T00:00:00Z' } };
export const onUser = cb => { setTimeout(() => cb(USER), 30) };
export async function signIn() { throw err('auth/operation-not-allowed') }
export async function signUp() { throw err('auth/operation-not-allowed') }
export async function resetPw() { }
export async function signOutAll() { window.LAB_RESET() }
export async function deleteAccount() { throw err('auth/operation-not-allowed') }
const L = new Map();
const docsOf = p => { const pre = p + '/'; return Object.keys(D).filter(k => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(k => { const id = k.slice(pre.length), v = D[k]; return { id, data: () => cl(v) } }) };
const emit = p => (L.get(p) || []).forEach(cb => cb({ docs: docsOf(p), fromCache: false }));
export const db = {
  collection: p => ({
    onSnapshot: (cb0, er, q) => {
      const cb = s => { let d = s.docs; if (q && q.where) { const [f, , v] = q.where; d = d.filter(x => x.data()[f] === v) } if (q && q.limit) d = d.slice(0, q.limit); cb0({ ...s, docs: d }) };
      if (!L.has(p)) L.set(p, []); L.get(p).push(cb);
      setTimeout(() => cb({ docs: docsOf(p), fromCache: false }), 40);
      return () => { L.set(p, (L.get(p) || []).filter(x => x !== cb)) }
    }
  }),
  doc: p => {
    const col = p.split('/').slice(0, -1).join('/');
    const put = f => { f(); save(); emit(col) };
    return {
      set: async v => { await wait(30); put(() => { D[p] = cl(v) }) },
      update: async v => { await wait(30); if (!D[p]) throw err('not-found'); put(() => { D[p] = { ...D[p], ...cl(v) } }) },
      delete: async () => { await wait(30); put(() => { delete D[p] }) },
      get: async () => { await wait(30); const v = D[p]; return { exists: !!v, data: () => v && cl(v) } }
    }
  }
};
export const settle = async () => { await wait(40) };
