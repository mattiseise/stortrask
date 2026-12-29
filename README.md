# Storträsk — stortrask.com

Monikielinen (fi/en/sv/et/ru/uk/ar) esittelysivusto Storträskin kirjolohilammelle Sipoonkorven kansallispuistossa. Sivut toimivat staattisina. Uusien istutuskuvien julkaisu ja haku käyttävät Netlifyn palvelintoimintoja.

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

## Uuden istutuskuvan julkaiseminen

1. Avaa [istutusten ylläpito](https://stortrask.netlify.app/istutukset/) ja syötä oma julkaisukoodisi. Ylläpitäjä luo ja peruu julkaisukoodeja kohdassa **Julkaisuoikeudet**.
2. Valitse kuva. Tarkista ehdotettu päivä tai syötä se itse. Selain tarkistaa kuvaustiedot, päiväleiman ja lopuksi tiedostonimen. Epävarmaa päivää ei korvata latauspäivällä.
3. Paina **Julkaise istutus**. Kuva ja päivämäärä tulevat Netlify- ja GitHub Pages -sivujen aikajanoille seuraavalla sivulatauksella. Julkaise vain kuvia, joihin on lupa. Alkuperäiset säilytetään erikseen.
4. Jos päivä tai kuva meni väärin, ylläpitäjä voi poistaa uuden merkinnän kohdasta **Julkaistut istutukset** ja lisätä sen uudelleen. Yhdelle päivälle voi julkaista yhden kuvan.

Uudet kuvat tallennetaan Netlify Blobsin sivustokohtaiseen varastoon, joka säilyy sivustopäivitysten yli. Säilytä Netlify-projekti käytössä myös GitHub Pages -versiota käytettäessä. Vanhojen kahdeksan kuvan varakopio on sivuilla hakemistossa `photos/istutukset/`. Niiden päivät on suojattu palvelimella tiedostossa `netlify/lib/gallery.mjs`.

Ylläpitokoodia ei tallenneta GitHubiin. Sen vaihtoa varten luo uusi satunnainen 24 tavun arvo, esitä se base64url-muodossa ja vaihda tämän merkkijonon SHA-256-tiiviste tiedostoon `netlify/lib/owner.mjs`. Julkaise uudelleen. Älä tallenna varsinaista koodia sivuston tiedostoihin.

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

Käytä Node.js-versiota 22.12 tai uudempaa. Aja `npm ci`, `npm test` ja `npm run build`. Netlify julkaisee `main`-haarasta `dist`-hakemiston ja `netlify/functions`-toiminnot. Pelkkä tiedostopalvelin ei käynnistä palvelintoimintoja.

## TODO ennen lopullista julkaisua

- [ ] Jos otat oman domainin (esim. stortrask.com): Netlify → Domain settings, ja varmista että vanhan sivun PDF (`kalastusmaaraykset_2025.pdf`) sekä `ilmoitustaulu.html` ja `toimintaammetukeneet.html` joko siirretään tähän repoon tai pidetään toimivina — sivut linkittävät niihin absoluuttisesti stortrask.comiin

## Huomioita

- Vuoden 2027 määräykset, päätös LOU/7029/2026. [Yhdistyksen PDF:n](https://stortrask.com/kalastusmaaraykset_2025.pdf) tiedostonimi ei kerro voimassaolovuotta. Tarkista aina 10 §. Seitsemännen pykälän ikäraja on vanhentunut, joten valtion maksuohje on erotettu omaksi kohdakseen [Metsähallituksen ohjeen](https://www.eraluvat.fi/kalastus/kalastonhoitomaksu) mukaisesti.
- Fontit ladataan Google Fontsista (handoff-spesifikaation mukaisesti). Jos GDPR-tulkinta huolettaa, fontit voi self-hostata esim. fontsource-paketeista.
- Kielivalinta tallentuu `localStorage`en (`stortrask-lang`).
