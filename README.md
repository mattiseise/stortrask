# Storträsk — stortrask.com

Yksisivuinen, monikielinen (fi/en/sv/et/ru/uk/ar) esittelysivu Storträskin kirjolohilammelle Sipoonkorven kansallispuistossa. Staattinen sivu ilman build-steppiä.

## Rakenne

- `index.html` — koko sivu: markup, tyylit ja kieli-/teemavaihtimen skriptit
- `i18n.js` — kaikkien 7 kielen tekstit (`data-i18n`-avaimet)
- `photos/` — optimoidut valokuvat (EXIF/GPS poistettu)
- `flags/` — kielivalikon liput (self-hostatut SVG:t, lähde: flag-icons)
- `netlify.toml` — välimuisti- ja turvaotsakkeet
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.jpg`

## Julkaisu Netlifyyn

1. Luo GitHub-repo ja pushaa: `git remote add origin <repo-url> && git push -u origin main`
2. Netlify: **Add new site → Import an existing project** → valitse repo
3. Build-asetukset: ei build-komentoa, publish directory `.` (netlify.toml hoitaa tämän)
4. Jokainen push `main`-haaraan julkaisee automaattisesti

## TODO ennen lopullista julkaisua

- [ ] **Valitse väriteema.** Sivulla on väliaikainen teemavaihdin (Usva/Sammal/Iltahämärä) asiakkaan esikatseluun. Kun valinta on tehty:
  1. Jos valinta ≠ Usva: kopioi valitun teeman muuttujat `index.html`:n `:root`-blokkiin
  2. Poista `index.html`:stä kaikki `VÄLIAIKAINEN`-kommenteilla merkityt kohdat (CSS-teemablokit, teemavaihdin navista, teema-skripti lopusta)
- [ ] **Päivitä `og:url` ja `og:image`** index.html:n headissa lopulliseen domainiin (nyt placeholder `stortrask.netlify.app`)
- [ ] Jos otat oman domainin (esim. stortrask.com): Netlify → Domain settings, ja varmista että vanhan sivun PDF-linkit (`kalastusmaaraykset_2025.pdf`, `saannoteng.html`, `saannotvenajaksi.html`, `ilmoitustaulu.html`, `toimintaammetukeneet.html`) joko siirretään tähän repoon tai pidetään toimivina — index.html linkittää niihin absoluuttisesti stortrask.comiin

## Huomioita

- Fontit ladataan Google Fontsista (handoff-spesifikaation mukaisesti). Jos GDPR-tulkinta huolettaa, fontit voi self-hostata esim. fontsource-paketeista.
- Kartta on Metsähallituksen Retkikartta-iframe; kielivalinta vaihtaa kartan kielen (fi/sv → sellaisenaan, muut → en).
- Kieli- ja teemavalinta tallentuvat `localStorage`en (`stortrask-lang`, `stortrask-theme`).
