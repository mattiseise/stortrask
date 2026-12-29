# Storträsk — stortrask.com

Monikielinen (fi/en/sv/et/ru/uk/ar) esittelysivusto Storträskin kirjolohilammelle Sipoonkorven kansallispuistossa. Staattinen sivusto ilman build-steppiä.

## Rakenne

- `index.html` — etusivu
- `saannot.html` — täydet kalastusmääräykset (10 §) kaikilla kielillä
- `styles.css` — kaikki tyylit (jaettu molemmille sivuille)
- `site.js` — kielivalikko, lupamodaali ja (väliaikainen) teemavaihdin
- `i18n.js` — etusivun tekstit 7 kielellä (`data-i18n`-avaimet)
- `rules-i18n.js` — sääntösivun tekstit 7 kielellä
- `photos/` — optimoidut valokuvat (EXIF/GPS poistettu)
- `flags/` — kielivalikon liput (self-hostatut SVG:t, lähde: flag-icons)
- `netlify.toml` — välimuisti- ja turvaotsakkeet
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.jpg`

## Mobiilinavigaatio

Alle 900 px: hampurilaisvalikko avaa oikealta liukuvan valikon (drawer). Skrollatessa esiin tulee alareunaan kiinnittyvä "Osta lupa" -palkki, joka piiloutuu sivun lopussa ja valikon ollessa auki. Alle 600 px navin Osta lupa -nappi piilotetaan (palkki ja drawer kattavat sen).

## Lupaostoprosessi

"Osta lupa" -napit avaavat modaalin (lupatyypin valinta + hinta), josta ohjataan Kalakortti.com-palveluun maksamaan — kieliversion mukaisella linkillä (fi/sv/en). Ilman JavaScriptiä napit vievät suoraan Kalakorttiin.

## Hero-kuvan lisenssi

Ilmakuva: Simo Räsänen (Ximonic), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stortr%C3%A4sk_from_the_north_in_Sipoonkorpi,_Helsinki,_Finland,_2021_May.jpg), CC BY-SA 4.0. Kuvaajamerkintä näkyy hero-kuvan kulmassa kaikilla kielillä — älä poista sitä. Muut valokuvat: Matti Seise.

## Kartta

Saapuminen-osion kartta on oma Leaflet-toteutus (self-hostattu, `vendor/leaflet/`):

- **Taustakartta**: OpenStreetMap (ei vaadi API-avainta; Kapsin MML-peili oli alhaalla 6/2026). Jos haluat luontoon.fi:n kaltaisen MML-taustakartan: hae ilmainen API-avain [avoin-karttakuva.maanmittauslaitos.fi](https://www.maanmittauslaitos.fi/rajapinnat/api-avaimen-ohje) ja vaihda site.js:n tile-URL muotoon `https://avoin-karttakuva.maanmittauslaitos.fi/avoin/wmts/1.0.0/taustakartta/default/WGS84_Pseudo-Mercator/{z}/{y}/{x}.png?api-key=AVAIN` (huom. {y}/{x}-järjestys) ja attribuutio Maanmittauslaitokselle.
- **Reittigeometria**: `route-data.js` — esteetön reitti (191974) ja lammen kiertävät pitkospuut (150487), lähde Metsähallituksen avoin data (luontoon.fi). Näkymä rajautuu automaattisesti reittiin (sama rajaus kuin luontoon.fi-reittisivulla).
- Merkit: P-paikka ja taukopaikka, tooltipit kaikilla 7 kielellä.
- Mobiilissa yhden sormen raahaus on pois päältä (sivun vieritys ei jää jumiin karttaan); zoom toimii napeista.

## SEO ja GEO

- **Strukturoitu data (JSON-LD)**: index.html:ssä WebSite + Organization + TouristAttraction (geo-koordinaatit, palvelut) + Product (lupahinnat tarjouksina); saannot.html:ssä WebPage + BreadcrumbList.
- **Canonical**, geo-metatagit (geo.position, ICBM), täydet OG/Twitter-tagit molemmilla sivuilla.
- `sitemap.xml` ja `robots.txt` (kaikki botit sallittu, myös AI-indeksoijat).
- `llms.txt` — tiivis faktakooste AI-hakukoneille (GEO): sijainti, hinnat, säännöt, yhteystiedot.
- Huom: hreflang-tageja ei voi käyttää, koska kieliversiot ovat samassa URL:ssa (JS-vaihto). Hakukoneet indeksoivat suomenkielisen sisällön; muut kielet ovat käyttäjille.
- **Kun domain vaihtuu** (esim. stortrask.com): päivitä canonical-, og:url-, og:image-osoitteet (molemmat sivut), sitemap.xml, robots.txt ja JSON-LD-blokkien URL:t sekä llms.txt — kaikissa nyt `stortrask.netlify.app`.

## Julkaisu Netlifyyn

1. Luo GitHub-repo ja pushaa: `git remote add origin <repo-url> && git push -u origin main`
2. Netlify: **Add new site → Import an existing project** → valitse repo
3. Build-asetukset: ei build-komentoa, publish directory `.` (netlify.toml hoitaa tämän)
4. Jokainen push `main`-haaraan julkaisee automaattisesti

## TODO ennen lopullista julkaisua

- [ ] **Valitse väriteema.** Sivulla on väliaikainen teemavaihdin (Usva/Sammal/Iltahämärä) asiakkaan esikatseluun. Kun valinta on tehty:
  1. Jos valinta ≠ Usva: kopioi valitun teeman muuttujat `styles.css`:n `:root`-blokkiin
  2. Poista `VÄLIAIKAINEN`-kommenteilla merkityt kohdat: teemablokit styles.css:stä, teemavaihdin molempien sivujen navista ja teemalohko site.js:n lopusta
  3. Iltahämärä-teeman tummat kontrastikorjaukset (`[data-theme="iltahamara"]` -säännöt) voi poistaa, jos teemaksi ei tule Iltahämärä
- [ ] Jos otat oman domainin (esim. stortrask.com): Netlify → Domain settings, ja varmista että vanhan sivun PDF (`kalastusmaaraykset_2025.pdf`) sekä `ilmoitustaulu.html` ja `toimintaammetukeneet.html` joko siirretään tähän repoon tai pidetään toimivina — sivut linkittävät niihin absoluuttisesti stortrask.comiin
- Tiedoston kalastusmaaraykset_2025.pdf sisältö koskee vuotta 2027 (LOU/7029/2026). Kohdan 7 maksuohje on täsmennetty Metsähallituksen mukaan.

## Huomioita

- Säännöt (saannot.html) perustuvat viralliseen PDF:ään (voimassa 1.1.2027–31.12.2027). Käännökset en/sv/et/ru/uk/ar on lokalisoitu tästä tekstistä — tarkistuta tarvittaessa.
- Fontit ladataan Google Fontsista (handoff-spesifikaation mukaisesti). Jos GDPR-tulkinta huolettaa, fontit voi self-hostata esim. fontsource-paketeista.
- Kieli- ja teemavalinta tallentuvat `localStorage`en (`stortrask-lang`, `stortrask-theme`).
