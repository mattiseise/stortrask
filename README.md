# Storträsk — stortrask.com

Monikielinen (fi/en/sv/et/ru/uk/ar) esittelysivusto Storträskin kirjolohilammelle Sipoonkorven kansallispuistossa. Staattinen sivusto ilman build-steppiä.

## Rakenne

- `index.html` — etusivu
- `saannot.html` — täydet kalastusmääräykset (10 §) kaikilla kielillä
- `styles.css` ja `pond.css` — tyylit (jaettu molemmille sivuille)
- `site.js` — kielivalikko, lupamodaali ja reittikartta
- `i18n.js` — etusivun tekstit 7 kielellä (`data-i18n`-avaimet)
- `rules-i18n.js` — sääntösivun tekstit 7 kielellä
- `photos/` — optimoidut valokuvat (EXIF/GPS poistettu)
- `flags/` — kielivalikon liput (self-hostatut SVG:t, lähde: flag-icons)
- `netlify.toml` — välimuisti- ja turvaotsakkeet
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.jpg`

## Mobiilinavigaatio

Enintään 1120 px ja pitkien valikkotekstien kielillä myös leveämmällä näytöllä: hampurilaisvalikko avaa oikealta liukuvan valikon (drawer). Skrollatessa esiin tulee alareunaan kiinnittyvä "Osta lupa" -palkki, joka piiloutuu sivun lopussa ja valikon ollessa auki. Alle 600 px navin Osta lupa -nappi piilotetaan (palkki ja drawer kattavat sen).

## Lupaostoprosessi

"Osta lupa" -napit avaavat modaalin (lupatyypin valinta + hinta), jossa näytetään kaupassa uudelleen valittava tuoterivi ja ohjataan Kalakortti.com-palveluun maksamaan — kieliversion mukaisella linkillä (fi/sv/en). Ilman JavaScriptiä napit vievät suoraan Kalakorttiin.

## Hero-kuvan lisenssi

Ilmakuva: Simo Räsänen (Ximonic), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stortr%C3%A4sk_from_the_north_in_Sipoonkorpi,_Helsinki,_Finland,_2021_May.jpg), CC BY-SA 4.0. Kuvaajamerkintä näkyy hero-kuvan kulmassa kaikilla kielillä — älä poista sitä. Muut valokuvat: Matti Seise.

## Kartta

Etelärannan ohjeellinen rajaus ja tapahtumien suodatus ovat tiedostossa `pond.js`. Aikajana on etusivun HTML:ssä. Istutuspäivät on luettu [valokuvien](https://stortrask.com/kuvat.html) päiväyksistä.

Istutuskuvat ovat hakemistossa `photos/istutukset/` muodossa `VVVV-KK-PP.jpg`. Uutta päivää varten kopioi aikajanan istutusrivi, päivitä päivämäärä ja vaihda sekä kuvan että linkin polku. Kuvien selaus seuraa rivien järjestystä. Syyskuun 7. päivän 2026 kuva on alkuperäisessä galleriassa nimellä `7376.JPG`.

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

- [ ] Jos otat oman domainin (esim. stortrask.com): Netlify → Domain settings, ja varmista että vanhan sivun PDF (`kalastusmaaraykset_2025.pdf`) sekä `ilmoitustaulu.html` ja `toimintaammetukeneet.html` joko siirretään tähän repoon tai pidetään toimivina — sivut linkittävät niihin absoluuttisesti stortrask.comiin

## Huomioita

- Vuoden 2027 määräykset, päätös LOU/7029/2026. [Yhdistyksen PDF:n](https://stortrask.com/kalastusmaaraykset_2025.pdf) tiedostonimi ei kerro voimassaolovuotta. Tarkista aina 10 §. Seitsemännen pykälän ikäraja on vanhentunut, joten valtion maksuohje on erotettu omaksi kohdakseen [Metsähallituksen ohjeen](https://www.eraluvat.fi/kalastus/kalastonhoitomaksu) mukaisesti.
- Fontit ladataan Google Fontsista (handoff-spesifikaation mukaisesti). Jos GDPR-tulkinta huolettaa, fontit voi self-hostata esim. fontsource-paketeista.
- Kielivalinta tallentuu `localStorage`en (`stortrask-lang`).
