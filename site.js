/* orgutveckling.se - delad sidlogik. Meny, e-postskydd, inzoomning vid scroll. */
(function () {
  'use strict';

  /* Mobilmeny. Binds här och inte med onclick i HTML: inline-hanterare kräver
     'unsafe-inline' i CSP:n. check_csp.py vaktar att ingen smyger tillbaka. */
  var toggleMenu = function () {
    var nav = document.getElementById('mobileNav');
    var btn = document.querySelector('.menu-btn');
    if (!nav) return;
    var opening = !nav.classList.contains('open');
    nav.classList.toggle('open');
    document.body.classList.toggle('menu-open');
    if (btn) btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    /* Menyn täcker hela skärmen. Tab efter "Begär förslag" gick annars vidare till
       sidan bakom, där fokus inte syns. inert stänger av allt utom menyn. */
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== nav) el.inert = opening;
    });
    /* Fokus följer menyn: in till stängknappen, tillbaka till menyknappen. */
    var close = nav.querySelector('.mobile-nav-close');
    if (opening && close) close.focus();
    else if (!opening && btn) btn.focus();
  };
  document.querySelectorAll('.menu-btn, .mobile-nav-close').forEach(function (b) {
    b.addEventListener('click', toggleMenu);
  });
  document.addEventListener('keydown', function (e) {
    var nav = document.getElementById('mobileNav');
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) toggleMenu();
  });
  /* Bakåt efter ett menyval återställer sidan ur bfcache som den lämnades: med
     menyn öppen över allt och scrollen låst. Stäng den då. */
  window.addEventListener('pageshow', function (e) {
    var nav = document.getElementById('mobileNav');
    if (e.persisted && nav && nav.classList.contains('open')) toggleMenu();
  });
  /* Vrids plattan till liggande med menyn öppen täcker den hela datorvyn och
     låser scrollen, fast menyknappen är dold. Stäng när mobilvyn (style.css, 780 px) tar slut. */
  var mobile = window.matchMedia('(max-width:780px)');
  var onWidth = function () {
    var nav = document.getElementById('mobileNav');
    if (!mobile.matches && nav && nav.classList.contains('open')) toggleMenu();
  };
  if (mobile.addEventListener) mobile.addEventListener('change', onWidth);
  else if (mobile.addListener) mobile.addListener(onWidth);

  /* E-postadressen sätts ihop i JS så den inte står i klartext i källkoden. */
  var u = 'kontakt', d = 'orgutveckling.se', addr = u + '@' + d;
  var mailto = function (extra) { return 'mai' + 'lto:' + addr + (extra || ''); };

  document.querySelectorAll('[data-email]').forEach(function (el) {
    var a = document.createElement('a');
    a.href = mailto();
    a.textContent = addr;
    a.className = el.getAttribute('data-email') || '';
    if (!a.className) a.style.color = 'inherit';
    el.appendChild(a);
  });
  document.querySelectorAll('[data-mailto]').forEach(function (a) { a.href = mailto(); });

  /* Förfrågningsformuläret har ingen backend. Det öppnar e-postklienten
     med ett färdigt utkast, och skickas alltså av besökaren själv. */
  var form = document.getElementById('forfragan');
  if (form) {
    /* Utan det här skriptet skickades formuläret som GET till sidan själv: namn, e-post
       och telefon hamnade i adressen (och i serverloggar) och fälten tömdes.
       method="dialog" i HTML gör att inget skickas; anteckningen förklarar varför. */
    var nojs = document.getElementById('form-nojs');
    if (nojs) nojs.hidden = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = function (n) { var f = form.elements[n]; return f ? f.value.trim() : ''; };
      var picked = function (g) {
        return Array.prototype.slice.call(form.querySelectorAll('.chip[data-group="' + g + '"][aria-pressed="true"]'))
          .map(function (c) { return c.textContent.trim(); }).join(', ');
      };
      var rows = [
        ['Organisation', val('organisation')],
        ['Kontaktperson', val('kontaktperson')],
        ['E-post', val('epost')],
        ['Telefon', val('telefon')],
        ['Ämne', picked('amne')],
        ['Format', picked('format')],
        ['Mål med utbildningen', val('mal')]
      ].filter(function (r) { return r[1]; });
      var body = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
      var subject = 'Förfrågan' + (val('organisation') ? ' från ' + val('organisation') : '');
      window.location.href = mailto('?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
      /* Utan e-postklient (webbmejl) händer inget på mailto. Utkastet visas
         då här, färdigt att kopiera, så det besökaren skrev inte går förlorat. */
      var draft = document.getElementById('form-draft');
      if (draft) draft.value = 'Till: ' + addr + '\nÄmne: ' + subject + '\n\n' + body;
      var copyBtn = document.getElementById('form-copy');
      if (copyBtn) copyBtn.textContent = 'Kopiera utkastet'; /* nytt utkast är inte kopierat än */
      var done = document.getElementById('form-status');
      if (done) {
        done.hidden = false;
        /* Rutan öppnas under knappen, ofta utanför skärmen, och en skärmläsare hörde
           inget. Fokus på texten läser upp den, scrollen visar hela rutan. */
        done.firstElementChild.focus({ preventScroll: true });
        done.scrollIntoView({ block: 'nearest' });
      }
    });
    var copy = document.getElementById('form-copy');
    if (copy) copy.addEventListener('click', function () {
      var draft = document.getElementById('form-draft');
      var ok = function () { copy.textContent = 'Kopierat'; };
      var manual = function () { draft.focus(); draft.select(); copy.textContent = 'Markerat, tryck Ctrl+C'; };
      if (navigator.clipboard) navigator.clipboard.writeText(draft.value).then(ok, manual);
      else manual();
    });
  }

  /* Exemplen på Excel och Ledarskap: ett steg i taget. Utan skriptet står alla under
     varandra. Texten göms inuti sin aria-live-ruta, inte rutan, annars läses den inte upp. */
  document.querySelectorAll('.steg-val').forEach(function (val) {
    var knappar = val.querySelectorAll('button');
    var steg = val.closest('section').querySelectorAll('.steg');
    var visaSteg = function (n) {
      knappar.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      steg.forEach(function (s, i) {
        s.querySelectorAll('.blad, .kedja, .steg-text > div').forEach(function (el) { el.hidden = i !== n; });
      });
    };
    knappar.forEach(function (b, i) { b.addEventListener('click', function () { visaSteg(i); }); });
    visaSteg(0);
    val.hidden = false;
  });

  /* Målväljaren på startsidan: kryssade mål visar vilka utbildningar som passar och
     följer med till formuläret. Namn, länk och längd läses ur registret på samma sida,
     så att de bara står på ett ställe. */
  var valjare = document.getElementById('malvaljare');
  if (valjare) {
    var svar = document.getElementById('mal-svar');
    var begar = document.getElementById('mal-begar');
    var tomt = svar.firstElementChild;
    var visat = '';
    var visaSvar = function () {
      var kryss = valjare.querySelectorAll('input:checked');
      var q = new URLSearchParams();
      var rader = Array.prototype.filter.call(document.querySelectorAll('.register-row[data-amne]'), function (rad) {
        return valjare.querySelector('input:checked[data-amne="' + rad.getAttribute('data-amne') + '"]');
      });
      rader.forEach(function (rad) { q.append('amne', rad.getAttribute('data-amne')); });
      kryss.forEach(function (k) { q.append('mal', k.value); });
      begar.href = '/kontakt.html?' + q;
      document.getElementById('mal-underlag').href = '/underlag.html?' + q;
      begar.parentNode.hidden = !rader.length;
      /* Rutan läses upp när den ändras. Ett mål till i samma utbildning ändrar inget. */
      if (visat === q.getAll('amne').join()) return;
      visat = q.getAll('amne').join();
      svar.textContent = '';
      if (!rader.length) svar.appendChild(tomt);
      rader.forEach(function (rad) {
        var traff = document.createElement('div');
        traff.className = 'mal-traff';
        /* Organisationsutveckling har ingen egen sida, raden går till formuläret. En länk
           dit härifrån skulle tappa målen, det gör inte knappen. */
        var namn = document.createElement(rad.pathname === '/kontakt.html' ? 'span' : 'a');
        if (namn.tagName === 'A') namn.href = rad.href;
        namn.className = 'mal-namn';
        namn.textContent = rad.querySelector('.register-title').textContent;
        traff.appendChild(namn);
        traff.appendChild(rad.querySelector('.register-meta').cloneNode(true));
        if (rad.getAttribute('data-amne') === 'ledarskap') {
          var not = document.createElement('p');
          not.textContent = 'Temana väljs utifrån kartläggningen vid första tillfället.';
          traff.appendChild(not);
        }
        svar.appendChild(traff);
      });
    };
    /* I en spalt (style.css, 1000 px) ligger rutan under alla målen, utanför skärmen när man
       kryssar det första. Raden svarar då själv. aria-hidden: rutan läses redan upp. */
    valjare.querySelectorAll('input').forEach(function (k) {
      var till = document.createElement('span');
      till.className = 'mal-till';
      till.setAttribute('aria-hidden', 'true');
      till.textContent = document.querySelector('.register-row[data-amne="' + k.getAttribute('data-amne') + '"] .register-title').textContent + ' passar, se rutan nedanför';
      k.parentNode.appendChild(till);
    });
    valjare.hidden = false;
    valjare.addEventListener('change', visaSvar);
    /* Webbläsaren återställer kryssen efter bakåt, klart först vid pageshow. */
    window.addEventListener('pageshow', visaSvar);
  }

  /* Chips: filter på listsidor, flervalsknappar i formuläret.
     kontakt.html?amne=excel förväljer ämnet, så länken från en kurssida sparar ett klick.
     Målväljaren skickar flera amne och målen som mal, ett per rad i fältet. */
  var params = new URLSearchParams(window.location.search);
  var amnen = params.getAll('amne');
  var malFalt = document.getElementById('mal');
  /* Bakåt: webbläsaren återställer det besökaren skrev, också ett tömt fält. */
  var nav = performance.getEntriesByType('navigation')[0];
  if (malFalt && !malFalt.value && !(nav && nav.type === 'back_forward')) {
    /* Kapas ett tecken på mitten (emoji) kastar encodeURIComponent vid skick. */
    malFalt.value = params.getAll('mal').join('\n').slice(0, 1000).replace(/[\uD800-\uDBFF]$/, '');
  }
  var formChips = document.querySelectorAll('.chip[data-group]');
  /* Backar besökaren till sidan fyller webbläsaren i textfälten igen, men inte
     knapparna: ämne och format föll då tyst bort ur förfrågan. Valen speglas i ett
     dolt textfält, som webbläsaren återställer med resten (type="hidden" återställer
     Chrome inte), klart först vid pageshow. Tomt = inget val gjort än. */
  var saved = document.getElementById('form-val');
  if (saved) window.addEventListener('pageshow', function () {
    if (!saved.value) return;
    var kept = JSON.parse(saved.value);
    formChips.forEach(function (c) { c.setAttribute('aria-pressed', kept.indexOf(c.textContent) !== -1 ? 'true' : 'false'); });
  });
  formChips.forEach(function (chip) {
    if (chip.getAttribute('data-group') === 'amne' && amnen.indexOf(chip.getAttribute('data-value')) !== -1) {
      chip.setAttribute('aria-pressed', 'true');
    }
    chip.addEventListener('click', function () {
      chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      if (saved) saved.value = JSON.stringify(Array.prototype.filter.call(formChips, function (c) {
        return c.getAttribute('aria-pressed') === 'true';
      }).map(function (c) { return c.textContent; }));
    });
  });

  document.querySelectorAll('[data-filter-set]').forEach(function (set) {
    var targets = document.querySelectorAll(set.getAttribute('data-filter-set'));
    var chips = set.querySelectorAll('.chip');
    /* aria-pressed så att skärmläsare hör vilket filter som är valt. */
    var mark = function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.classList.contains('active') ? 'true' : 'false'); });
    };
    mark();
    chips.forEach(function (chip) {
      /* Raden är en sidledsscroll på mobil. Tab rullar inte fram ett delvis synligt
         chip, så tangentbordsfokus hamnade på ett filter som till största delen låg
         utanför skärmen. Bara vid tangentbordsfokus: klick ska inte flytta raden. */
      chip.addEventListener('focus', function () {
        if (chip.matches(':focus-visible')) chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        mark();
        var want = chip.getAttribute('data-value');
        targets.forEach(function (t) {
          t.classList.toggle('hidden', want !== 'all' && t.getAttribute('data-cat') !== want);
        });
      });
    });
  });

  /* Sektioner tonar in en gång vid scroll. Av på mobil och vid reducerad rörelse. */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && window.innerWidth > 780 &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(function (el) { el.classList.add('pre'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); }
      });
    }, { threshold: .15 });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
