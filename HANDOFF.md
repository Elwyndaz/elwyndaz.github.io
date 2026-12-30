---
schemaVersion: 1
status: active
currentGoal: Göra orgutveckling.se synlig i lokal sökning i Umeå
nextAction: Fyll Google Business Profile i ägarkontot (foton, tjänst per kurs, kategori Företagsutbildning) och be tidigare deltagare om omdömen (P0 i BACKLOG.md). Bing Webmaster Tools och Bing Places (P1). Läs de fem artiklarna från 2026-10-28, de står under Patriks namn.
blockers: []
reviewedAt: 2026-12-30
---

**2026-12-29, Cloudflare (1229c):** cacheregel för versionerade filer (31 dagar i webbläsaren) och Google-värdarna borta ur CSP:n, båda live i zonen. Värden, mätning och hur man backar: de avbockade raderna i `BACKLOG.md`. En fil som byts under `/fonts/` måste få ny `?v=` i `fonts/fonts.css` och i preload, annars ser återbesökare den gamla i upp till 31 dagar.

# Handoff: orgutveckling.se

## Läget

Sajten är live på `https://orgutveckling.se/` och tekniskt i ordning: 20 indexerade URL:er i sitemapen, alla med status PASS.

Google Keyword Planner bevisade den 20 augusti att sökvolymen för **`excelkurs umeå`** är **10–100** sökningar/månad (exakt samma som `ledarskapsutbildning umeå`), medan `excelutbildning` gav 0–10. Marknaden för Excel är stark både lokalt och nationellt (`excelkurs online` 1 000–10 000 sök/mån, `excelkurs för ekonomer` med bud upp till 108 kr/klick).

## Recent work

**2026-11-18: backlogsvep (agent).** IndexNow infört: nyckelfil i reporoten och `.github/workflows/indexnow.yml` som pingar efter varje Pages-bygge. Första körningen 2026-11-18 08:45: 24 URL:er, HTTP 202 (mottaget, nyckeln valideras av Bing). Källänkar i de nio äldre artiklarna (P2) tillagda och tre faktafel rättade, se BACKLOG; övriga faktafynd står där som `[needs-info]`. P0/P1-punkterna (företagsprofil, omdömen, Bing Webmaster, länkförfrågningar) kräver Patriks inloggning eller kontakt och är orörda.

**2026-10-28: CSP strängare, titlar kortade, fem nya artiklar med veckovis publicering.**

- **`'unsafe-inline'` borta ur `script-src`** i Transform Rule "Security headers", via API. `style-src` har det kvar (`style=`-attribut). Verifierat i Chromium mot produktion: 7 sidor, 0 CSP-fel, beacon laddar, mobilmenyn öppnar, mejllänken i `cv.html` byggs. Allt i 2026-09-11-posten nedan om att script behöver `'unsafe-inline'` gäller inte längre.
- **Titlar:** artikellayouten la till 39 teckens suffix. Suffixet borta, valfritt `seo_title` i frontmatter styr `<title>` (H1, og och schema använder fortfarande `title`). 13 av 22 sitemapsidor över 60 tecken, nu 2: Excel 62, BAM 69 (orörd, kontrollgrupp).
- **Omindexering behövs inte:** URL-inspektionen visar excel- och ledarskapssidan crawlade 2026-10-14/15, PASS.
- **`utbildningar.html`-misstanken från 2026-09-09 avskriven:** live-filen är byte-identisk med repot, ingen `/cdn-cgi/l/`-länk.
- **Fem artiklar** (ekonomer, HR, nybörjare, psykologisk arbetsmiljö, transformativt ledarskap), skrivna av fem agenter och granskade av en sjätte med ren kontext. Kritikern testade formlerna i svensk Excel via COM och läste AFS 2023:2 i fulltext. Sex MÅSTE-fynd rättade, bland annat: `AVKORTA(ÅRDEL(...))` ger ett år för mycket före årsdagen (struken), felciterad Judge och Piccolo, "öresavrundning" fel term, och HR-artikeln bad kunder skicka riktiga personuppgifter. Nybörjarartikeln döptes om från `excelkurs-for-nyborjare-umea` till `excel-for-nyborjare` så den inte konkurrerar med landningssidan om "excelkurs umeå".
- **Verifierat i Excel:** `DATEDIF` tar `"Y"` i svensk Excel; Microsofts svenska hjälpsida visar `"Å"`, vilket ger fel. Samtliga formler i de fem artiklarna körda i lokal svensk Excel 16 via COM med `FormulaLocal`: 30 av 30 kontroller rätt (XLETAUPP mot tabell och efter infogad kolumn, SUMMA.OMF över periodgränser, PRODUKTSUMMA, datumformlerna, kontrollcellen, DATEDIF runt årsdagen, lönerevisionen, nybörjarformlerna). Skriptet låg i sessionens scratchpad, inte i repot.
- **Nybörjarartikeln omskriven kring tabellen** på Patriks idé: `Ctrl+T` ger sortering, filtrering, summarad (Summa, Medel med mera via `DELSUMMA`, räknar bara synliga rader), beräknade kolumner och diagram som växer. Varje påstående testat i Excel via COM och granskat av en andra agent (0 MÅSTE, 9 BÖR åtgärdade).
- **Källänkar** till primärkällor (av.se, imy.se, PubMed, Microsoft) i alla fem, alla HTTP 200. tillvaxt-researchens punkt 10 (GEO-studien): källhänvisningar ökar chansen att citeras i AI-svar. De tio äldre artiklarna har nästan inga, se BACKLOG.
- **Publicering en per månad** (ändrat 2026-10-31 från en per vecka), sista onsdagen i månaden: ekonomer 2026-10-28 (live), nybörjare 2026-11-25, psykologisk arbetsmiljö 2026-12-30, HR 2027-01-27, transformativt ledarskap 2027-02-24. Kön räcker till februari. `.github/workflows/veckobygge.yml` bygger om Pages varje onsdag (veckokörningen står kvar, den publicerar bara det vars datum passerat); sitemapens artikeldel genereras nu av Liquid så framtida artiklar inte listas som 404. Mekaniken i `CONTEXT.md` under Artikelserien.

**2026-10-11: mejlen flyttad från ImprovMX till Cloudflare Email Routing** (zonändring, ingen kod). `kontakt@orgutveckling.se` och catch-all vidarebefordras till Patriks verifierade privata adress. MX är `route1/2/3.mx.cloudflare.net`, SPF `v=spf1 include:_spf.mx.cloudflare.net ~all`, Cloudflares DKIM-post tillagd. Testmejl till `kontakt@` levererat 14:25 enligt Cloudflare-loggen. Gamla värden, för att backa: MX `mx1.improvmx.com` (prio 10) och `mx2.improvmx.com` (prio 20), SPF `v=spf1 include:spf.improvmx.com ~all`. ImprovMX-kontot stängt av Patrik 2026-10-11. Cloudflare kan inte skicka mejl, bara ta emot.

**2026-10-06: nattbatch på grenen `batch/2026-10-06`, mergad till `main` och deployad 2026-10-07 på Patriks order.**

- **Inga inline-skript eller inline-hanterare kvar.** `onclick="toggleMenu()"` är
  borta ur alla 16 sidmallar och binds i `site.js`; skriptet i `cv.html` ligger i
  nya `cv.js`. Typsnitten laddas med vanlig `<link rel="stylesheet">` i stället för
  `preload` + `onload`, vilket också tar bort `link[as]`-felet i markup-kolumnen.
  Det som står under 2026-09-11 om varför CSP:n behöver `'unsafe-inline'` för
  script gäller alltså inte längre: grenen är live sedan 2026-10-07. `style-src` behöver det
  fortfarande (`style=`-attribut).
- **Ny check: `python check_csp.py`** efter `jekyll build`. Verifierad åt båda håll:
  föll på 24 av 25 sidor före ändringen, 0 efter.
- Verifierat i Chromium med sajtens riktiga CSP minus `'unsafe-inline'` i
  `script-src`: 16 sidor, 0 konsolfel, menyn öppnar och stänger, typsnitten laddar,
  e-postlänken i `cv.html` byggs. `check_faq.py` 0 avvikelser, `check_layout.js`
  0 overflow på 15 sidor x 4 bredder.
- **Kvar för Patrik:** regeländringen i Cloudflare, säker att göra nu när mergen är live (2026-10-07). Cloudflares
  egna injicerade skript är inte testade mot den strängare CSP:n, se `BACKLOG.md`.
- **Ny artikel skriven:** `_posts/2026-10-07-lar-dig-pivottabeller-snabbt.md`, med i
  `sitemap.xml`. Publicerad 2026-10-07 (omdaterad från 2026-10-06 före merge).
  Läs den: texten ligger nu live under ditt namn.
- Keyword Planner-punkten i `BACKLOG.md` bockad: den var gjord 2026-08-20.
- **Inte gjort:** avläsningen av Excel-hypotesen. `gsc`-MCP:n svarade inte
  (timeout på `list_properties`). Punkten står kvar öppen.
- `check_layout.js` kördes från en kopia på port 8794: port 8791 var upptagen av
  en annan process på maskinen. Skriptet i repot är orört.

**2026-09-11: säkerhetsheaders, HTTPS-tvång och security.txt, allt i Cloudflare.**

- En extern skanner hade rätt på alla åtta punkter: HTTP svarade 200 utan
  omdirigering, och HTTPS-svaret saknade HSTS, CSP, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy, Permissions-Policy och security.txt.
- GitHub Pages kan inte sätta headers (ingen `_headers`-fil), så allt lades i
  Cloudflare-zonen via API, **ingen kodändring i repot**:
  - Always Use HTTPS på: `http://` svarar nu 301 till `https://`.
  - HSTS `max-age=15552000` (sex månader), utan includeSubDomains och preload.
    Preload är nästan oåterkalleligt, därför avstått.
  - En Response Header Transform-regel ("Security headers") sätter CSP,
    `X-Frame-Options: DENY`, nosniff, `Referrer-Policy:
    strict-origin-when-cross-origin` och Permissions-Policy.
  - **CSP:n tillåter `'unsafe-inline'` för script och style**, eftersom sajten
    har `onclick`/`onload` i markup, `style=`-attribut och ett inline-script i
    `cv.html`. Den släpper igenom Google Fonts och Cloudflares
    analytics-beacon, blockerar inramning, plugins och främmande scriptvärdar.
    Läggs en ny extern resurs till (t.ex. YouTube-embed) måste regeln
    uppdateras, annars blockeras den tyst. Kolla konsolen.
  - security.txt via Cloudflares Security Center: kontakt
    `kontakt@orgutveckling.se` och kontaktsidan, löper ut 2027-09-11.
    **Förnya före dess**, annars räknas filen som ogiltig.
- Verifierat med curl (alla headers i svaret) och Playwright: startsidan,
  kontakt och cv.html laddar utan ett enda konsolfel under den nya CSP:n.
- Raden "ingen CSP i zonen att öppna" i posten 2026-08-27 gäller inte längre.
**2026-09-10, senare: AFS-hänvisningarna uppdaterade och BAM-meriten publicerad.**

- **Regelförnyelsen var inte inarbetad.** Arbetsmiljöverket slog 2025-01-01 ihop
  ett sjuttiotal föreskrifter till femton. Artiklarna hänvisade fortfarande till
  de upphävda numren. Verifierat mot av.se:
  - `AFS 2001:1` → **`AFS 2023:1`**, "Systematiskt arbetsmiljöarbete –
    grundläggande skyldigheter för dig med arbetsgivaransvar".
  - `AFS 2015:4` (OSA) → **`AFS 2023:2`**, "Planering och organisering av
    arbetsmiljöarbete". AFS 2015:4 ligger under *upphävda föreskrifter* på av.se.
  - Kravet heter numera **"tillräckliga kunskaper"**, inte "tillräcklig
    kompetens". Citatet i `ar-bam-obligatoriskt.md` var alltså fel ord.
  - Ändrat i `_posts/2026-07-06-ar-bam-obligatoriskt.md`,
    `_posts/2026-04-27-vad-ingar-i-bam-utbildning.md` och
    `_posts/2026-02-23-bam-och-sam-skillnad.md` (som saknade nummer helt).
    De gamla numren står kvar där de behövs som "ersatte den tidigare …".
- **Startsidans FAQ citerar nu AFS 2023:1.** I den tidigare ändringen samma dag
  utelämnades paragrafen medvetet eftersom numret inte var verifierat. Nu är det
  det. Synlig text och `FAQPage`-schemat ändrade i par.
- **`bam-utbildning-umea.html`: föråldrad källänk.** Länken till Arbetsmiljöverket
  pekade på `…/systematiskt-arbetsmiljoarbete-sam/`; sökvägen saknar numera
  `-sam`. **Inte HTTP-verifierad** — av.se är blockerad från utvecklingsmiljön,
  URL:en är tagen från Arbetsmiljöverkets nuvarande indexerade sida. Kontrollera
  den i webbläsaren.
- **BAM-handledarskapet tillagt på `bam-utbildning-umea.html`** — se varningen om
  kontrollgruppen nedan. Ny rad 06 i "I korthet", en mening i brödtexten och
  `instructor` med `hasCredential` i `Course`-schemat.
- **Terminologin kontrollerad.** Prevents egen process ger ett **diplom** som
  gäller i tre år med recertifiering, och det är diplomet som ger tillgång till
  kursmaterialet och rätten att utbilda i BAM. "Diplomerad BAM-handledare" är
  alltså rätt term; "certifierad" används löst av tredje part. Formuleringen på
  sajten är densamma som i `cv.html`.
- Kontroller gröna: `check_faq.py` 0 avvikelser, `check_layout.js` 0 overflow på
  15 sidor × 4 bredder, all JSON-LD validerad.

**2026-09-10: granskning av innehåll, form och kod åtgärdad (tio punkter).**

- **`index.html`: felaktigt myndighetspåstående borttaget.** FAQ:n påstod att
  BAM-kursen "uppfyller Arbetsmiljöverkets krav". Arbetsmiljöverket godkänner
  inte arbetsmiljöutbildningar, och sajtens egen artikel
  `_posts/2026-07-06-ar-bam-obligatoriskt.md` säger korrekt motsatsen — sajten
  motsade alltså sig själv. Omskrivet i både synlig FAQ och `FAQPage`-schemat.
  Ingen AFS-paragraf citeras: AFS 2001:1 ersattes av det nya regelverket 2025.
- **`om-oss.html`: regi-anvisningarna låg publicerade som brödtext.**
  Platshållarrutan och noten "Ett enda porträtt, stort. Inget kollage, ingen bild
  från en utbildningssal." var ett formgivarnotat på sidan. Borttagna; texten tar
  nu hela bredden. `.about-grid`, `.portrait` och `.portrait-placeholder` står
  kvar i `style.css` så att rutan kan återställas när porträttet finns, se
  `BACKLOG.md`.
- **`sitemap.xml`: två fel.** `/ai/` låg med trots att den enligt `CONTEXT.md`
  medvetet ska förbli 404 (beslutat 2026-08-15) — vi skickade alltså en avsiktlig
  404 till Google. Artikeln 2026-08-20 (AI och Copilot i Excel) saknades helt.
- **Antalet program stämde inte.** `kontakt.html` sa "tre utbildningar", övriga
  sidor "fyra program". `index.html` sa dessutom "öppna och interna", vilket
  motsäger produktbeslutet i `CONTEXT.md` (aldrig anmälan, inget katalogdatum).
- **Startsidans title bar fel sökordsform.** Den använde `Excel-utbildning` med
  bindestreck, formen som Keyword Planner avfärdade 2026-08-20 (`excelkurs umeå`
  10–100/mån mot `excelutbildning` 0–10). Startsidan är sajtens enda rankande
  sida (position 5,1, tolv av femton klick), så det är den mest värdefulla titeln
  på sajten. Även `case.html`. Meta-taggarna (`description`, `og:title`,
  `og:description`, `twitter:*`) är omlagda på båda sidorna i samma pass.
  **Kvar med bindestrecksformen:** `Course`-namnen och FAQ-frågan "Vad ingår i en
  Excel-utbildning hos er?" i `index.html`, `Course`-namnet och ingressen på
  `case.html`, samt `description` i `_config.yml`. Det är synligt innehåll och
  strukturerad data, inte metadata, och FAQ-frågan kräver att `check_faq.py` körs
  om eftersom schemat måste matcha den synliga texten ordagrant.
- **BAM-handledarskapet syntes inte på den publika sajten.** Att Patrik är
  diplomerad BAM-handledare via Prevent stod bara i `cv.html`, som är
  `noindex, nofollow` och medvetet ligger utanför arkitekturen — alltså osynligt
  för både kund och Google. Tillagt på `om-oss.html` (faktaraden plus
  `hasCredential` i `Person`-schemat) och i startsidans BAM-fråga i FAQ:n, i både
  synlig text och `FAQPage`-schemat. Formuleringen "diplomerad BAM-handledare via
  Prevent" är hämtad ordagrant från `cv.html`. **`bam-utbildning-umea.html` är
  medvetet inte ändrad**: den är kontrollgrupp för sökordshypotesen fram till
  avläsningen 2026-09-26. Det är den sida där meriten gör mest nytta
  kommersiellt, så lägg in den där direkt efter avläsningen.
- **Tillgänglighet: dekorativa siffror lästes högt.** `01`–`04` låg inuti
  länkarna i mobilmenyn (15 sidor + artikellayouten) och i registerraderna
  (8 sidor), så skärmläsare sa "01 Utbildningar". `aria-hidden="true"`.
- **Fem oanvända bilder borttagna**: `COU.webp`, `boka-utbildning-umea.webp`,
  `excel-utbildning-umea.webp`, `utvarderingar-umea.webp` och `og-image.webp`
  (den sista död sedan OG-fixen 2026-08-27 lade om allt till PNG).
- **`style.css`: latent overflow-bugg.** `.register-row` och `.link-row` använde
  bar `1fr` där `.book-row` redan använde `minmax(0,1fr)`. Det är exakt fällan
  `CONTEXT.md` beskriver: en grid-cell kan inte krympa under sitt innehålls
  minsta bredd så länge `min-width` är `auto`. Åtgärdat i både grundregeln och
  mobilvarianterna.
- Kontroller gröna: `check_faq.py` 0 avvikelser (index: 5 par matchar),
  `check_layout.js` 0 overflow på 15 sidor × 4 bredder.
- **Medvetet inte gjort:** e-postadressen ligger kvar i klartext i JSON-LD på
  `index.html`, `kontakt.html` och `om-oss.html`, vilket gör `site.js`-
  obfuskeringen verkningslös men kostar att adressen försvinner helt utan JS.
  Att lösa det åt det ena eller andra hållet är ett beslut, inte en bugg.

**2026-08-27, kväll: Cloudflare Web Analytics påslaget, policy version 1.1.**

- Patrik valde "Enable, JS snippet automatically injected" för zonen
  `orgutveckling.se` (Cloudflare-dashboarden, Observe → Web Analytics). Cloudflare
  injicerar `beacon.min.js` i all HTML; cookiefri sidvisningsstatistik per sökväg.
  Ingen kodändring, ingen CSP i zonen att öppna.
- `integritetspolicy.html`: avsnittet Besöksmätning beskriver nu tjänsten och
  rättslig grund i stället för att säga "ingen analystjänst alls". Google Fonts
  är inte längre "den enda tredjeparten".
- Två sessioner skrev policy samtidigt den här kvällen; den här behölls, dubbletten
  `integritet.html` slängdes innan push.

**2026-08-27: integritetspolicy, sajten saknade informationsplikt helt.**

- Ny `integritetspolicy.html` i registerlayouten, med i `sitemap.xml` och länkad
  från sidfoten på samtliga sidor plus artikellayouten.
- Täcker Cloudflare, GitHub Pages, Google Fonts och förfrågningsformuläret.
  **Formuläret är den enda punkten där uppgifter når mig**, och även där indirekt:
  det bygger en mailto som besökaren skickar själv, så sajten tar aldrig emot
  något.
- **Ingen cookiebanner, och det är rätt.** Sajten sätter inga cookies och använder
  ingen `localStorage`. Samtyckeskravet i lagen om elektronisk kommunikation
  triggar på lagring eller läsning på besökarens enhet, och när ingenting lagras
  triggas det aldrig. GDPR:s informationsplikt gäller ändå eftersom IP-adresser
  behandlas, och den fyller policyn.
- Sidfotens underrad fick en länkstil i `style.css`, den saknade en.
- `jekyll build` grönt, `check_faq.py` 0 avvikelser, `check_layout.js` 0 overflow
  på 15 sidor x 4 bredder.


**2026-08-27: OG-bilden var WebP, alltså osynlig i de flesta delningar.**

- `og:image` pekade på `og-image.webp`. LinkedIn, Slack och iMessage renderar inte
  WebP alls, och Facebook är opålitligt. `og-image.png` (1200x630) låg redan i repot
  oanvänd. Alla sidor plus `_layouts/artikel.html` pekar nu på PNG:en.
- `og:image:width`, `height` och `type` tillagda. Utan dem hämtar skraparen bilden
  och mäter den själv, vilket är varför en förhandsvisning ibland dyker upp först
  vid andra delningen.
- `twitter:card` var `summary` (liten kvadrat) på alla sidor utom artikellayouten,
  och `twitter:image` saknades helt utanför artiklarna. Båda rättade.
- **Regel:** WebP är rätt för bilder på sidan, aldrig för `og:image`. Skrapare är
  inte webbläsare.

**2026-08-26: hero-rubriken på startsidan kolliderade radvis.**

- `line-height:.9` på `.page-head.hero h1` lät g:et i "fungerar" gå in i raden
  under ("verkligheten"). Satt till `line-height:1`. Bara startsidans hero
  påverkas, övriga sidrubriker ligger kvar på `.95`.
- `node check_layout.js` grön: 14 sidor x 4 bredder, 0 overflow.

**2026-08-20: Excelsidan on-page optimerad och ny artikel om AI/Copilot i Excel publicerad.**

- Google Keyword Planner körd: sökvolymen bekräftades på ordet `kurs` snarare än `utbildning`.
- `excel-utbildning-umea.html` uppdaterad i title, meta description, H1, ingress och sektioner för att naturligt fånga `excelkurs umeå`, `grundkurs i excel`, `excel för ekonomer` och `excel för självlärda`.
- Ny artikel: `_posts/2026-08-20-ai-och-copilot-i-excel.md` ("AI och Copilot i Excel: vad fungerar, vad är en gimmick och vad behöver du kunna själv?"). Innehåller reella use cases, tre fallgropar, extern länk till Kenji Explains, brygga till `buildapp.se` och internlänk till excelkursen.
- Strukturerad data uppdaterad (`Course` och `BreadcrumbList`).
- Kontroller gröna: `python check_faq.py` (0 avvikelser), `node check_layout.js` (0 overflow på 320–768 px), Playwright-rendering PASS.

**2026-08-12: hela sajten redesignad** enligt `HANDOFF-REDESIGN.md`.

- Kortbaserad layout ersatt av registerlayout: hårfina linjer, numrerade rader,
  metadata i monospace, radie 0, inga cards. Ett mörkt statement per sida.
- Paletten helt utbytt. Grafit, Petrol och Lera utgår. Nya värden i `style.css`.
- Ordmärket `ORG / UTVECKLING` ersätter den gamla `.cou-mark`-loggan.
- Navigationen är nu Utbildningar, Kunskap, Om oss, Kontakt. Artiklar, lästips
  och länktips samlas under Kunskap. "Utvärderingar" är borta ur navigationen men
  `case.html` lever kvar som destination.
- Designsystemet flyttat till en delad `/style.css`, sidlogiken till `/site.js`.
  Slut på att synka tio inbyggda `<style>`-block för hand.
- Nya sidor: `om-oss.html`, `tack.html`, `404.html`.
- `kontakt.html` har fått ett riktigt förfrågningsformulär med chips för ämne och
  format. Det har ingen backend utan bygger en mailto.
- Strukturerad data utökad och följer med till samtliga nya sidor.
- `CONTEXT.md`, `docs/project-state.md`, `sitemap.xml` och `BACKLOG.md`
  uppdaterade i samma pass.

**2026-08-13, samma leverans:**

- Ruby 3.3 och Jekyll 4.4 installerade, så bygget kan verifieras lokalt.
- `cv.html` ombyggd enligt eget designunderlag, med print-CSS.
- Ny artikel: "Psykologisk trygghet i arbetsgrupper" (åttonde totalt).
- Död indexerad URL `/2025/05/23/excel-funktioner-som-sparar-tid.html` rättad med
  canonical och vidarebefordran.
- Designunderlaget exkluderat ur bygget, det hade annars publicerats.

**2026-08-15: Excelsidan lagd om till hopskrivet sökord, plus en mäträttelse.**

- **Rättelse:** påståendet att sajten fått noll klick, och att första klicket kom
  18 juli, var fel. Sajten har **15 klick på 90 dagar**. Frågedimensionen i GSC
  anonymiserar sällsynta sökningar, så frågetabellen summerar till 0. Mät på sida
  eller datum, och på 90 dagar. Se `BACKLOG.md` under "SEO-läget 2026-08-13".
- Excelsidan använde `excel-utbildning` med bindestreck genomgående och den
  hopskrivna formen aldrig. Nu omlagd i title, h1, meta, brödtext, FAQ och all
  strukturerad data, plus `excelkurs` som andra sökform. Hela underlaget och
  mätplanen ligger i `BACKLOG.md` under "Excel-hypotesen".
- **BAM-sidan lämnades medvetet oförändrad som kontrollgrupp.** ⚠️ **Detta gäller
  inte längre fullt ut:** sidan ändrades 2026-09-10 på beslut av Patrik, för att
  få ut BAM-handledarskapet. **Sökordsformen är orörd** — `BAM-utbildning` med
  bindestreck står kvar överallt, så själva hypotesen (hopskrivet mot bindestreck)
  går fortfarande att läsa av. Men sidan har fått nytt innehåll, så en förändring
  i dess siffror kan inte längre tolkas som ren nolleffekt. Väg in det vid
  avläsningen efter 2026-09-26.
- **Ny bugg hittad och rättad:** BAM-sidans `FAQPage`-schema saknade en mening
  som stod i den synliga texten. Google kräver att de matchar. `check_faq.py`
  lades till i repot och ska köras efter varje `jekyll build`.

**2026-08-15, samma dag: mobilvyn var trasig på två sidor.**

- Startsidan var **592 px bred på en 375 px skärm**, kontaktsidan 743 px.
  Grundorsaken på startsidan och `om-oss.html` var densamma: rutnätet låg som
  inline-`style` i HTML:en och vann därmed över mediefrågan vid 780 px, så
  högerspalten stod kvar på fast pixelbredd. Se regeln i `CONTEXT.md`.
- Kontaktsidan föll på att `<fieldset>` har `min-inline-size:min-content` inbyggt
  i webbläsaren och att chip-raden är en nowrap-flexrad på 686 px.
- Sidfoten sprack på 320 px eftersom `kontakt@orgutveckling.se` satte 155 px
  minsta kolumnbredd. Rubriker fick `overflow-wrap:break-word`, svenska
  sammansättningar som "Ledarskapsutbildning" får inte plats på en smal skärm.
- **`check_layout.js` tillagd** och ska köras före push, som `check_faq.py`.
  Verifierad genom att buggen återinfördes: checken föll på den.

**2026-08-14: riktigt kursinnehåll på ledarskapssidan.**

- Listan heter nu **Upplägg** och beskriver de sex handledningstillfällena i
  stället för utbildningens egenskaper, vilket var hela poängen med
  backlog-punkten. 01, 02 och 06 är fasta, 03 till 05 väljs utifrån
  kartläggningen vid första tillfället.
- Områdena bakom de valbara tillfällena beskrivs parafraserat i löptext. Bokens
  modullista publiceras aldrig, se `CONTEXT.md`.
- RCT-belägget stod redan i ingressen och i FAQ:n, så det upprepas inte en tredje
  gång. Orten och det digitala alternativet flyttades ned i brödtexten så att
  inget påstående försvann när den gamla listan togs bort.
- `.playwright-cli/` tillagd i `.gitignore`.

Tidigare: teknisk SEO, tre landningssidor, Jekyll-blogg, Google Business Profile,
WebP-bilder med ASCII-namn.

## Deploy

Pushad till `main` 2026-08-13 som commit `13941b5`. GitHub Pages byggde utan fel
på 73 sekunder. Verifierat i produktion: samtliga sjutton URL:er svarar 200,
den gamla artikel-URL:en vidarebefordrar med canonical och robots `noindex,
follow`, designunderlaget svarar 404 (alltså korrekt exkluderat), och den nya
designen ligger live.

## Verification

- Alla tolv sidor kontrollerade i webbläsare på 1440 px och 390 px.
- Inga brutna interna länkar, exakt ett `<h1>` per sida, inga konsolfel.
- **Rättelse 2026-08-15:** påståendet "ingen horisontell scroll" var fel. Det
  var kontrollerat med ögat på 390 px, och just 390 px är den bredd där
  startsidans fel är minst synligt. Mätt med Playwright föll två sidor:
  startsidan (592 px bred på 375 px skärm) och kontaktsidan (743 px). Rättat och
  automatiserat, se `check_layout.js`. Kontrollera aldrig sidbredd med ögat igen.
- Förfrågningsformuläret testat: chips växlar, mailto byggs, statusmeddelandet
  visas.
- Externa källänkar på BAM- och Excel-sidorna kontrollerade med HTTP-anrop.
- Artiklarnas permalinks kontrollerade mot frontmatterns `date`.
- **Jekyll-bygget verifierat lokalt.** Ruby 3.3 och Jekyll 4.4 installerades
  2026-08-13. `jekyll build` går igenom utan fel, `/artiklar/` och alla sju
  artikel-URL:er genereras, ingen oredigerad Liquid finns kvar i utdata och all
  JSON-LD i hela bygget är giltig.
- Designunderlaget bekräftat exkluderat ur bygget.

## Unresolved details
- **Backlink-arbetet är prio 1 och inte påbörjat.** Det måste hållas gratis och
  lågtröskel: fritidsprojekt vid sidan av heltidsplugg, utan registrerad firma.
  hitta.se, eniro.se, handelskammare och utbildning.se är redan testade och
  avskrivna, se `BACKLOG.md`.
- **Öppna beslut och saknat innehåll** ligger samlat i `BACKLOG.md` under "Kvar
  från redesignen": porträttet till Om oss, favoriterna bland de 71 böckerna, om
  `lasning.html` och `lanktips.html` ska slås ihop, om filtrering ska bli egna
  URL:er, och innehållslistorna 01–05 på **Excel- och BAM-sidorna**.
  Ledarskapssidan är klar sedan 2026-08-14 och kan användas som mall.
- `cv.html` står medvetet **utanför** sajtens arkitektur: ingen nav-länk,
  `noindex, nofollow`, inte i `sitemap.xml`, gammal palett kvar. Synka aldrig in
  den, och räkna inte med den i copyright-årsbumpen.
- `lasning.html` är oväntat den mest visade sidan, men för orelaterade akademiska
  sökningar. Urvalet är för litet för att agera på.
- **Beslutat 2026-08-13: `lasning.html` och `lanktips.html` slås inte ihop**,
  trots att redesignspecen föreslår det. Se `CONTEXT.md` för motiveringen. Detta
  är ett låst beslut.

## Resume here

OG-fixen 2026-08-27 **ligger i `main`** (`og-image.png` på samtliga sidor). Raden
här sa tidigare att den var committad men inte pushad; det stämde inte,
kontrollerat 2026-09-10. Kör Facebooks Sharing Debugger och LinkedIn Post
Inspector så deras cache töms, annars ligger den trasiga förhandsvisningen kvar.
Det gäller särskilt LinkedIn, som ska användas för artikeldelning enligt
`nextAction`.

Företagsprofilen och omdömena enligt `nextAction`. Sedan backlinks.
**Dubbelkolla alltid mot `_posts/` innan du litar på artikellistan i
`BACKLOG.md`**, den har haft fel förut: "Konflikthantering för chefer" stod som
ogjord trots att den varit live sedan 2026-03-30.

## Granskning 2026-09-16

Cross-project audit run from elwyn-dash (session 5 in the daily note). Results written to `## Audits` in CONTEXT.md, findings appended to BACKLOG.md under `## Granskning 2026-09-16`. Headers on buildapp.se and the TLS grade are zone-level and are fixed once in Cloudflare, not here.

## Automated audit batch, 2026-10-06

Cross-project run from elwyn-dash with aifabriken `tools/audit-suite.ts` (headers, npm audit, secrets, Actions, markup, axe at one mobile viewport; TLS and Lighthouse not run). Results are the `(automated)` lines under `## Audits` in CONTEXT.md, findings under `## Granskning 2026-10-06` in BACKLOG.md. Markup fail on one rendered `<link as>`; axe clean (manual review still outstanding); headers fail because the orgutveckling.se CSP allows `script-src 'unsafe-inline'`. No application code or deployment changed. `reviewedAt` was left alone: the goal and next action above were not reviewed.

## Session 2026-11-17: podcast.html

- Ny sida `/podcast.html` (Kunskap, under Länktips): 51 direkta och 285 indirekta avsnitt av Dumma människor med arbetslivskoppling, filter Alla/Direkta/Indirekta (befintliga `site.js`, `data-filter-set`). Standardvyn visar bara de direkta. Källa: `docs/dumma-manniskor-arbetsliv.md` (genomgång 2026-11-02, bedömd på titel och beskrivning, inget lyssnat), generator `docs/bygg_podcast.py`. Länkad från footern på 14 sidor, från ingressen på `lanktips.html` och i `sitemap.xml`.

## Session 2026-11-24: tekniskt backlogsvep (Codex)

- Worktree: `C:/dev/elwyndaz.github.io-codex-1124`, gren `codex/sweep-2026-11-24`, från `6e2ace1`. Ren vid start. Granskad, committad och pushad av Claude samma dag.
- Omfattning: tekniska P0–P2-punkter, utan nya beroenden eller ändringar av artikeltext och sakpåståenden. Genomläsningen hittade inga öppna lokala kodpunkter inom urvalet. Ägarkonton, kontaktarbete, innehåll, `needs-info` och P3 lämnas till ägaren.
- Klar: layoutkontrollen hittade overflow på `lasning.html` vid 320 px. Rättat mobilkolumnens minsta bredd och radbrytning av boktitlar i `style.css`, samt uppdaterat alla CSS-versionslänkar till `2026-11-24`. Podcasten omgenererad från sin uppdaterade mall. Ny P2-punkt med evidens bockad i `BACKLOG.md`.
- Verifierat: Jekyll-bygge, `uv run check_faq.py` (19 FAQ-par), `uv run check_csp.py` (28 sidor), `check_layout.js` (16 sidor × 4 bredder, 0 overflow) och `git diff --check`. Python kördes med separat uv-cache i temp eftersom standardcachens lås nekades av sandboxen. Chromium behövde köras utanför sandboxen; samma layoutskript kördes med `chromium.launch` satt till `headless:false` från en Node-wrapper, utan ändring av kontrollfilen.
- Alla ändringar lämnas uncommittade för granskning. Artikeltexter, sakpåståenden, beroenden och publicering är orörda. Befintliga öppna P0–P2-punkter lämnas kvar av de skäl som anges i backloggens svepnot.

## Session 2026-11-24: funktionspass (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1124f`, gren `feat/2026-11-24` från `9ae3abd`. Klar, pushad till `main` och live.
- `769526c`: förfrågningsformuläret visar utkastet med kopieringsknapp efter skickat (mailto gör inget utan e-postklient), `kontakt.html?amne=` förväljer ämnet från kurssidorna, `site.js?v=2026-11-24` på 17 sidor. Detaljer och evidens i BACKLOG under "Funktionspass 2026-11-24". BAM-sidan fick bara nya länkmål på två knappar; sökordsformen är orörd.
- Öppna P0–P2 i övrigt kräver Patrik: företagsprofil och omdömen, Bing, länkförfrågningar, manuell indexering, pris för "Svara först", innehållet till guidesidan och `needs-info`-faktafynden.

## Session 2026-11-24: buggjakt (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1124h`, gren `hunt/2026-11-24` från `c909118`.
- `9cfed8b`: stängd mobilmeny tar inte längre fokus (sju osynliga tabbstopp på varje sida), Escape stänger, fokus följer menyn; filterchippen har `aria-pressed`; kopieraknappen nollställs vid nytt skick. `style.css` och `site.js` på `?v=2026-11-24b` (17 sidor).
- `f0abd43`: `check_layout.js` hade mätt en annan servers filer (localhost:8791 gick till `::1`, annan process). Rättad och utökad, se BACKLOG "Buggjakt 2026-11-24".
- Inte testat: skärmläsare på riktigt (bara attributen kontrollerade), Safari/iOS.

## Session 2026-11-25: buggjakt 2 (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1124k`, gren `hunt2/2026-11-24` från `f6d4a28`. Klar, pushad till `main`.
- Omfattning: sidor och flöden som buggjakten 2026-11-24 inte gick igenom (404, tack, integritetspolicy, artiklar, cv, andra besök), länkkontroll internt och externt, innehållsfel (decimalpunkt, engelska rester, titlar, bilder).
- `36aaf8c`: Kunskap sa 47 böcker (71), 404 sa sju artiklar (tolv), `tack.html` lovade att inget mer behövdes fast mejlet kanske inte gått. Resten genomgånget utan fynd, se BACKLOG "Buggjakt 2, 2026-11-25".

## Session 2026-11-25: fart, tillgänglighet och metadata (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1125s`, gren `speed/2026-11-25` från `64ce90e`.
- `df31a76`: kontrastfelet på `tack.html` (axe 3 noder, 3,04 mot 4,5) rättat, `fetchpriority="high"` på porträttet som är LCP på Om oss. Mätvärden före och efter, och två parkerade beslut (Newsreader utan `opsz`, cache-TTL i Cloudflare), i BACKLOG "Fart, tillgänglighet och metadata 2026-11-25".
- Mätskripten ligger utanför repot, i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\speed-elwyndaz.github.io\`.

## Session 2026-11-25: scenariojakt (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1125c`, gren `scen/2026-11-25` från `f18ddc7`. Klar, pushad till `main` och live.
- Omfattning: flerstegsscenarier (förfrågan redigerad och ångrad, två flikar, 336 poddrader med 4x CPU, breddbyte mitt i flödet, versionsparametrar), sedan egna typsnitt i stället för Google Fonts med mätning före och efter.
- `13b1124`: mobilmenyn stängs när vyn blir bredare än 780 px (platta vriden med öppen meny låste scrollen). `299c28d`: typsnitten från `fonts/` i stället för Google Fonts, integritetspolicy 1.2, live FCP/LCP 40–150 ms bättre och 0 förfrågningar till Google. Detaljer i BACKLOG "Scenariojakt 2026-11-25".
- Kvar för Patrik (zon): cacheregel för `/fonts/`, och Google-domänerna kan strykas ur CSP:n.

## Session 2026-11-25: webbläsarpass WebKit och Firefox (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1125x`, gren `xb/2026-11-25` från `c453209`. Klar, bara dokumentation pushad.
- Omfattning: huvudflödena i WebKit (Playwright, iPhone 13-profil) och Firefox 1440 px jämfört med Chromium. Skript utanför repot i `C:\Users\patri\AppData\Local\Temp\aifabriken-lanes\xb-elwyndaz.github.io\`.
- Resultat: ingen skillnad som drabbar en besökare, ingen kodändring. 16 sidor plus meny, filter, FAQ, förfrågan med decimalkomma och kopiering lika i WebKit 27.2 (Playwright), Firefox 157 och Chromium 156. WebKit-portens mailto-navigering är en Windows-egenhet, inte sajtens. Detaljer och den otestade bfcache-risken för mobilmenyn i BACKLOG "Webbläsarpass WebKit och Firefox 2026-11-25". Inte testat på riktig iPhone.

## Session 2026-11-25: preferenser och språk (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1125t`, gren `prefs/2026-11-25` från `dee77b1`. Klar, pushad till `main`.
- Omfattning: svensk text i alla användarsynliga strängar (stavning, särskrivning, decimalkomma, tankstreck), sedan mörkt läge, reducerad rörelse, 200 % textzoom vid 1280 och 390 px och forced colors med Playwright.
- `6d878ca`, `3b5212f`: i kontrastläge (forced colors) syntes inte menyknappen och valt filter såg ut som de andra; vid 200 % textzoom blev 14 av 17 sidor bredare än skärmen. Rättat i `style.css` (`overflow-wrap:anywhere` på `body`, streck som ram, `Highlight` på valt chip) och `cv.html`, `style.css?v=2026-11-25`. Text: "dras in", "Föreläsaren", tre poddbeskrivningar som låg en rad fel. Mörkt läge och reducerad rörelse utan fynd. Detaljer och evidens i BACKLOG "Preferenser och språk 2026-11-25".
- Kvar för Patrik: namnformen "Organisations-Utveckling" i strukturerad data mot "Organisationsutveckling" i titlar, och "Ett litet bolag" på `kontakt.html` (båda `needs-info` i BACKLOG).

## Session 2026-12-02: funktionspass (Claude)

- Worktree `C:/dev/_wt/elwyndaz.github.io-1202a`, gren `feat/2026-12-02` från `5515f10`. Klar, pushad till `main` och live.
- Godkända förslag: inga att bygga, alla tio förslag för repot i elwyn-dash `docs/proposals.json` är obesvarade. Förslaget om förifyllt ämne och kopieringsknapp byggdes redan 2026-11-24 (`769526c`) och är fortfarande obesvarat.
- `3971b53`, `e444eac`: mobilmenyn stängs när sidan återställs ur bfcache (bakåt efter ett menyval lämnade menyn öppen över sidan). Bekräftat live före och rättat live efter, se BACKLOG "Funktionspass 2026-12-02". `site.js?v=2026-12-02b` på 17 sidor. BAM-sidan fick bara den nya versionsparametern.
- Övriga öppna punkter kräver Patrik (beslut, innehåll, inloggning, zonändring) eller är `needs-info`.


## Session 2026-12-07: olänkad sida systematisk-oversikt.html (main, startad i `C:\dev\uppsats`) KLAR

- **Gjort:** `systematisk-oversikt.html`, genererad av `C:/dev/uppsats/verktyg/bygg_manual.py` ur uppsatsrepots `metod/manual-systematisk-oversikt.md`: metodmanual för en systematisk översikt av RCT:er med ett flödesschema överst. Schemats 71 chip är `<details>` som fälls ut med förklaring och en eller flera länkar (118 länkar), stegrubrikerna länkar till avsnitten; ingen JavaScript. `noindex, nofollow`, ingen nav-länk, inte i sitemap, ingen footer, samma mönster som `/forskning/`. `check_csp.py` OK (30 sidor), `check_layout.js` OK (17 sidor x 4 bredder); med alla chip utfällda är sidan 360 px på 375 px skärm (mätt i Chromium). Redigera aldrig sidan här: ändra källan i uppsats och kör skriptet.

## Session 2026-12-08: nattpass (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1208n`, gren `natt/2026-12-08` från `84b3dc3`. reviewedAt 2026-12-08.
- `050de6b`: "Läs vidare" under artiklarna visar samma kategori först (förut alltid de tre senaste, alla Excel). `5b33615`: meta description på Excelsidan 167 till 147 tecken, Utbildningar 162 till 155. Evidens i BACKLOG "Nattpass 2026-12-08".
- Kvar för Patrik: sidorutans knapp till kategorins kurssida, parkerad för Excel-hypotesens skull (BACKLOG, samma avsnitt).

## Session 2026-12-08: nattpass 4 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1208p`, gren `natt4/2026-12-08` från `64f5740`. reviewedAt 2026-12-08.
- `8a1ee20`: ankarlänkar ("Se utbildningar" på mobil, stegrubrikerna i `systematisk-oversikt.html`) landade under det klistrade sidhuvudet. `scroll-padding-top:96px` på `html`, `style.css?v=2026-12-08` på 17 sidor. Evidens i BACKLOG "Nattpass 4, 2026-12-08".
- Kvar i uppsatsrepot: `bygg_manual.py` skriver `style.css?v=2026-11-25`; nästa körning där bör ta det aktuella datumet.

## Session 2026-12-09: nattpass 6 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1208r`, gren `natt6/2026-12-08` från `280699a`. reviewedAt 2026-12-08 (passet startade 2026-12-08).
- Ankarfixen kontrollerad live på alla sitemapsidor plus `/konflikt/`, `/video/`, `/forskning/`, `systematisk-oversikt.html`: bara startsidans `#utbildningar` var fel (rubriken 75 respektive 113 px under sidhuvudet, sektionens padding ovanpå de 96 px). Rättat med negativ `scroll-margin-top` på `section.band`, `style.css?v=2026-12-09`. Evidens i BACKLOG "Nattpass 6, 2026-12-09". CONTEXT: sidhuvudet är 84 px på dator, inte 69.
- Kvar i uppsatsrepot: `.manual h2{scroll-margin-top:16px}` i `bygg_manual.py` kan strykas (BACKLOG, samma avsnitt).

## Session 2026-12-09: nattpass 8 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1209b`, gren `natt8/2026-12-09` från `c526d28`. reviewedAt 2026-12-09.
- Inga agentklara backlogpunkter; en headless-skanning av alla byggda sidor (360, 390, 1440 px, Chromium och WebKit) gav två fel som besökare ser.
- `4512276`: formulärets ämnes- och formatval radbryts på mobil (val låg dolda utanför skärmen, också ett förvalt "Organisationsutveckling"). `a3e45f2`: formelrutorna i två Excelartiklar radbryts i stället för att klippas (sidan var 635 px bred). `5f3f280`: `check_layout.js` mäter också artiklarna i `_site`. `style.css?v=2026-12-09c`. Evidens i BACKLOG "Nattpass 8, 2026-12-09".
- Kvar för Patrik: filterraderna på Läslistan, Länktips och Kunskap döljer filter på mobil (designval, BACKLOG samma avsnitt).

## Session 2026-12-09: nattpass 10 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1209d`, gren `natt10/2026-12-09` från `a596dad`. reviewedAt 2026-12-09.
- Omfattning: inga agentklara backlogpunkter; headless-flöden som tidigare pass inte täckte (bara tangentbord i tre motorer, Firefox vid 360/390 px, Slow 3G).
- `d5e8219`: tangentbordsfokus på ett delvis synligt filterchip rullar fram det. `6993ca6`: med reducerad rörelse fick stängknappen inget fokus när mobilmenyn öppnades (`style.css?v=2026-12-09d`). `534de67`: öppen mobilmeny gör resten av sidan `inert`, så Tab inte går till dolt innehåll bakom (`site.js?v=2026-12-09b`). Evidens i BACKLOG "Nattpass 10, 2026-12-09". Firefox-bredder och Slow 3G utan fynd.
- Inte testat: skärmläsare, riktig iPhone.

## Session 2026-12-09: nattpass 14 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1209h`, gren `natt14/2026-12-09` från `85752d4`. reviewedAt 2026-12-09.
- Omfattning: tomma lägen och fellägen (skript som inte laddas, tomt och extremt formulär, ogiltiga `?amne=`, offline, typsnitt saknas).
- `79afe5b`: formuläret utan `site.js` lade namn, e-post och telefon i adressen och tömde fälten; nu `method="dialog"` plus en anteckning som `site.js` döljer, `site.js?v=2026-12-09c`. Evidens i BACKLOG "Nattpass 14, 2026-12-09".
- Kvar för Patrik: tom e-postadress i sidfoten utan `site.js` (spamskyddet, BACKLOG samma avsnitt).

## Session 2026-12-23: kvotbatch (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223a`, gren `kvot/2026-12-23` från `b452c07`; källändringen i uppsatsrepot på en gren med samma namn. reviewedAt 2026-12-23.
- `ffe90e5`: stegrubrikerna i `systematisk-oversikt.html` landar 27 px under sidhuvudet i stället för 43. Därefter: punktlistor inuti numrerade listor får inte längre listans nummer (`style.css?v=2026-12-23`). Evidens i BACKLOG "Kvotbatch 2026-12-23".
- Word-kopian av manualen i OneDrive är inte ombyggd: bara webbsidans CSS ändrades, texten är densamma.
- Kommande datum: artikeln om psykologisk arbetsmiljö publiceras 2026-12-30 av veckobygget. Efter nyår ska `&copy; 2026` bytas för hand i sidfoten på 14 statiska sidor och i `docs/podcast.mall.html` (CONTEXT, Constraints).

## Session 2026-12-23: sidfoten vid förstorad text (Claude, från video-repot) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223v`, gren `kvot/2026-12-23-sidfot` från `2b98099`. reviewedAt 2026-12-23.
- Sidfotens spalter viker sig efter textstorleken (`@container` i em), `style.css?v=2026-12-23b` på alla sidor. Evidens i BACKLOG "Kvotbatch 2026-12-23, sidfoten".
- `systematisk-oversikt.html` fick `?v=2026-12-23b` direkt i filen; `bygg_manual.py` i uppsatsrepot skriver annan version och bör ta den aktuella vid nästa körning.

## Session 2026-12-23: kvotbatch 2 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223d`, gren `kvot2/2026-12-23` från `69a750a`. reviewedAt 2026-12-23.
- Båda godkända förslagen avklarade utan ny kod: besöksmätningen fungerar (nollan var sampling), och ämnesförvalet byggdes 2026-11-24.
- `d99ff4c`, live: siffran "100 %" i linje på mobil, menyknappar 44 px, läsbar ledtext i formuläret, listpunkter på Excelsidan, rubriktypsnittet förladdat. `45eda3a`: IndexNow-nyckeln i `.gitleaksignore`. Auditraderna i CONTEXT ommätta. Evidens i BACKLOG "Kvotbatch 2, 2026-12-23".
- Kvar för Patrik: betyget 4,7 för föreläsaren stämmer inte med underlaget. Ej mätt: internet.nl (testfel hos dem), W3C-validatorn (429), Search Console (inloggning).

## Session 2026-12-23: kvotbatch 3 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223g`, gren `kvot3/2026-12-23` från `e1bf4f2`. reviewedAt 2026-12-23.
- Genomläsning av all egen källkod och alla artiklar, sju fel rättade och live (`c08d3d8` till `e5e5b63`): påhittat deltagarcitat från designkompen bort från Excelsidan, kontrollcellen i ekonomartikeln, förfrågningsrutan utanför skärmen, tomma ytor vid utskrift, IndexNow efter veckobygget, fel datum i sitemapen, sakfel i BAM/SAM-artikeln. Evidens i BACKLOG "Kvotbatch 3, 2026-12-23".
- Kontrollera efter nästa Veckobygge att IndexNow startade (BACKLOG, samma avsnitt). Den riktiga körningen är inte sedd.
- Kvar för Patrik: underlaget till "100 % från elva", motstridiga uppgifter om lokal och längd, mejlleverantören i integritetspolicyn.
- Ingen separat agent granskade diffen: verktyget för det fanns inte i sessionen. Diffen är genomläst av samma session.

## Session 2026-12-23: kvotbatch 4 (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223l`, gren `kvot4/2026-12-23` från `255ad40`. reviewedAt 2026-12-23.
- `280e2f3`: mobilmenyn rullar på låg skärm. `7d119f9`: ämne och format kommer tillbaka när man backar till formuläret. `582e0ad`: `check_layout.js` vaktar utkastets text, filtren och menyns fokus. Evidens i BACKLOG "Kvotbatch 4, 2026-12-23".
- Kvar för Patrik: ska formuläret överleva en omladdning (BACKLOG, samma avsnitt).
- Ingen separat agent granskade diffen: verktyget för det fanns inte i sessionen. Inte testat på riktig telefon.

## Session 2026-12-23: round 5 review (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1223p`, gren `kvot5/2026-12-23` från `0e4c91c`. reviewedAt 2026-12-23.
- Oberoende granskning av dagens 17 commits. Ett fel rättat: ett tillfälligt läsfel stoppade veckobygget (`veckobygge.yml`). Inget återställt, övrigt håller. Evidens i BACKLOG "Round 5 review, 2026-12-23".
- Den riktiga körningen av Veckobygge med IndexNow är fortfarande inte sedd. Den avgör artikeln 2026-12-30.

## Session 2026-12-29: målväljaren på startsidan (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229e`, gren `forska2/2026-12-29` från `d23a411`. reviewedAt 2026-12-29.
- Ny sektion efter hero på startsidan: kryssa i vad gruppen ska kunna, se vilken utbildning som passar, gå till förfrågan med ämne och mål ifyllda. `style.css` och `site.js` på `?v=2026-12-29`. BAM-sidan fick bara nya versionsparametrar. Evidens i BACKLOG "Målväljaren 2026-12-29".
- Kvar för Patrik: läs de åtta måltexterna på startsidan, urvalet och ordvalet är smaksak.
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: målväljaren provad (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229er`, gren `forska2-prov/2026-12-29` från `5c3ad6b`. reviewedAt 2026-12-29.
- Tre fel rättade: inget synligt svar vid kryss på mobil, avklippta mål på Kontakt, skick som dog på ett halvt tecken. `style.css` och `site.js` på `?v=2026-12-29b`. Evidens i BACKLOG "Målväljaren provad, 2026-12-29".
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: vem ni möter (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229h`, gren `forska5/2026-12-29` från `5fa3f33`. reviewedAt 2026-12-29.
- Ny sektion "Vem ni möter" på startsidan och en personrad i förfrågningsrutan på Kontakt, Excel och Ledarskap. All text är hämtad ordagrant från Om oss. Porträttet på Om oss har fått rätt proportioner. `style.css?v=2026-12-29c`; BAM-sidan fick bara den nya versionsparametern. Evidens i BACKLOG "Vem ni möter, 2026-12-29".
- Kvar för Patrik: om porträtt och telefonnummer får synas så här mycket (smaksak), och om BAM-sidan ska få raden.
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: vem ni möter provad (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229hr`, gren `forska5-prov/2026-12-29` från `f68bc32`. reviewedAt 2026-12-29.
- Ett fel rättat: telefonlänken i förfrågningsrutan var 18 px hög och såg inte ut som en länk. `style.css?v=2026-12-29d`. Evidens i BACKLOG "Vem ni möter provad, 2026-12-29".
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: före och efter på Excelsidan (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229j`, gren `forska7/2026-12-29` från `cc0dda0`. reviewedAt 2026-12-29.
- `006163a`: föreläsarens betyg 4,6 i stället för 4,7 och antal svar bredvid varje siffra. `703c56b`: exemplet "Från rörig fil till färdig rapport" på Excelsidan, länkat från startsidan. `style.css?v=2026-12-29e`, `site.js?v=2026-12-29c`. BAM-sidan fick bara nya versionsparametrar. Kontrollerat live. Evidens i BACKLOG "Före och efter 2026-12-29".
- Kvar för Patrik: originalsvaren från utvärderingarna, och om exemplet liknar deltagarnas filer.
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: före och efter provad (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229jr`, gren `forska7-prov/2026-12-29` från `606f66c`. reviewedAt 2026-12-29.
- Två fel rättade på Excelsidan: förklaringen hamnade utanför skärmen på mobil, och formeln hade fel typsnitt och bröts mitt i ett ord. `style.css?v=2026-12-29f`. BAM-sidan fick bara den nya versionsparametern. Evidens i BACKLOG "Före och efter provad, 2026-12-29".
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-29: Patriks svar (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1229y`, gren `svar2/2026-12-29` från `9caf0f2`. reviewedAt 2026-12-29.
- Fyra av hans sex svar utförda: lättare rubriktypsnitt, faktafelen i sex artiklar, en stavning av namnet, "litet bolag" borta från Kontakt. `fonts.css` och Newsreaderfilerna har `?v=2026-12-29`. BAM-sidan fick bara namnet, typsnittet och versionsparametrarna. Evidens i BACKLOG "Patriks svar 2026-12-29".
- Väntar på hans bekräftelse i chatten: cacheregeln och Googles adresser i CSP:n, båda i Cloudflare.
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-30: lägen ur en chefs vardag (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230b`, gren `forska11/2026-12-30` från `e850569`. reviewedAt 2026-12-30.
- Nytt avsnitt `#vardag` på Ledarskap med tre lägen att välja mellan, två externa källor under Underlag och en länk från startsidan. `style.css` och `site.js` på `?v=2026-12-30`. BAM-sidan fick bara nya versionsparametrar. Evidens i BACKLOG "Lägen ur en chefs vardag, 2026-12-30".
- Kvar för Patrik: om lägena låter som hans samtal med chefer (smaksak).
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-30: lägen ur en chefs vardag provade (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230br`, gren `forska11-prov/2026-12-30` från `ca30687`. reviewedAt 2026-12-30.
- Ett fel rättat på Ledarskap: på mobil stod förklaringen före läget den förklarar. `style.css?v=2026-12-30b`. Evidens i BACKLOG "Lägen ur en chefs vardag provade, 2026-12-30".
- Inte testat: skärmläsare, riktig telefon.

## Session 2026-12-30: underlag till chefen (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230e`, gren `forska14/2026-12-30` från `24b3b9a`. reviewedAt 2026-12-30.
- Ny sida `/underlag.html` med `underlag.js`: ett blad per utbildning att skriva ut, mejla eller kopiera. Länkad från målväljaren, Excel och Ledarskap. `style.css` och `site.js` på `?v=2026-12-30c`, BAM-sidan fick bara versionsparametrarna. Evidens i BACKLOG "Underlag till chefen, 2026-12-30".
- För avläsningen i Search Console: Excel och Ledarskap fick en ny intern länk 2026-12-30.
- Ändras längd, plats, grupp eller betyg på en kurssida ska bladet i `underlag.html` ändras också.
- Kvar för Patrik: läs bladens texter, och avgör om BAM-sidan ska få länken.
- Inte testat: skärmläsare, riktig telefon, riktig Outlook, utskrift i Safari och Firefox.

## Session 2026-12-30: underlag till chefen provat (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230er`, gren `forska14-prov/2026-12-30` från `b4909b1`. reviewedAt 2026-12-30.
- Ett fel rättat: mejlet till chefen saknade utbildare, pris och nästa steg. `underlag.js?v=2026-12-30d`. Evidens i BACKLOG "Underlag till chefen provat, 2026-12-30".
- Inte testat: skärmläsare, riktig telefon, riktig Outlook, utskrift i Safari och Firefox.

## Session 2026-12-30: formelöversättaren (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230h`, gren `forska17/2026-12-30` från `7160296`. reviewedAt 2026-12-30.
- Ny sida `/excel-formler.html` med `excel-formler.js`, namntabell ur Excel (`docs/excelnamn.ps1`) och `check_formler.js`. Länkad från Kunskap, startsidan, Excelsidan och AI-artikeln, där också ett felaktigt funktionsnamn rättades. `style.css?v=2026-12-30d`, BAM-sidan fick bara versionsparametern. Evidens i BACKLOG "Formelöversättaren, 2026-12-30".
- För avläsningen i Search Console: Excelsidan fick en ny intern länk 2026-12-30.
- Kvar för Patrik: rubrikens ton och verktygets plats på startsidan.
- Inte testat: skärmläsare, riktig telefon, Excel för webben och Mac.

## Session 2026-12-30: formelöversättaren provad (Claude) KLAR

- Worktree `C:/dev/_wt/elwyndaz.github.io-1230hr`, gren `forska17-prov/2026-12-30` från `a3c9a5c`. reviewedAt 2026-12-30.
- Fyra fel rättade på `/excel-formler.html`: inklistringen i Safari hamnade bredvid exemplet, matrisformler i klamrar blev fel, mellanslag och chattens ` följde med, och formeln försvann vid bakåt i Chromium. `excel-formler.js?v=2026-12-30b`. Evidens i BACKLOG "Formelöversättaren provad, 2026-12-30".
- `check_layout.js` provar nu också WebKit när det är installerat. Den globala Playwright saknar det; kör med `NODE_PATH=C:/dev/elwyn-dash/fabrik/node_modules`.
- Inte testat: skärmläsare, riktig telefon, Excel för webben och Mac.
