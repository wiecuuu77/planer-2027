/* Treść strony laboratorium: opisy pomysłów, wyniki testów i uwagi.
   st: 'test' do sprawdzenia w labie, 'app' już w Planerze, 'out' odpadł. */
window.LAB_IDEAS = [
  { n: 11, st: 'test', t: 'Motyw Hologram', v: 'nowy', w: 'Cała aplikacja · Ustawienia → Motyw', p: 'Szósty motyw w stylu holograficznego HUD-u: głęboki granat, chłodny błękit, cienka siatka i linie skanowania w tle, karty z narożnikami jak w celowniku, pierścień dnia ze skalą i dwoma powoli krążącymi łukami, małe napisy pismem maszynowym. Własny projekt, bez znaków i nazw z filmów.',
    h: ['Przy pierwszym wejściu motyw włącza się sam. Przejdź przez Dziś, Tydzień, Cele, Trening i Statystyki.', 'Księżyc w górnym pasku: wersja nocna, ciemniejsza i spokojniejsza.', 'W <b>Ustawieniach → Motyw</b> jest szósta karta <b>Hologram</b>. Możesz przełączać i porównywać z resztą.'] },
  { n: 6, st: 'test', t: 'Przerwa między seriami', v: 'wersja 2', w: 'Trening · dziennik', p: 'Po wpisaniu powtórzeń rusza stoper przerwy od 0:00 i liczy w górę. Pierścień zapełnia się do celu, przy celu jest jeden sygnał, a stoper liczy dalej, więc widać, ile naprawdę odpoczywałeś.',
    h: ['Wejdź w Trening i stuknij „Zapisz trening” przy dowolnym planie.', 'Wpisz powtórzenia serii: na dole ruszy 0:00, cel 1:30.', '<b>−15</b> / <b>+15</b> zmienia cel i zapamiętuje go. Po celu widać, o ile go przekroczyłeś. <b>Gotowe</b> chowa pasek.'] },
  { n: 10, st: 'test', t: 'Tagi w zadaniach', v: 'wersja 2', w: 'Dziś · karta Zadania', p: 'Etykiety #uczelnia czy #dom z filtrami nad listą, a teraz także własne tagi: tworzysz je z nazwą i kolorem, zmieniasz nazwę (zmienia się też w zadaniach) albo usuwasz.',
    h: ['Stuknij pole zadania: pod nim są Twoje tagi do wstawienia jednym stuknięciem i <b>Nowy tag</b>.', 'Wpisz <b>#coś-nowego</b> i stuknij <b>Utwórz</b>, wybierz kolor. Tag od razu trafi do zadania.', 'Przycisk <b>Tagi</b> na końcu filtrów: zmiana koloru i nazwy, usuwanie z cofnięciem.'] },
  { n: 1, st: 'app', t: 'Zdanie zamiast formularza', w: 'Dziś · pole „Dodaj zadanie”', f: ['Niemożliwe daty jak 31.02 przeskakiwały na marzec: teraz są odrzucane.', 'Samo „jutro” robiło zadanie „Zadanie”: teraz zostaje zwykłym tekstem.'] },
  { n: 2, st: 'app', t: 'Dni pod palcem', w: 'Dziś · góra ekranu', f: ['Podpowiedź o strzałkach pokazywała się przy każdym wejściu na komputerze: teraz tylko raz.'] },
  { n: 3, st: 'app', t: 'Teraz i za chwilę', w: 'Dziś · karta Plan dnia', f: [] },
  { n: 4, st: 'app', t: 'Odliczanie', w: 'Dziś · pod paskiem tygodnia', f: ['W Safari pierwszy kafelek był przycięty z lewej: poprawione.', 'Okno zamyka się stuknięciem obok, jak reszta okien Planera.'] },
  { n: 5, st: 'app', t: 'Serie w rutynie', w: 'Dziś · karta Rutyna', f: [] },
  { n: 7, st: 'app', t: 'Twój tydzień', w: 'Dziś · pod powitaniem', f: ['Na telefonie podpowiedź na dole mówiła o strzałkach: teraz „Przesuń w dół, żeby zamknąć”.'] },
  { n: 9, st: 'app', t: 'Paleta poleceń', w: 'Górny pasek · lupa', f: ['Doszły polecenia „Dodaj odliczanie” i „Twój tydzień”, a w wynikach są Twoje odliczania.', 'Rozumie zdania z pomysłu 1: „pt 10-12 wykład” i Enter dodaje blok w kalendarzu.'] },
  { n: 8, st: 'out', t: 'Dźwięki skupienia' }
];
/* c: [wynik, co sprawdzone, szczegóły], f: co poprawiłem w trakcie testów */
window.LAB_REPORT = {
  11: { c: [
    [1, 'Wszystkie widoki', 'Dziś, Tydzień, Cele, Trening, Znajomi i Statystyki, w dzień i w nocy.'],
    [1, 'Szerokości', 'Od 320 px (mały iPhone) do 1440 px: nic nie wystaje i nic się nie przewija w bok.'],
    [1, 'Wybór motywu', 'Karta Hologram w Ustawieniach i w konfiguratorze; podgląd, Anuluj, kliknięcie obok i Zapisz działają jak przy innych motywach (sprawdzone 3 razy).'],
    [1, 'Zapamiętanie', 'Po przeładowaniu zostaje wybrany motyw. Pusty start i „Zacznij od nowa” włączają Hologram jeszcze raz, ale gdy wybierzesz inny, zostaje Twój.'],
    [1, 'Ruch', 'Krążące łuki i wiązka skanowania stają, gdy telefon ma włączone „Ogranicz ruch”.'],
    [1, 'Czytelność', 'Tekst na tle ma kontrast od 6:1 w górę.'],
    [1, 'Konsola', 'Bez błędów.']], f: ['Ozdobne pierścienie wystawały poza kartę i ucinał je zaokrąglony róg: są teraz w środku.', 'Opis karty motywu zajmował trzy linijki: skrócony.', 'Przy pustym starcie motyw się nie włączał: znacznik siedzi teraz w danych labu.'] },
  6: { c: [
    [1, 'Start', 'Po wpisaniu powtórzeń, raz na serię; poprawka wpisanej serii nie zaczyna przerwy od nowa.'],
    [1, 'Liczenie w górę', '0:00, 0:01…, pierścień zapełnia się do celu.'],
    [1, 'Cel', 'Jeden sygnał (dźwięk i wibracja) przy celu, potem „Czas na serię · +0:15 ponad 1:30” i dalsze liczenie.'],
    [1, '−15 / +15', 'Cel 30 s – 5 min, zapamiętany na kolejne serie i treningi.'],
    [1, 'Zmiana celu w trakcie', 'Cel podniesiony nad miniony czas: sygnał zabrzmi przy nowym celu. Obniżony poniżej: bez dźwięku, bo właśnie klikasz.'],
    [1, 'Gotowe i zamknięcie', 'Gotowe chowa pasek, zamknięcie dziennika zatrzymuje stoper, następna seria zaczyna od 0:00.'],
    [1, 'Zapomniany stoper', 'Po 15 minutach chowa się sam.'],
    [1, 'Telefon', 'Mieści się na 375 px w trzech linijkach.'],
    [1, 'Motywy', 'Wszystkie 5 i tryb nocny.'],
    [1, 'Konsola', 'Bez błędów.']], f: ['Klasa „over” kolidowała ze stylem aplikacji i zmieniała wygląd paska: zmieniona nazwa.', 'Po obniżeniu celu poniżej minionego czasu sygnał grał drugi raz: teraz nie gra.', 'Na telefonie pasek miał cztery linijki tekstu: „Następna: …” mieści się teraz w jednej.'] },
  10: { c: [
    [1, 'Nowy tag', 'Nazwa i jeden z 10 kolorów, podgląd na żywo; spacje zamieniają się na „-”, wielkie litery na małe.'],
    [1, 'Z pola zadania', '„Nowy tag” i „Utwórz #…” wstawiają tag w miejsce wpisanego słowa albo na koniec, bez dublowania.'],
    [1, 'Szybkie wstawianie', 'Po stuknięciu w pole Twoje tagi pod spodem; tag, który już jest w zadaniu, się nie powtarza.'],
    [1, 'Zmiana nazwy', '#uczelnia → #studia w 88 zadaniach naraz, z Cofnij.'],
    [1, 'Usuwanie', 'Dwa kroki („Na pewno? Zniknie z 51 zadań”), tekst zadań zostaje, Cofnij przywraca.'],
    [1, 'Walidacja', 'Pusta nazwa, same znaki specjalne i istniejący tag są zatrzymane z komunikatem.'],
    [1, 'Pusty start', 'Pod polem „Nowy tag” i przykład; po „#” przykładowe tagi.'],
    [1, 'Szybkie klikanie', '20 przełączeń filtra bez rozjazdu listy.'],
    [1, 'Motywy', 'Wszystkie 5; w jasnym Indygo ciemniejszy tekst etykiet i czytelne okno.'],
    [1, 'Konsola', 'Bez błędów.']], f: ['Tag utworzony z „Utwórz #sprzęt” wstawiał się dwa razy: okno zabierało kursor z pola, teraz zapamiętuję miejsce słowa.', 'Odmiana: „w 88 zadaniach”, „z 1 zadania”.', 'Okno nie zamykało się stuknięciem obok i mogło schować powiadomienie z Cofnij: poprawione.'] }
};
window.LAB_NOTES = [
  '<b>Twoje konto jest nietknięte.</b> Lab to osobna kopia Planera: bez logowania i bez Firebase. Dane demo żyją tylko w tej karcie przeglądarki i odnawiają się codziennie albo po „Zacznij od nowa”.',
  '<b>Pomysły 1, 2, 3, 4, 5, 7 i 9 są już w Planerze</b> (wersja 2.2, w „Co nowego”). W labie też działają, bo lab to kopia Planera, więc 6 i 10 sprawdzisz razem z nimi.',
  '<b>Pomysł 8 (Dźwięki skupienia) odpadł</b> i zniknął z labu.',
  '<b>Pomysł 11 to motyw</b>, więc działa w całym labie. Jeśli zostanie, trafi do Planera jako szósta karta w wyborze motywu.',
  '<b>Na iPhonie</b> otwieraj lab w Safari. Nie dodaje się do ekranu początkowego, żeby nie mylić go z Planerem.',
  '<b>Znaczek LAB</b> na komputerze siedzi w górnym pasku, na telefonie obok logo. Stamtąd wrócisz tutaj, zresetujesz dane albo przełączysz na pusty start.'
];
