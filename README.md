# Przygody zaginionej Łatki

Przygodowa gra 3D w przeglądarce. Łatka, młoda dalmatynka, ma czas do zachodu słońca, żeby znaleźć sześć reliktów
i otworzyć Roszczeńskie Wrota Świątyni Piszczykowskiej, za którymi czekają szczeniaki.

**Zagraj w przeglądarce: <https://bytepilot-rafal.github.io/latka-game/>**

Wszystko (teren, tekstury, modele, dźwięki, muzyka) jest generowane w kodzie — nie ma plików graficznych ani audio.
Silnik: [Three.js](https://threejs.org) 0.170 ładowany z CDN, więc do gry potrzebny jest internet.

## Uruchomienie

```bash
python3 server.py
```

i otwórz <http://localhost:5173>. Sam plik `index.html` otwarty dwuklikiem nie zadziała (przeglądarka nie wczyta modułów z dysku).

## Wersja do wysłania znajomym

```bash
python3 build_standalone.py
```

tworzy `dist/Przygody-zaginionej-Latki/` z jednym plikiem `index.html`, który działa po dwukliku, oraz gotowy `.zip`.

## Publikowanie nowej wersji

Strona <https://bytepilot-rafal.github.io/latka-game/> pokazuje zawartość folderu `docs/`, który tworzy ten sam skrypt:

```bash
python3 build_standalone.py
git add -A && git commit -m "opis zmian" && git push
```

Każde zbudowanie dostaje numer wersji (`docs/version.txt`). Gra przy otwarciu sprawdza ten numer z pominięciem pamięci
podręcznej i, jeśli jest nowszy, sama przeładowuje się do nowej wersji — znajomi nie muszą niczego czyścić.

## Sterowanie

| Klawisz | Akcja |
|---|---|
| WASD / strzałki | ruch |
| Spacja | skok |
| Shift | bieg |
| przeciągnięcie myszą, Q / E | kamera |
| telefon / tablet | drążek i przyciski na ekranie pojawiają się same |
| kółko myszy | przybliżenie |
| H | hau! |
| M | muzyka wł./wył. |
| P | ukrycie interfejsu |

## Pliki

| Plik | Co zawiera |
|---|---|
| `index.html` | strona, interfejs, style |
| `src/main.js` | pętla gry, sterowanie, kamera, fabuła, teksty |
| `src/world.js` | kanion, rzeka, wodospad, dżungla, most, schody, tunel, świątynia, relikty |
| `src/run.js` | poziom 2 „Pościg za Milą”: tor, przeszkody, rozgrywka (adres z `?level=2`) |
| `src/night.js` | poziom 3 „Nocna wyprawa po szczeniaki”: ogrody, skradanie, szczeniaki (adres z `?level=3`) |
| `src/raft.js` | poziom 4 „Spływ Narwią”: rzeka, ponton, przeszkody (adres z `?level=4`) |
| `src/kite.js` | poziom 5 „Latawiec Stasia”: teren, niebo, chmury, lot latawcem (adres z `?level=5`) |
| `src/sled.js` | poziom 6 „Zima nad Narwią”: zjazd na sankach, ślizganie po lodzie, ognisko (adres z `?level=6`) |
| `src/mine.js` | poziom 7 „Kopalnia w piwnicy dziadka Lesława”: wózek na szynach, groty, zwrotnice, zawał (adres z `?level=7`) |
| `src/space.js` | poziom 8 „Łatka w kosmosie”: siedem planetek z własną grawitacją i rzeźbą terenu (wzgórza, stawy, kratery, tarasy), wyrzutnie, pole asteroid z plecakiem odrzutowym na paliwo z kości (ruchome skały, tunel w wielkiej skale), tarcze, ukryte złote kości, Mila pokazująca ogniwa, rakieta z kabiną i lądowanie na łące u Stasia (adres z `?level=8`); bramki-dopalacze z małych skał w locie, sprężyste stawy na Zielonej Górce, różowy przycisk na bliźniakach otwierający ogniwo w krysztale, gejzery pary na Żużlowej Kuźni, ogniwa pod grzybami na planecie Mili, schody rakiety wysuwane mechanicznie, kometa nad Serowym Księżycem (skrót z workiem kości), ślimaki płoszone szczekaniem, medale za czas na siedmiu odcinkach, najazd kamery przed wystrzałem i zwolnione tempo w szczycie lotu; zorza i śnieg nad lodową planetą, odbicia w wodzie, ślady i kurz pod łapami, kryształy zapalające się falą; lodowe rynny do szybkiego ślizgu z rzędem kości, Mila uciekająca z ostatnim ogniwem (dogonić albo zagonić szczekaniem do rakiety), muzyka w innym nastroju na każdej planecie i odgłosy łap zależne od podłoża, płynąca lawa i drgające od gorąca powietrze, powitanie ze Stasiem na łące, a po wygranej mapka podróży z medalami i złotymi kośćmi; kabina rakiety z ekranami, pulpitami, szafami komputerów, wolantem i przepustnicami; kod testowy `next` przenosi od razu na kolejną planetę; ujęcie z kabiny przy starcie, okna rakiety świecące od środka, gwiazdy w trzech warstwach, pierścień wokół Serowego Księżyca, cienie chmur na planetach, smugi prędkości, żar nad lawą, oddech na mrozie, świetliki na planecie Mili, krąg światła po zebraniu ogniwa; wulkany na Żużlowej Kuźni (stożki z kraterem, lawa spływająca po zboczach, fontanny i bomby lawowe), kometa z lodowym jądrem i dwoma warkoczami; pas asteroid jest zawsze rysowany, z daleka tylko prostszą geometrią |
| `src/scent.js` | poziom 9 „Na tropie Stasia”: tropienie po zapachu — łąka, strumień i las z rzeźbą terenu; Spacja opuszcza nos: świat szarzeje, a zapachy widać jako świecące ślady (buty Stasia, łapy Mili i lisa, racice dzika, kiełbaski) z obrazkiem nad tropem i falą światła biegnącą w stronę, w którą ktoś szedł; trop rozwiany wiatrem, przerwany wodą i krzyżujący się w lesie (jaśniejszy = świeższy); trzy zguby Stasia, piknik z kiełbasą (węszenie w biegu), Mila pokazująca drogę, lis, dzik płoszony szczekaniem; czas do deszczu (adres z `?level=9`); brzegi strumienia obsadzone pasami roślin budowanych liść po liściu (tatarak, pałka, trzcina z wiechami, sit, kosaciec żółty, kaczeńce, grążele na wodzie), ważki z odwłokiem w pierścienie i czterema użyłkowanymi skrzydłami |
| `src/shell.js` | wspólna powłoka poziomów 10 i 11: renderer, pętla, klawisze i dotyk, napisy, podpowiedzi, ekran końca; pomocnicze bryły malowane kolorami wierzchołków i postać Stasia |
| `src/dig.js` | poziom 10 „Kości dinozaura”: ogród w przekroju, siatka komórek ziemi; Łatka kopie w dół, na boki i nad głową, spada, wdrapuje się tylko na jeden stopień (trzeba kopać schodki); sypka ziemia i głazy osuwają się po podkopaniu, krety zasypują tunele i wytrącają kość; cztery kości wynoszone pojedynczo do Stasia, ciastka dodają sił, pasek sił odnawia się na trawie; dwa szczeknięcia = lina ratunkowa (adres z `?level=10`); kieszenie wody zalewające tunele, jaskinie z kryształami, deski podpierające strop (Spacja), pchanie głazów, trzy rodzaje kretów (zwykły, zjadający ciastka, porywający kość), znaleziska, mapa tuneli w rogu ekranu, scenka składania szkieletu; lampka rzucająca cienie i ciemność poza jej zasięgiem, latarenki ze świetlikami (Spacja), stare rury (zalanie) i kable (gaśnie lampka), kret w okularach kopiący tunel za ciastko, skarbiec z dwoma głazami i płytami, kości widoczne tylko z bliska (z daleka smużka zapachu), drugi ogród z mamutem po pierwszej wygranej (przycisk na ekranie startowym) |
| `src/swing.js` | poziom 11 „Smycz nad bagnem”: widok z boku, fizyka wahadła; w powietrzu Spacja zaczepia smycz o najbliższą gałąź przed Łatką, strzałki bujają i skracają/wydłużają smycz, puszczenie wyrzuca dalej; suche gałęzie pękają, liany się bujają, liście lilii toną, muchomory sprężynują, jeżyny kłują; latarenki na wyspach zapisują drogę, serie zaczepień bez lądowania; meta w domku na drzewie u Stasia (adres z `?level=11`); rozwidlenie trasy (górą trudniej, dołem kłoda i żółwie), podmuchy wiatru, katapulta z gałęzi, pajęczyna-trampolina, wodospad, złote kości i medale, pora dnia zmieniająca się wzdłuż trasy; tryb łatwy po wpisaniu `easy` (na telefonie: pięć stuknięć w tytuł); krokodyl udający kłodę, gałęzie kołysane wiatrem i gałąź-winda, tajna trasa nad koronami dla serii ×6, burza z deszczem, śliskimi wyspami i błyskawicami, krople na obiektywie załamujące obraz (po wpadnięciu do wody i w burzy), papugi, kapucynka skacząca po lianach, kwitnące liany, świecące grzyby i lampiony na domku; upadek do wody wzbudza prawdziwą falę 3D (siatka wody podnoszona w shaderze, pierścień rozchodzi się od miejsca wpadnięcia); kłoda, żółwie i krokodyle też wzbudzają małą falę, gdy się ruszają; dokładniejsze zwierzęta (ary z zakrzywionym dziobem, czapla, żaby, żółw ze skorupą w tarczki, ważki, motyle, ryba) |
| `src/testmode.js` | tryb testowy: po wpisaniu słowa `test` na klawiaturze (albo pięciu szybkich dotknięciach tytułu na telefonie) utrata ostatniego życia nie kończy gry; działa w poziomach 2, 4, 5, 6, 7 i 8, po odświeżeniu strony wyłącza się, a w rogu widać znaczek TEST |
| `src/records.js` | najlepszy wynik każdego poziomu (gwiazdki i czas albo punkty), zapisywany w przeglądarce i pokazywany na przyciskach wyboru poziomu |
| `src/real.js` | wspólne elementy naturalnego wyglądu: niebo, woda, drzewa (także uproszczone, na daleki plan), ziarnistość terenu, cienie chmur; `chunk()` / `chunkScene()` tną duże nieruchome siatki na kwadraty, żeby rysowane były tylko te w kadrze, a `hideFar()` chowa te, które zasłoniła mgła |
| `src/fur.js` | przełącznik jakości (HQ) i futro Łatki oraz Mili rysowane warstwami |
| `src/kit.js` | wspólne klocki do budowania scenerii (nowsze poziomy) |
| `src/relics.js` | modele 3D reliktów, wspólne dla obu poziomów |
| `src/cat.js` | model i animacja kotki Mili |
| `src/dog.js` | model i animacja Łatki, szczeniaków i posągów |
| `src/sky.js` | niebo, słońce, zachód, mgła |
| `src/textures.js` | generowane tekstury |
| `src/fx.js` | cząsteczki i słupy światła |
| `src/audio.js` | dźwięki i muzyka |
| `server.py` | prosty serwer do pracy nad grą |
| `build_standalone.py` | pakowanie do jednego pliku |

W konsoli przeglądarki jest obiekt `__latka` z narzędziami do testów (np. `__latka.playTo('door')` przechodzi poziom skryptem).
