# DJ GOP Ovidiu Studio Profesional (v9.6.1)

Consolă profesională de mixare și redare audio pentru **Windows (.exe)**, complet offline, cu scriere automată a fișierului `now_playing.txt`.

## Ce a fost actualizat în v9.6.1
- **Iconiță Radio Haimana peste tot:** aplicată pe instalator/dezinstalator (`build/icon.ico`), fereastră, Taskbar (`build/icon.png`), favicon, colțul din stânga-sus al aplicației și fereastra de informații despre realizator.
- **Eliminată complet conectarea cu serverul radio:** s-au scos bara `Stream URL`, toate cererile HTTP/HTTPS către server și orice referință de rețea. Rămâne activă exclusiv scrierea automată și atomică a fișierului local `now_playing.txt`.
- **Rezolvată definitiv salvarea și rularea după repornire (Playlist & P3 Jingles):**
  - Butoanele **+Fișiere**, **+Dosar**, **⚡+Dosar Direct**, **P3 +Fiș** și **P3 +Dos** folosesc acum dialogurile native Windows (Electron `dialog`), salvând direct calea reală de pe disc (`C:\...`) — nu mai pierd permisiunile și nu mai afișează eroarea falsă că fișierele au fost mutate.
  - Întregul playlist și toate jingle-urile **P3** sunt salvate permanent pe disc în `AppData\Roaming\DJ GOP Ovidiu Studio Profesional\studio_library.json` (inclusiv sincron la închidere), și reîncărcate automat la pornire.
  - Encodare corectă a caracterelor speciale (`#`, `?`, spații, diacritice) în căile locale.
- **Centrare automată în playlist:** la încărcarea și pornirea unei melodii, playlistul derulează automat astfel încât piesa care cântă să fie centrată în mijlocul listei.
- **Liniuțe fine de delimitare:** fiecare rând din playlist are acum o linie fină orizontală de la un capăt la altul, alternare ușoară de fundal și evidențiere la trecerea mouse-ului.

## Cum generezi executabilul (.exe) pe GitHub
1. Extrage arhiva ZIP într-un folder gol pe PC.
2. Încarcă toate fișierele și folderele (inclusiv `.github/workflows/build-windows.yml`) în repository-ul tău GitHub.
3. Intră în **Actions** → **Build Windows Installer (.exe)** → așteaptă bifa verde și descarcă fișierul `.exe` din **Artifacts**.
