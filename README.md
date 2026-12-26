# Planer 2027

Planer na telefon i komputer: zadania, rutyna, kalendarz, cele, plan treningowy z dziennikiem, sen, nastrój i statystyki.
Każdy zakłada własne konto i zaczyna od pustego planera, który ustawia w krótkim konfiguratorze. Do wyboru jest 5 motywów kolorystycznych.

Aplikacja to zwykła strona (PWA), więc można ją dodać do ekranu początkowego iPhone'a i działa jak aplikacja, także bez internetu.
Konta i dane trzyma Firebase (Google), w regionie Warszawa.

## Pliki

| Plik | Co robi |
| --- | --- |
| `index.html` | cała aplikacja |
| `fb.js` | logowanie i zapis danych w Firebase |
| `config.js` | dane Twojego projektu Firebase (wpisujesz je raz) |
| `firestore.rules` | reguły bazy: każdy widzi tylko swoje dane |
| `sw.js`, `manifest.webmanifest`, `icons/` | instalacja na telefonie i tryb offline |
| `fonts/` | czcionki, wbudowane, żeby nie łączyć się z Google Fonts |
| `prywatnosc.html` | zasady prywatności dla użytkowników |

## Jednorazowa konfiguracja Firebase (ok. 10 minut)

1. Wejdź na <https://console.firebase.google.com>, kliknij **Utwórz projekt**, nazwij go np. `planer-2027`. Google Analytics możesz wyłączyć.
2. **Authentication** → **Rozpocznij** → zakładka **Sign-in method** → **E-mail/hasło** → włącz → **Zapisz**.
3. **Firestore Database** → **Utwórz bazę danych** → lokalizacja **europe-central2 (Warszawa)** → **tryb produkcyjny**.
4. W Firestore otwórz zakładkę **Reguły**, wklej całą zawartość pliku `firestore.rules` i kliknij **Opublikuj**.
5. Koło zębate → **Ustawienia projektu** → sekcja **Twoje aplikacje** → ikona **`</>`** (aplikacja internetowa) → nazwa `Planer`, bez Firebase Hosting → **Zarejestruj**.
6. Firebase pokaże blok `firebaseConfig`. Skopiuj z niego wartości do `config.js` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
   W `ADMIN` wpisz, jak mają Cię widzieć użytkownicy w zasadach prywatności, np. imię i adres kontaktowy.

Klucz `apiKey` z Firebase nie jest hasłem. Może być publiczny, bo dostęp do danych pilnują reguły z kroku 4.

## Publikacja na GitHub Pages

1. Wrzuć zawartość tego folderu do repozytorium na GitHubie.
2. **Settings** → **Pages** → **Deploy from a branch** → gałąź `main`, folder `/ (root)`.
3. Po minucie aplikacja jest pod adresem `https://<login>.github.io/<repozytorium>/`.
4. W Firebase: **Authentication** → **Ustawienia** → **Autoryzowane domeny** → dodaj `<login>.github.io`.

## Instalacja na iPhonie

Safari → otwórz adres aplikacji → **Udostępnij** → **Do ekranu początkowego**. Na komputerze w Chrome albo Edge jest ikona instalacji w pasku adresu.

## Kopia i przeniesienie danych

Ustawienia → **Pobierz kopię danych** zapisuje wszystko do pliku JSON. Ten plik można wczytać na innym koncie: w pierwszym kroku konfiguratora (**Wczytaj plik**) albo w Ustawieniach (**Wczytaj dane z pliku**).
Wystarczy zrobić to na jednym urządzeniu, na drugie dane same się zsynchronizują.

## Prywatność

- Reguły bazy pozwalają czytać i zapisywać tylko dane zalogowanego konta.
- Brak reklam, analityki i śledzenia.
- W ustawieniach każdy może pobrać kopię swoich danych albo usunąć konto razem z danymi.
- Właściciel projektu Firebase ma techniczny dostęp do bazy przez konsolę. Mówią o tym zasady prywatności.
