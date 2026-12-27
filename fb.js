/* Logowanie i baza danych (Firebase). Tylko ten plik wie, że pod spodem jest Firebase:
   reszta aplikacji używa db.collection(ścieżka).onSnapshot() oraz db.doc(ścieżka).set/update/delete(). */
import { FIREBASE } from './config.js';

const V = '13.5.1', U = `https://www.gstatic.com/firebasejs/${V}/firebase-`;
let A, F, auth, fs;

export const configured = !!(FIREBASE && FIREBASE.apiKey && FIREBASE.projectId);
/* adres bazy dla skrótu z krokami (te dane i tak są publiczne w config.js) */
export const projectInfo = { projectId: FIREBASE.projectId, apiKey: FIREBASE.apiKey };

export async function start() {
  const [app, au, st] = await Promise.all([import(U + 'app.js'), import(U + 'auth.js'), import(U + 'firestore.js')]);
  A = au; F = st;
  const a = app.initializeApp(FIREBASE);
  auth = A.getAuth(a);
  auth.languageCode = 'pl';
  try {
    fs = F.initializeFirestore(a, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch (e) {
    fs = F.initializeFirestore(a, { ignoreUndefinedProperties: true });
  }
}

const who = u => (u ? { uid: u.uid, email: u.email || '' } : null);
export const onUser = cb => A.onAuthStateChanged(auth, u => cb(who(u)));
export const signIn = (email, pw) => A.signInWithEmailAndPassword(auth, email, pw).then(r => who(r.user));
export const signUp = (email, pw) => A.createUserWithEmailAndPassword(auth, email, pw).then(r => who(r.user));
export const resetPw = email => A.sendPasswordResetEmail(auth, email);
/* czeka, aż zmiany z tego urządzenia dotrą na serwer (przed wylogowaniem) */
export const settle = () => F.waitForPendingWrites(fs);

async function wipeLocal() {
  try { await F.terminate(fs); } catch (e) {}
  try { await F.clearIndexedDbPersistence(fs); } catch (e) {}
}
export async function signOutAll() {
  await A.signOut(auth);
  await wipeLocal();
}
/* usuwa wszystkie dokumenty konta, a potem samo konto; hasło potwierdza, że to właściciel */
export async function deleteAccount(pw, paths) {
  const u = auth.currentUser;
  if (!u) throw Object.assign(new Error('no user'), { code: 'auth/no-current-user' });
  await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, pw));
  for (let i = 0; i < paths.length; i += 400) {
    const b = F.writeBatch(fs);
    paths.slice(i, i + 400).forEach(p => b.delete(F.doc(fs, p)));
    await b.commit();
  }
  await A.deleteUser(u);
  await wipeLocal();
}

/* Bez sieci zapis w Firebase czeka, aż wróci połączenie. Aplikacja ponawia wtedy zapisy,
   więc ten sam zapis tej samej wartości zwraca obietnicę, która już czeka, zamiast dokładać kolejny. */
const LAST = new Map();
function once(p, k, fn) {
  const o = LAST.get(p);
  if (o && o.k === k) return o.pr;
  const rec = { k, pr: null };
  rec.pr = fn().finally(() => { if (LAST.get(p) === rec) LAST.delete(p); });
  LAST.set(p, rec);
  return rec.pr;
}
export const db = {
  collection: p => ({
    /* q (nieobowiązkowe): { where: [pole, '==', wartość], order: [pole, 'desc'], limit: n } */
    onSnapshot: (cb, err, q) => {
      let ref = F.collection(fs, p);
      if (q) { const c = []; if (q.where) c.push(F.where(...q.where)); if (q.order) c.push(F.orderBy(...q.order)); if (q.limit) c.push(F.limit(q.limit)); ref = F.query(ref, ...c); }
      return F.onSnapshot(ref, { includeMetadataChanges: true }, s => cb({ docs: s.docs, fromCache: s.metadata.fromCache }), err);
    }
  }),
  doc: p => {
    const r = F.doc(fs, p);
    return {
      set: v => once(p, 's' + JSON.stringify(v), () => F.setDoc(r, v)),
      update: v => once(p, 'u' + JSON.stringify(v), () => F.updateDoc(r, v)),
      delete: () => once(p, 'd', () => F.deleteDoc(r)),
      get: () => F.getDoc(r).then(d => ({ exists: d.exists(), data: () => d.data() }))
    };
  }
};
