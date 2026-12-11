-- Upravljanje zadacima - shema baze (Sprint 1)
-- Pokretanje: psql -U postgres -d upravljanje_zadacima -f db/schema.sql

DROP TABLE IF EXISTS zadatak CASCADE;
DROP TABLE IF EXISTS clanstvo CASCADE;
DROP TABLE IF EXISTS projekt CASCADE;
DROP TABLE IF EXISTS korisnik CASCADE;

CREATE TABLE korisnik (
  id             SERIAL PRIMARY KEY,
  ime            VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL UNIQUE,
  lozinka_hash   VARCHAR(255) NOT NULL,
  reset_token    VARCHAR(255),
  reset_istjece  TIMESTAMPTZ,
  kreirano       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE projekt (
  id          SERIAL PRIMARY KEY,
  naziv       VARCHAR(150) NOT NULL,
  opis        TEXT,
  vlasnik_id  INTEGER NOT NULL REFERENCES korisnik(id) ON DELETE CASCADE,
  kreirano    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Clanstvo: vlasnik je takoder upisan kao clan s ulogom 'VLASNIK'
CREATE TABLE clanstvo (
  projekt_id   INTEGER NOT NULL REFERENCES projekt(id) ON DELETE CASCADE,
  korisnik_id  INTEGER NOT NULL REFERENCES korisnik(id) ON DELETE CASCADE,
  uloga        VARCHAR(20) NOT NULL DEFAULT 'CLAN' CHECK (uloga IN ('VLASNIK', 'CLAN')),
  dodano       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (projekt_id, korisnik_id)
);

CREATE TABLE zadatak (
  id             SERIAL PRIMARY KEY,
  projekt_id     INTEGER NOT NULL REFERENCES projekt(id) ON DELETE CASCADE,
  naslov         VARCHAR(200) NOT NULL,
  opis           TEXT,
  izvrsitelj_id  INTEGER REFERENCES korisnik(id) ON DELETE SET NULL,
  rok            DATE,
  prioritet      VARCHAR(10) NOT NULL DEFAULT 'SREDNJI' CHECK (prioritet IN ('NIZAK', 'SREDNJI', 'VISOK')),
  status         VARCHAR(15) NOT NULL DEFAULT 'NOVO' CHECK (status IN ('NOVO', 'U_TIJEKU', 'ZAVRSENO')),
  kreirao_id     INTEGER NOT NULL REFERENCES korisnik(id),
  kreirano       TIMESTAMPTZ NOT NULL DEFAULT now(),
  azurirano      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_zadatak_izvrsitelj ON zadatak(izvrsitelj_id);
CREATE INDEX idx_zadatak_projekt ON zadatak(projekt_id);

-- Sprint 2 (placeholder): datoteka, poruka, obavijest
