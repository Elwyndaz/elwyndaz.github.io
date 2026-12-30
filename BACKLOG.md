# Backlog

## Tekniskt backlogsvep 2026-11-24

- [x] `[P2]` Mobilbredd på Läslistan: `check_layout.js` hittade 314 px sidbredd på 305 px tillgänglig bredd i ett 320 px-fönster. **Gjort 2026-11-24:** mobilkolumnen använder nu `minmax(0,1fr)` och boktitlar får `overflow-wrap:anywhere` i `style.css`. CSS-versionen uppdaterad till `2026-11-24` i alla 17 HTML-källor, inklusive podcastens mall och omgenererade sida. **Evidens:** Jekyll-bygge grönt; `uv run check_faq.py` 19 matchande FAQ-par, 0 avvikelser; `uv run check_csp.py` 28 sidor, 0 fel; `check_layout.js` med synligt Chromium 16 sidor × 4 bredder (320, 375, 430, 768 px), 0 overflow. Inga artikeltexter ändrade.

Urvalet av befintliga öppna P0–P2-punkter gav inga lokala kodåtgärder: Google Business Profile, omdömen, Bing-import, länkförfrågningar och manuell Search Console-indexering ligger utanför detta kodsvep. Nationell guidesida, "Svara först" och faktafynden med `needs-info` kräver ägarens innehåll. P3 och oprioriterade punkter ingår inte.

## Funktionspass 2026-11-24

- [x] `[P2]` Förfrågningsformuläret tappade besökarens text när ingen e-postklient fanns (webbmejl): mailto gjorde ingenting och statusrutan bad bara om ett nytt mejl. **Gjort 2026-11-24 (`769526c`):** statusrutan visar utkastet (till, ämne, text) med knappen "Kopiera utkastet". Samtidigt förväljer `kontakt.html?amne=…` ämnet, och kurssidornas förfrågningsknappar samt registerraden Organisationsutveckling länkar så. `site.js` fick versionsparameter (`?v=2026-11-24`) av samma cacheskäl som `style.css`. **Evidens:** Playwright-test mot produktion efter Pages-bygget: förval för excel, bam, ledarskap, organisationsutveckling och ett okänt värde (inget förval), utkastets text exakt, urklipp lika med utkastet, mailto-anropet sker, ingen overflow vid 320 px, inga sidfel. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 28, `check_layout.js` 16 sidor x 4 bredder 0 overflow, 0 brutna interna länkar i bygget med framtida artiklar.

## Buggjakt 2026-11-24

- [x] `[P2]` Tangentbordet fastnade i den stängda mobilmenyn: den låg kvar i sidan med bara `translateY(-100%)`, så Tab gick genom sju osynliga länkar (ordmärke, stäng, fyra menyval, Begär förslag) före sidans innehåll, på alla sidor och båda bredderna. Öppnad meny fick inte fokus och Escape stängde inte. **Gjort 2026-11-24 (`9cfed8b`):** `visibility:hidden` på stängd meny i `style.css`, fokus till stängknappen vid öppning och tillbaka till menyknappen vid stängning, Escape stänger, i `site.js`. **Evidens:** Playwright lokalt vid 390 och 1440 px: 7 osynliga tabbstopp före, 0 efter; Tab efter öppning når "Utbildningar", Escape stänger och lämnar fokus på menyknappen, klick på menyval navigerar.
- [x] `[P3]` Filterchippen på Kunskap, Läslistan, Länktips och Podd saknade `aria-pressed`, så skärmläsare hörde inte vilket filter som var valt. **Gjort 2026-11-24 (`9cfed8b`):** `site.js` sätter `aria-pressed` vid start och klick. **Evidens:** Playwright: `null` före, `true` på klickat chip efter.
- [x] `[P3]` Efter "Kopiera utkastet" och ett nytt skick stod knappen kvar på "Kopierat" fast urklippet hade det gamla utkastet. **Gjort 2026-11-24 (`9cfed8b`):** knappen nollställs vid varje skick. **Evidens:** Playwright: "Kopierat" före, "Kopiera utkastet" efter; utkast med å, ä, ö och 3 500 tecken byggs rätt.
- [x] `[P2]` `check_layout.js` mätte fel sajt: servern lyssnade på `127.0.0.1:8791` men sidorna hämtades från `localhost:8791`, som på den här maskinen går till `::1` där en annan Python-process lyssnar. Checken sa OK även med den gamla CSS:en. Tidigare gröna körningar av den bevisar alltså inte layouten. **Gjort 2026-11-24 (`f0abd43`):** ledig port från OS:et, sidorna hämtas från `127.0.0.1`, och checken vaktar också att stängd meny har `visibility:hidden`. **Evidens:** med gamla `style.css` faller den på 60 sida/bredd-kombinationer (alla utom `cv.html`, som saknar menyn), med nya 0 fel, 0 overflow på 16 sidor x 4 bredder.

## Buggjakt 2, 2026-11-25

- [x] `[P3]` Siffror som inte stämde mellan sidor: Kunskap (`artiklar.html`) sa "47 böcker" om Läslistan, som har 71 titlar (räknat på `data-cat`, samma som Läslistan och Länktips säger); 404-sidan sa "Sju artiklar" när tolv var publicerade. **Gjort 2026-11-25 (`36aaf8c`):** "71 titlar", och 404-raden säger "Artiklar, böcker och poddar" i stället för ett antal som blir fel varje månad. **Evidens:** Jekyll-bygge, texten i `_site`.
- [x] `[P3]` `tack.html` sa "Du behöver inte göra något mer" till den som kom dit via "Vad händer nu?" i formulärets statusruta, direkt under "Hände inget? Kopiera texten". Utan e-postklient var inget skickat. **Gjort 2026-11-25 (`36aaf8c`):** "När mejlet är skickat behöver du inte göra något mer."
- Genomgånget utan fynd: 29 byggda sidor i Chromium (0 konsolfel, 0 sidfel, 0 trasiga bilder, ett `h1` per sida, `lang="sv"`), 0 brutna interna länkar och ankare, 47 JSON-LD-block giltiga, canonical och `og:url` lika med sidans adress överallt, filterchippens antal på Läslistan (71), Länktips (19) och Podd (51/285/336) stämmer med sidornas text, formuläret med `?amne=` och bakåtknapp, podden utan `site.js` visar 51 direkta, live: 404-status på saknad sida, `http://` och `www.` 301 till `https://orgutveckling.se/`, interna filer (HANDOFF, CONTEXT, docs, checkarna) 404. Externa länkar utom bokus och Google Fonts: 376 av 378 svarar 200, de två andra (doi.org 403, LinkedIn 999) är botspärrar. Bokus sökadresser (59) gav 429 (hastighetsspärr) och är inte kontrollerade.
- Inte testat: återställning från bfcache (stängs menyn när man backar till en sida där den var öppen?). Playwright gick inte att få att återställa sidan ur bfcache, ens med `--disable-back-forward-cache` borttagen.

## Fart, tillgänglighet och metadata 2026-11-25

Mätt live med Playwright på 16 sidor (de 13 sitemapsidorna utom artiklarna, plus en artikel, `tack.html` och 404) i två lägen: 390 px med 4x CPU-strypning och Slow 4G (562 ms RTT, 1,44 Mbit/s), och 1440 px utan strypning. Tom cache.

- Läget före: LCP 1,5–1,8 s mobil, 0,17–0,34 s dator; CLS högst 0,039 (Länktips, dator); 230–408 KB per sida, varav typsnitten 210–355 KB. LCP är textelementet (`h1`, ingress) på alla sidor utom `om-oss.html`, där porträttet är LCP. Render-blockerande: Google Fonts-CSS:en och `style.css`. Enda bilden på sajten (`patrik.webp`, 33 KB, 800x707) har `width`/`height` och rätt format. Typsnittsfilerna har `max-age=31536000`, `style.css`, `site.js` och `patrik.webp` `max-age=14400`.
- [x] `[P2]` `tack.html`: siffrorna 01–03 i accentfärg på svart botten hade kontrast 3,04 (krav 4,5). **Gjort 2026-11-25 (`df31a76`):** `--dampad-mork`, samma roll på mörk botten enligt paletten, kontrast 7,12. **Evidens:** axe 4.14 `color-contrast` 3 noder före, 0 efter (lokalt bygge och live, båda bredderna).
- [x] `[P3]` Porträttet på `om-oss.html` är LCP-elementet men laddades utan prioritet. **Gjort 2026-11-25 (`df31a76`):** `fetchpriority="high"`. **Evidens:** live, ingen mätbar vinst: mobil LCP 1,61 s före, 1,70 s efter, FCP steg lika mycket (1,59 till 1,68 s), så LCP begränsas av den render-blockerande CSS:en, inte av bilden. Ofarlig, ligger kvar.
- Läget efter deploy (`41bea82`, live): LCP 1,50–1,88 s mobil, 0,17–0,32 s dator, CLS högst 0,045, samma vikt per sida. Skillnaderna mot före är brus, ingen ändring rörde laddningen.
- Genomgånget utan fynd: axe 4.14 (WCAG 2.0–2.2 A/AA plus best practice) 0 överträdelser på övriga 15 sidor i båda bredderna. Metadata i bygget (alla indexerbara sidor): unika `title` och `description`, `lang="sv"`, canonical, `og:image` och favicon överallt; `tack` och 404 är `noindex` och saknar dem medvetet. Ingen manifest, sajten är ingen PWA.
- [x] `[P2]` (rättad 2026-12-29, se "Patriks svar 2026-12-29") Typsnitten är 60–85 % av varje sidas vikt. Newsreader laddas med `opsz`-axeln (6..72): två filer på 132 och 147 KB. Samma vikter utan `opsz` är 25 och 58 KB (hämtat från Google Fonts 2026-11-25), alltså cirka 195 KB mindre på startsidan och 107 KB på sidor utan kursiv. Priset är att displaygraden (hero 104 px, `h1` 56 px) ritas med textens optiska storlek, en synlig ändring av typografin. Patriks beslut.
- [x] `[P3]` `[needs-info]` `style.css?v=` och `site.js?v=` har versionsparameter men cachas bara fyra timmar (`max-age=14400`). En Cloudflare-cacheregel med längre webbläsar-TTL för just dessa skulle spara en förfrågan per återbesök. Zonändring, inte gjord. **Gjort 2026-12-29:** cacheregeln "Versionerad css, js och typsnitt 30 dagar i webblasaren" i zonen (Caching, Cache Rules): `/style.css`, `/site.js` och `/fonts/fonts.css` med `v=` i adressen, och alla `.woff2` under `/fonts/`. Mätt: `max-age=14400` före, `2678400` (31 dagar) efter; utan `?v=`, HTML och övriga filer oförändrade. Backa: stäng av regeln.
- Egna typsnitt i stället för Google Fonts: gjort 2026-11-25, se "Scenariojakt 2026-11-25" nedan. CSP-regeln behövde ingen ändring, `font-src` och `style-src` har redan `'self'`.

## Scenariojakt 2026-11-25

Flerstegsscenarier med Playwright mot lokalt bygge och sedan live (skript utanför repot, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\scen-elwyndaz.github.io\scen.js`). Sajten har inga konton, ingen lagring och ingen import, så sessioner, import/export och service worker finns inte att testa.

- [x] `[P3]` Platta vriden från stående till liggande med mobilmenyn öppen (768 till 1024 px): menyn täckte hela datorvyn, sidan gick inte att scrolla (`body.menu-open` med `overflow:hidden`) och menyknappen var dold. **Gjort 2026-11-25 (`13b1124`):** `site.js` stänger menyn när `(max-width:780px)` slutar gälla; `site.js?v=2026-11-25` på 17 sidor. **Evidens:** scenariot föll före (meny synlig, `overflow:hidden`, scrollY 0), går igenom efter, lokalt och live.
- [x] `[P2]` Typsnitten från egen domän i stället för Google Fonts. **Gjort 2026-11-25 (`299c28d`):** `fonts/fonts.css` och 12 woff2-filer (latin, latin-ext; övriga delmängder täcker inga tecken på sajten), 18 sidor inklusive `cv.html`, integritetspolicyn version 1.2. **Evidens:** skärmbilder av sex sidor i 390 och 1440 px pixelidentiska före och efter; live 10 sidor 0 konsolfel (CSP oförändrad), typsnitten laddade, 0 förfrågningar till Google. Mätt live, 390 px, 4x CPU, Slow 4G, tom cache, median av 5 på sex sidor: ursprung per sida före 3, efter 1; FCP/LCP före 1 632–1 840 ms, efter 1 548–1 692 ms (startsidan 1 840 till 1 692, Kontakt 1 632 till 1 548), vikt +3–4 KB per sida.
- [x] `[P3]` `[needs-info]` Typsnittsfilerna cachas nu `max-age=14400` (GitHub Pages) i stället för Googles ett år, så ett återbesök efter fyra timmar frågar om dem igen (villkorlig förfrågan). Samma Cloudflare-cacheregel som punkten om `style.css?v=` ovan, utökad till `/fonts/`. Zonändring, inte gjord. **Gjort 2026-12-29**, samma regel.
- [x] `[P3]` `[needs-info]` CSP:n släpper fortfarande in `https://fonts.googleapis.com` och `https://fonts.gstatic.com`. Kan strykas ur regeln "Security headers" när cachade sidor från före 2026-11-25 har gått ut (HTML cachas 10 minuter). Zonändring, inte gjord. **Gjort 2026-12-29:** värdarna strukna ur "Security headers" i zonen. `/forskning/` laddade fortfarande Google Fonts och rättades först (forskning `0ff0af4`). Efter ändringen live i Chromium: 34 sidor (sitemap, `/konflikt/`, `/video/`, `/forskning/`, `/kontoret/`, 404), 0 anrop till Google, 0 CSP-fel, övriga huvuden oförändrade. Backa: lägg tillbaka ` https://fonts.googleapis.com` i `style-src` och ` https://fonts.gstatic.com` i `font-src`.
- Genomgånget utan fynd: förfrågan från BAM-sidan (förval, fyll i, skicka, byt organisation, lägg till Excel och ta bort BAM, skicka, töm allt, skicka: utkastet följer varje steg och behåller inget gammalt), två flikar med olika `?amne=` ger var sitt utkast, Podd med 336 rader vid 4x CPU (filterbyte 11–234 ms i sidan, Alla oftast 110–175 ms), filter på Läslistan behålls och 0 overflow när fönstret krymper från 1440 till 320 px, alla sidor har samma `?v=` för `style.css` och `site.js` och inga 4xx-resurser.

## Webbläsarpass WebKit och Firefox 2026-11-25

Samma flöden live i WebKit 27.2 (Playwright, iPhone 13-profil: 390 px, touch, mobil-UA), Chromium 156 i samma profil, Firefox 157 och Chromium 156 vid 1440 px. playwright-core 1.64.1 (webkit-2370, firefox-1555). Skript utanför repot, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\xb-elwyndaz.github.io\` (`xb.js`, `mailto.js`, `mailto2.js`, `form-wk.js`, `bfcache.js`). Inte testat på en riktig iPhone eller i Safari.

- Ingen skillnad som drabbar en besökare hittades, ingen kodändring. Identiskt i alla fyra: 16 sidor (de 13 statiska sitemapsidorna, en artikel, `tack.html`, 404) med status, 0 overflow, alla tre typsnitten laddade, 0 sidfel och konsolfel (utom 404-sidans egen 404), sidhuvudet kvar överst efter scroll (sticky), `h1`-höjden på pixeln lika mellan motorerna, inga `.reveal`-sektioner kvar dolda efter scroll vid 1440 px. Mobilmenyn i WebKit och Chromium: öppnar över hela höjden, låser `body`, fokus till stängknappen, Escape stänger, menyval navigerar. Filter på Läslistan (71/38/16/9/7/1), Podd (51/336/285), Länktips (19/2/4/10/3) och Kunskap (12/6/3/3) ger samma antal. FAQ öppnar. `cv.html`: adressen byggs, 0 overflow.
- Förfrågan med `?amne=`, å/ä/ö och decimalkomma (`12 500,50 kr, 3,5 timmar`): utkastet byggs ordagrant lika i alla tre motorerna, och "Kopiera utkastet" ger "Kopierat" i WebKit och Firefox (Chromium headless nekar urklippet utan behörighet och visar reservtexten, som väntat).
- Skillnad som inte är sajtens: WebKit-porten för Windows gör `mailto:kontakt@orgutveckling.se` till en navigering till `https://orgutveckling.se/` (en adress med annan domän stannar som mailto), så sidan lämnas efter skick. Utkastet var ändå ifyllt och synligt i ögonblicket före. Bevis: `mailto2.js`. På iPhone lämnar Safari mailto till Mail, så felet går inte att återskapa där utan en riktig enhet.
- Sajten använder inga datum- eller tidsfält, ingen `localStorage`/IndexedDB, ingen service worker, inga dialoger, inga Intl- eller datumtolkningar, ingen lookbehind, `structuredClone`, `:has`, containerfrågor, `dvh`, `backdrop-filter` eller `subgrid` (grep i `site.js`, `cv.js` och `style.css`), så de punkterna fanns inte att testa.
- [x] `[P3]` (bekräftat och rättat 2026-12-02, se "Funktionspass 2026-12-02") Inte testat: Safari återställer sidor ur bfcache, och då kan mobilmenyn ligga kvar öppen när besökaren backar till sidan där ett menyval trycktes. Playwright återställde inte sidan ur bfcache i någon av de tre motorerna (`bfcache.js`: ny sidladdning efter bakåt), så det är varken bekräftat eller avfärdat. Rättning vid behov: stäng menyn i `pageshow` när `event.persisted` är sant. Kräver en riktig iPhone för att bevisas.

## Preferenser och språk 2026-11-25

All användarsynlig text i bygget med framtida artiklar (29 sidor: brödtext, `title`, meta-beskrivningar, `alt`, `aria-label`, `placeholder`) lästes igenom, plus strängarna i `site.js` och `cv.js`. Sedan Playwright (playwright-core 1.64.1, Chromium) mot lokalt bygge på 17 sidor: mörkt läge, reducerad rörelse, 200 % textzoom vid 1280 och 390 px och forced colors vid 390 och 1280 px. Skript utanför repot, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\prefs-elwyndaz.github.io\` (`prefs.js` för lägena, `snap.js` för skärmbilder i normal zoom, `texts.py` för textutdraget).

- [x] `[P2]` Windows kontrastläge (forced colors): menyknappens tre streck var bakgrundsfärg och blev vita på vit botten, så mobilmenyn saknade synlig knapp på alla 16 sidor med meny. **Gjort 2026-11-25 (`3b5212f`):** strecken ritas med `border-top` i stället för `background` i `style.css`, pixelidentiskt i vanligt läge. **Evidens:** `prefs.js` mot live före deploy: 16 sidor fel vid 390 px; lokalt efter: 0.
- [x] `[P3]` Forced colors: valt filterchip (Kunskap, Läslistan, Länktips, Podd) såg ut som de andra, eftersom markeringen bara var bakgrundsfärg. **Gjort 2026-11-25 (`3b5212f`):** `@media(forced-colors:active)` ger valt chip systemfärgen `Highlight`; vanligt läge orört. **Evidens:** 4 sidor x 2 bredder fel före, 0 efter; skärmbilden visar ALLA markerat.
- [x] `[P2]` 200 % textzoom (textstorlek dubblad, layoutbredd oförändrad, som Firefox "Zooma endast text"): sidan blev bredare än skärmen på 14 av 17 sidor vid 390 px och 12 vid 1280 px, upp till 367 px. Orsak: långa ord, e-postadressen och formler i `code` satte minsta bredd i rutnät med `1fr` (`.hero-top`, `.cta-inner`, `.statement-grid`, faktaraden), och `.page-head h1` hade `overflow-wrap:break-word`, som inte sänker minsta bredden. **Gjort 2026-11-25 (`3b5212f`):** `overflow-wrap:anywhere` på `body` i `style.css` och i `cv.html`, rubriken ärver det, ordmärket undantaget (`overflow-wrap:normal`, annars bröts "ORG" i sidfoten vid 320 px). `style.css?v=2026-11-25` på 17 sidor. **Evidens:** 0 sidor bredare än skärmen och 0 utstickande element efter, båda bredderna. Normal zoom: 54 skärmbilder (18 sidor x 320, 390 och 1280 px) pixelidentiska före och efter utom Podd vid 320 px, där "(genomskinlighetsillusionen)" tidigare stack ut 41 px över pilkolumnen och nu radbryts. `check_layout.js` 16 sidor x 4 bredder 0 overflow. Priset: vid 200 % textzoom på 390 px bryts startsidans hero-rubrik mitt i ord, men inget skärs av.
- [x] `[P3]` Text: konfliktartikeln (2026-03-30) "andra i gruppen drar in i konflikten" blev "dras in"; startsidans faktarad sa "Föreläsarna" om samma betyg som `case.html` kallar "Föreläsaren" (en person). Podd: beskrivning och taggar för avsnitt 17, 18 och 19 låg en rad fel (19 manspreading/replikeringskrisen hade "bli omtyckt", 18 synkroniseringseffekten hade replikeringskrisens, 17 klumpedunseffekten hade dygnsrytmens). **Gjort 2026-11-25 (`6d878ca`, `3b5212f`):** roterade tillbaka i `docs/dumma-manniskor-arbetsliv.md`, `podcast.html` omgenererad (51/285 oförändrat). Att "bli omtyckt" hör till 17 är bedömt på titeln (klumpedunseffekten är pratfall-effekten: en tabbe gör en kompetent person mer omtyckt), inte lyssnat.
- Genomgånget utan fynd: inga tankstreck (em-dash), ingen decimalpunkt och inget tal över 9 999 utan mellanslag i synlig text, datum genomgående ÅÅÅÅ-MM-DD eller "25 november 2026". Mörkt läge: sajten har inget mörkt tema och inget `color-scheme`, alla 17 sidor pixelidentiska ljust och mörkt, formulärfälten följer inte systemets mörka läge; inget tema tillagt. Reducerad rörelse: `scroll-behavior:auto`, inga `.reveal`-sektioner dolda, alla övergångar 0,01 ms, ankarhopp direkt. Fokusring synlig i forced colors på alla sidor. Öppen mobilmeny vid 200 % textzoom: sista menyvalet nås.
- Inte testat: riktig textzoom i Firefox eller Safari (simulerad i Chromium genom att dubbla varje elements `font-size`), riktigt Windows kontrastläge (Chromiums `forcedColors`-emulering), skärmläsare.
- [x] `[P3]` (rättad 2026-12-29, se "Patriks svar 2026-12-29") Namnet skrivs på två sätt: "Centrum för Organisations-Utveckling" i `og:site_name` (17 sidor), all JSON-LD, `_config.yml` och meta-beskrivningen på Kunskap, men "Centrum för Organisationsutveckling" i titlar, sidfot och brödtext. `CONTEXT.md` säger att den hopskrivna formen står i strukturerad data, vilket inte stämmer. Varumärkesbeslut, inte ändrat.
- [x] `[P3]` (rättad 2026-12-29, se "Patriks svar 2026-12-29") `kontakt.html` säger "Ett litet bolag i Umeå", men verksamheten har ingen registrerad firma (`CONTEXT.md`). Sakfråga, inte ändrad.

## Nattpass 2026-12-08

Inga öppna backlogpunkter utan `needs-info` gick att bygga utan Patrik (konton, innehåll, zonändringar). Fynden kommer från tillvaxts tekniska check 2026-12-07 och ett eget bygge.

- [x] `[P2]` "Läs vidare" under varje artikel visade alltid de tre senaste artiklarna, som alla är Excel. Den som läste en BAM- eller ledarskapsartikel fick bara Excel föreslaget, och 8 av 12 publicerade artiklar fick ingen länk alls därifrån (tillvaxt 2026-12-07: psykologisk trygghet och vad som ingår i BAM har bara en inlänk). **Gjort 2026-12-08 (`050de6b`):** `_layouts/artikel.html` tar samma kategori först (senaste först) och fyller på med andra kategorier till tre. **Evidens:** `related.py` (utanför repot, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt-elwyndaz.github.io\`) mot bygget: FAIL 6 av 12 före, PASS 12 av 12 efter; artiklar utan inlänk från "Läs vidare" 8 före, 2 efter (de två äldsta Excelartiklarna: Excel har sex artiklar och tre platser). `ui.js` headless 390 px på BAM-artikeln: tre kort, Arbetsmiljö, Arbetsmiljö, Excel, 0 sidfel. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 17 sidor x 4 bredder 0 overflow.
- [x] `[P3]` Meta description för lång: `excel-utbildning-umea.html` 167 tecken (snittbetyget 4,8 kapades i sökresultatet), `utbildningar.html` 162. **Gjort 2026-12-08 (`5b33615`):** 147 och 155 tecken; bara "Verksamhetsanpassad" respektive "Alltid" struket, sökorden orörda, `og:`/`twitter:` oförändrade.
- [ ] `[P3]` `[needs-Patrik]` Artikelns sidoruta heter "{kategori} i praktiken" men knappen "Läs om utbildningen" går till `utbildningar.html`, inte till kurssidan för kategorin. Inte ändrat: länkar från alla BAM-artiklar till `bam-utbildning-umea.html` (kontrollgruppen) och från sex Excelartiklar till Excelsidan rubbar jämförelsen i Excel-hypotesen. Ändra när hypotesen är avläst eller avskriven.

## Nattpass 4, 2026-12-08

Inga agentklara backlogpunkter kvar (allt öppet är `needs-info`, `needs-Patrik`, konton eller zonändringar). Fyndet nedan kommer från en egen headless-körning.

- [x] `[P2]` Ankarlänkar landade under det klistrade sidhuvudet: "Se utbildningar" på startsidan vid 390 px lade rubriken "Utbildningar" på 56 px under ett sidhuvud som slutar på 77 px, och i metodmanualen `systematisk-oversikt.html` hamnade stegrubrikerna (16 länkar från flödesschemat) helt dolda under sidhuvudet i båda bredderna. Samma fel gällde tangentbordsfokus som rullas in i bild. **Gjort 2026-12-08 (`8a1ee20`):** `html{scroll-padding-top:96px}` i `style.css` (samma avstånd som `.ask-box` redan har), `style.css?v=2026-12-08` på 17 sidor; `systematisk-oversikt.html` är genererad i uppsatsrepot och har kvar `?v=2026-11-25`, den får ändringen när den cachade filen gått ut (fyra timmar). **Evidens:** `anchor.js` (playwright-core, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt4-elwyndaz.github.io\`) klickar varje synlig `#`-länk på åtta sidor vid 390 och 1440 px och mäter målets rubrik mot sidhuvudets underkant: live före FAIL 34 av 36, lokalt bygge efter PASS 36 av 36, live efter deploy PASS på alla fyra `#utbildningar`; metodmanualens 32 stod kvar som FAIL eftersom Cloudflare ännu serverade gamla `style.css?v=2026-11-25`, inte omkontrollerat. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 17 sidor x 4 bredder 0 overflow.

## Nattpass 6, 2026-12-09

Inga agentklara backlogpunkter kvar (samma läge som nattpass 4). Fynden kommer från en kontroll av ankarfixen live.

- [x] `[P2]` "Se utbildningar" på startsidan lade rubriken "Utbildningar" 75 px under sidhuvudet vid 390 px och 113 px vid 1440 px: `scroll-padding-top:96px` lades ovanpå sektionens egen `padding-top` (56–110 px), så besökaren landade på tom yta. **Gjort 2026-12-09:** `section.band` fick `scroll-margin-top` lika med minus sin `padding-top`, `style.css?v=2026-12-09` på 17 sidor plus poddmallen. **Evidens:** `anchors.js` (playwright-core, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt6-elwyndaz.github.io\`) klickar varje synlig sidintern ankarlänk på alla 25 sitemapsidor plus `/konflikt/`, `/video/`, `/forskning/`, `systematisk-oversikt.html`, `cv.html` och `tack.html` vid 390 och 1440 px och underkänner om rubriken hamnar under sidhuvudet eller mer än 60 px nedanför det: live före FAIL 2 av 38 (gap 75 och 113 px), lokalt bygge efter PASS 34 av 34 (gap 19 och 12 px), live efter deploy PASS 38 av 38. `/forskning/` 27 px och `systematisk-oversikt.html` 43 px live, `/konflikt/`, `/video/` och artiklarna har inga sidinterna ankare. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 17 sidor x 4 bredder 0 overflow.
- [x] `[P3]` `systematisk-oversikt.html` har `.manual h2{scroll-margin-top:16px}` ovanpå sajtens 96 px, så stegrubrikerna landar 43 px under sidhuvudet i stället för cirka 27. Inget fel för besökaren, men regeln behövs inte längre. Rättas i uppsatsrepot (`verktyg/bygg_manual.py`, ta bort regeln och skriv `style.css?v=` med aktuellt datum), aldrig här. **Gjort 2026-12-23 (`ffe90e5`):** se "Kvotbatch 2026-12-23".

## Nattpass 8, 2026-12-09

Inga agentklara backlogpunkter kvar (allt öppet är `needs-info`, `needs-Patrik`, konton eller zonändringar). Fynden kommer från en headless-skanning av bygget (`scan.js`, playwright-core, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt8-elwyndaz.github.io\`): alla 33 byggda sidor vid 360, 390 och 1440 px i Chromium och WebKit, med sidbredd, utstickande och klippta element, överlappande klickytor, trasiga bilder och konsolfel.

- [x] `[P2]` Förfrågningsformuläret på mobil: ämnesraden och formatraden var en sidledsscroll utan synlig rullist, så "Ledarskap" (delvis), "Organisationsutveckling", "Vet inte än" och "Spelar ingen roll" låg utanför skärmen vid 320–390 px (vid 360 px på 396–743 px i en rad som slutar på 340 px). Den som kom från registerraden Organisationsutveckling (`kontakt.html?amne=organisationsutveckling`) såg alltså inget förvalt ämne. **Gjort 2026-12-09 (`4512276`):** `#forfragan .chips` radbryts, `style.css?v=2026-12-09b`. Filterraderna på listsidorna är orörda, se punkten nedan. **Evidens:** `formchips.js` (samma mapp) i Chromium och WebKit vid 320, 360, 390 och 1440 px: FAIL 24 (fyra val utanför per motor och mobilbredd) före, PASS efter, förvalet satt och i bild.
- [x] `[P2]` Formelrutorna (kodblock) i två Excelartiklar klipptes vid skärmkanten på mobil, och sidan blev bredare än skärmen: `excel-for-ekonomer` 635 px och `excel-funktioner-som-sparar-tid` 419 px vid 320–430 px, i båda motorerna. `=SUMMA.OMF(...)` gick inte att läsa till slut. **Gjort 2026-12-09 (`a3e45f2`):** `.prose pre` radbryts (`white-space:pre-wrap`) och koden ritas som block, `style.css?v=2026-12-09c`. **Evidens:** `formulas.js` (samma mapp): FAIL 24 av 32 formelrutor före, PASS 32 av 32 efter (2 motorer x 4 bredder). `check_layout.js` såg inte felet eftersom den bara mätte sidorna i reporoten; den mäter nu också artiklarna i `_site` (`5f3f280`) och faller på 5 kombinationer med gamla `style.css`, 0 med nya (32 sidor x 4 bredder). `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 33.
- [ ] `[P3]` `[needs-Patrik]` Filterraderna på Läslistan, Länktips och Kunskap är också sidledsscroll utan synlig rullist: vid 360 px syns 2 av 6 filter helt på Läslistan ("Beteende & psykologi" till "Övrigt" ligger på 329–970 px i en rad som slutar på 340 px), och på Länktips och Kunskap ligger ett eller två filter utanför. Med pekskärm går raden att svepa och det avskurna chippet antyder mer, men med mus i ett smalt fönster nås de inte. Att radbryta som i formuläret ger Läslistan fyra rader filter (cirka 180 px) överst. Designval, inte ändrat.
- Genomgånget utan fynd: inga trasiga bilder, inga konsolfel, inga klickytor utan namn. Överlappen skanningen rapporterade i artiklarna är radbrutna textlänkar (rektanglar över två rader), inte riktiga överlapp. Tabellen i `systematisk-oversikt.html` ligger i en egen scrollruta och sidan håller skärmbredden.

## Nattpass 10, 2026-12-09

Inga agentklara backlogpunkter kvar (allt öppet är `needs-info`, `needs-Patrik`, konton eller zonändringar). Fynden kommer från ett tangentbordspass, som `## Audits` i CONTEXT listade som ej gjort: Tab genom 16 sidor vid 390 och 1440 px i Chromium, Firefox och WebKit, med kontroll av att varje fokuserat element syns, har fokusring, inte ligger under sidhuvudet och ligger inom skärmen. Skript utanför repot, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\natt10-elwyndaz.github.io\` (`kb.js`, `chipkb.js`, `menufocus.js`, `menukb.js`, `slow3g.js`, `ffwidth.js`).

- [x] `[P2]` Filterraderna på Kunskap, Läslistan, Länktips och Podd: Tab till ett delvis synligt filter rullade inte fram det, så fokus låg på ett chip som till största delen var utanför skärmen (vid 390 px "Beteende & psykologi" på 329–522 px i en rad som slutar på 370). **Gjort 2026-12-09 (`d5e8219`):** `site.js` rullar fram chippet vid tangentbordsfokus (`:focus-visible`); musklick flyttar inte raden. `site.js?v=2026-12-09`. **Evidens:** `chipkb.js` (tre motorer, 320/360/390/1440 px, fyra sidor): FAIL 35 av 216 före, PASS 216 av 216 efter; klick på ett chip lämnar `scrollLeft` 0.
- [x] `[P2]` Med reducerad rörelse (systeminställning) fick stängknappen aldrig fokus när mobilmenyn öppnades: fokus låg kvar på menyknappen bakom menyn, osynligt. Orsak: `*{transition-duration:.01ms}` gav menyns barn en övergång på ärvd `visibility`, så de var dolda i öppningsögonblicket. **Gjort 2026-12-09 (`6993ca6`):** `.mobile-nav,.mobile-nav *{transition:none!important}` i reduced-motion-blocket, `style.css?v=2026-12-09d`. **Evidens:** `menufocus.js` (tre motorer, båda lägena, tre sidor): FAIL 9 av 18 (alla med reducerad rörelse) före, PASS 18 av 18 efter; stängd meny har fortfarande `visibility:hidden`.
- [x] `[P2]` Tab efter "Begär förslag" i öppen mobilmeny gick vidare till sidan bakom den helskärmstäckande menyn (till exempel startsidans "Se utbildningar" eller formulärets första fält), där fokus inte syns. **Gjort 2026-12-09 (`534de67`):** `site.js` sätter `inert` på övriga barn till `body` medan menyn är öppen och tar bort det vid varje stängning (knapp, Escape, bredare vy, bfcache). `site.js?v=2026-12-09b`. **Evidens:** `menukb.js`: FAIL i Chromium och Firefox på tre sidor före, PASS i alla tre motorerna efter (fokus går till webbläsaren och tillbaka till menyn); 0 inerta element efter stängning och efter breddbyte.
- Genomgånget utan fynd: resten av tangentbordspasset (fokusring på allt, inget fokus under sidhuvudet, inget utanför skärmen; WebKit tabbar bara till knappar, som Safari som standard). Firefox vid 360, 390 och 1440 px på alla 33 byggda sidor: 0 sidfel, ingen sida bredare än skärmen (tabellen i `systematisk-oversikt.html` ligger i sin scrollruta). Slow 3G (2 000 ms RTT, 400 kbit/s) vid 390 px: FCP 5,1–5,2 s, lika med DOMContentLoaded, så menyn fungerar från första bild; CLS högst 0,019. Vikten är typsnitten, se punkten om `opsz` ovan.

## Nattpass 14, 2026-12-09

Inga agentklara backlogpunkter (allt öppet är `needs-info`, `needs-Patrik`, konton eller zonändringar). Tomma lägen och fellägen headless mot lokalt bygge: `site.js` som inte laddas (blockerad, avbrott), tomt och 20 000 tecken långt formulär, ogiltiga `?amne=`, offline efter laddning, typsnitt som inte laddas. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/natt14-elwyndaz.github.io/` (`states.js`, `nojsform.js`, `flash.js`). Sajten har ingen lagring, inga hämtningar och inga laddningsindikatorer, så tom `localStorage`, tomma API-svar och fastnade spinnrar finns inte att testa.

- [x] `[P2]` Förfrågningsformuläret utan `site.js` (skriptet blockerat eller avbrutet): "Skicka förfrågan" skickade formuläret som GET till sidan själv, så organisation, namn, e-post och telefon hamnade i adressen (och i Cloudflares och GitHubs loggar, trots att integritetspolicyn säger att sajten aldrig tar emot något), och alla fält tömdes utan förklaring. **Gjort 2026-12-09 (`79afe5b`):** `method="dialog"` på formuläret (utanför en dialog skickar det ingenting) och en anteckning under knappen, "Knappen behöver sidans skript, som inte har laddats än. Ladda om sidan, eller ring 072-221 13 37.", som `site.js` döljer. `site.js?v=2026-12-09c` på 17 sidor plus poddmallen. **Evidens:** `nojsform.js` (Chromium, Firefox, WebKit vid 390 och 1440 px, klick och Enter): FAIL 6 av 12 före (adressen `kontakt.html?organisation=…&epost=…`, fälten tomma), PASS 12 av 12 efter, lokalt och live efter deploy; med `site.js` är anteckningen dold och utkastet byggs som förut. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 29 sidor x 4 bredder 0 overflow.
- Känt pris: laddas `site.js` långsamt vid första besöket på Kontakt syns anteckningen tills skriptet är klart (`flash.js`: med 3 s fördröjning målas sidan med anteckningen, den försvinner när skriptet körts). Påståendet stämmer då, knappen gör ingenting innan skriptet finns.
- [ ] `[P3]` `[needs-Patrik]` Utan `site.js` står e-postadressen tom på alla sidor med sidfot (1–3 tomma `data-email` per sida, `states.js`), så sidfoten visar ingen adress. Medvetet skydd mot spambottar (`CONTEXT.md`), och telefonnumret står kvar; en reservtext som "kontakt (at) orgutveckling.se" i elementen vore ett val om skyddet, inte ändrat.
- Genomgånget utan fynd: tomt formulär ger utkastet "Till/Ämne: Förfrågan" och statusrutan (avsiktligt, "Inga fält är obligatoriska"); 20 000 tecken i målfältet byggs hela i utkastsrutan och sidan står kvar; `?amne=` tomt, versaler, `<script>`, 5 000 tecken: inget förval och inga fel, två värden tar det första; 0 sidfel och konsolfel; utan `site.js` är inga `.reveal`-sektioner dolda och podden visar de direkta; utan typsnitt syns rubriken och sidan håller 390 px. Offline: ingen service worker, webbläsarens egen felsida. Inte testat: om en e-postklient tar emot en mailto på 60 000 tecken (utkastsrutan är reserven).

## Funktionspass 2026-12-02

Godkända förslag: inga. Alla tio förslag för repot i elwyn-dash `docs/proposals.json` saknar svar, så inget av dem är byggt i dag. Öppna backlogpunkter utan `needs-info` som går att bygga och bevisa utan Patrik: en, nedan.

- [x] `[P3]` Mobilmenyn låg kvar öppen över hela sidan, med scrollen låst, när besökaren tryckte på ett menyval och sedan backade: webbläsaren återställer sidan ur bfcache som den lämnades. Bekräftat live i Chromium 390 px före rättningen. **Gjort 2026-12-02 (`3971b53`, `e444eac`):** `site.js` stänger menyn i `pageshow` när `event.persisted` är sant; `site.js?v=2026-12-02b` på 17 sidor. **Evidens:** `bfmenu.js` (playwright-core, `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\feat-elwyndaz.github.io\`) med riktig bfcache-återställning (`window`-markör överlever bakåt) och syntetisk `pageshow`: FAIL lokalt och live före, PASS lokalt och live efter; `persisted=false` stänger inget. 1440 px mot bygget: 4 sidor 0 fel, bakåt ur bfcache rör varken meny eller fokus. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 29, `check_layout.js` 16 sidor x 4 bredder 0 overflow. Inte testat i Safari eller på riktig telefon.
- Så fås bfcache i Playwright: `chromium.launch({channel:'chromium', ignoreDefaultArgs:['--disable-back-forward-cache']})` och bakåt med `history.back()` i sidan. `page.goBack()` får timeout vid en bfcache-återställning, och headless shell (utan `channel`) säger `BackForwardCacheDisabledForDelegate`. Det var därför passen 2026-11-25 inte fick fram den.
- Misstag i passet: `/site.js?v=2026-12-02` hämtades med curl innan Pages-bygget var klart, så Cloudflare cachade den gamla filen på den nya adressen i fyra timmar. Därav suffixet `b`. Regeln står i `CONTEXT.md`.

## Backlinks och lokal auktoritet

Prio 1. Sajten är indexerad men osynlig, och det är en auktoritetsfråga snarare
än en innehålls- eller teknikfråga. Håll allt gratis och lågtröskel: hoppa över
sådant som kräver medlemsavgift eller registrerat företag.

- [ ] Dela artiklar på LinkedIn löpande.
- [ ] Nämn sajten i relevanta gratis Umeå-forum och Facebook-grupper för
  småföretag och frilans, när tillfälle uppstår naturligt.

Redan testat och avskrivet, försök inte igen:

- ~~hitta.se och eniro.se~~ har ingen "lägg till företag"-funktion, bara
  "verifiera ditt företag" mot en befintlig post från Bolagsverket eller SCB.
  Utan registrerad firma finns ingen post att claima. Hårt stopp.
- ~~Handelskammare och Företagarna~~ kostar pengar, fel skala för projektet.
- ~~utbildning.se och studier.se~~ kräver sannolikt ett etablerat utbildningsföretag.

## Artiklar, en i månaden

⚠️ Dubbelkolla alltid mot `_posts/` innan du litar på den här listan. Den har
haft fel förut.

### Excel

- [x] AI och Copilot i Excel: vad fungerar, vad är en gimmick och vad behöver du kunna själv? Publicerad 2026-08-20. Går igenom reella användningsområden (formeltolkning, textstädning, enkla makron), tre allvarliga fallgropar (hallucinerad logik, granskningsbehov, sekretess), extern länk till Kenji Explains, länk till buildapp.se och internlänk till excelkursen.
- [x] Så lär du dig pivottabeller snabbt. Skriven 2026-10-06 på grenen `batch/2026-10-06` (`_posts/2026-10-07-lar-dig-pivottabeller-snabbt.md`, med i `sitemap.xml`), publicerad 2026-10-07 (omdaterad från 2026-10-06 före merge). Läs den: texten ligger nu live under ditt namn, och menynamnet "Sammanfatta värden efter" är skrivet ur minnet, kontrollera det mot en svensk Excel.
- [x] Excel för ekonomer. Publicerad 2026-10-28.
- [x] Excel för HR. Skriven 2026-10-28, publiceras automatiskt 2027-01-27.
- [x] Excelkurs för nybörjare i Umeå (som `excel-for-nyborjare`, för att inte konkurrera med landningssidan). Skriven 2026-10-28, publiceras automatiskt 2026-11-25.

- [ ] `[P3]` Beslut för Patrik: nybörjarartikeln (publiceras 2026-11-25) säger att en bra kurs börjar med listor och tabeller, men `excel-utbildning-umea.html` lovar "kontroll på formler och kortkommandon" och nämner inte tabeller. Nämn tabeller på landningssidan, eller tona ned artikeln.
- [x] `[P2]` Källänkar i de tio äldre artiklarna (2026-01-26 till 2026-10-07): bara AI-artikeln har externa länkar. tillvaxt-researchens punkt 10 (GEO, arXiv 2311.09735). De fem från 2026-10-28 har dem. **Gjort 2026-11-18:** 21 länkar i nio artiklar till av.se (AFS 2023:1, 2023:2), riksdagen.se (arbetsmiljölagen), prevent.se, Microsofts svenska supportsidor och Edmondson 1996/1999, alla HTTP 200 och kontrollerade mot påståendet. Samtidigt rättat: XLOOKUP heter XLETAUPP i svensk Excel (formeln gav fel), "Frys fönsterrutor" heter "Lås fönsterrutor", "vite (böter)" var juridiskt fel.
- [x] `[P2]` (rättad 2026-12-29, se "Patriks svar 2026-12-29") Faktafynd från källgenomgången 2026-11-18, inte ändrade eftersom de kräver omformulering av Patriks text: `ar-bam-obligatoriskt` rad 14 säger att Arbetsmiljöverket pekar på utbildning "helst för chefer, arbetsledare och skyddsombud tillsammans", det står inte i AFS 2023:1 (troligen från upphävda AFS 2001:1); `psykologisk-trygghet-i-arbetsgrupper` rad 15: begreppet formulerades i Edmondsons studie av tillverkningsteam 1999, sjukhusstudien 1996 var föregångaren; `vad-kannetecknar-bra-ledarskap` rad 21 "löser problem snabbare" går längre än Edmondson 1999 (lärande och prestation, inte fart); `lar-dig-pivottabeller-snabbt` rad 49 "Sammanfatta värden efter" heter "Summera värden efter" enligt Microsofts webbtext (skrivbordsmenyn inte kontrollerad); `vanliga-excel-misstag` rad 24 och 28 använder engelska "Merge & Center" (svenska: Sammanfoga och centrera); `vad-ingar-i-bam-utbildning` rad 43 "4–15 deltagare" saknar källa.

### BAM och arbetsmiljö

- [x] Är BAM obligatoriskt? Publicerad 2026-07-06.
- [x] Psykologisk arbetsmiljö på moderna arbetsplatser. Skriven 2026-10-28, publiceras automatiskt 2026-12-30.

### Ledarskap

- [x] Psykologisk trygghet i arbetsgrupper. Publicerad 2026-08-13. Går djupare med
  fem konkreta övningar i stället för att upprepa definitionen i "Vad kännetecknar
  bra ledarskap?", enligt noten som stod här. Länkar internt till majartikeln,
  konflikthanteringsartikeln, BAM-sidan, läslistan och ledarskapssidan.
- [x] Transformativt ledarskap. Skriven 2026-10-28, publiceras automatiskt 2027-02-24.

## Kvar från redesignen 2026-08-12

Redesignen är byggd och sidorna är omgjorda. Det här är vad som medvetet
lämnades, för att det kräver ett beslut eller innehåll som bara Patrik kan
skriva. Inget av det blockerar att sajten går live.

**Kräver ett beslut av Patrik**

- [ ] **Filtrering som egna URL:er** (`/utbildningar/excel/`). Specen vill ha
  det för indexerbarheten. Avrådan tills vidare: fyra program ger fyra tunna
  sidor, och tunt innehåll på en ny domän utan auktoritet skadar mer än det
  hjälper. Ta det när det finns fler program.
- [ ] **Specen räknar med sex program, vi har fyra.** Excel, BAM, ledarskap och
  organisationsutveckling. Ska det bli sex, eller är fyra rätt?

**Innehåll som saknas**

- [ ] **Favoriter på Läslistan.** Beslut 2026-11-04: alla 71 titlar ligger kvar,
  och specens regel om högst tolv kommenterade poster gäller inte längre. I
  stället markeras Patriks favoriter, sorteras överst och får en egen filterknapp.
  Väntar på att Patrik väljer titlarna. Kommentarer per bok är frivilliga, och
  layouten har plats för dem i den bredaste spalten.
- [x] **Riktigt kursinnehåll, ledarskapssidan. Gjort 2026-08-14.** Listan heter nu
  "Upplägg" och beskriver de sex handledningstillfällena i stället för
  utbildningens egenskaper. Tillfälle 01, 02 och 06 är fasta, 03 till 05 väljs
  utifrån kartläggningen vid första tillfället. RCT-belägget och orten flyttades
  ned i brödtexten så att inget påstående försvann.
- [ ] **Riktigt kursinnehåll till listorna 01–05 på Excel- och BAM-sidorna.**
  Listorna är gamla sajtens egna punkter, alltså sanna, men de beskriver
  utbildningens *egenskaper* ("Passar både enskilda deltagare och grupper"), inte
  vad deltagaren *lär sig*. Designunderlaget hade tänkt sig det senare
  ("Pivottabeller från era egna underlag", "Uppslag och referenser utan
  felmeddelanden"). Därför heter rubriken "I korthet" och inte "Innehåll" på de
  två sidorna. Fem rader om vad deltagarna faktiskt gör under dagen skulle vara
  sidans starkaste säljargument, och bara du kan skriva dem. Ledarskapssidan är
  gjord och kan användas som mall.
- [ ] **Citat från BAM och ledarskap.** Alla elva utvärderingar är från
  Excel-utbildningar. Designunderlaget visar citat märkta "Skyddsombud, BAM" och
  "Enhetschef, Ledarskap". De finns inte, så de är utelämnade. Samla in när du
  hållit de kurserna. **Prioritera ledarskap**: det är enda området med mätbar
  sökefterfrågan, och det har noll omdömen att visa.
- [ ] **Leta rätt på utvärderingen från den tredje Excel-utbildningen.** Patrik
  har hållit tre Excel-kurser: två små grupper (de som ligger på `case.html` med
  sex respektive fem svar) och en med 15–20 deltagare. Den sista saknar
  utvärdering på sajten och kanske är sparad någon annanstans. Den vore värdefull
  av två skäl: den visar att ni klarar stora grupper, och den skulle mer än
  fördubbla underlaget bakom betyget 4,8.
- [ ] **Kontrollera att kursnamnet "Excel för administratörer" sitter på rätt
  kurs.** Det sattes 2026-08-13 på kurs 02, alltså den lilla gruppen med fem
  svar. Under samtalet visade det sig att namnet möjligen hör till 15–20-kursen i
  stället. Står på tre ställen: `case.html`, startsidan och Excel-sidan.

**Teknik**

- [ ] **Räkna förfrågningar.** `tack.html` finns, men formuläret öppnar en
  mailto och kan därför inte skicka besökaren dit automatiskt. Vill du mäta
  antalet förfrågningar behövs en riktig formulär-backend (Formspree har en
  gratisnivå) som redirectar till `/tack.html` efter skickat formulär.
- [x] Kolla `lasning.html`-visningsmönstret igen. Gjort 2026-08-13: mönstret
  håller i sig. Sidan är fortfarande mest visad (30 visningar på 28 dagar) och
  fortfarande på akademiska bok-sökningar, inte på kurser. Position 36 betyder
  att den knappt syns. Se "SEO-läget" nedan.
- [x] Begär omindexering i Search Console när redesignen är pushad. Behövs inte
  längre: URL-inspektionen 2026-10-28 visar att Google crawlat om
  excel- och ledarskapssidan 2026-10-14/15, efter ändringarna. Status PASS.

## Excel-hypotesen 2026-08-15

**Mätning, 90 dagar.** Excelsidan får 7 visningar på position 16,4. Ledarskapssidan
får 86 visningar på position 20,4. Excelsidan ligger alltså **bättre** och får
ändå tolv gånger färre visningar. Eftersom visningar är ungefär antal sökningar
gånger sannolikheten att synas, betyder en bättre position med färre visningar
att det finns färre sökningar. "excelutbildning umeå" förekommer inte en enda
gång i frågedatat på 90 dagar.

**Hypotesen som testas:** sidan använde `excel-utbildning` med bindestreck 24
gånger och den hopskrivna formen `excelutbildning` noll gånger. Ledarskapssidan,
den enda som rankar för sin målfras, skrev `ledarskapsutbildning` ihop 19 gånger.
Svenska sammansättningar är olika tokens för Google.

**Åtgärdat 2026-08-15:** Excelsidan lagd om till hopskriven form i title, h1,
meta, ingress, brödtext, FAQ och all strukturerad data. `excelkurs` tillagt som
andra sökform, bland annat i en ny FAQ om skillnaden mot en färdig kurs.
Ankartexten i de två Excel-artiklarnas avslutning ändrad till "excelutbildning i
Umeå", och januariartikeln fick en riktig länk till landningssidan, den hade
frasen som ren text utan länk.

**BAM-sidan lämnas medvetet med bindestreck som kontrollgrupp.** Om Excelsidan
rör sig och BAM står stilla är det ett starkare belägg än om båda ändras samtidigt.
⚠️ **2026-09-10:** bindestrecksformen är fortfarande orörd, men sidan fick nytt
innehåll (BAM-handledarskapet) den dagen. Hypotesen går att läsa av, men "BAM stod
stilla" är inte längre ett rent utfall.

- [x] **BAM-handledarskapet publicerat. Gjort 2026-09-10.** Ligger på `om-oss.html`,
  i startsidans FAQ och på `bam-utbildning-umea.html`. Det sista togs på beslut av
  Patrik trots kontrollgruppsfrysningen; sökordsformen är orörd, men sidan har fått
  nytt innehåll. Se varningen i `HANDOFF.md` innan avläsningen tolkas.
- [ ] **Läs av om sex veckor, alltså efter 2026-09-26.** Mät visningar och
  position för `excel-utbildning-umea.html` på 90 dagar och jämför med 7
  visningar / position 16,4. Rör sig ingenting är hypotesen fel och orsaken är
  sökvolym, inte formulering.
  ⚠️ **2026-12-29:** Excelsidan fick ett nytt avsnitt ("Från rörig fil till färdig rapport", `#fore-efter`)
  och en ny länk från startsidan. Title, h1, meta, adress och FAQ är orörda, men en rörelse efter det
  datumet kan bero på innehållet och inte på sökordsformen.
- [x] **Gjort 2026-08-20, bockad 2026-10-06** (stod kvar som öppen trots att
  resultatet låg i `HANDOFF.md`): `excelkurs umeå` 10–100 sökningar/månad, samma
  som `ledarskapsutbildning umeå`; `excelutbildning` 0–10. Ordet är alltså `kurs`,
  inte `utbildning`. Ursprunglig punkt:
  **Mät den verkliga volymen i Google Keyword Planner** (gratis med ett Google
  Ads-konto, kräver ingen annonsering). Search Console visar bara sökningar där
  sajten redan syns, så frånvaro i GSC bevisar inte frånvaro av volym. Det här är
  enda sättet att få veta om "excelutbildning umeå" har 10 eller 500 sökningar i
  månaden, och därmed om Excel är värt mer arbete alls.
- [ ] `[P0]` **Fyll Google Business Profile.** För "i umeå"-sökningar ligger de
  lokala kartträffarna ovanför de organiska. Kontrollerat publikt 2026-10-28:
  profilen "Centrum för organisationsutveckling" finns (Utbildningscenter,
  serviceområde, inlägg 16 sep), men har **0 omdömen och inga foton**. Gör i
  ägarkontot (inte ABF-kontot): foton, tjänst per kurs med länk till
  landningssidan, kategori Företagsutbildning, serviceområde Umeå.
- [ ] `[P0]` **Be tidigare deltagare om omdömen i profilen** (elva utvärderingar
  finns). Antal och betyg är en uttalad rankingfaktor för kartträffarna
  (support.google.com/business/answer/7091).

**Realistisk förväntan:** även en förstaplats på "excelutbildning umeå" ger
sannolikt tiotals sökningar i månaden i en stad på 90 000. Mät den sidan i
förfrågningar, aldrig i trafik. Ledarskap är där volymen finns.

## SEO-läget 2026-08-13

Mätt via `gsc`-MCP:n, 28 dagar (16 juli till 13 augusti), jämfört med
föregående 28 dagar.

- ~~**Första klicket någonsin.** 1 klick den 18 juli.~~ **Fel, rättat 2026-08-15.**
  Sajten har fått **15 klick på 90 dagar**, tolv av dem till startsidan som ligger
  på position 5,1. Klicken kom i en klunga 25 maj till 7 juni, sedan ett 7 juli
  och ett 18 juli. Orsaken till felet: **frågedimensionen anonymiserar sällsynta
  sökningar**, så summan av frågetabellen blir 0 klick även när sajten fått klick.
  Mät alltid på dimensionen sida eller datum, och på 90 dagar, inte 28.
- Visningar 78, upp från 60. CTR 1,28 %, snittposition 24,5.
- **`ledarskapsutbildning umeå` är den överlägset största frågan**: 22 visningar,
  position 21,8. Föregående period 28 visningar. Ledarskapssidan får 23
  visningar totalt. Det motbevisar den gamla slutsatsen att huvudnyckelorden
  saknar sökvolym: volymen finns, vi ligger bara på sida tre.
- `excel utbildning umeå` och `bam utbildning umeå` ger fortfarande i princip
  ingenting. Excel-sidan syns inte alls i frågedatat.
- `lasning.html` är mest visad (30) men på bok- och forskningsfrågor, position
  36. Den drar fel trafik och konverterar inte.
- `/ai/` får 10 visningar, position 13. Det är buildapp-sidan som ligger nästlad
  under domänen.

**Slutsats:** ledarskap är den enda ingång som har mätbar efterfrågan just nu.
Om något ska prioriteras i innehåll och backlinks är det den, inte Excel.

- [ ] Överväg att flytta tyngdpunkten mot ledarskap i artikelserien och i
  backlink-arbetet. Två av de fyra oskrivna Excel-artiklarna kan bytas mot
  ledarskapsämnen. **2026-12-23:** bytet är inte längre möjligt, alla fyra Excel-artiklar är
  skrivna (tre publicerade, HR kommer 2027-01-27). Kvar att besluta: ämnen efter
  februari 2027 och vilken sida länkarbetet ska peka på.
- [x] **Död URL rättad 2026-08-13.** `/2025/05/23/excel-funktioner-som-sparar-tid.html`
  låg indexerad och svarade 404, med visningar på position 10. Artikeln hade fått
  ett nytt datum i frontmattern, vilket flyttade permalänken till `/2026/01/26/`.
  Den gamla adressen är nu en canonical plus meta refresh mot den nya. Läxa:
  ändra aldrig `date:` i en publicerad artikel utan att lägga en vidarebefordran
  på den gamla adressen.

## Nyckelord att sikta på

**Primära:** excelutbildning umeå, excel kurs umeå, bam utbildning umeå,
ledarskapsutbildning umeå.

**Sekundära:** excelkurs företag, arbetsmiljöutbildning umeå, ledarskapskurs umeå,
organisationsutveckling umeå.

**Long-tail:** verksamhetsanpassad excelutbildning, bam utbildning för chefer och
skyddsombud, psykologiskt ledarskap utbildning.

## Realistisk tidsplan

1 till 3 månader för ordentlig indexering, 3 till 6 månader innan lokal ranking
börjar, 6 till 12 månader innan lokala sökningar kan vinnas.

## Granskning 2026-09-16

Fynd från cockpitens granskningskolumner (Lighthouse mobil, W3C, UX-skript, headers, TLS, OWASP). Mätvärdena står under `## Audits` i CONTEXT.md.

- [ ] `[P2]` Search Console: sex sitemap-URL:er är inte indexerade, tre är okända för Google trots sitemapen. Begär indexering för hand i URL-inspektionen (API:t kan inte): 2026-08-20 ai-och-copilot-i-excel, 2026-07-06 ar-bam-obligatoriskt, 2026-06-14 vanliga-excel-misstag, 2026-04-27 vad-ingar-i-bam-utbildning, 2026-03-30 konflikthantering-for-chefer, integritetspolicy. Övriga icke-indexerade i rapporten är avsiktliga: /ai/ 404, http-omdirigering, index.html med canonical, noindex på cv och tack, gamla artikeldatum.

## UX-audit 2026-09-24

Från aifabriken `tools/audit-run.mjs ux` (skripthalvan av skillen ux-audit, mobil, hemsidan, utan --interact). Warn, inte fail: allt nedan klarar WCAG 2.5.8, men UX-ribban är 44 px.

- [ ] `[P3]` orgutveckling.se: cirka 20 tryckytor under 44 px, bland annat logotypen "ORG/UTVECKLING" 24 px, "Öppna meny" 32 px, "Stäng meny" 28 px, "Läs alla utvärderingar →" 27 px. Designbeslut, därför inte rättat automatiskt.
- [ ] `[P3]` orgutveckling.se: fyra knappar i primärstil synliga samtidigt (Von Restorff). Välj en primär handling per vy.

## Granskning 2026-10-06

Fynd från den automatiska sviten (aifabriken `tools/audit-suite.ts`: headers, npm audit, secrets, Actions, markup, axe). Mätvärdena står som `(automated)`-rader under `## Audits` i CONTEXT.md.

- [x] `[P3]` Markup: en `<link>` i `<head>` behåller `as`-attributet efter att `rel` bytts från `preload` till `stylesheet` (html-validate `attribute-misuse`, renderad DOM, `head > link:nth-child(11)`). **Gjort 2026-10-06 på grenen `batch/2026-10-06`:** typsnitten laddas med en vanlig `<link rel="stylesheet">` på alla 16 sidmallar. Grenen ligger i `main` och är live sedan 2026-10-07; kolumnen är inte omkörd.
- [x] `[P3]` Headers: CSP:n har `script-src 'self' 'unsafe-inline'`, vilket sviten underkänner. **Repodelen gjord 2026-10-06 på grenen `batch/2026-10-06`:** inga inline-skript eller inline-hanterare finns kvar (`onclick` bundet i `site.js`, `cv.html`-skriptet flyttat till `cv.js`), vaktat av `check_csp.py`. **Kvar för Patrik, säkert nu när grenen är mergad och live (2026-10-07):** ta bort `'unsafe-inline'` ur `script-src` i zonens Transform Rule "Security headers". Kontrollera konsolen på en sida efteråt: Cloudflare kan själv injicera inline-skript (t.ex. e-postskyddet under `/cdn-cgi/l/`), och det är inte testat här. Regeländringen fick inte göras före mergen (mobilmenyn hade dött på den publicerade sajten); det hindret är borta sedan 2026-10-07. **Gjort 2026-10-28 via API:** `'unsafe-inline'` borta ur `script-src` (kvar i `style-src`). Verifierat i Chromium mot produktion: 7 sidor, 0 CSP-fel, beacon laddar, mobilmenyn öppnar, mejllänken i `cv.html` byggs. Inga Cloudflare-injicerade inline-skript i svaren.

## Från tillvaxt 2026-10-28

Underlag: `C:\dev\tillvaxt\docs\research\seo-och-ai-synlighet.md` och veckorapporterna i `C:\dev\tillvaxt\rapporter\orgutveckling\`. Läget i Cloudflare samma dag: AI-botar välkomna (ingen blockering, robots.txt ordagrant repots).

- [x] `[P1]` Korta titlarna till högst cirka 60 tecken. 13 av 22 sitemap-sidor är längre: alla artiklar (82 till 126 tecken), samt `bam-utbildning-umea.html` 69, `om-oss.html` 67, `kontakt.html` 67. Google kapar resten. **Gjort 2026-10-28 (`21480d6`):** layoutsuffixet borta, valfritt `seo_title` i artikelfrontmatter. Kvar över 60: `excel-utbildning-umea.html` 62 (godtaget) och `bam-utbildning-umea.html` 69, medvetet orörd som kontrollgrupp för sökordshypotesen.
- [ ] `[P1]` Bing Webmaster Tools: importera från Search Console och skicka sitemap. Bing Places: importera från företagsprofilen. Bing matar Copilot, DuckDuckGo och en del av ChatGPT search.
- [ ] `[P1]` Be tre lokala parter om en länk: studieförbund, Prevent (listar de BAM-handledare? overifierat), kunder i `case.html`.
- [x] `[P2]` IndexNow: nyckelfil i reporoten och ett POST-anrop efter deploy (Bing och Yandex, inte Google). **Gjort 2026-11-18:** `af9ecb8c2d1b048e34d603edab69413a.txt` i reporoten, `.github/workflows/indexnow.yml` skickar sitemapens URL:er efter varje lyckat Pages-bygge (`page_build`), svar se HANDOFF.
- [ ] `[P2]` Nationell guidesida för `excelkurs online` / `grundkurs i excel` (1 000 till 10 000 sök/mån, Keyword Planner 2026-08-20).
- [ ] `[P2]` "Svara först": första stycket på varje landningssida säger vem, vad, var, format och pris. Artiklar får siffror och källor (GEO-studien, arXiv 2311.09735).
- [x] (rättad 2026-10-30) `[P3]` Ta bort `AggregateRating` från `LocalBusiness` i `index.html`: Google visar aldrig egna omdömen om det egna företaget som stjärnor.
- [x] (rättad 2026-10-30) `[P3]` Korta meta description på `om-oss.html` (187) och tre artiklar (166 till 177 tecken).

## Kvotbatch 2026-12-23

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/kvot-elwyndaz.github.io/` (`anchor.js`, `lists.js`).

- [x] `[P3]` Stegrubrikerna i `systematisk-oversikt.html` landade 43 px under sidhuvudet. **Gjort 2026-12-23 (`ffe90e5`):** regeln `.manual h2{scroll-margin-top:16px}` borttagen i uppsatsrepots `verktyg/bygg_manual.py` och sidan genererad om; diffen är bara regeln och `?v=`. **Evidens:** `anchor.js` klickar alla 16 stegrubriker vid 393 och 1280 px: live före 43 px (32 av 32 över gränsen 35), lokalt bygge efter 27 px (32 av 32).
- [x] `[P2]` Punktlistor inuti numrerade listor fick listans nummer: i manualens steg 5 stod databaserna som 02–06 och "Studieregister", som är punkt 2, som 07. Orsak: `.prose ol li` träffade också punkterna i en `ul` inuti en `ol`. **Gjort 2026-12-23:** `ol>li` och `ul>li` i `style.css`, `style.css?v=2026-12-23` på 17 sidor plus poddmallen. **Evidens:** `lists.js` läser det ritade tecknet på varje listpunkt på manualen och två artiklar i båda bredderna: 138 av 494 fel live före (alla i manualen), 0 av 494 efter. Skärmbilder vid 393 och 1280 px granskade.
- Kontroller: `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 29 sidor x 4 bredder 0 overflow. Bygge med framtida artiklar: 1 195 interna länkar och ankare, 0 brutna, all JSON-LD giltig; artikeln som publiceras 2026-12-30 har en extern länk, HTTP 200.

## Kvotbatch 2026-12-23, sidfoten (från video-repots backlog)

- [x] `[P3]` Förstorad text (200 %) bröt sidfotens ord mitt i ("UTBILDNINGAR" två bokstäver per rad vid 390 px) på alla sidor med sajtens sidfot, även `/video/`. Spalterna låg kvar bredvid varandra hur stor texten än blev. **Gjort 2026-12-23:** `.footer-inner` är en container och två `@container`-regler i em ger två spalter under 40em och en under 17em, `style.css?v=2026-12-23b`. **Evidens:** Playwright (Chromium, WebKit): 0 brutna ord vid 200 % i 390, 780, 800, 1000 och 1280 px, före 1 till 12 (utom 780, som var rätt). Firefox 157.0 med riktig textzoom 200 % (800 px brett): fyra spalter live, två efter. Normal text: 16 sidfotsbilder (startsidan och `/video/`, åtta bredder 320 till 1280 px) byte-identiska före och efter.
- Kvar: 320 px med 200 % text är fortfarande 18 px bredare än skärmen (32 före).

## Kvotbatch 2, 2026-12-23

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/kvot2-elwyndaz.github.io/` (`beacon.js`, `fact.js`, `pix.js`, `preload.js`, `ab.js`, `live.js`).

Godkända förslag (Patrik 2026-12-02):

- [x] `ec32df34b6aecf9f` Varför sidvisningarna stod på 0. **Avklarat 2026-12-23, ingen ändring behövdes:** CSP:n blockerar inget. Mätskriptet skickar till `/cdn-cgi/rum` på egen domän och får 204 i Chromium, Firefox och WebKit, 0 CSP-fel. Nollan 2026-11-02 var Cloudflares sampling: samma rapport listade 40 visningar per sida, och de följande veckorna gav 38, 16, 13, 510 (samplad), 22, 210 och 7.
- [x] `8e61409eebba5eb7` Förifyllt ämne och kopierbar förfrågan. **Redan byggt 2026-11-24 (`769526c`).** Kontrollerat live 2026-12-23: `kontakt.html?amne=excel` markerar Excel i tre motorer, och knapparna "Begär förslag och pris" på alla tre landningssidorna länkar med ämne.

Fynd ur skärmbildsgranskningen och mätningarna, alla rättade i `d99ff4c` (`style.css?v=2026-12-23c`):

- [x] `[P3]` "100 %" stod 24 px till höger om "4,8" i siffrorna på startsidan och Utvärderingar i mobil: `.fact-row.stor .fact-cell` vann över mobilregeln. **Evidens:** `fact.js`, 5 sidor x 3 bredder x 3 motorer: 18 av 45 fel före, 0 efter.
- [x] `[P2]` Menyknappen (38x32 px) och stängknappen (28x40 px) var små att träffa på mobil. Nu 44x44 px med oförändrat utseende. **Evidens:** `pix.js`, 48 sidpar i tre motorer pixelidentiska före och efter knappändringen och förladdningen.
- [x] `[P2]` Ledtexten i förfrågningsformulärets fält hade kontrast 2,24 (krav 4,5). Nu `--dampad`, 4,92. axe mäter inte ledtext, därför missat tidigare.
- [x] `[P3]` Listan "Vi anpassar upplägget efter era behov" på Excelsidan saknade punkter och såg ut som löptext. Nu sajtens vanliga listform (`.prose`), samma text.
- [x] `[P2]` Rubriktypsnittet kom sent på långsam mobil, så rubrikerna bytte utseende långt efter att sidan visats. Det förladdas nu. **Evidens:** `ab.js` live, 150 ms, 1,6 Mbit/s, 4x CPU, median av 9 med och utan: rubriktypsnittet klart 1,41 s mot 2,72 s på startsidan, 1,29 mot 2,70 på Excelsidan, 1,38 mot 1,92 på Kontakt; alla typsnitt klara cirka 0,5 s tidigare. Pris: första bilden 8 till 68 ms senare, och Lighthouse simulerade poäng är lägre på startsidan (86 i median av 5, före 99, 99 och 84).
- Live efter deploy: `live.js`, 31 adresser x 3 motorer vid 393 px (också `/video/`, `/forskning/` och `/konflikt/`, som delar `style.css`): 0 fel. `check_faq.py` 0 avvikelser, `check_csp.py` 0 av 30, `check_layout.js` 29 sidor x 4 bredder 0 overflow.

Kvar:

- [x] `[P1]` "Föreläsaren 4,7" (startsidan, Utvärderingar, Om oss) stämde inte med underlaget på `case.html`: 4,5 från sex svar och 4,7 från fem ger 4,6 vägt. **Gjort 2026-12-29 (`006163a`):** 4,6 på alla tre sidorna, med antalet svar bredvid. Se "Före och efter 2026-12-29".
- [ ] `[P2]` `[needs-Patrik]` Finns originalsvaren kvar? Fem svar i heltal kan inte ge ledarbetyget 4,7 för den andra kursen (4,6 eller 4,8), och för den första kursen finns ingen uppgift om frågan "skulle rekommendera". Båda går bara att avgöra med originalen.
- [ ] `[P3]` `systematisk-oversikt.html`: 116 länkar har `target` och `rel` två gånger. Syns inte för besökaren. Rättas i uppsatsrepots `verktyg/bygg_manual.py`, som också ska skriva `style.css?v=2026-12-23c`.
- [ ] `[P3]` `[needs-Patrik]` Domänen saknar DNSSEC, och DMARC står på `p=none`, så mejl med förfalskad avsändare stoppas inte. Zonändringar, DNSSEC kräver dessutom inloggning hos Strato.

## Kvotbatch 3, 2026-12-23

Genomläsning av all egen källkod och alla publicerade och köade artiklar. Inte läst rad för rad: `podcast.html` och dess källista, `systematisk-oversikt.html` (genererade). Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/kvot3-elwyndaz.github.io/`.

- [x] `[P1]` Excelsidan visade ett påhittat deltagarcitat: "Vi arbetade i våra egna filer hela dagen. Jag använde allt redan dagen efter.", "Deltagare, Excel avancerad, Betyg 5/5". **Borttaget (`a6b16fd`).** **Evidens:** citatet finns ordagrant i designkompen (`Webbanalys och strategi/Redesign orgutveckling.dc.html`), kom in med redesignen 2026-08-13 (`e0d9f55`), finns inte i utvärderingarna på `case.html` före eller efter den, och ingen kurs hette "Excel avancerad". Samtidigt fick citatet om kortkommandon tillbaka sina ord "och användas", så det är ordagrant.
- [x] `[P2]` Kontrollcellen i "Excel för ekonomer" sa OK trots ett öres skillnad, tvärtemot texten. **Gjort (`c08d3d8`):** gränsen är 0,005. **Evidens:** svensk Excel: 1000,01 mot 1000 ger OK med `<0,01` och STÄMMER INTE med `<0,005`; samma räkning på 19 999 heltal missade ett öre 5 582 gånger före, 0 efter.
- [x] `[P2]` "Skicka förfrågan" såg ut att inte göra något utan e-postklient: rutan med utkastet öppnades utanför skärmen (951 px ned på en 852 px hög mobilskärm när knappen står nära nederkanten) och fokus låg kvar på knappen. **Gjort (`e5e5b63`):** rutan rullas i bild och texten får fokus, `site.js?v=2026-12-23`. **Evidens:** live i Chromium och Firefox vid 393 och 1280 px. WebKit för Windows lämnar sidan vid mailto och gick inte att mäta.
- [x] `[P3]` Utskrift av startsidan från en dator gav tomma ytor: alla 7 sektioner man inte scrollat till var genomskinliga. **Gjort (`e5e5b63`):** `style.css?v=2026-12-23d`. **Evidens:** 7 av 7 dolda före i tre motorer, 0 efter i Chromium och Firefox, PDF granskad. `check_layout.js` vaktar utskriften och förfrågningsrutan och faller på båda med den gamla koden.
- [x] `[P2]` IndexNow fick aldrig veta när veckobygget publicerade en artikel. **Evidens före:** veckobyggena 2026-12-09 och 2026-12-16 följdes av ett Pages-bygge men ingen IndexNow-körning. **Gjort (`6a41124`):** `veckobygge.yml` väntar in bygget och startar IndexNow. Skriptet kört mot en låtsas-`gh`: rätt vid klart bygge, misslyckat bygge, nätfel och tidsgräns.
- [ ] `[P2]` Bekräfta den riktiga körningen av ovanstående: efter nästa Veckobygge ska `gh run list` visa IndexNow med händelsen `workflow_dispatch`. Kunde inte startas för hand 2026-12-23 (gh var inloggad på ett konto utan rättigheter till repot, 403).
- [x] `[P3]` Sitemapen angav 2026-08-12 som senaste ändring för nästan alla statiska sidor, också Kunskap som får en ny artikel i månaden. **Gjort (`e5ac82c`):** inga handskrivna datum, `/artiklar/` följer senaste artikeln. Evidens: 25 adresser i bygget, 13 datum live.
- [x] `[P3]` BAM/SAM-artikeln sa att båda förkortningarna börjar på "A". **Gjort (`ecd16d0`):** de slutar på "AM".
- [x] `[P2]` (rättad 2026-12-29, `006163a`: varje siffra säger hur många svar den bygger på) "100 % skulle rekommendera, från elva utvärderingar" (Utbildningar, Utvärderingar): i underlaget på `case.html` finns frågan bara för den andra kursen, med fem ja av fem. För den första kursens sex svar finns ingen uppgift. Hör ihop med punkten om 4,7 ovan. Helhetsbetyget 4,8 redovisas också bara för den första kursen.
- [ ] `[P3]` `[needs-Patrik]` Sidorna säger emot varandra: startsidan "i egna lokaler i Umeå" mot Excelsidan "på annan lokal"; Excelsidan "1–2 dagar" mot "Halvdag eller heldagar".
- [ ] `[P3]` `[needs-Patrik]` Integritetspolicyn nämner Cloudflare för leverans men inte att mejl till `kontakt@` går via Cloudflare Email Routing till en brevlåda hos en annan leverantör. Den leverantören bör stå med.
- [ ] `[P3]` Veckobygget startar 7 till 24 timmar efter schemat (sju körningar). En udda minut i stället för hel timme kan hjälpa, obekräftat.

## Kvotbatch 4, 2026-12-23

Sajten använd som en besökare: meny, filter, artikel, förfrågan, med omladdning och bakåt mitt i, låg skärm, 200 % zoom (640x360) och utskrift, i Chromium, Firefox och WebKit. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/kvot4-elwyndaz.github.io/` (`walk.js`, `menu.js`, `hid.js`, `reload.js`).

- [x] `[P2]` Mobilmenyn gick inte att rulla. På en liggande telefon (667x375) och vid 200 % zoom låg "Kontakt" och "Begär förslag" nedanför skärmkanten, vid 320x480 "Begär förslag", utan sätt att nå dem med finger eller mus. **Gjort (`280e2f3`):** menyn rullar när den inte får plats, `style.css?v=2026-12-23e`. **Evidens:** `walk.js` och `menu.js`, tre motorer: före utanför skärmen utan rullning, efter nås och öppnas knappen i 640x360, 667x375 och 320x480. Skärmbilder vid 667 och 393 px granskade.
- [x] `[P2]` Ämne och format föll tyst bort ur förfrågan när besökaren lämnade Kontakt och backade: webbläsaren fyllde i texten igen men inte knapparna. **Gjort (`7d119f9`):** valen speglas i ett dolt textfält som webbläsaren återställer med resten, `site.js?v=2026-12-23b`. Sajten lagrar fortfarande ingenting själv. **Evidens:** `walk.js` med Excel, Vet inte än och Distans valda: bara Excel (förvalet) kvar efter bakåt före, alla tre efter, i tre motorer. `<input type="hidden">` räcker inte, Chromium återställer det inte (`hid.js`).
- [x] `[P3]` Ingen kontroll i repot vaktade förfrågans text, filtren eller menyns fokus. **Gjort (`582e0ad`):** `check_layout.js` jämför hela utkastet, räknar raderna för varje filter på fyra sidor och kontrollerar öppen och stängd meny. Den faller när en utkastsrad, filtervillkoret, `inert` eller Escape tas bort ur `site.js`.
- [ ] `[P3]` `[needs-Patrik]` Laddas Kontakt om mitt i ifyllandet töms alla fält i Chrome, Edge och WebKit (`reload.js`); Firefox behåller dem. Att rädda texten kräver lagring i webbläsaren, som integritetspolicyn säger att sajten inte använder, eller en varningsruta före omladdning.

## Round 5 review, 2026-12-23

Oberoende granskning av dagens ändringar (`b452c07` till `0e4c91c`), gammalt och nytt bygge körda bredvid varandra. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/kvot5-elwyndaz.github.io/` (`cmp.js`, `form.js`, `nav.js`, `live.js`, `vecko.sh`).

- [x] `[P2]` Veckobygget kunde utebli, och med det artikeln, om en enda avläsning av Pages-status misslyckades: dagens ändring (`6a41124`) läste status före beställningen och avbröt vid fel. **Gjort:** läsfelet stoppar inte längre beställningen. **Evidens:** `vecko.sh` kör skriptet ur filen mot en låtsas-`gh` med fel på första avläsningen: 0 beställda byggen före, 1 efter; utan fel och med fel senare är det oförändrat 1. Känt pris: går just den avläsningen fel kan IndexNow pingas innan det nya bygget är klart.
- Genomgånget utan fynd: 20 sidor vid 393 och 1280 px skiljer sig bara där dagens ändringar avsåg det (`cmp.js`), rubriktypsnittet hämtas en gång. Formuläret i tre motorer: bakåt, omladdning, avvalt förval, ny länk med annat ämne och skick med Enter ger rätt val. Mobilmenyn i tre storlekar. PDF-utskrift av fem sidor har lika många sidor som förut. Live är samma version som `main` på tio adresser, 0 konsolfel.

## Målväljaren 2026-12-29

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska2-elwyndaz.github.io/` (`shot.js`).

- [x] `[P2]` Sajten frågar vad deltagarna ska kunna efteråt men hjälpte inte besökaren att svara eller att se vilken utbildning som passar. **Gjort 2026-12-29:** startsidan har åtta mål att kryssa i, en ruta med de utbildningar som passar (längd och plats ur registret) och en knapp till förfrågan med ämnen och mål ifyllda. Organisationsutveckling visas utan länk i rutan: den har ingen egen sida, och registrets länk till formuläret hade tappat målen. **Evidens:** `shot.js` mot lokalt bygge, 74 kontroller i Chromium, Firefox och WebKit vid 393 och 1280 px: hela flödet med tangentbord (WebKit: kryssrutan med klick när Tab inte når den), bakåt och framåt, egen och tömd text kvar efter bakåt, okänt ämne, HTML som text, 320 px och 200 % text utan överflöd, axe 0 fel på startsidan och Kontakt. Enda felen var nekade anslutningar från testservern, på olika filer varje gång. `check_layout.js` vaktar flödet och faller när `getAll('amne')` byts till ett enda värde. Skärmbilder granskade.
- Känt pris: laddas `site.js` 0,4 s sent på mobil skjuts innehållet under hero ned när sektionen visas (CLS 0,07 vid 393x852, 0 vid 1280 och 1440 px; gränsen är 0,1).
- [ ] `[P3]` `[needs-Patrik]` Läs de åtta måltexterna. De bygger på formuleringar som redan finns på sajten, urvalet är smaksak.
- [ ] `[P3]` `[needs-triage]` Jämförelse av de fyra programmen sida vid sida på Utbildningar: för vem, längd, form, plats och förberedelser. Registret visar redan det mesta.
- [ ] `[P3]` `[needs-triage]` Klickbara målförslag under målfältet på Kontakt, för den som går dit direkt utan att ha sett startsidans väljare.
- [x] `[P3]` En utskriftsvänlig sammanfattning per utbildning som en chef kan skicka vidare internt. **Gjort 2026-12-30**, se "Underlag till chefen, 2026-12-30".

## Målväljaren provad, 2026-12-29

Oberoende prov av `5c3ad6b` i Chromium, Firefox och WebKit vid 393 och 1280 px, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska2-prov-elwyndaz.github.io/` (`probe.js`, `shot.js`). De tre felen vaktas av `check_layout.js`, som föll på alla tre med den gamla koden.

- [x] `[P2]` På mobil hände inget synligt när man kryssade ett mål: svaret låg 879 px ned på en 852 px hög skärm, även med listan högst upp. **Gjort:** raden visar "Excel passar, se rutan nedanför" direkt vid krysset när sidan är en spalt (under 1 000 px). Datorvyn är oförändrad.
- [x] `[P2]` De ifyllda målen var avklippta på Kontakt: fältet var 96 px högt och åtta mål 344 px på mobil, 200 px på dator. **Gjort:** fältet växer med texten (`field-sizing:content`). Äldre webbläsare behåller 96 px och kan rulla.
- [x] `[P3]` "Skicka förfrågan" gjorde inget om en länk med `?mal=` kapades mitt i en emoji vid 1 000 tecken. Kan bara hända med en egenskriven länk. **Gjort:** det halva tecknet tas bort.
- Genomgånget utan fynd: länken `/#utbildningar` landar rätt också när `site.js` är 0,6 s sen, åtta mål och fyra ämnen följer med, axe 0 fel på startsidan vid 320, 393, 1000 och 1280 px, 200 % text utan överflöd. Diffen innehåller inget nytt beroende, inget externt anrop och ingen ändring av CSP eller arbetsflöden.
- Kvar: laddas startsidan om töms kryssen i Chromium och WebKit, Firefox behåller dem. Samma orsak och beslut som formulärets omladdning (Kvotbatch 4).

## Vem ni möter, 2026-12-29

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska5-elwyndaz.github.io/` (`shot.js`, `fore200.js`).

- [x] `[P2]` Startsidan sa aldrig vem som håller utbildningarna, och på Excel och Ledarskap stod varken namn eller telefonnummer i innehållet. **Gjort 2026-12-29:** startsidan har sektionen "Vem ni möter" efter utbildningarna (porträtt, namn, två meningar och tre faktarader från Om oss, telefon), och förfrågningsrutan på Kontakt, Excel och Ledarskap börjar med porträtt och namn som länkar till Om oss. Excel och Ledarskap fick också telefonnumret i rutan. `style.css?v=2026-12-29c`. **Evidens:** `shot.js` mot lokalt bygge i Chromium, Firefox och WebKit vid 320, 393 och 1280 px: porträttet laddas, 0 konsolfel, ingen sida bredare än skärmen, länkarna minst 44 px höga, rutan ryms med knappen vid 1280x720. Axe 0 fel på de fyra sidorna, layoutförskjutningen högst 0,0005 högre än före. Syns utan `site.js` och i utskrift. `check_layout.js` vaktar porträtt, telefonlänk och ordagrann text, och faller när en faktarad eller telefonlänken ändras. Skärmbilder granskade.
- [x] `[P3]` Porträttet på Om oss var utdraget på höjden: 353x707 px på mobil och 520x707 px på dator, fast stilmallen säger 4:5. Bildens `height`-attribut vann. **Gjort:** `height:auto` på `.portrait`, nu 353x441 och 520x650 px (`fore200.js`).
- Känt sedan tidigare, oförändrat: vid 200 % text är Kontakt 29 px för bred på 393 px skärm och 102 px på 320 px, startsidan, Excel och Ledarskap 21 px på 320 px. Samma mått före och efter, inget av det nya sticker ut.
- [ ] `[P3]` `[needs-Patrik]` Ska BAM-sidan få samma personrad? Prevent-diplomet väger tyngst där, men sidan är kontrollgrupp för sökordstestet.
- [x] `[P3]` (gjort 2026-12-29, `006163a`, med antal svar per siffra) Skriva ut bredvid startsidans betyg att de bygger på elva svar från två Excelutbildningar, med länk till kritiken. Först när siffrorna är kontrollerade (Kvotbatch 2 och 3).
- [ ] `[P3]` `[needs-triage]` Visa på startsidan vad som händer efter en förfrågan (svar inom en arbetsdag, förslag med pris, datum tillsammans). Står i dag bara på Kontakt och Tack, och överlappar delvis "Hur vi arbetar".
- De två andra idéerna från jämförelsen, utskriftsvänlig sammanfattning per utbildning och programmen sida vid sida, står redan under "Målväljaren 2026-12-29".

## Vem ni möter provad, 2026-12-29

Oberoende prov av `f68bc32` i Chromium och WebKit, 320 till 1280 px, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska5-prov-elwyndaz.github.io/` (`probe.js`, `p3.js`).

- [x] `[P2]` Telefonnumret i förfrågningsrutan på Kontakt, Excel och Ledarskap var svårt att träffa med tummen (93x18 px) och såg inte ut som en länk. Uppgiften ovan att länkarna är minst 44 px gällde inte den raden. På Kontakt fanns felet redan före `f68bc32`. **Gjort:** `.ask-row a` är 45 px hög och understruken, även LinkedIn-raden, `style.css?v=2026-12-29d`. **Evidens:** `check_layout.js` föll på alla tre sidorna före och går igenom efter; `p3.js` ger 45 px i båda motorerna.
- Genomgånget utan fynd: ingen sida bredare än skärmen vid åtta storlekar, porträttet laddas, fokus rullas i bild, axe 0 fel på de fyra sidorna, ifyllt formulär står kvar efter klick på personraden och bakåt, sektionen syns utan `site.js`. Diffen innehåller inget nytt beroende, inget externt anrop och ingen ändring av CSP eller arbetsflöden.
- Känt: på Kontakt är rutan cirka 610 px hög, så på en låg datorskärm (under cirka 710 px) syns mejladressen längst ned i den först när man rullat förbi formuläret.

## Före och efter 2026-12-29

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska7-elwyndaz.github.io/` (`shot.js`, `excel.py`, `mut.sh`).

- [x] `[P2]` Sajten lovar "Vi arbetar i era egna filer", men ingen sida visade vad det betyder. **Gjort 2026-12-29 (`703c56b`):** Excelsidan har avsnittet "Från rörig fil till färdig rapport" med tre steg: filen som den ser ut (summan 2 725 kr för låg), städad, och sammanställd per avdelning. Länk dit från startsidans svarta block, och en länk vidare till förfrågan med ämne och mål ifyllda. `style.css?v=2026-12-29e`, `site.js?v=2026-12-29c`. **Evidens:** exemplet kört i svensk Excel 16: de tre beloppen och "2026-03-05 (to)" blir text, SUMMA ger 6 075 före och 8 800 efter, SUMMA.OMF 4 865, 3 115 och 820, en rad direkt under tabellen kommer med, pivottabellen ändras först vid uppdatering. `shot.js` lokalt och live, 72 sidladdningar i Chromium, Firefox och WebKit vid 320, 393, 820 och 1280 px: 0 fel (bredd, tangentbord, konsol, axe i Chromium på startsidan och Excelsidan). PDF, kontrastläge och 200 % text granskade på skärmbild. `check_layout.js` vaktar stegen, siffrorna, länken, utskriften och läget utan skript, och föll på alla fem avsiktliga fel.
- [x] `[P1]` Betygen visade mer än underlaget bar. **Gjort 2026-12-29 (`006163a`):** föreläsaren 4,6 i stället för 4,7, antal svar bredvid varje siffra på startsidan, Utvärderingar, Om oss och Utbildningar, och strukturerad data säger sex svar i stället för elva. Sökresultatets korta "Snittbetyg 4,8 av 5" på startsidan och Excelsidan är orört.
- [ ] `[P3]` `[needs-Patrik]` Liknar exemplet (utlägg per avdelning på en kommunal arbetsplats) filerna deltagarna brukar ha med sig, eller passar en annan sorts fil bättre?
- [ ] `[P3]` `[needs-triage]` "Måste vi gå BAM?" som en kort väljare i den befintliga artikeln: roll, avtal och bransch ger vad som gäller, med länk till reglerna. Varje svar kräver en juridisk källa, och artikeln har redan ett påstående utan stöd (faktafynden 2026-11-18).
- [ ] `[P3]` `[needs-triage]` Kursplan dag för dag på Excel- och BAM-sidorna. Konkurrenterna har det, men bara Patrik vet vad som händer under dagen, och BAM-sidan är kontrollgrupp. Hör ihop med punkten om innehåll till listorna 01–05.
- De två andra idéerna från jämförelsen, utskriftsvänlig sammanfattning och programmen sida vid sida, står redan under "Målväljaren 2026-12-29".

## Före och efter provad, 2026-12-29

Oberoende prov av `006163a` och `703c56b` i Chromium och WebKit, sju skärmstorlekar från 320x568 till 1280x800, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska7-prov-elwyndaz.github.io/` (`probe.js`).

- [x] `[P2]` På mobil låg förklaringen under tabellen, så den som bytte steg såg inte varför summan var fel eller rätt: på en 393x660-skärm (telefon med webbläsarens fält framme) slutade den 55 till 176 px under skärmkanten. **Gjort:** i en spalt (högst 1 000 px) står förklaringen direkt under knapparna, `style.css?v=2026-12-29f`. Datorvyn är oförändrad.
- [x] `[P3]` Formeln i exemplet visades i webbläsarens eget typsnitt och bröts mitt i "Avdelning" på mobil. **Gjort:** sajtens typsnitt, och radbrytning efter semikolon.
- **Evidens:** `check_layout.js` föll på alla tre stegen och på typsnittet före, och går igenom efter. Skärmbilder vid 393 och 1280 px granskade.
- Genomgånget utan fynd: tangentbord, dubbelklick, omladdning mitt i (börjar om på steg 1), länken till förfrågan med ämne och mål, bakåt, ankaret från startsidan också när `site.js` är 1,5 s sen, utskrift och läget utan skript. Betygen går ihop med underlaget: (6 x 4,5 + 5 x 4,7) / 11 = 4,59. Diffen innehåller inget nytt beroende, inget externt anrop och ingen ändring av CSP eller arbetsflöden.

## Patriks svar 2026-12-29

Fyra av sex svar utförda. De två om Cloudflare (cacheregeln och Googles adresser i CSP:n) är besvarade med JA men väntar på hans bekräftelse i chatten, så deras punkter står kvar öppna ovan. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/svar2-elwyndaz.github.io/` (`fonts.js`, `live.js`).

- [x] `[P2]` Rubriktypsnittet var för tungt. **Gjort:** Newsreader är låst till den optiska graden för rubriker (`opsz` 72) i stället för hela axeln. **Evidens:** `fonts.js` vid 393 och 1280 px, fyra sidor: startsidan 468 till 309 KB, artikel 305 till 231 KB. Vid 1280 px bryts och ser startsidans stora rubriker ut som förut. Små rubriker är något bredare och finare i strecken, sidorna blir högst 60 px längre på mobil. Varianten helt utan `opsz`, som frågan gällde, vägde lika mycket men ritade de stora rubrikerna grövre och ändrade en radbrytning. Vinsten är cirka 160 KB, inte 195: filerna är 57 och 63 KB i dag.
- [x] `[P2]` Faktafelen i sex artiklar, kontrollerade mot källan igen. `ar-bam-obligatoriskt`: AFS 2023:1 nämner utbildning i de allmänna råden till 10 §, men inte att chef och skyddsombud ska gå tillsammans. Det är Prevents rekommendation för BAM, nu tillskriven dem med länk. `psykologisk-trygghet-i-arbetsgrupper`: 1999 års studie (51 arbetsgrupper på ett tillverkningsföretag) anges som källa till begreppet, sjukhusstudien 1996 som upptakt. `vad-kannetecknar-bra-ledarskap`: "löser problem snabbare" ersatt med lärande och prestation, som studien mätte. `lar-dig-pivottabeller-snabbt`: menyn heter "Summera data efter" i svensk skrivbords-Excel (läst ur programmet via COM) och "Summera värden efter" på webben (Microsofts hjälptext), båda står nu. `vanliga-excel-misstag`: "Merge & Center" ersatt med Sammanfoga och centrera (hjälptexten) och Centrera över kolumner (knappens namn enligt COM). `vad-ingar-i-bam-utbildning`: "4–15 deltagare" struket, Prevents sida anger ingen gruppstorlek. `last_modified_at` satt, så sitemapen visar 2026-12-29. Publiceringsdatumen är orörda, adresserna följer dem.
- [x] `[P3]` Namnet skrivs "Centrum för organisationsutveckling" överallt: text, titlar, `og:`, JSON-LD och `_config.yml`. Myndigheternas skrivregler 5.4.1: stor bokstav bara i första ordet i flerordiga namn. Företagsprofilen hos Google har samma form.
- [x] `[P3]` Kontakt säger "Bakom de fyra programmen står en person i Umeå, inte en byrå." i stället för "Ett litet bolag i Umeå", samma ord som på Om oss.
- [ ] `[P3]` `systematisk-oversikt.html` fick namnet rättat direkt i filen. `bygg_manual.py` rad 402 i uppsatsrepot skriver den gamla formen och måste rättas före nästa körning.
- [ ] `[P3]` `[needs-triage]` De andra sidorna på domänen (`/konflikt/`, `/video/`, `/forskning/`) skriver fortfarande namnet med stort O. Ligger i egna repon.
- [x] `[P3]` `psykologisk-trygghet-i-arbetsgrupper`: "Skillnaden låg inte i hur många fel som begicks" var för starkt. **Gjort 2026-12-29 (Patriks ja):** meningen säger nu att både antalet fel och hur ofta de upptäcktes och togs upp skilde sig, som sammanfattningen av Edmondson 1996 (doi 10.1177/0021886396321001, läst via OpenAlex och AHRQ).

## Lägen ur en chefs vardag, 2026-12-30

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska11-elwyndaz.github.io/` (`shot.js`, `cls.js`, `base.js`, `xl.js`).

- [x] `[P2]` Ledarskapssidan sa att metoden är testad men visade aldrig vad den går ut på, och tre av sex rader i Upplägg är "Valt tema". **Gjort 2026-12-30:** avsnittet "Därför blir det likadant varje gång" direkt efter faktaraden: välj ett av tre lägen (samtalet skjuts upp, alla frågar dig, tyst på mötet) och se i dag bredvid ett nytt försök. Varje läge har en länk till förfrågan med ämne och mål ifyllda. Länk dit från startsidans svarta block, där den andra länken nu heter "Se ett Excelexempel, före och efter". Under Underlag står forskningsprojektet vid Göteborgs universitet och Grill 2025, båda lästa i original: studien gäller chefer i en kommun och använder samma manual. `style.css` och `site.js` på `?v=2026-12-30`; BAM-sidan fick bara de nya versionsparametrarna. **Evidens:** `shot.js` mot lokalt bygge i Chromium, Firefox och WebKit vid 320, 393, 820 och 1280 px: tangentbord, dubbelklick, bakåt från Kontakt, 0 konsolfel, ingen sida bredare än skärmen, länkar och knappar minst 44 px. Axe 0 fel på Ledarskap, Excel och startsidan (en kontrastträff på startsidan vid 820 px kom mitt i intoningen, 0 med reducerad rörelse). Med `site.js` 1,2 s sen är CLS högst 0,039 och ankaret landar 12 till 19 px under sidhuvudet. Excelexemplets mått är identiska med live i alla steg vid 393 och 1280 px. Skärmbilder, kontrastläge, 200 % text och PDF granskade. `check_layout.js` vaktar båda exemplen och föll på alla sju avsiktliga fel.
- ⚠️ **För Search Console:** ledarskapssidans innehåll ändrades 2026-12-30 och fick en ny länk från startsidan. Title, h1, meta, adress och FAQ är orörda. En rörelse efter det datumet kan bero på innehållet.
- [ ] `[P3]` `[needs-Patrik]` Läs de tre lägena: låter de som dina samtal med chefer, eller ska något bytas? Stämmer det att den funktionella analysen vid första tillfället görs på chefens egen vardag? Det bygger på rad 01 i Upplägg.
- Fyra andra idéer från jämförelsen står redan ovan som `needs-triage`: programmen sida vid sida, utskriftsvänlig sammanfattning och klickbara målförslag på Kontakt under "Målväljaren 2026-12-29", "Måste vi gå BAM?" under "Före och efter 2026-12-29". Jämförelsen 2026-12-30 ändrade inte ordningen.

## Lägen ur en chefs vardag provade, 2026-12-30

Oberoende prov av `ca30687` i Chromium och WebKit vid 320, 393, 781, 1000 och 1280 px, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska11-prov-elwyndaz.github.io/` (`probe.js`, `modes.js`).

- [x] `[P2]` På mobil och platta stod förklaringen före läget, så besökaren läste "Det nya försöket ändrar inte frågan" innan något försök hade visats. Ordningen var ärvd från Excelexemplet. **Gjort:** tabellen först, sedan förklaringen, sist länken till förfrågan. På dator ligger länken nu under förklaringen i högerspalten. `style.css?v=2026-12-30b`; BAM-sidan fick bara den nya versionsparametern. **Evidens:** `check_layout.js` föll på alla tre lägena före och går igenom efter. Skärmbilder vid 393 och 1280 px, utskrift, kontrastläge och 200 % text granskade.
- Genomgånget utan fynd: tangentbord (Chromium), omladdning (börjar om på första läget), länken från startsidan, bakåt från Kontakt och byte av läge (målet byts, inget gammalt ligger kvar), 0 konsolfel och 0 externa anrop, axe 0 fel på avsnittet, 200 % text utan överflöd. Grill 2025 stämmer med sidans text: chefer i en kommun, sex enskilda tillfällen om 90 minuter, återkopplingen förbättrades mer än i kontrollgruppen. Diffen innehåller inget nytt beroende och ingen ändring av CSP eller arbetsflöden.

## Underlag till chefen, 2026-12-30

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska14-elwyndaz.github.io/` (`prov.js`, `mut.sh`).

- [x] `[P2]` Den som hittat rätt utbildning hade inget att visa för den som beslutar: utskriften av en kurssida är sju till åtta sidor. **Gjort 2026-12-30:** `/underlag.html` ger ett blad per vald utbildning (målen, längd, plats, vem som håller den, vad som behövs, nästa steg, kontakt) att skriva ut, spara som PDF, öppna som mejl eller kopiera. Länk från målväljaren på startsidan, med målen ifyllda, och från förfrågningsrutan på Excel och Ledarskap. Inget sparas och inget skickas av sajten. `style.css` och `site.js` på `?v=2026-12-30c`; BAM-sidan fick bara versionsparametrarna. **Evidens:** `prov.js` mot lokalt bygge i Chromium, Firefox och WebKit vid 320, 393 och 1280 px: rätt mål på rätt blad, val med tangentbord, bakåt från Kontakt, omladdning, påhittat mål och HTML i adressen visas inte, 0 konsolfel, ingen sida bredare än skärmen, knappar minst 44 px. Axe 0 fel på underlaget, startsidan, Excel och Ledarskap. PDF i A4 med alla mål valda: en sida för var och en av de fyra, två för två, fyra för fyra. Mejllänken är högst 668 tecken med en utbildning. Utan skript syns alla fyra blad och inga knappar. Skärmbilder vid 393 och 1280 px, PDF, kontrastläge och 200 % text granskade. `check_layout.js` vaktar flödet och föll på fyra avsiktliga fel: länken utan val, mål på fel blad, fel längd och för lång mejllänk.
- Känt sedan tidigare: vid 200 % text på 320 px är sidan 21 px för bred, samma mått som på startsidan, Excel och Ledarskap.
- ⚠️ **För Search Console:** Excel och Ledarskap fick en ny intern länk 2026-12-30. Title, h1, meta, FAQ och JSON-LD är orörda.
- [ ] `[P3]` `[needs-Patrik]` Läs de fyra bladen: är det något du vill att en chef får i handen utan att du är med?
- [ ] `[P3]` `[needs-Patrik]` Ska BAM-sidan också få länken? Ska bladet visa ett pris eller spann när priserna är bestämda? I dag står det att priset finns i förslaget.
- [ ] `[P3]` `[needs-triage]` En egen sida för Organisationsutveckling, det enda programmet som leder rakt till formuläret. Sajten har bara två meningar om tjänsten, så det kräver ett verkligt eller typiskt uppdrag från Patrik: vad ni gör, hur länge och vad ledningsgruppen får.
- De tre andra idéerna från jämförelsen står redan ovan som `needs-triage`: programmen sida vid sida och målförslag på Kontakt under "Målväljaren 2026-12-29", "Måste vi gå BAM?" under "Före och efter 2026-12-29".

## Underlag till chefen provat, 2026-12-30

Oberoende prov av `b4909b1` i Chromium och WebKit vid 393 och 1280 px, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska14-prov-elwyndaz.github.io/` (`probe.js`, `mail.js`).

- [x] `[P2]` Mejlet till chefen sa inte vem som håller utbildningen, vad som händer sedan eller något om pris, fast bladet gör det och länken hade gott om plats (668 tecken av 2 000). **Gjort:** med en utbildning är mejlet hela bladet. Med flera kortas det, men pris, nästa steg och kontakt är alltid med. `underlag.js?v=2026-12-30d`. **Evidens:** `check_layout.js` föll på alla fem urvalen före och går igenom efter. `mail.js`: alla 15 kombinationer av utbildningar, med och utan mål, i båda motorerna, längsta länken 1 860 tecken.
- Genomgånget utan fynd: vägen från målväljaren, omladdning, bakåt, versaler, dubbletter, trasig kodning och mål från fel utbildning i adressen, tangentbord, kopiering (WebKit kopierar, Chromium utan behörighet markerar texten), utskrift till PDF i A4 (en sida per utbildning), 0 konsolfel och 0 externa anrop. Bladens uppgifter stämmer med kurssidorna och Tack. Diffen innehåller inget nytt beroende och ingen ändring av CSP eller arbetsflöden.
- Känt: utan vald utbildning är knapparna avstängda, men Ctrl+P ger ett tomt papper. Med alla fyra utbildningarna ryms inte målen i mejlet, bara i utskriften och i "Kopiera texten".

## Formelöversättaren, 2026-12-30

Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska17-elwyndaz.github.io/` (`prov.js`, `ff2.js`).

- [x] `[P2]` Den som får en engelsk formel av ChatGPT, Copilot eller en guide får `#NAMN?` i svensk Excel, och Microsofts eget översättningstillägg är nedlagt. **Gjort 2026-12-30:** `/excel-formler.html` översätter hela formeln medan man skriver, åt båda hållen, med kopieringsknapp och en rad per bytt namn. Okända namn sägs ut. Under den står 519 funktionsnamn på båda språken, sökbara och sorterbara, lästa ur Excel. Länkar från Kunskap, startsidans svarta block, Excelsidan och AI-artikeln. `style.css?v=2026-12-30d`; BAM-sidan fick bara versionsparametern. **Evidens:** `check_formler.js --excel`: 34 formler lika med Excels egen översättning tecken för tecken, 22 TEXT-formler inmatade i Excel visar rätt värde, 38 formatkoder lika med Excels egna cellformat, alla namn fram och tillbaka. `prov.js` i Chromium, Firefox och WebKit vid 320, 393 och 1280 px: tangentbord, kopiering, riktning, tomt fält, bakåt, omladdning, sök, 0 konsolfel, 0 anrop medan man skriver, ingen sida bredare än skärmen, knappar minst 44 px. Axe 0 fel på de fyra ändrade sidorna. CLS högst 0,016 med skripten 1 s sena. Skärmbilder vid 393 och 1280 px och 200 % text granskade. Rättat på vägen: 8 192 tecken tog 1 till 2 s i Firefox, nu under 0,2 s i alla tre.
- [x] `[P2]` AI-artikeln kallade funktionen `TEXTDELA`, som inte finns (`#NAMN?` i Excel). **Gjort:** `DELATEXT`, det svenska namnet på TEXTSPLIT.
- ⚠️ **För Search Console:** Excelsidan fick en ny rad under "Guider och underlag" 2026-12-30, och startsidan en ny länk. Title, h1, meta, FAQ och JSON-LD är orörda.
- Känt: en engelsk matris `{1,2}` i en formel som i övrigt har semikolon läses som svensk. Funktioner som bara finns i nyare Excel än bygge 20729 visas som okända.
- [ ] `[P3]` `[needs-Patrik]` Är rubriken "Översätt en Excelformel till svenska" rätt ton, och räcker länken i det svarta blocket på startsidan eller ska verktyget ha en egen plats? Vill du nämna det på LinkedIn eller i Umeågrupperna?
- De fyra andra idéerna från jämförelsen står redan ovan som `needs-triage`: programmen sida vid sida och målförslag på Kontakt under "Målväljaren 2026-12-29", "Måste vi gå BAM?" och kursplan dag för dag under "Före och efter 2026-12-29". Jämförelsen ändrade inte ordningen.

## Formelöversättaren provad, 2026-12-30

Oberoende prov av `a3c9a5c` i Chromium och WebKit vid 393 och 1280 px, 90 udda inklistringar i skriptet, frågor till installerad svensk Excel, plus hela diffen läst. Skript utanför repot, `C:/Users/patri/AppData/Local/Temp/aifabriken-lanes/forska17-prov-elwyndaz.github.io/` (`probe.js`, `sel.js`, `odd.js`, `x.ps1`).

- [x] `[P1]` I Safari (WebKit) ersatte inklistringen inte exemplet: den hamnade före eller efter det, och svaret blev två hopslagna formler. WebKit tar bort markeringen efter `focus` och `click`. **Gjort:** exemplet markeras en gång till efter händelsen.
- [x] `[P2]` En matrisformel som guider visar den, `{=SUM(A1,A2)}`, blev `{=SUMMA(A1\A2)}`. **Gjort:** klamrarna tas bort, kommat blir semikolon och en rad förklarar Ctrl+Skift+Enter.
- [x] `[P2]` Mellanslag före formeln och chattens ` och ``` följde med till svaret. Svensk Excel tar emot det som text, inte som formel (`x.ps1`). **Gjort:** de tas bort. En formel på flera rader får rådet att klistras in i formelfältet; det rådet är inte provat i Excel, eftersom det kräver datorns urklipp.
- [x] `[P3]` I Chromium var formeln borta när man backade till sidan (utan bfcache). **Gjort:** `autocomplete="off"` borta från fältet.
- **Evidens:** `check_formler.js` föll på fyra nya fall och `check_layout.js` på bakåt, klick och tabb i WebKit före, båda går igenom efter. `check_formler.js --excel` håller. `excel-formler.js?v=2026-12-30b`.
- Genomgånget utan fynd: ångra, töm, omladdning (exemplet kommer tillbaka), val av riktning, sök och tomt sökresultat, vägen från Kunskap, axe 0 fel, 0 konsolfel, 0 externa anrop, ingen sida bredare än skärmen. Diffen innehåller inget nytt beroende och ingen ändring av CSP eller arbetsflöden.
- Känt: `=LET(f,SUM,f(A1))`, en funktion som värde i LET, lämnar SUM oöversatt och ger `#NAMN?`. Det går inte att skilja säkert från ett eget namn som heter likadant.
