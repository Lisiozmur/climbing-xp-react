# Climbing XP — React + Supabase (baza danych w chmurze)

Wersja z **logowaniem (email + hasło)** i **PostgreSQL w Supabase**. Po zalogowaniu na to samo konto na innym komputerze zobaczysz swoje drogi, XP, poziomy oraz odznaki. Dodawanie, edycja i usuwanie korzystają bezpośrednio z bazy danych.

## 0. Zanim zaczniesz

- Zrób kopię obecnego projektu React i wyeksportuj historię jako JSON (przycisk „Eksport JSON” w starej wersji).
- Sprawdź `node -v`: potrzebujesz Node.js w wersji obsługiwanej przez Vite 7 (np. 22.12+ albo 24+).
- Nowa wersja **nie usuwa** plików i `localStorage` starej aplikacji. Nie importuje też automatycznie danych z innego adresu/portu — użyj eksportu/importu JSON.
- Przygotowany projekt jest frontendem, a baza fizycznie działa na Twoim koncie Supabase. Bez utworzenia projektu i wprowadzenia jego danych nie będzie się łączyć.

## 1. Utwórz bazę Supabase

1. Otwórz https://supabase.com/dashboard, zaloguj się i wybierz **New project**.
2. Wybierz nazwę, hasło do bazy i region, utwórz projekt. **Hasła bazy nigdzie nie wpisuj w kodzie React.**
3. W Supabase otwórz **SQL Editor**, wybierz *New query*.
4. Wklej zawartość pliku [`supabase/schema.sql`](supabase/schema.sql) i wybierz **Run**.
5. W Table Editor powinna być tabela `public.climbs`. Skrypt zakłada prywatne konta użytkowników i włącza Row Level Security.

## 2. Połącz React z Supabase

1. Skopiuj wszystkie pliki projektu do folderu `climbing-xp-react` — zastąp zawartość projektu startowego Vite, ale **nie przenoś `node_modules`** z innego komputera.
2. W katalogu głównym skopiuj plik `.env.example` do `.env.local`.
3. W Supabase znajdź adres projektu (*Project URL*) i **Publishable key** (ewentualnie starszy `anon` key) w oknie Connect / Project Settings -> API Keys.
4. W `.env.local` uzupełnij:

   ```env
   VITE_SUPABASE_URL=https://identyfikator-projektu.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=twoj_publishable_key
   ```

5. **Nigdy nie używaj `service_role`, `secret key`, JWT secret, hasła do bazy w kodzie frontendowym.** Klucz publishable może być widoczny w aplikacji — ochronę danych zapewnia RLS i logowanie.
6. W terminalu w katalogu projektu uruchom:

   ```powershell
   npm install
   npm run dev
   ```

7. Otwórz adres podany przez Vite, zwykle `http://localhost:5173`.

> Po zmianie `.env.local` zatrzymaj Vite (`Ctrl+C`) i uruchom `npm run dev` jeszcze raz.

## 3. Włącz logowanie e-mail

1. W Supabase przejdź do **Authentication -> Providers -> Email** i sprawdź, czy e-mail jest włączony.
2. W **Authentication -> URL Configuration** ustaw `Site URL` na `http://localhost:5173` podczas testów i dodaj `http://localhost:5173/**` do dozwolonych *Redirect URLs*, jeśli jest to wymagane przy potwierdzaniu konta.
3. Na ekranie Climbing XP wybierz „Zarejestruj się”. Wprowadź e-mail i hasło.
4. Jeśli włączone jest potwierdzenie adresu, kliknij link w wiadomości, następnie się zaloguj.
5. Przy pierwszym logowaniu baza będzie pusta — to normalne.

## 4. Przenieś stare drogi do bazy

### Gdy stara wersja React ma eksport JSON

1. Uruchom poprzednią aplikację. Kliknij **Eksport JSON** i zapisz plik.
2. Otwórz nową wersję z Supabase, zaloguj się i kliknij **Import JSON**.
3. Wybierz wyeksportowany plik, potwierdź dopisanie dróg. Odśwież stronę.

### Gdy stara wersja była zwykłym HTML/JS bez przycisku eksportu

1. Otwórz starą aplikację **w tej samej przeglądarce i pod tym samym adresem**, pod którym przechowuje swoją historię.
2. Otwórz konsolę przeglądarki (`F12`, Console) i wklej poniższy kod:

   ```js
   (() => {
     const raw = localStorage.getItem('historiaPrzejsc') || '[]';
     JSON.parse(raw); // walidacja formatu
     const blob = new Blob([raw], { type: 'application/json' });
     const url = URL.createObjectURL(blob);
     const link = document.createElement('a');
     link.href = url;
     link.download = 'historiaPrzejsc-stara.json';
     link.click();
     URL.revokeObjectURL(url);
   })();
   ```

3. Zaloguj się do nowej aplikacji i zaimportuj ten plik przez **Import JSON**.

**WAŻNE:** import **dopisuje** przejścia i nie kasuje istniejących danych. Ponowne zaimportowanie tego samego pliku może utworzyć duplikaty. Warto wcześniej pobrać eksport jako kopię bezpieczeństwa. Pola XP w importowanych drogach są przeliczane zgodnie z bieżącymi regułami gry.

## 5. Sprawdź synchronizację

1. Na komputerze A zaloguj się do Climbing XP i dodaj drogę `6b`, `OS` (+210 XP).
2. Na komputerze B zaloguj się do **tego samego konta Supabase Auth** i odśwież historię — pojawi się ta sama droga.
3. Zmień wycenę lub usuń drogę na komputerze B.
4. Wróć do komputera A i użyj „Odśwież historię” (aplikacja również próbuje odświeżyć przy powrocie do karty). XP, poziom i odznaki zostaną przeliczone.

Nie ma jeszcze subskrypcji *realtime*, więc jednocześnie otwarte urządzenia nie zobaczą zmian natychmiast, dopóki nie odświeżą danych.

## 6. Publikacja strony w internecie (następny etap)

Aby dostęp był możliwy z różnych komputerów bez uruchamiania VS Code, opublikuj frontend na hostingu np. Vercel / Netlify. Podaj w konfiguracji hostingu te same **dwie publiczne** zmienne `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`; build command: `npm run build`, output directory: `dist`.

Gdy dostaniesz produkcyjny adres `https://twoja-strona.example`, w **Supabase Authentication -> URL Configuration** ustaw produkcyjny **Site URL**, dodaj produkcyjne Redirect URLs oraz pozostaw `http://localhost:5173/**` na potrzeby developmentu. W produkcji używaj HTTPS.

**Lokalny adres `localhost:5173` działa tylko na danym komputerze** — sam Supabase nie publikuje frontendu.

## 7. Bezpieczeństwo i ograniczenia

- Dostęp do wierszy w `public.climbs` kontroluje **Row Level Security**. Polityki pozwalają wyłącznie zalogowanemu właścicielowi danego wiersza na SELECT / INSERT / UPDATE / DELETE.
- Nie wyłączaj RLS. Nie używaj kluczy serwerowych w przeglądarce ani nie commituj `.env.local` do GitHuba (`.gitignore` już je wyklucza).
- Punktacja XP jest obliczana **w przeglądarce**. W tej wersji, przeznaczonej na prywatny dziennik, zmotywowany użytkownik może ręcznie zmienić swoje XP za pomocą API. Jeśli w przyszłości pojawią się rankingi publiczne lub nagrody, trzeba przeliczać XP po stronie serwera/bazy i walidować wyceny.
- Nie ma jeszcze automatycznych kopii bazy po stronie aplikacji, więc eksport JSON nadal się przydaje.
- Rejestracja i e-maile są zależne od ustawień Supabase i limitów wysyłania wiadomości.

## Testy

```powershell
npm test
npm run build
```

Reguły XP, poziomów i odznak są testowane lokalnie. Prawdziwe logowanie i RLS trzeba dodatkowo sprawdzić w **Twoim** projekcie Supabase, najlepiej na dwóch różnych kontach (konto A nie powinno widzieć wpisów konta B).

---

## 8. Obserwowanie znajomych (nowa funkcja)

### Instalacja w istniejącym projekcie

1. Zrób kopię obecnego projektu i zachowaj dane w Supabase. Rozpakuj paczkę do `climbing-xp-react`, zastępując pliki programu. **Nie nadpisuj swojego `.env.local`** — paczka zawiera tylko `.env.example`.
2. W Supabase → **SQL Editor** → **New query** uruchom **wyłącznie nowy skrypt** [`supabase/social.sql`](supabase/social.sql). `schema.sql` był już wykonany w poprzednim kroku. Skrypt społecznościowy dodaje tabele `profiles` i `follows`, funkcję `get_following_progress()` oraz polityki RLS. **Nie usuwa tabeli `climbs` ani zapisanych dróg.**
3. W terminalu lokalnym: `npm install`, `npm run dev`. Po zmianie kodu można też wykonać `npm test` i `npm run build`.
4. Zaloguj się do Climbing XP. W sekcji **Znajomi i obserwowani** ustaw swoją unikalną nazwę (np. `skalny_kot`). Nazwy mają 3–24 znaki: `a–z`, cyfry i `_`.
5. Jeśli chcesz, zaznacz **„Udostępniaj obserwującym moje XP, poziom, liczbę dróg i 3 ostatnie przejścia”**. Opcja jest **domyślnie wyłączona**. Zapisz profil.
6. Poproś znajomego o utworzenie profilu na **jego własnym koncie Supabase Auth**. Wyszukaj jego *dokładną nazwę użytkownika*, wybierz **Obserwuj**. Po włączeniu przez niego udostępniania zobaczysz jego statystyki. Przycisk **Przestań obserwować** usuwa obserwowanie. **Odśwież** wczytuje nowe postępy.

### Prywatność i ograniczenia

- To **obserwowanie jednostronne**, a nie wzajemne zaproszenia wymagające akceptacji. Osoba obserwowana nie musi zaakceptować prośby.
- Dla zalogowanych widoczne są **nazwy użytkowników**, ale nie e-maile ani pełna prywatna historia.
- `public.climbs` nadal ma **oryginalne RLS**, więc obce konta nie mogą bezpośrednio odczytać ani zmienić prywatnych przejść. Statystyki i maksymalnie 3 ostatnie przejścia są dostępne **wyłącznie obserwującym**, gdy użytkownik wyrazi na to zgodę. Realizuje to wąsko ograniczona funkcja SQL `get_following_progress()`.
- Jeśli wyłączysz udostępnianie, nowe zapytania od obserwujących nie otrzymają postępów. Dane wcześniej zobaczone przez inne osoby nie mogą zostać zdalnie cofnięte z ich ekranów czy pamięci.
- Nazwę można później zmienić, ale inni mogą nie znać nowej. Historia w `climbs` nie jest przez to zmieniana.
- Lista nie aktualizuje się w czasie rzeczywistym. Naciśnij **Odśwież**, aby pobrać nowe statystyki.
- XP i poziomy z udostępnianej historii nie są jeszcze zweryfikowane anty-cheatowo po stronie serwera. Na razie nie używaj ich w oficjalnych rankingach lub nagrodach.

### Test na dwóch kontach

1. Użytkownik A tworzy profil `wspinacz_a` i włącza udostępnianie postępów; ma np. 210 XP.
2. Użytkownik B rejestruje się na osobnym koncie i tworzy profil `wspinacz_b` (np. w oknie incognito).
3. B wyszukuje `wspinacz_a`, wybiera **Obserwuj** i widzi 210 XP oraz ostatnią drogę.
4. A wyłącza udostępnianie, B klika **Odśwież** → widzi informację, że postępy są prywatne.
5. B wybiera **Przestań obserwować** → A znika z listy.
6. Zalogowanie jako B nie pozwala otworzyć lub zmienić prywatnych rekordów A w tabeli `climbs` (test RLS).

**Uwaga:** jeśli po wgraniu nowej wersji zobaczysz błąd `relation \"profiles\" does not exist` lub `function get_following_progress ... does not exist`, uruchom `supabase/social.sql` w **tym samym** projekcie Supabase, którego URL masz w `.env.local`.
