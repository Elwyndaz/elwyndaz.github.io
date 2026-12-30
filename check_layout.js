// Kollar att ingen sida blir bredare an skarmen i mobilvy.
//
// Varfor: en statisk sajt har ingen kompilator. Den 15 augusti 2026 lag
// startsidan och kontaktsidan och sprack at hoger i mobilvy utan att nagot
// verktyg sa till. Orsaken var i bada fallen att ett rutnat med fast
// pixelspalt inte kunde krympa: inline-style slog ut mediefragan, och
// grid-celler kan inte ga under sitt innehalls minsta bredd.
//
// Kor:  node check_layout.js
// Krav: playwright (npm i -g playwright), helst ocksa WebKit (playwright install webkit). Skriptet startar sin egen server.
// Ger:  ett verdict och exit 1 vid fel, aldrig en logg att ogonmata.

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE = path.join(ROOT, '_site');
const WIDTHS = [320, 375, 430, 768];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

function loadPlaywright() {
  for (const p of ['playwright',
    path.join(process.env.APPDATA || '', 'npm/node_modules/playwright')]) {
    try { return require(p); } catch (_) {}
  }
  console.error('playwright saknas. Installera med: npm i -g playwright');
  process.exit(2);
}

const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, '.' + decodeURIComponent(req.url.split('?')[0]));
  // Servern har repot som rot och C:\dev ovanfor sig, dar det ligger hemligheter
  // i flera mappar. Utan den har spanningen racker ett ".." i URL:en for att
  // lasa dem. Servern lyssnar dessutom bara pa loopback, se listen() nedan.
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403); return res.end();
  }
  // Artiklarna finns bara i bygget: fall tillbaka pa _site nar filen saknas i roten.
  fs.readFile(file, (err, data) => {
    if (err) return fs.readFile(path.join(SITE, path.relative(ROOT, file)), (err2, data2) => {
      if (err2) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data2);
    });
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  const { chromium, webkit } = loadPlaywright();
  // Sidorna i roten (Webbanalys ar designkompar), plus artiklarna ur bygget
  // (jekyll build): dar gjorde formelrutorna 2026-12-09 sidan 635 px bred pa
  // mobil utan att checken sag det.
  const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
  for (const y of fs.existsSync(SITE) ? fs.readdirSync(SITE).filter(d => /^20\d\d$/.test(d)) : [])
    for (const f of fs.readdirSync(path.join(SITE, y), { recursive: true }))
      if (f.endsWith('.html') && !/http-equiv="refresh"/i.test(fs.readFileSync(path.join(SITE, y, f), 'utf8')))
        pages.push(y + '/' + f.split(path.sep).join('/'));
  // Port 0: OS:et valjer en ledig port. En fast port (8791) kolliderade med en
  // annan server, och "localhost" gick da till dess ::1 i stallet for till
  // den har, sa checken matte fel filer och sa OK (upptackt 2026-11-24).
  await new Promise(r => server.listen(0, '127.0.0.1', r)); // aldrig ut pa natverket
  const PORT = server.address().port;
  const browser = await chromium.launch({ args: ['--mute-audio'] });
  const fails = [];

  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const file of pages) {
      await page.goto(`http://127.0.0.1:${PORT}/${file}`, { waitUntil: 'load' });
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const over = [...document.querySelectorAll('body *')]
          .filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right > vw + 1; })
          .filter(e => !e.closest('.chips')); // avsiktlig scrollremsa
        // En stangd mobilmeny ligger kvar i DOM:en; syns den for fokus far
        // tangentbordet sju osynliga tabbstopp pa varje sida (2026-11-24).
        const nav = document.getElementById('mobileNav');
        return { sw: document.documentElement.scrollWidth, vw,
          navFocusable: !!nav && getComputedStyle(nav).visibility !== 'hidden',
          first: over[0] ? over[0].tagName + '.' + over[0].className : '(text, inte box)' };
      });
      if (r.navFocusable) fails.push(`  ${width}px ${file}: stangd mobilmeny tar fokus (visibility inte hidden)`);
      if (r.sw > r.vw + 1) fails.push(`  ${width}px ${file}: sidbredd ${r.sw} > skarm ${r.vw}, forsta: ${r.first}`);
    }
    await page.close();
  }

  // Datorvyn: sektioner man inte scrollat till ska synas i utskriften, och rutan
  // med utkastet ska vara i bild och ha fokus efter "Skicka forfragan" (2026-12-23).
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.emulateMedia({ media: 'print' });
  const dolda = await page.evaluate(() => [...document.querySelectorAll('.reveal')]
    .filter(e => getComputedStyle(e).opacity !== '1').length);
  if (dolda) fails.push(`  utskrift index.html: ${dolda} sektioner osynliga`);
  await page.emulateMedia({ media: 'screen' });
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html`);
  await page.click('#forfragan [type=submit]');
  await page.waitForTimeout(1000); // mjuk scroll
  const status = await page.evaluate(() => {
    const s = document.getElementById('form-status'), b = s.getBoundingClientRect();
    return b.top >= 0 && b.bottom <= innerHeight + 1 && s.contains(document.activeElement);
  });
  if (!status) fails.push('  kontakt.html: utkastet ar utanfor skarmen eller saknar fokus efter skick');

  // Bakat till formularet: webblasaren fyller i texten igen, sa amne och format
  // maste ocksa komma tillbaka, annars skickas forfragan utan dem (2026-12-23).
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html?amne=excel`);
  await page.fill('#organisation', 'Test');
  for (const t of ['Excel', 'Ledarskap', 'Distans']) await page.click(`#forfragan .chip:text-is("${t}")`); // Excel var forvalt: av
  await page.goto(`http://127.0.0.1:${PORT}/om-oss.html`);
  await page.goBack();
  const kvar = await page.evaluate(() => [document.getElementById('organisation').value,
    ...[...document.querySelectorAll('#forfragan [aria-pressed="true"]')].map(c => c.textContent)].join());
  if (kvar !== 'Test,Ledarskap,Distans') fails.push(`  kontakt.html: efter bakat aterstod "${kvar}", inte "Test,Ledarskap,Distans"`);

  // Liggande telefon: menyn ar hogre an skarmen, sista knappen ska ga att rulla fram
  // med hjulet (scrollIntoView rullar aven det en besokare inte kan) (2026-12-23).
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.click('.menu-btn');
  await page.waitForTimeout(400); // menyn glider in
  await page.mouse.move(300, 200);
  await page.mouse.wheel(0, 1000);
  await page.waitForTimeout(500);
  const cta = await page.evaluate(() => document.querySelector('.mobile-nav-cta').getBoundingClientRect().bottom <= innerHeight);
  if (!cta) fails.push('  index.html 667x375: "Begar forslag" i mobilmenyn gar inte att na');

  // Forfragan ar sajtens enda mal: varje falt ska med i utkastet, i ordning och
  // utan tomma rader. Filter och menyns fokus har inte heller nagon annan vakt.
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html?amne=bam`);
  await page.fill('#organisation', 'Räddningstjänsten & Åre');
  await page.fill('#epost', 'a@b.se');
  await page.fill('#mal', 'Rad ett\n12,5 timmar');
  await page.click('#forfragan .chip:text-is("Distans")');
  await page.click('#forfragan [type=submit]');
  const utkast = await page.inputValue('#form-draft');
  const vantat = 'Till: kontakt@orgutveckling.se\nÄmne: Förfrågan från Räddningstjänsten & Åre\n\n' +
    'Organisation: Räddningstjänsten & Åre\nE-post: a@b.se\nÄmne: Arbetsmiljö & BAM\nFormat: Distans\n' +
    'Mål med utbildningen: Rad ett\n12,5 timmar';
  if (utkast !== vantat) fails.push(`  kontakt.html: fel utkast ${JSON.stringify(utkast)}`);

  // Besokaren ska se vem de moter och kunna ringa. Personens uppgifter upprepas fran
  // Om oss och ska sta ordagrant likadant dar (2026-12-29).
  const text = () => page.evaluate(() => document.querySelector('main').textContent.replace(/\s+/g, ' '));
  await page.goto(`http://127.0.0.1:${PORT}/om-oss.html`);
  const omOss = await text();
  for (const file of ['index.html', 'kontakt.html', 'excel-utbildning-umea.html', 'ledarskapsutbildning-umea.html']) {
    await page.goto(`http://127.0.0.1:${PORT}/${file}`);
    if (!await page.locator('main a[href="tel:+46722211337"]').count()) fails.push(`  ${file}: telefonlank saknas i main`);
    // Numret ska ga att traffa med tummen och synas som lank (2026-12-29).
    const smatt = await page.locator('main a[href^="tel:"], .ask-row a').evaluateAll(l => l.filter(a => a.getBoundingClientRect().height < 44 ||
      (a.closest('.ask-row') && !getComputedStyle(a).textDecorationLine.includes('underline'))).map(a => a.textContent));
    if (smatt.length) fails.push(`  ${file}: lank under 44 px eller utan understrykning: ${smatt.join(' | ')}`);
    const bild = page.locator('main .portrait');
    if (!await bild.count()) { fails.push(`  ${file}: portrattet saknas`); continue; }
    await bild.scrollIntoViewIfNeeded(); // loading="lazy"
    await page.waitForFunction(() => document.querySelector('main .portrait').naturalWidth > 0, null, { timeout: 5000 })
      .catch(() => fails.push(`  ${file}: portrattet laddas inte`));
    const avvik = (await page.locator('.person-grid h3, .person-grid p, .person-grid dt, .person-grid dd, .ask-person b, .ask-person .person-roll')
      .allTextContents()).filter(t => !omOss.includes(t.replace(/\s+/g, ' ')));
    if (avvik.length) fails.push(`  ${file}: star inte ordagrant pa Om oss: ${avvik.join(' | ')}`);
  }

  // Exemplen pa Excel och Ledarskap: ett steg i taget, och lanken ska fylla i formularet.
  // I utskrift och utan site.js syns alla tre stegen (2026-12-29, Ledarskap 2026-12-30).
  const synliga = (p, id) => p.evaluate(id => [...document.querySelectorAll(`#${id} .steg`)].map(s =>
    +(s.querySelector('table').offsetHeight > 0 && s.querySelector('.steg-text p').offsetHeight > 0)).join(''), id);
  for (const [file, id, amne, mal] of [
    ['excel-utbildning-umea.html', 'fore-efter', 'Excel', ['Städa en rörig fil och få en sammanställning som går att lita på']],
    ['ledarskapsutbildning-umea.html', 'vardag', 'Ledarskap',
      ['Ta svåra samtal i tid', 'Få medarbetarna att lösa mer själva', 'Få fler att säga vad de tycker på mötena']]]) {
    const url = `http://127.0.0.1:${PORT}/${file}`;
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(url);
    const knappar = page.locator(`#${id} .steg-val button`);
    for (const [i, vantar] of [[-1, '100'], [1, '010'], [2, '001'], [0, '100']]) { // -1: utan klick
      if (i >= 0) await knappar.nth(i).click();
      const tryckt = (await knappar.evaluateAll(l => l.map(b => +(b.getAttribute('aria-pressed') === 'true')))).join('');
      const syns = await synliga(page, id);
      if (syns !== vantar || tryckt !== vantar) fails.push(`  ${file}: efter knapp ${i + 1} syns steg ${syns} och nedtryckt ar ${tryckt}, inte ${vantar}`);
    }
    // Mobil. Excel: forklaringen lag under tabellen, utanfor skarmen nar man bytt steg. 393x660: telefon
    // med webblasarens falt framme (2026-12-29). Ledarskap: laget forst, for forklaringen talar om
    // "det nya forsoket" som star i tabellen, och lanken till forfragan sist (2026-12-30).
    await page.setViewportSize({ width: 393, height: 660 });
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    for (let i = 0; i < 3; i++) {
      await knappar.nth(i).click();
      const m = await page.locator(`#${id} .steg`).nth(i).evaluate(s => {
        const r = q => s.querySelector(q).getBoundingClientRect();
        return { tabell: r('table'), text: r('.steg-text p'), lank: s.querySelector('a')?.getBoundingClientRect(), under: Math.round(r('.steg-text p').bottom - innerHeight) };
      });
      if (id === 'fore-efter' && m.under > 0) fails.push(`  ${file} 393x660: forklaringen till steg ${i + 1} slutar ${m.under} px under skarmen`);
      if (id === 'vardag' && !(m.tabell.bottom <= m.text.top && m.text.bottom <= m.lank.top)) fails.push(`  ${file} 393x660: lage ${i + 1} star inte i ordningen tabell, forklaring, lank`);
    }
    // Ett dolt steg far inte ta plats (exemplet hoppade 28 px), och Ledarskaps radrubriker, som pa
    // mobil ligger ovanfor cellerna, far inte ga in i texten (2026-12-30).
    const matt = await page.evaluate(id => {
      const ruta = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      return { krock: [...document.querySelectorAll(`#${id} .kedja tbody tr`)].filter(r => r.offsetHeight && ruta(r.cells[0]).bottom > ruta(r.cells[1]).top + 1).length,
        dolt: [...document.querySelectorAll(`#${id} .steg`)].slice(0, 2).reduce((a, s) => a + s.offsetHeight, 0) }; // steg 3 ar valt
    }, id);
    await page.setViewportSize({ width: 1280, height: 800 });
    matt.dolt += await page.evaluate(id => [...document.querySelectorAll(`#${id} .steg`)].slice(0, 2).reduce((a, s) => a + s.offsetHeight, 0), id);
    if (matt.krock || matt.dolt) fails.push(`  ${file}: ${matt.krock} radrubriker gar in i texten, dolda steg tar ${matt.dolt} px`);
    await page.setViewportSize({ width: 393, height: 660 });
    await page.emulateMedia({ media: 'print' });
    if (await synliga(page, id) !== '111') fails.push(`  utskrift ${file}: alla tre stegen syns inte`);
    await page.emulateMedia({ media: 'screen' });
    for (const [i, vantat] of mal.entries()) {
      await page.goto(url);
      await knappar.nth(i).click();
      await page.locator(`#${id} a[href^="/kontakt.html"]:visible`).first().click();
      await page.waitForURL('**/kontakt.html?*');
      const ifyllt = await page.evaluate(() => [...document.querySelectorAll('#forfragan [aria-pressed="true"]')].map(c => c.textContent) + '|' + document.getElementById('mal').value);
      if (ifyllt !== `${amne}|${vantat}`) fails.push(`  ${file}: lanken i steg ${i + 1} fyllde i "${ifyllt}"`);
    }
    const utanJs = await browser.newPage({ javaScriptEnabled: false });
    await utanJs.goto(url);
    const alla = await synliga(utanJs, id); // evaluate gar aven med sidans skript avstangda
    if (alla !== '111' || await utanJs.locator('.steg-val').isVisible()) fails.push(`  ${file} utan skript: steg ${alla}, inte 111, eller knapparna syns`);
    await utanJs.close();
  }

  // Excelexemplet: formeln ska ha sajtens typsnitt, code har annars webblasarens (2026-12-29).
  await page.goto(`http://127.0.0.1:${PORT}/excel-utbildning-umea.html`);
  if (!await page.evaluate(() => getComputedStyle(document.querySelector('.formel code')).fontFamily.includes('Plex Mono'))) fails.push('  Excelsidan: formeln har inte sajtens typsnitt');
  // Summan raknas som Excel gor: text (.fel) hoppas over, och skillnaden ska vara den texten sager.
  const summor = await page.evaluate(() => [...document.querySelectorAll('#fore-efter .steg')].map(s => {
    const tal = e => parseInt(e.textContent.replace(/\s/g, ''), 10);
    const rader = [...s.querySelectorAll('tbody td:last-child')];
    const namn = s.querySelectorAll('tbody tr').length === 8 ? {} : null;
    if (namn) s.querySelectorAll('tbody tr').forEach(r => { const n = r.children[1].textContent; namn[n] = (namn[n] || 0) + tal(r.lastElementChild); });
    return { visad: tal(s.querySelector('tfoot td')), raknad: rader.filter(r => r.className !== 'fel').reduce((a, r) => a + tal(r), 0),
      text: rader.filter(r => r.className === 'fel').reduce((a, r) => a + tal(r), 0), namn,
      rapport: [...s.querySelectorAll('tbody tr')].map(r => r.children[0].textContent + tal(r.lastElementChild)).join(),
      forklaring: s.querySelector('.steg-text').textContent.replace(/\s/g, '') };
  }));
  const [rorig, stadad, rapport] = summor;
  if (summor.some(s => s.visad !== s.raknad) || rorig.visad + rorig.text !== stadad.visad || rapport.visad !== stadad.visad ||
      !rorig.forklaring.includes(rorig.text + 'kr') || rapport.rapport !== Object.entries(stadad.namn).map(e => e.join('')).join())
    fails.push(`  Excelsidan: exemplets siffror gar inte ihop ${JSON.stringify(summor)}`);

  // Malvaljaren pa startsidan: ratt utbildningar med registrets uppgifter, och bade
  // amnen och mal ska folja med till formularet och utkastet (2026-12-29).
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  const valjare = () => page.evaluate(() => ({
    knapp: document.getElementById('mal-begar').offsetHeight > 0,
    traffar: [...document.querySelectorAll('.mal-traff')].map(t => t.querySelector('.mal-namn').textContent + '|' + t.querySelector('.register-meta').innerHTML).join(),
    register: ['excel', 'ledarskap'].map(a => document.querySelector(`.register-row[data-amne="${a}"]`))
      .map(r => r.querySelector('.register-title').textContent + '|' + r.querySelector('.register-meta').innerHTML).join() }));
  const kryssa = async () => { for (const a of ['excel', 'ledarskap']) await page.click(`.mal-rad:has([data-amne="${a}"])`); };
  const tomt = await valjare();
  // Rutan med svaret ligger under alla mal i smal vy: krysset maste synas ge svar dar man trycker.
  await page.click('.mal-rad:has([data-amne="excel"])');
  const till = await page.evaluate(() => [...document.querySelectorAll('.mal-till')].filter(t => t.offsetHeight).map(t => t.textContent).join());
  if (!till.startsWith('Excel passar')) fails.push(`  index.html 393px: krysset ger inget svar vid raden ("${till}")`);
  await page.click('.mal-rad:has([data-amne="excel"])');
  await kryssa();
  const valt = await valjare();
  await kryssa(); // av igen
  const avkryssat = await valjare();
  if (tomt.knapp || tomt.traffar || avkryssat.knapp || avkryssat.traffar) fails.push('  index.html: malvaljaren visar knapp eller traff utan kryss');
  if (!valt.knapp || valt.traffar !== valt.register) fails.push(`  index.html: malvaljaren visar "${valt.traffar}", registret "${valt.register}"`);
  const mal = await page.evaluate(() => ['excel', 'ledarskap'].map(a => document.querySelector(`.mal-rad [data-amne="${a}"]`).value).join('\n'));
  await kryssa();
  await page.click('#mal-begar');
  await page.waitForURL('**/kontakt.html?*');
  await page.click('#forfragan [type=submit]');
  const malUtkast = await page.inputValue('#form-draft');
  if (!malUtkast.endsWith(`\n\nÄmne: Excel, Ledarskap\nMål med utbildningen: ${mal}`)) fails.push(`  malvaljaren: fel utkast ${JSON.stringify(malUtkast)}`);
  if (await page.evaluate(() => { const m = document.getElementById('mal'); return m.scrollHeight > m.clientHeight + 1; }))
    fails.push('  kontakt.html 393px: de ifyllda malen ar avklippta i faltet');
  // Granser mitt i en emoji gav ett halvt tecken, och da kastade encodeURIComponent vid skick.
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html?mal=${'x'.repeat(999)}${encodeURIComponent('😀')}`);
  await page.click('#forfragan [type=submit]');
  if (!(await page.isVisible('#form-status'))) fails.push('  kontakt.html: skick gor inget nar malen kapas mitt i ett tecken');
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html?amne=excel&mal=Test`);
  // Bakat till formularet: besokarens egen andring vinner over malen i adressen, ocksa ett tomt falt.
  for (const egen of ['Eget mål', '']) {
    await page.fill('#mal', egen);
    await page.goto(`http://127.0.0.1:${PORT}/om-oss.html`);
    await page.goBack();
    const falt = await page.inputValue('#mal');
    if (falt !== egen) fails.push(`  kontakt.html: efter bakat star "${falt}" i malfaltet, inte "${egen}"`);
  }

  // Underlaget till chefen: malen fran startsidan ska hamna pa ratt blad, i utskrift (en A4 per
  // utbildning), mejl och formular. Fakta ar upprepade fran startsidan och kurssidorna, och en
  // adress med egen text far inte synas pa sidan (2026-12-30).
  const underlag = `http://127.0.0.1:${PORT}/underlag.html`;
  const bladen = p => p.evaluate(() => [...document.querySelectorAll('.underlag')].filter(b => b.offsetHeight)
    .map(b => b.dataset.amne + ':' + [...b.querySelectorAll('.underlag-mal li')].map(l => l.textContent)).join('|'));
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  const start = await page.evaluate(() => ({ mal: [...document.querySelectorAll('.mal-rad')].map(r => r.querySelector('input').dataset.amne + r.querySelector('input').value).join(),
    langd: ['excel', 'bam'].map(a => document.querySelector(`.register-row[data-amne="${a}"] .register-meta`).lastChild.textContent).join() }));
  await kryssa();
  await page.click('#mal-underlag');
  await page.waitForURL('**/underlag.html?*');
  const vantatBlad = mal.split('\n').map((m, i) => ['excel', 'ledarskap'][i] + ':' + m).join('|');
  if (await bladen(page) !== vantatBlad) fails.push(`  underlag.html: bladen ar "${await bladen(page)}", inte "${vantatBlad}"`);
  const har = await page.evaluate(() => ({ mal: [...document.querySelectorAll('.mal-rad')].map(r => r.querySelector('input').dataset.amne + r.querySelector('input').value).join(),
    langd: ['excel', 'bam'].map(a => document.querySelector(`.underlag[data-amne="${a}"] dd`).textContent).join() }));
  if (JSON.stringify(har) !== JSON.stringify(start)) fails.push('  underlag.html: malen eller langderna ar inte desamma som pa startsidan');
  await page.click('.underlag-val .chip[data-amne="excel"]'); // av: malet ska bort overallt
  const mejl = decodeURIComponent(await page.getAttribute('#underlag-mejl', 'href'));
  if (await bladen(page) !== vantatBlad.split('|')[1] || /excel/i.test(mejl) || !mejl.includes(mal.split('\n')[1]) || !mejl.includes('072-221 13 37'))
    fails.push(`  underlag.html: fel blad eller mejl nar Excel valts bort: ${mejl}`);
  await page.click('#underlag-begar');
  await page.waitForURL('**/kontakt.html?*');
  const fyllt = await page.evaluate(() => [...document.querySelectorAll('#forfragan [aria-pressed="true"]')].map(c => c.textContent) + '|' + document.getElementById('mal').value);
  if (fyllt !== `Ledarskap|${mal.split('\n')[1]}`) fails.push(`  underlag.html: lanken till formularet fyllde i "${fyllt}"`);
  await page.goBack();
  if (await bladen(page) !== vantatBlad.split('|')[1]) fails.push(`  underlag.html: efter bakat ar bladen "${await bladen(page)}"`);
  await page.emulateMedia({ media: null }); // 'screen' ovan hade galler ocksa page.pdf
  for (const val of [['excel'], ['bam'], ['ledarskap'], ['organisationsutveckling'], ['excel', 'bam', 'ledarskap', 'organisationsutveckling']]) {
    await page.goto(`${underlag}?${val.map(a => 'amne=' + a).join('&')}`);
    for (const ruta of await page.locator('.underlag-val input:visible').all()) await ruta.check();
    const sidor = ((await page.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    if (sidor !== val.length) fails.push(`  utskrift underlag.html ${val}: ${sidor} sidor, inte ${val.length}`);
    const lank = await page.getAttribute('#underlag-mejl', 'href');
    if (lank.length > 2000) fails.push(`  underlag.html ${val}: mejllanken ar ${lank.length} tecken`);
    // Chefen laser mejlet, inte bladet: med en utbildning ska varje rad vara med, med flera atminstone pris, nasta steg och kontakt.
    const saknas = await page.evaluate(([text, alla]) => [...document.querySelectorAll('.underlag')].filter(b => b.offsetHeight)
      .flatMap(b => [...b.querySelectorAll('.facts div')]).map(d => d.firstElementChild.textContent)
      .filter(n => (alla || ['Pris', 'Nästa steg', 'Kontakt'].includes(n)) && !text.includes(`\n${n}: `)), [decodeURIComponent(lank), val.length === 1]);
    if (saknas.length) fails.push(`  underlag.html ${val}: mejlet saknar ${saknas.join(', ')}`);
  }
  await page.goto(`${underlag}?amne=<b>x</b>&amne=excel&mal=<img src=x>&mal=Egen text`);
  if (await bladen(page) !== 'excel:') fails.push(`  underlag.html: egen text i adressen gav "${await bladen(page)}"`);
  await page.goto(underlag);
  if (await bladen(page) || !await page.isDisabled('#underlag-skriv') || await page.getAttribute('#underlag-mejl', 'href')) fails.push('  underlag.html: utan val syns ett blad eller fungerar knapparna');
  const underlagUtanJs = await browser.newPage({ javaScriptEnabled: false });
  await underlagUtanJs.goto(underlag);
  if ((await bladen(underlagUtanJs)).split('|').length !== 4 || await underlagUtanJs.locator('#underlag-skriv').isVisible()) fails.push('  underlag.html utan skript: inte fyra blad, eller doda knappar');
  await underlagUtanJs.close();

  // Oversattaren: reglerna provas av check_formler.js, har att sidan visar dem. Exemplets svar star
  // ocksa i HTML och ska vara det som skriptet ger (2026-12-30).
  const formler = `http://127.0.0.1:${PORT}/excel-formler.html`;
  const formelUtanJs = await browser.newPage({ javaScriptEnabled: false });
  await formelUtanJs.goto(formler);
  const iHtml = await formelUtanJs.textContent('#formel-ut');
  if (await formelUtanJs.locator('#oversattare').isVisible() || await formelUtanJs.locator('#namn-falt').isVisible() || !await formelUtanJs.locator('#namn tr').first().isVisible())
    fails.push('  excel-formler.html utan skript: oversattaren eller soket syns, eller tabellen saknas');
  await formelUtanJs.close();
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(formler);
  const uppe = await page.evaluate(() => document.getElementById('formel').getBoundingClientRect().bottom <= innerHeight);
  if (!uppe || await page.textContent('#formel-ut') !== iHtml) fails.push('  excel-formler.html: faltet ar utanfor skarmen eller exemplets svar i HTML ar inte skriptets');
  await page.click('#formel'); // exemplet markeras, sa att inklistringen ersatter det
  await page.keyboard.insertText('=SUM(FOO(<img src=x>),1.5)');
  const oversatt = await page.evaluate(() => [document.getElementById('formel-ut').textContent, document.getElementById('formel-byten').textContent,
    document.getElementById('formel-noter').textContent, document.querySelectorAll('#oversattare img').length].join('|'));
  if (oversatt !== '=SUMMA(FOO(<img src=x>);1,5)|SUM → SUMMA|Känner inte igen: FOO. Namnet är oförändrat.|0') fails.push(`  excel-formler.html: "${oversatt}"`);
  await page.goto(`http://127.0.0.1:${PORT}/kontakt.html`);
  await page.goBack(); // med autocomplete="off" glomde Chromium formeln
  if (!(await page.inputValue('#formel')).startsWith('=SUM(FOO')) fails.push('  excel-formler.html: formeln ar borta efter bakat');
  // Safari tog bort markeringen, sa att inklistringen hamnade bredvid exemplet (2026-12-30). Sidan har inget ljud.
  const harWebkit = fs.existsSync(webkit.executablePath());
  const safari = harWebkit && await webkit.launch();
  for (const satt of harWebkit ? ['klick', 'tabb'] : []) {
    const s = await safari.newPage();
    await s.goto(formler);
    if (satt === 'klick') await s.click('#formel');
    else for (let i = 0; i < 20 && await s.evaluate(() => document.activeElement.id) !== 'formel'; i++) await s.keyboard.press('Tab');
    await s.waitForTimeout(100);
    await s.keyboard.insertText('=SUM(A1,2)');
    if (await s.textContent('#formel-ut') !== '=SUMMA(A1;2)') fails.push(`  excel-formler.html i WebKit, ${satt}: "${await s.textContent('#formel-ut')}"`);
    await s.close();
  }
  if (safari) await safari.close();
  await page.click('[data-riktning="en"]');
  if (await page.textContent('#formel-ut') !== '=SUM(FOO(<img src=x>),1.5)') fails.push('  excel-formler.html: riktningen gar inte att valja');
  for (const q of ['letarad', 'vlookup']) {
    await page.fill('#namn-sok', q);
    const rader = await page.locator('#namn tr:visible').allTextContents();
    if (rader.join() !== 'VLOOKUPLETARAD') fails.push(`  excel-formler.html: sok pa ${q} gav "${rader}"`);
  }
  await page.fill('#namn-sok', '');
  const sorterat = [];
  for (const i of [1, 1, 0]) {
    await page.locator('.namn-tabell th button').nth(i).click();
    sorterat.push(await page.evaluate(() => document.querySelector('#namn tr').textContent + [...document.querySelectorAll('.namn-tabell th')].map(t => t.getAttribute('aria-sort'))));
  }
  if (sorterat.join(' ') !== 'ABSABSnone,ascending TRANSLATEÖVERSÄTTnone,descending ABSABSascending,none') fails.push(`  excel-formler.html: sorteringen gav ${sorterat.join(' ')}`);

  for (const file of ['lasning.html', 'lanktips.html', 'podcast.html', '_site/artiklar/index.html']) {
    await page.goto(`http://127.0.0.1:${PORT}/${file}`);
    const fel = await page.evaluate(() => [...document.querySelectorAll('[data-filter-set] .chip')].filter(chip => {
      chip.click();
      const want = chip.dataset.value;
      const rader = [...document.querySelectorAll(chip.parentElement.dataset.filterSet)];
      const syns = rader.filter(r => r.offsetHeight);
      const ratt = rader.filter(r => want === 'all' || r.dataset.cat === want);
      return !ratt.length || syns.length !== ratt.length || syns.some((r, i) => r !== ratt[i]);
    }).map(c => c.textContent));
    if (fel.length) fails.push(`  ${file}: filter visar fel rader: ${fel.join(', ')}`);
  }

  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  const meny = () => page.evaluate(() => [mobileNav.classList.contains('open'),
    document.getElementById('innehall').inert, document.activeElement.className].join());
  await page.click('.menu-btn');
  const oppen = await meny();
  await page.keyboard.press('Escape');
  const stangd = await meny();
  if (oppen !== 'true,true,mobile-nav-close' || stangd !== 'false,false,menu-btn')
    fails.push(`  mobilmenyn: oppen,inert,fokus var ${oppen} och efter Escape ${stangd}`);

  await browser.close();
  server.close();

  if (fails.length) {
    console.log(`FEL layout, ${fails.length} fynd:\n${fails.join('\n')}`);
    process.exit(1);
  }
  console.log(`OK inget overflow, stangd meny tar inte fokus, utskrift och formularstatus syns, formular, malvaljare, underlag, fore och efter, formeloversattaren, filter och mobilmeny fungerar: ${pages.length} sidor x ${WIDTHS.length} bredder (${WIDTHS.join(', ')} px)${harWebkit ? '' : '. OBS: WebKit saknas, oversattaren ar inte provad dar (playwright install webkit)'}`);
})();
