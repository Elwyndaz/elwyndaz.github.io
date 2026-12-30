# Project context

## Product intent

Webbplats för Centrum för organisationsutveckling i Umeå. Excelutbildning,
BAM-utbildning och ledarskapsutbildning. Målet är lokal synlighet i sökning, inte
volym.

Det här är ett fritidsprojekt vid sidan av heltidsstudier, utan registrerad firma.
Betalning löses via Frilans Finans om en kund dyker upp. Håll alla åtgärder gratis
och lågtröskel.

Sajten säljer inga kursplatser i en kalender. Den ska hittas i sökresultatet och
göra det enkelt att höra av sig. Varje sida slutar i en förfrågan, aldrig i en
anmälan. Därför finns ingen datumkolumn någonstans.

## Architecture

- **IndexNow:** `.github/workflows/indexnow.yml` skickar alla sitemap-URL:er till IndexNow (Bing, Yandex) efter varje lyckat Pages-bygge från en push (`page_build`). Veckobygget startas med `GITHUB_TOKEN` och utlöser inte `page_build`, så `veckobygge.yml` väntar in bygget och startar IndexNow själv (sedan 2026-12-23). Nyckelfilen `af9ecb8c2d1b048e34d603edab69413a.txt` i reporoten måste ligga kvar, annars avvisas anropen.
- GitHub Pages med domänen `orgutveckling.se`, se `CNAME`. Domänen är registrerad
  hos Strato, DNS och proxy sköts av Cloudflare.
- **Säkerhetsheaders bor i Cloudflare, inte i repot.** GitHub Pages kan inte
  sätta headers, så HTTPS-tvång, HSTS, CSP, X-Frame-Options med flera ligger i
  zonen (SSL/TLS-inställningar plus en Response Header Transform-regel) och
  security.txt i Security Center. Ny extern resurs på sajten kräver att CSP:n i
  regeln uppdateras. Detaljer och datum i `HANDOFF.md`.
- **Delat designsystem i `style.css`.** Alla sidor länkar `/style.css` och
  `/site.js`. Det är rena statiska filer, inget byggsteg, men designändringar görs
  numera på ett ställe i stället för att synkas för hand över tio filer.
- **Statiska sidor** (`index.html`, `utbildningar.html`, `case.html`,
  `kontakt.html`, `om-oss.html`, `lasning.html`, `lanktips.html`, `podcast.html`, `tack.html`,
  `404.html`, `underlag.html`, `excel-formler.html` och de tre landningssidorna): vanlig HTML utan Jekyll-frontmatter.
  Header, mobilmeny och footer är kopierad markup i varje fil, eftersom det inte
  finns något include-system för dem.
- **`podcast.html` är genererad.** Listan över avsnitt av Dumma människor med arbetslivskoppling byggs av `python docs/bygg_podcast.py` ur `docs/dumma-manniskor-arbetsliv.md` (mallen är `docs/podcast.mall.html`; `docs/` är utesluten ur bygget). Redigera aldrig `podcast.html` för hand: ändra md-filen eller mallen och kör om. Listan är en ögonblicksbild av poddens RSS-flöde 2026-11-02 och bedömd på titel och beskrivning, inget avsnitt är lyssnat på.
- **Blogg** under `/artiklar/`: Jekyll, inlägg i `_posts/` som
  `ÅÅÅÅ-MM-DD-slug.md`, layout i `_layouts/artikel.html`. `artiklar.html` är
  Kunskap-sidan, loopar över `site.posts` och länkar vidare till Läslistan och
  Länktips.
- `site.js` sköter mobilmeny, e-postskydd, filterchips, förfrågningsformuläret och
  inzoomningen vid scroll. `kontakt.html?amne=excel` (också `bam`, `ledarskap`,
  `organisationsutveckling`, chippens `data-value`) förväljer ämnet; kurssidornas
  förfrågningsknappar länkar så. `amne` får stå flera gånger, och `mal` (också flera)
  fyller målfältet, ett per rad, högst 1 000 tecken (sedan 2026-12-29). Vid bakåt fylls
  inget i från adressen: Firefox och WebKit skrev annars över ett fält besökaren tömt.
  Elementen hittas via `data-email`, `data-mailto` och
  `data-filter-set`, så en ny sida behöver ingen egen JavaScript. Öppen mobilmeny sätter
  `inert` på alla andra barn till `body` (sedan 2026-12-09), så `#mobileNav` måste ligga
  direkt under `body`, annars blir menyn själv inert.
- **Målväljaren på startsidan** (`#malvaljare`, sedan 2026-12-29) kopplar åtta mål till de fyra
  utbildningarna och skickar valen till formuläret. Målen står i HTML (`data-amne` plus `value`),
  men namn, länk, längd och plats läses ur registerraderna på samma sida (`data-amne`), så ändra
  dem bara där. Sektionen är `hidden` tills `site.js` visar den. Målen ska ha täckning i text som
  redan finns på sajten. Under 1 000 px ligger svarsrutan under alla målen, därför svarar varje kryssad
  rad själv (`.mal-till`, byggs av `site.js`). Det är ingen test: inga frågor om förmåga och ingen rangordning.
- **Före och efter på Excelsidan** (`#fore-efter`, sedan 2026-12-29): tre steg som alla står i HTML.
  `site.js` visar ett i taget med `hidden`, och utskriften visar alla. Radnummer och kolumnbokstäver
  ritas av CSS. Ändras en siffra måste de andra följa med (`check_layout.js` räknar om dem), och
  exemplet ska köras i svensk Excel igen. Siffrorna är påhittade och det ska stå på sidan.
  Under 1 000 px står förklaringen före tabellen (`order` i CSS), annars syns den inte när man byter steg på mobil.
- **Tre lägen ur en chefs vardag på Ledarskap** (`#vardag`, sedan 2026-12-30): samma knappar och
  samma kod som Excelexemplet. `site.js` loopar över varje `.steg-val` och tar närmaste `section` som
  rot; det som göms är `.blad`, `.kedja` och texten. Under 780 px är tabellens radrubriksspalt 0 px bred
  och rubriken sticker ut över cellerna, så att tabellen är en riktig tabell för skärmläsare.
  Här står tabellen före förklaringen också på mobil, tvärtemot Excelexemplet: texten talar om "det nya
  försöket", som läsaren först måste ha sett.
  Lägena är påhittade och det ska stå på sidan. Det är exempel att läsa: inga frågor om besökaren, ingen poäng.
- **Underlag till chefen, `underlag.html` och `underlag.js`** (sedan 2026-12-30): ett blad per utbildning att
  skriva ut (en A4 var), mejla eller kopiera. `noindex, follow` och inte i sitemap, eftersom texten upprepar
  kurssidorna. Fakta (längd, plats, grupp, betyg, kontakt) står alltså på två ställen och måste ändras på båda;
  `check_layout.js` jämför bara de åtta målen och längderna för Excel och BAM med startsidan. Valen ligger i adressen
  (`amne` och `mal`, samma som till Kontakt) och skrivs om vid varje ändring, så bakåt och omladdning ger samma blad.
  Bara värden som redan finns på sidan godtas, annars kunde en länk visa egen text i Patriks namn. Lägg därför
  aldrig till ett fritextfält. På bladet är "vi" alltid arbetsplatsen och Patrik "utbildaren", för en kollega är avsändare.
  Mejl och kopia byggs ur bladets HTML; mejlet är hela bladet med en utbildning och kortas med flera, så att länken ryms i 2 000 tecken.
  Pris, nästa steg och kontakt är alltid med. Alla fyra på en gång: målen faller bort.
  Länkas från målväljaren, Excel och Ledarskap. BAM-sidan har ingen länk, den är kontrollgrupp.
- **Formelöversättaren, `excel-formler.html` och `excel-formler.js`** (sedan 2026-12-30): engelska Excelformler till svenska
  och tillbaka, i webbläsaren. **Tabellen i HTML är källan till namnen**, skriptet läser den. Tabellen skrivs av
  `docs/excelnamn.ps1`, som frågar installerad svensk Excel via COM: kör om när Excel fått nya funktioner och ändra då antal
  och datum i texten (sidan, `meta`, Kunskap). Ett namn Excel inte känner till godtas också av COM, oförändrat, så skriptet
  slänger det som ger `#NAMN?`. Reglerna för skiljetecken, felvärden och tabelldelar står i skriptet.
  Excel översätter inte formatkoden i TEXT, så det gör vi: M är månad och m minut, och ett mellanslag efter en siffra är
  tusentalsavgränsare. `0 %` måste därför bli `0\ %`, annars delas talet med 1 000.
  `node check_formler.js` före push (ingen webbläsare, en sekund). Ändras en regel: `node check_formler.js --excel`, som
  jämför med Excel tecken för tecken. Formeln får aldrig hamna i adressen eller sparas, det lovar sidan.
  Exemplet i fältet markeras två gånger, direkt och efter händelsen, annars klistrar Safari in bredvid det.
  `.ps1`-filerna ska ha BOM, annars förvanskar PowerShell 5.1 å, ä och ö.
- **Personen visas på fem sidor** (sedan 2026-12-29). `om-oss.html` är källan. Startsidans
  sektion `#vem-ni-moter` upprepar namn, två meningar och tre faktarader, och raden `.ask-person`
  överst i förfrågningsrutan på Kontakt, Excel och Ledarskap upprepar namn och titelrad. Ändra
  texten på Om oss först och sedan i kopiorna: `check_layout.js` faller om de inte står ordagrant
  likadant, om porträttet inte laddas eller om telefonlänken saknas. BAM-sidan har medvetet
  ingen rad, den är kontrollgrupp för sökordstestet.
- `cv.html` står medvetet utanför arkitekturen: ingen nav-länk, `noindex,
  nofollow`, inte i `sitemap.xml`, ingår inte i copyright-årsbumpen. Den har ett
  eget inbyggt `<style>`-block och länkar varken `style.css` eller `site.js` (bara `fonts/fonts.css`),
  eftersom den riktar sig till en annan läsare (en PTP-handledare) och använder en
  annan e-postadress (`patz.lofgren@gmail.com`, inte `kontakt@`). Den är byggd som
  ett utskrivbart dokument i en spalt med egen print-CSS: sidan **är** dokumentet.
- **`systematisk-oversikt.html` är genererad i ett annat repo** och står utanför arkitekturen som `cv.html`: `noindex, nofollow`, ingen nav-länk, inte i sitemap, ingen footer (ingen årsbump). Källan är `C:/dev/uppsats/metod/manual-systematisk-oversikt.md` och flödesschemat i `C:/dev/uppsats/verktyg/bygg_manual.py`; kör skriptet där i stället för att redigera filen här. Schemats `.chip` skriver över sajtens `.chip` (filterknappar med `white-space:nowrap`), annars blir sidan för bred på mobil.
- **Sammansatta sökord skrivs ihop, inte med bindestreck.** `excelutbildning`,
  inte `excel-utbildning`. Svenska är ett sammansättningsspråk och den hopskrivna
  formen är både korrekt och det folk faktiskt söker på. För Google är de två
  olika tokens. Ledarskapssidan skrev `ledarskapsutbildning` ihop och är den enda
  sida som rankar för sin målfras; Excel- och BAM-sidorna skrev med bindestreck
  och rankar inte. Excelsidan lades om 2026-08-15, BAM-sidan står kvar som
  kontrollgrupp. Bindestreck är fortfarande rätt i **filnamn och URL:er**, de
  ändras aldrig.
- **`check_faq.py` måste gå igenom före push.** `python check_faq.py` efter
  `jekyll build`. Den kontrollerar att varje `FAQPage`-schema matchar den synliga
  FAQ-texten ordagrant, vilket Google kräver. Felet är lätt att göra: redigerar
  man den synliga texten och glömmer JSON-LD:n slutar rich resultatet fungera
  utan att något syns. Det hade redan hänt på BAM-sidan, upptäckt och rättat
  2026-08-15.
- **Rutnät hör hemma i `style.css`, aldrig som `style="display:grid..."` i HTML.**
  Inline-style vinner över alla mediefrågor, så ett rutnät med fast pixelspalt
  fortsätter ligga i två spalter på en telefon och trycker ut sidan åt höger.
  Det hade redan hänt på två ställen, upptäckt 2026-08-15: startsidans hero och
  avslutningsblocket på `om-oss.html`. Startsidan var 592 px bred på en 375 px
  skärm. `body{overflow-x:hidden}` döljer rullisten men tar inte bort överflödet,
  och regeln ignoreras dessutom ofta på iOS, så felet syns som att sidan går att
  zooma och panorera när ingen annan sida gör det.
- **`body` har `overflow-wrap:anywhere`** (sedan 2026-11-25), också i `cv.html`. Ett långt ord,
  en e-postadress eller en formel får då brytas även när den sätter minsta bredd i
  ett rutnät med `1fr`; med `break-word` gör den inte det, och vid 200 % textzoom
  blev sidan upp till 367 px för bred. Ordmärket har `overflow-wrap:normal`. Sätt
  inte `break-word` på enskilda element, det tar tillbaka felet där.
- **`html` har `scroll-padding-top:96px`** (sedan 2026-12-08) för det klistrade sidhuvudet (77 px högt på mobil, 84 px på dator, mätt 2026-12-09). Utan det hamnar ankarmål och fokuserade element under sidhuvudet. Blir sidhuvudet högre, höj värdet. `section.band` har en negativ `scroll-margin-top` lika stor som sin egen `padding-top` (sedan 2026-12-09), så ett ankare till sektionen landar på rubriken i stället för 56–110 px ovanför den. Lägg inte en positiv `scroll-margin-top` på ankarmål: den läggs ovanpå de 96 px.
- **`check_layout.js` måste gå igenom före push.** `node check_layout.js` efter
  `jekyll build`, kräver `npm i -g playwright`. Den startar en egen server på
  loopback och mäter att ingen sida i reporoten och ingen artikel i `_site/20xx/`
  (sedan 2026-12-09) blir bredare än skärmen på 320, 375, 430 och 768 px.
  Den kontrollerar också att den stängda mobilmenyn har `visibility:hidden`, så att
  den inte tar tangentbordsfokus, och sedan 2026-12-23 utskriften, menyn på låg skärm, filtren
  och förfrågningsformuläret (utkastets exakta text, valen efter bakåt). Servern får en ledig port av OS:et och nås på
  `127.0.0.1`: med fast port 8791 och `localhost` mätte den 2026-11-24 en annan
  servers filer och sa OK. Samma roll som `check_faq.py`: en statisk sajt har ingen kompilator, så felet
  ligger annars kvar tills en människa råkar öppna sidan i mobilen. Två
  följdfällor den fångar: en grid-cell kan inte krympa under sitt innehålls
  minsta bredd så länge `min-width` är `auto`, och webbläsarens egen regel ger
  `<fieldset>` dessutom `min-inline-size:min-content`.
- **Inga inline-skript och inga inline-hanterare (`onclick`, `onload`).** All
  JavaScript ligger i filer: `site.js`, och `cv.js` för `cv.html`. Händelser binds
  med `addEventListener`. Skälet är CSP:n i Cloudflare: `script-src` ska kunna stå
  utan `'unsafe-inline'`, och då blockeras inline-kod tyst, sidan ser hel ut men
  menyn är död. `python check_csp.py` efter `jekyll build` vaktar det, samma roll
  som `check_faq.py`. JSON-LD är data och berörs inte. `style=`-attribut finns
  kvar, så `style-src` behöver fortfarande `'unsafe-inline'`.
- **Typsnitten ligger på egen domän, i `fonts/`** (sedan 2026-11-25). `fonts/fonts.css` har
  `@font-face` för latin och latin-ext, hämtade från Google Fonts. Newsreader är
  låst till `opsz` 72 sedan 2026-12-29 (`Newsreader:ital,opsz,wght@0,72,300..400;1,72,300..400`), hälften så tung som med hela axeln; övriga
  delmängder behövs inte för sajtens tecken. Alla sidor och `cv.html` länkar
  `/fonts/fonts.css?v=ÅÅÅÅ-MM-DD` med en vanlig `<link rel="stylesheet">`, ingen preload med
  inline-hanterare (CSP). Ingen begäran går längre till Google, vilket
  integritetspolicyn (version 1.2) säger. Ny vikt eller familj: hämta filerna, lägg
  till `@font-face` i `fonts.css`, aldrig en länk till Google Fonts.
- **Rubriktypsnittet förladdas** (sedan 2026-12-23): `<link rel="preload" href="/fonts/newsreader-normal-latin.woff2?v=2026-12-29" as="font" type="font/woff2" crossorigin>` före `fonts.css` på 17 sidor. Byts filen eller dess `?v=` i `fonts.css` måste adressen här följa med, annars hämtas två typsnitt.
- **Besöksmätningen skickar till `/cdn-cgi/rum` på egen domän**, så `connect-src 'self'` i CSP:n räcker (kontrollerat live 2026-12-23 i Chromium, Firefox och WebKit: 204, inga CSP-fel). En nolla i "Sidvisningar 7d" kan vara Cloudflares sampling: rapporten 2026-11-02 sa 0 totalt men listade 40 visningar per sida. Egna live-kontroller skickar också mätdata, blockera `**/cdn-cgi/rum*` i skripten.
- **`/ai/` ska förbli 404. Bygg ingen vidarebefordran dit.** Beslutat 2026-08-15.
  Sidan flyttade till `buildapp.se/ai/` och den gamla adressen ligger kvar
  indexerad med visningar, vilket ser ut som samma fel som den döda artikel-URL:en.
  Det är det inte. Artikeln fanns kvar på samma domän och drog rätt publik.
  `/ai/` drar sökningar på Claude och AI-verktyg, har gett **0 klick på 90 dagar**
  och har noll inkommande länkar, alltså finns ingen auktoritet att bevara och
  ingen publik att rädda. 404 är den sanna signalen och Google släpper adressen
  av sig själv. Använd inte heller Borttagningar i Search Console, den är
  tillfällig i sex månader och avsedd för akut innehåll.
- **Ändra aldrig `date:` i en publicerad artikel.** Permalänken följer
  frontmatterns datum, så den gamla URL:en blir en 404 som ligger kvar indexerad.
  Har det redan hänt, lägg en canonical plus meta refresh på den gamla adressen,
  som `/2025/05/23/excel-funktioner-som-sparar-tid.html`.

## Constraints

- De statiska sidorna saknar Jekyll-frontmatter, så Liquid-taggar fungerar **inte**
  i dem. Copyright-året måste bumpas för hand i footern på varje statisk sida en
  gång om året. `_layouts/artikel.html` och `artiklar.html` slipper det via
  `{{ site.time | date: '%Y' }}`.
- **Navigationsordningen är densamma på alla sidor**: Utbildningar, Kunskap,
  Om oss, Kontakt, plus knappen Begär förslag. Artiklar, lästips och länktips
  ligger under Kunskap. "Utvärderingar" är ett internt ord och finns inte i
  navigationen, men `case.html` lever kvar som destination och länkas från
  startsidan, utbildningssidorna och footern. Det har orsakat buggar förut,
  verifiera ordningen på samtliga sidor om navigationen ändras.
- E-postadressen skrivs aldrig ut i klartext utan byggs ihop av `site.js`, för att
  undvika spam-bottar. Sätt `data-email=""` på ett tomt element där adressen ska
  synas.
- Bildnamn måste vara ren ASCII. Å, ä och ö har orsakat renderingsproblem.
- `sitemap.xml`: de statiska sidorna står för hand, utan `lastmod` (datumen glömdes
  bort och var fel), och måste matcha verkliga URL:er; artiklarna genereras av en Liquid-loop över `site.posts` (sedan
  2026-10-28), så en ny artikel behöver ingen sitemaprad. Jekylls
  standardpermalink är `/ÅÅÅÅ/MM/DD/slug.html` där datumet kommer från
  frontmatterns `date`, inte nödvändigtvis från filnamnet. `tack.html` och
  `404.html` är `noindex` och ska inte in i sitemap.
- **Bygg alltid lokalt innan push**: `jekyll build --destination _site`. Ruby 3.3
  och Jekyll 4.4 är installerade (2026-08-13), och `C:\Ruby33-x64\bin` ligger i
  user-PATH. GitHub Pages kör Jekyll 3.10, men repot använder bara `site.posts`,
  `page.url` och standardfilter, som beter sig likadant i båda versionerna.
- **`_site/` är byggutdata** och ska aldrig committas. Den är gitignorerad.
- **Designunderlaget får aldrig publiceras.** Mappen `Webbanalys och strategi/`,
  zip-filen och `HANDOFF-REDESIGN.md` ligger i reporoten men är interna. De är
  både gitignorerade och listade under `exclude:` i `_config.yml`, eftersom
  Jekyll annars kopierar dem rakt ut till `orgutveckling.se`.

## Design system

Registerlayout: hårfina linjer, numrerade rader, metadata i monospace. **Noll
cards, noll rundade hörn, radie 0 i hela systemet.** Känns något som ett kort har
det blivit fel. Undantaget är `.ask-box`, den inramade förfrågningsrutan i
högerspalten: den har en 1 px ram i designunderlaget och är en sidospalt, inte ett
kort som upprepas i ett rutnät. Rytmen bryts av **ett enda mörkt typografiskt
statement per sida**; ett andra block tar bort verkan.

Två gradstorlekar på rubriknivå: **startsidans hero går till 104 px** och är den
enda plats där displaygraden släpps lös. **Undersidornas `h1` är 56 px.** Vw-
lutningarna i `clamp()` är satta så att maxgraden nås vid ungefär 1280 px, som är
bredden designunderlaget är ritat i. Sänk inte lutningen: då når rubrikerna aldrig
sin fulla grad och sidan tappar sin tyngd.

Faktaraden finns i två former. Grundformen är liten och saklig, som en tabellrad
på undersidorna. `.fact-row.stor` skalar upp samma komponent för startsidans och
utvärderingssidans bevisremsa, där siffrorna är hela poängen.

Typsnitt, tre familjer: Newsreader (display, rubriker, citat, siffror, alltid
vikt 300 i display med `letter-spacing:-.03em`), IBM Plex Sans (brödtext och
gränssnitt), IBM Plex Mono (etiketter, metadata, siffror, aldrig brödtext).

Palett, som CSS-variabler i `style.css`:

    --papper       #F2EFE8   sidbakgrund
    --papper-mork  #DFDACD   CTA-band, hover, sekundär yta
    --black        #15150F   text, knappar, statement-yta
    --dampad       #6B675C   etiketter och metadata
    --dampad-mork  #A6A196   samma roll på mörk botten
    --accent       #A8431F   pekar: siffror, pilar, aktiv nav, hover

En accent, en uppgift: den pekar. Aldrig som yta, aldrig som gradient, aldrig
dekorativt. Dämpad grå används aldrig till brödtext. Den gamla paletten (Grafit,
Petrol, Lera, Papper) och den gamla `.cou-mark`-loggan utgår helt, utom i
`cv.html`.

Ordmärket är `ORG / UTVECKLING`. Det fullständiga namnet, Centrum för
organisationsutveckling, skrivs likadant överallt: text, `<title>`, `og:`, strukturerad
data och `_config.yml` (sedan 2026-12-29, bara första ordet har stor bokstav).

Fyra rörelser, inga fler: registerrad tonar och dras in 12 px vid hover (180 ms),
sektion tonar in 8 px underifrån en gång vid scroll (av på mobil), mobilmenyn är
helskärm utan slide, knappar och länkar byter färg. Displaytypografin rör sig
aldrig. Allt respekterar `prefers-reduced-motion`.

## Important decisions

- **Ett delat `style.css` i stället för en Jekyll-layout.** Specen föreslog en
  delad Jekyll-layout för landningssidorna. En delad CSS-fil ger samma vinst utan
  byggsteg och går att verifiera direkt i webbläsaren. Beslutet står kvar även nu
  när Jekyll finns lokalt: färre rörliga delar för de statiska sidorna.
- **Celler med skiljelinje har padding på båda sidor om linjen.** Bara
  ytterkanterna går i noll. En enda `padding`-regel för alla celler i ett rutnät
  ger text som ligger kloss mot linjen i cell 2 och framåt. Det var en verklig bugg
  i processteg, kunskapskort och sifferrad.
- **Formuläret på `kontakt.html` har ingen backend.** Det sätter ihop en mailto
  med ifyllda fält, så besökaren skickar själv och sajten sparar ingenting. Priset
  är att `tack.html` inte kan nås automatiskt efter skickat formulär. Utan
  e-postklient (webbmejl) händer inget på mailto, så utkastet visas också i
  statusrutan med en kopieringsknapp (sedan 2026-11-24). Formuläret har `method="dialog"` (sedan 2026-12-09): utan `site.js` skickas då ingenting, i stället för en GET som lade personuppgifterna i adressen, och anteckningen `#form-nojs` förklarar tills skriptet döljer den.
- **`lasning.html` och `lanktips.html` förblir två sidor.** Beslutat 2026-08-13.
  Redesignspecen ville slå ihop dem till en Läslista med redirect från
  länktipsen. Vi avviker medvetet: `lasning.html` är sajtens mest visade sida i
  Search Console, GitHub Pages kan inte göra en riktig 301 utan bara
  `<meta refresh>`, och en ny domän utan auktoritet har inget att vinna på att
  offra en fungerande URL. Båda sidorna är omgjorda i den nya designen och
  korslänkade. Riv inte upp detta utan att fråga.
- **`style.css` länkas med versionsparameter, `/style.css?v=ÅÅÅÅ-MM-DD`.** Infört
  2026-11-04. Cloudflare cachar filen i fyra timmar (`max-age=14400`), och sedan 2026-12-29
  behåller webbläsaren adresser med `?v=` och alla `/fonts/*.woff2` i 31 dagar (cacheregel i zonen), så en
  ändrad stilmall nådde inte besökarna. Byt datumet på alla 15 sidor (inklusive
  `_layouts/artikel.html`) varje gång `style.css` ändras. Repona forskning och
  konflikt länkar `/style.css` utan parameter och får ändringen först när cachen
  gått ut. Andra ändringen samma dag får ett suffix (`2026-11-24b`), annars ligger förra versionen kvar i cachen. Hämta aldrig den nya `?v=`-adressen (curl, webbläsare) innan Pages-bygget är klart: Cloudflare cachar då den gamla filen på den nya adressen i fyra timmar (hände 2026-12-02). Vänta på bygget med `gh run list`. Samma sak för `/site.js?v=ÅÅÅÅ-MM-DD` sedan 2026-11-24 (17 sidor
  inklusive `docs/podcast.mall.html`, kör om `docs/bygg_podcast.py`); `cv.html`
  använder `cv.js` och berörs inte.
- **FAQ-innehållet ligger kvar** på startsidan och på varje landningssida,
  tillsammans med `FAQPage`-schema. Det är billig och konkret SEO-yta.
- **Utvärderingssiffrorna 4,8 / 4,6 / 100 % måste vara sanna och stå kvar.** Det
  är de som skiljer ett påstående från ett löfte. Även kritiken publiceras. Antalet svar står
  bredvid varje siffra (sedan 2026-12-29), för de bygger på olika frågor: 4,8 är kurs 1 (sex svar),
  100 % är kurs 2 (fem av fem), och föreläsaren är båda vägda, (6 × 4,5 + 5 × 4,7) / 11 = 4,59.
  Källan är betygen per kurs på `case.html`. Där står kurs 2:s 4,7 kvar tills originalsvaren hittas.
- **Artikelserien** är **en artikel i månaden**, kategoriserad Excel, Arbetsmiljö
  eller Ledarskap, för långsiktig auktoritet snarare än snabba resultat. Ändrat
  2026-10-31 av Patrik från en i veckan. Artiklar skrivs i förväg och dateras
  **sista onsdagen i månaden**. Mekaniken: framtida `date:`, Pages kör Jekyll med `future: false`
  så artikeln syns varken på sajten, i Kunskap eller i sitemap förrän
  `.github/workflows/veckobygge.yml` bygger om Pages. Den är schemalagd till onsdag 05:00 UTC, men GitHub startade de sju första körningarna 7 till 24 timmar senare, så artikeln kommer ofta först på eftermiddagen eller natten till torsdag. Varje
  ny artikel granskas av en separat agent, och formler testas i riktig svensk
  Excel, före commit.
- **Artiklar ska vara korta och täta.** Patrik 2026-10-29: "ingen orkar läsa så
  där mycket text som också inte är så innehållsrik". Stryk utfyllnad, upprepning
  och allmänna råd; varje stycke ska ge läsaren något konkret. Kritikern granskar
  också längden. Serien 2026-10/11 låg på 850–1 050 ord, för långt.
- **Ledarskapssidans lista heter "Upplägg" och beskriver de sex tillfällena.**
  Beslutat 2026-08-14. Tillfälle 01, 02 och 06 är fasta, 03 till 05 väljs utifrån
  kartläggningen vid första tillfället. Excel- och BAM-sidorna har fortfarande
  "I korthet" med egenskaper, tills det finns riktigt innehåll även för dem.
- **Kursupplägget bygger på en manual för Funktionellt ledarskap, men bokens
  modullista publiceras aldrig.** Modulkatalogen på fjorton punkter är en
  innehållsförteckning ur en Studentlitteratur-titel, och att återge den i ordning
  som sajtens kursinnehåll vore att publicera bokens struktur. Metoden får och ska
  namnges, det är trovärdighet. Områdena bakom tillfälle 03 till 05 beskrivs
  parafraserat i löptext, aldrig som en numrerad katalog.

## Environments and operations

Publicering sker genom uppladdning till `main`; GitHub Pages bygger Jekyll
automatiskt för bloggdelen. Search Console-data hämtas via MCP-servern `gsc`,
fråga efter data i stället för att gissa.

För att titta på sidor i en webbläsare, använd `playwright-cli` (installerat
globalt 2026-08-14) före en browser-MCP: det är en vanlig CLI och kostar inga
schematokens. `playwright-cli open <url>`, `find "text"`, `click e15`, `close`.
Den skriver snapshots i `.playwright-cli/` i den mapp kommandot körs ifrån, som
är gitignorerad här. Fullständig beskrivning i `C:\dev\AGENTS.md`.

Kontakt: kontakt@orgutveckling.se, 072-221 13 37.

## Audits
Read by the cockpit Audits tab. One `- Label: YYYY-MM-DD, result` per check; conventions in elwyn-dash `docs/security.md`.

- OWASP Top 10: 2026-12-23, warn, code review of all own source files (site.js, cv.js, layout, static pages, checks, both workflows; not podcast.html, the podcast source list or systematisk-oversikt.html, which are generated or data) plus the live CSP header: injection and unsafe HTML pass (form text and ?amne= only reach textContent, value and encodeURIComponent, no innerHTML), access control and login n/a (no server, no accounts), workflows pass (zizmor 0). Unchanged warnings: headers only in the zone rule; cv.html public with personal data, noindex only
- Headers: 2026-12-23, pass, 6 of 6 on orgutveckling.se via Cloudflare Transform Rule, HSTS from Edge Certificates
- Search Console: 2026-09-16, warn, 15 of 21 sitemap URLs indexed, 3 unknown to Google (articles 06-14, 07-06, 08-20), 3 discovered not indexed (03-30, 04-27, integritetspolicy)
- TLS: 2026-12-23, pass, SSL Labs A+ on all 4 endpoints of orgutveckling.se, HSTS present
- Lighthouse: 2026-12-23, warn, live, mobile, simulated throttling, median of 5: performance 86 start page, 87 Excel, 94 Kontakt; a11y, best practices and SEO 100 on all three. Measured with applied throttling (150 ms, 1,6 Mbit/s, 4x CPU) LCP is 0,8-0,9 s, see BACKLOG "Kvotbatch 2, 2026-12-23"
- Markup: 2026-12-23, warn, html-validate standard on all 30 built pages: 29 clean, duplicate target/rel on 116 links in systematisk-oversikt.html (generated in uppsats); W3C validator answered 429, not run
- npm audit: 2026-09-24, n/a, no package.json
- Secrets: 2026-12-23, pass, gitleaks 0 findings in history and working tree; the public IndexNow key is listed in .gitleaksignore
- Actions: 2026-12-23, pass, zizmor 0 high, 0 medium, 0 low (2 workflows)
- WCAG 2.2 AA: 2026-11-25, warn, axe 4.14.0 0 violations on orgutveckling.se, 16 pages x 390 and 1440 px (tack.html contrast fixed today); keyboard pass 2026-12-09 in Chromium, Firefox and WebKit, 3 focus bugs fixed (BACKLOG "Nattpass 10"); screen reader not tested
- Performance: 2026-11-25, pass, live, 390 px with 4x CPU and Slow 4G: LCP 1,5-1,9 s, CLS max 0,045, 230-408 KB per page (fonts 210-355 KB)
- UX: 2026-12-23, warn, 4 of 6 script checks pass on orgutveckling.se: warn Fitts targets (text links under 44 px), warn Von Restorff (4 primary buttons), both design decisions; screenshot review done at 393 px on four pages, 4 defects fixed (BACKLOG "Kvotbatch 2, 2026-12-23")
- Headers (automated): 2026-12-23, pass, 6 of 6 on orgutveckling.se, Observatory A+ on orgutveckling.se
- npm audit (automated): 2026-10-06, n/a, No package.json in repository; evidence C:/dev/aifabriken/.runs/audits/2026-10-06-batch-a/elwyndaz.github.io.json
- Secrets (automated): 2026-12-23, pass, gitleaks 0 findings after .gitleaksignore (1 before: the IndexNow key, public by design)
- Actions (automated): 2026-12-23, pass, zizmor 0 high, 0 medium, 0 low; evidence C:/dev/aifabriken/.runs/audits/2026-12-23-kvot2-elwyndaz/elwyndaz.github.io.json
- Markup (automated): 2026-12-23, blocked, suite refuses to follow the ?amne= links on the start page; see the Markup line; evidence C:/dev/aifabriken/.runs/audits/2026-12-23-kvot2-elwyndaz/elwyndaz.github.io.json
- WCAG 2.2 AA (automated): 2026-12-23, needs-review, axe 0 violations on the start page; screen reader not tested; evidence C:/dev/aifabriken/.runs/audits/2026-12-23-kvot2-elwyndaz/elwyndaz.github.io.json
- OG image: 2026-10-25, pass, 1200x630 PNG, https://orgutveckling.se/og-image.png
- Database: 2026-10-25, none, static site
- ZAP baseline: 2026-10-27, n/a, static site on GitHub Pages with no server, cookies or forms; headers, TLS and markup are covered by their own columns, so a passive ZAP scan would repeat them
- Git history: 2026-12-23, warn, all 205 commits and the three zip files in the history: gitleaks clean, emails, phone numbers and names in the added lines read (images not viewed): no personal data about others found; Patrik's own CV and private Gmail (cv.html, commit author) are there, as on the public cv.html
- Mutation: 2026-12-23, n/a, no unit tests or package.json; the site is checked in browsers (check_layout.js, check_faq.py, check_csp.py)
- internet.nl: 2026-12-23, blocked, "Test error" from internet.nl on every try; DNS read separately: IPv6 yes, DNSSEC no, SPF ~all, DMARC p=none
- Dependabot: 2026-12-23, pass, 0 open alerts

## Tillväxt

Skrivs av tillvaxt (C:\dev\tillvaxt) varje vecka. Ändra inte för hand.

- AI-synlighet: 2026-12-28, 3/9 svar nämner sajten
- Teknik: 2026-12-28, 2 sidor med anmärkning av 25
- Rapport: 2026-12-28, https://github.com/Elwyndaz/tillvaxt/blob/main/rapporter/orgutveckling/2026-12-28.md
- Google-klick 28d: 2026-12-28, ej körd (se rapporten)
- Visningar 28d: 2026-12-28, ej körd (se rapporten)
- Snittposition: 2026-12-28, ej körd (se rapporten)
- Sidvisningar 7d: 2026-12-28, 227 (uppskattning, Cloudflare samplade svaret)
- Sidkrockar: 2026-12-28, ej körd (se rapporten)
- Indexerat: 2026-12-28, ej körd (se rapporten)
- Larm: 2026-12-28, 1: gsc ej körd
