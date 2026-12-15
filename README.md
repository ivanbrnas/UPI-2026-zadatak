# Upravljanje zadacima - Delegatori (Tim 7)

Web-aplikacija za upravljanje projektima i zadacima.
**Stanje: Sprint 1** (osnova za daljnji razvoj).

| Sloj     | Tehnologija          | Mapa        |
|----------|----------------------|-------------|
| Frontend | React + Vite         | `frontend/` |
| Backend  | Node.js + Express 5  | `backend/`  |
| Baza     | PostgreSQL           | `backend/db/schema.sql` |

## Što je napravljeno (Sprint 1)

| Zahtjev | Opis | Backend | Frontend |
|---|---|---|---|
| UR-01 | Registracija, prijava, odjava, oporavak lozinke | `routes/auth.js` | `Login`, `Register`, `ForgotPassword` |
| UR-02 | Pregled mojih projekata | `GET /api/projects` | `Projects` |
| UR-03 | Kreiranje, uređivanje, brisanje projekta (vlasnik) | `routes/projects.js` | `Projects`, `ProjectDetail` |
| UR-04 | Dodavanje / uklanjanje člana (vlasnik) | `/api/projects/:id/members` | `ProjectDetail` |
| UR-05 | Zadavanje zadatka članu s rokom i prioritetom | `POST /api/projects/:id/tasks` | `ProjectDetail` |
| UR-06* | Pregled vlastitih zadataka i promjena statusa | `routes/tasks.js` | `MyTasks` |

\* Prema cilju Sprinta 1 ("član se može prijaviti, pronaći svoj zadatak i spremiti novi status"), dodana je osnovna verzija. Napredniji pregled ide u Sprint 2.

**Sprint 2 (nije napravljeno):** UR-07 datoteke, UR-08 poruke, UR-09 obavijesti. Mjesta za njih su označena komentarima u `app.js` i `schema.sql`.

**Poznata ograničenja:**
- Oporavak lozinke ne šalje e-mail. Token se ispisuje u konzolu backenda.
- Odjava samo briše token na klijentu (JWT vrijedi 7 dana).

## Pokretanje (Windows)

Potrebno: **Node.js 20+** i **PostgreSQL 14+**.

1. **Prvi put:** dvoklik na `postavljanje.bat`. Instalira pakete, pita za lozinku PostgreSQL-a (onu iz instalacije), zapiše `backend/.env` i kreira bazu i tablice.
2. **Svaki put:** dvoklik na `pokreni.bat`. Otvori dva prozora (backend i frontend, ne zatvaraj ih) i preglednik na http://localhost:5173.

### Ručno (bilo koji OS)
```bash
cd backend && npm install && npm run dev     # .env prema .env.example
cd frontend && npm install && npm run dev
```
`npm run db:init` u `backend` ponovno kreira tablice (BRIŠE podatke!).
Alternativa za bazu: `docker compose up -d`.

### Testovi
```bash
cd backend
npm test
```

## Aplikacija za laptop i mobitel (instalacija)

Aplikacija je PWA: instalira se iz preglednika, dobije svoju ikonu i otvara se u vlastitom prozoru, bez adresne trake.
Laptop mora biti upaljen i aplikacija pokrenuta jer su na njemu backend i baza.

1. Dvoklik na **`aplikacija.bat`**. Pripremi gotovu verziju, pokrene server u pozadini na portu 4000,
   otvori http://localhost:4000 i ispiše adresu za mobitel (npr. `http://192.168.1.23:4000`).
   Prvi put Windows može pitati smije li Node.js u mrežu: dopusti za **privatne mreže**.
2. **Laptop (Edge ili Chrome):** na http://localhost:4000 klikni ikonu *Instaliraj aplikaciju* desno u adresnoj traci
   (ili izbornik ⋯ > Aplikacije > Instaliraj). Aplikacija se pojavi u Start izborniku i na radnoj površini.
3. **Mobitel (Samsung S25+, Chrome), ista Wi-Fi mreža:**
   - Jednom: u Chromeu otvori `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, upiši adresu s laptopa
     (npr. `http://192.168.1.23:4000`), postavi na *Enabled* i pritisni *Relaunch*.
     (Bez ovoga Chrome ne dopušta pravu instalaciju preko običnog http-a, nego samo prečac.)
   - Otvori tu adresu, izbornik ⋮ > **Dodaj na početni zaslon** > **Instaliraj**.
4. Zaustavljanje: `zaustavi.bat`.

Napomene: ako se IP adresa laptopa promijeni (druga mreža), na mobitelu treba ponovno otvoriti novu adresu.
`pokreni.bat` (razvoj, port 5173) i dalje radi kao prije. Promjene u kodu ulaze u aplikaciju nakon ponovnog pokretanja `aplikacija.bat`.

## Brzi test (Acceptance Criteria Sprinta 1)
1. Registriraj dva računa: **Vlasnik** i **Član** (npr. u dva preglednika ili jedan u privatnom prozoru).
2. Vlasnik kreira projekt i dodaje Člana preko e-maila.
3. Vlasnik zadaje zadatak Članu s rokom i prioritetom.
4. Član pod "Moji zadaci" vidi zadatak, mijenja status, osvježi stranicu. Status mora ostati spremljen.
5. Član ne smije moći urediti projekt ni zadavati zadatke (gumbi se ne prikazuju, a API vraća 403).

## API pregled

| Metoda | Ruta | Tko |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password` | svi |
| GET | `/api/auth/me` | prijavljeni |
| GET / POST | `/api/projects` | prijavljeni |
| GET | `/api/projects/:id` | član |
| PUT / DELETE | `/api/projects/:id` | vlasnik |
| GET | `/api/projects/:id/members` | član |
| POST | `/api/projects/:id/members` (body: `email`) | vlasnik |
| DELETE | `/api/projects/:id/members/:userId` | vlasnik |
| GET | `/api/projects/:id/tasks` | član |
| POST | `/api/projects/:id/tasks` | vlasnik |
| GET | `/api/tasks/mine` | prijavljeni |
| PATCH | `/api/tasks/:id/status` | izvršitelj ili vlasnik |
| PUT / DELETE | `/api/tasks/:id` | vlasnik |

Sve zaštićene rute traže zaglavlje `Authorization: Bearer <token>`.

## Struktura
```
backend/
  db/schema.sql            tablice: korisnik, projekt, clanstvo, zadatak
  src/index.js             pokretanje servera
  src/app.js               Express aplikacija i rute
  src/db.js                spajanje na PostgreSQL
  src/middleware/auth.js   JWT + provjera članstva/vlasništva
  src/routes/              auth, projects, tasks
  src/utils/validation.js  validacija unosa
  test/                    jedinični testovi (node --test)
frontend/
  src/api.js               fetch omotač (dodaje token)
  src/auth.jsx             kontekst prijavljenog korisnika
  src/pages/               ekrani
```

## Prijedlog podjele (prema prezentaciji)
- **Antonio:** `frontend/src/pages/*`
- **Niko:** `backend/src/routes/auth.js`, `projects.js`
- **Jakov:** `backend/src/middleware/auth.js`, rute za zadatke, `backend/test/`
- **Ivan:** PostgreSQL, `backend/db/schema.sql`, `docker-compose.yml`

Rad na zasebnim granama (`feature/...`) uz pregled koda prije spajanja u `main`.
