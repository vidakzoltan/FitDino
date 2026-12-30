# FitDino

A **FitDino** egy egyszerű, magyar nyelvű, dínós ugrálós webjáték. A játékos a dínót irányítja, amelynek random generált akadályokat kell átugrania. Ütközéskor életet veszít, összesen 3 élete van.

## Fő funkciók

- Dínós ugrálós játék böngészőben
- Fel nyíl vagy Space billentyűvel ugrás
- Mobilon érintéses vezérlés
- Random generált akadályok
- 3 élet: az első ütközés után még 2 próbálkozás marad
- Pontszám, szintek és rekord mentése localStorage-ban
- Külön Tatami harc oldal FitDino és Kung-Fu Teknős működő mini-játékához
- Adatvédelmi irányelvek footer link
- Felső adatvédelmi és cookie/helyi tárolási tájékoztató sáv
- Adatbázis nélküli működés

## Telepítési hely

A Zenit webalkalmazások közös új gyökere alatt a FitDino éles célmappája:

```text
/public_html/webapps/fitdino
```

Teljes szerverútvonallal:

```text
/home/zenitpr1/public_html/webapps/fitdino/
```

Az aldomain dokumentumgyökér-hozzárendelése külön WePanel-beállítás. A repository deployja ezt nem módosítja automatikusan.

## Projektstruktúra

```text
/
├── .cpanel.yml
├── AGENTS.md
├── README.md
├── index.html
├── tatami.html
└── assets/
    ├── css/
    │   ├── style.css
    │   └── tatami.css
    ├── images/
    │   └── logo.png
    └── js/
        ├── game.js
        ├── privacy-notice.js
        ├── tatami.js
        └── fitdino/
            ├── constants.js
            ├── renderer.js
            └── utils.js
```

## Mobilos teljes képernyő

Mindkét játék kezdőkártyáján a **Teljes képernyős játék** gomb nagyított nézetben
indítja a játékot. A fejléc **Teljes képernyő** gombja játék közben is használható.
A teljes `.app` kerül teljes képernyőbe: a pontszám/élet kijelzés, az érinthető
**Szünet / Folytatás**, a **Kilépés** és a Tatami négy vezérlőgombja együtt marad.
Az ismertetők és a navigáció ilyenkor nem vesznek el helyet a pályától.

Ha a böngésző nem támogatja vagy elutasítja a Fullscreen API-t, a játék a látható
böngészőterületet tölti ki; a böngésző saját sávjai ebben az esetben megmaradhatnak.
Ez a nézet is kiléptethető a gombbal vagy Escape-pel. Natív teljes képernyőből
rendszerszintű kilépéskor is visszaáll a normál nézet. A méretezés követi az
elforgatást, a dinamikus képernyőmagasságot és a kijelző biztonsági margóit.

Közös fájlok: `assets/js/fullscreen.js`, `assets/css/fullscreen.css`.
A mobilos böngészőteszt futtatása a `tests/mobile_fullscreen_browser.py` elején
található; a GitHub Actions mindkét játékot álló/fekvő méretben, natív, hiányzó
és elutasított teljes képernyős API mellett ellenőrzi. Fizikai telefonos próba
továbbra is szükséges a konkrét készülék böngészősávjainak ellenőrzéséhez.

## Tatami harc vezérlése

A Tatami harc az appon belüli külön mini-játék, külön `tatami.html` oldalon. Az `index.html` játékmódválasztója és a kezdő overlay gombja erre az oldalra mutat.

A mini-játék oldalnézetes canvas-megjelenítést használ: FitDino és a Kung-Fu Teknős kirajzolt karakterként állnak a tatamin. A vezérlés működik billentyűzettel és mobil gombokkal is:

- `← / →` vagy `A / D`: oldalazás
- `↑` vagy `W`: blokk
- `Space` vagy `K`: FitDino gyors mozdulata
- `P`: szünet / folytatás
- `R`: új mérkőzés

A Tatami harc nem használ adatbázist és nem igényel külső frameworköt.

## Adatvédelem és helyi tárolás

A FitDino statikus játék, adatbázist és saját backendet nem használ. A játék a működéshez szükséges böngészőoldali tárolást használ:

- `localStorage`: rekord mentése, valamint az adatvédelmi/helyi tárolási tájékoztató tudomásulvételének megőrzése.
- Technikai cookie: az adatvédelmi/helyi tárolási tájékoztató tudomásulvételének megőrzése.

A tájékoztató sáv nem marketing-cookie hozzájárulás, hanem működési tájékoztatás tudomásulvétele. Analytics, reklám-cookie vagy marketing célú engedélyezési logika nem kerülhet bele.

A publikus adatvédelmi irányelvek linkje:

```text
https://www.zenitprograms.hu/?page_id=226
```

## Futtatás lokálisan

Mivel statikus webapp, külön build vagy adatbázis nem szükséges. A projekt futtatható egyszerű lokális webszerverrel, például:

```bash
python3 -m http.server 8080
```

Ezután böngészőben:

```text
http://localhost:8080
```

A Tatami harc oldal:

```text
http://localhost:8080/tatami.html
```

## WePanel deploy

A FitDino kezdőlapja `index.html`. A szülő honlap `.htaccess` fájlja
`DirectoryIndex index.php` értéket állíthat be, ezért az aldomain `/` címe akkor is
hibát adhat, ha a közvetlen `/index.html` már elérhető. A deploy az rsync után a
`scripts/configure-directory-index.sh` segítségével a célmappa `.htaccess`
fájljának végére saját `DirectoryIndex disabled` és `DirectoryIndex index.html`
beállítást tesz. A korábbi szerverbeállításokat megtartja, az ismételt futtatás
nem duplikálja a változatlan záróblokkot. A `scripts/` mappa nem publikus tartalom.

Telepítés után a `/`, az `/index.html`, a `/tatami.html` és a HTML-ben hivatkozott
CSS/JS fájlok ellenőrzése szükséges. A közvetlen `/index.html` 200-as válasza
önmagában még nem igazolja az aldomain kezdőlapjának működését.

A WePanelen használt repository gyökerében továbbra is a kompatibilitási célból megtartott `.cpanel.yml` fájl írja le a deploy feladatait. A fájlnév nem kerül `.wepanel.yml` névre; a branchkezelés ettől független Git/WePanel funkció.

A jelenlegi deploycél:

```yaml
---
deployment:
  tasks:
    - export DEPLOYPATH=/home/zenitpr1/public_html/webapps/fitdino/
    - /bin/mkdir -p "$DEPLOYPATH"
    - >
      /bin/rsync -av --delete --delete-after
      --exclude='.git/'
      --exclude='.github/'
      --exclude='*.zip'
      --exclude='*.yml'
      --exclude='*.yaml'
      --exclude='*.csv'
      --exclude='*.md'
      --exclude='*.sql'
      --exclude='tests/'
      --exclude='scripts/'
      --exclude='.env*'
      --exclude='.well-known/'
      --exclude='.htaccess'
      --exclude='uploads/'
      --exclude='_backup/'
      --exclude='backup/'
      --exclude='backups/'
      --exclude='tmp/'
      --exclude='cache/'
      --exclude='logs/'
      ./
      "$DEPLOYPATH/"
    - /bin/sh ./scripts/configure-directory-index.sh "$DEPLOYPATH"
    - /usr/bin/find "$DEPLOYPATH" -type d -exec /bin/chmod 755 {} +
    - /usr/bin/find "$DEPLOYPATH" -type f -exec /bin/chmod 644 {} +
```

A deploy `rsync --delete` használatával működik, ezért a repóból törölt fájlok az aktuális deploycélból is törlődnek. A régi `/home/zenitpr1/public_html/fitdino/` könyvtárat ez a konfiguráció nem törli és nem szinkronizálja; annak kivezetése csak a sikeres aldomain-cutover és production smoke után történhet.

## Fontos fejlesztési elvek

- Ne legyen adatbázis.
- Ne legyen felesleges backend.
- Ne kerüljön be nagy külső framework.
- Maradjon gyors, egyszerű, mobilon is használható játék.
- A felhasználói felület magyar nyelvű legyen.
- Az adatvédelmi/footer link és a felső tájékoztató sáv maradjon üzleti logikától mentes.
- A tájékoztató sáv csak működéshez szükséges sütikről és helyi böngészőtárolásról szólhat.
- Patch ZIP készítéskor csak az új és módosított fájlok kerüljenek a csomagba.

## Auditjavítások – 2026-11-17

- A rekordolvasás/mentés akkor sem állítja le a játékot, ha a böngésző tiltja a `localStorage`-ot; ilyen esetben a rekord csak az aktuális lapon marad meg.
- A fő játék ugrásfizikája és az akadálymozgás eltelt időre számol, az akadályközök a teljes ugrás idejéhez alkalmazkodnak.
- Szünet alatt nem lehet ugrással véletlenül folytatni; ablakváltáskor a játékok szünetre állnak. A Tatami belső órája szünetben megáll.
- A vezérlők nem írják felül a fókuszban lévő gombok és linkek billentyűzetezését; az ismétlődő billentyűesemények nem indítanak új akciót.
- A nyilvános felületről eltűnt az elavult telepítési útvonal. A telepítés nem teszi közzé a `tests/` vagy `.env*` fájlokat.

**Ellenőrzés:** a két HTML oldal, CSS és JavaScript kód statikus vizsgálata; a valódi production smoke és a WePanel aldomain document root ellenőrzése külön szükséges, GitHub-PR önmagában nem telepít.


## STD-025 · Böngészőbeállítások

A két oldal a [Zenit-Tools rögzített forrását](https://github.com/vidakzoltan/Zenit-Tools/blob/60cf7c8d63af519734a427ef640cb39e9a1170b3/packages/user-preferences/src/preference.js) tölti be a saját tárhelyéről. A jelölt forrás SHA-256 lenyomatát a `tests/audit.test.cjs` ellenőrzi. A pontszám és a tájékoztató kulcsa, a sütikezelés és a lejárt döntés felismerése a játékhoz tartozik. A tárhely tiltása vagy telítettsége mellett a játék folytatható. A forráslicenc az `assets/js/zenit-tools/LICENSE.txt` fájlban található. A korábbi változatra visszatérve a kulcsok és az értékek használhatók maradnak.

Futtatás a projekt gyökeréből `node --test tests/audit.test.cjs`.
