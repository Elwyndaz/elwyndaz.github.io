/* orgutveckling.se - översätter Excelformler mellan engelska och svenska (excel-formler.html).
   Funktionsnamnen läses ur tabellen på sidan. Resten av reglerna är avlästa i svensk Excel 16;
   node check_formler.js --excel jämför dem med det installerade Excel igen. */
(function () {
  'use strict';

  /* Felvärden, sanningsvärden och tabelldelar: [engelska, svenska]. */
  var FEL = [['#N/A', '#SAKNAS!'], ['#DIV/0!', '#DIVISION/0!'], ['#VALUE!', '#VÄRDEFEL!'], ['#REF!', '#REFERENS!'],
    ['#NAME?', '#NAMN?'], ['#NUM!', '#OGILTIGT!'], ['#NULL!', '#SKÄRNING!'], ['#GETTING_DATA', '#HÄMTAR_DATA']];
  var SANT = [['TRUE', 'SANT'], ['FALSE', 'FALSKT']];
  var DELAR = [['#HEADERS', '#Rubriker'], ['#ALL', '#Alla'], ['#TOTALS', '#Summor'], ['#THIS ROW', '#Denna rad'], ['#DATA', '#Data']];
  var DELAR_EN = { '#RUBRIKER': '#Headers', '#ALLA': '#All', '#SUMMOR': '#Totals', '#DENNA RAD': '#This Row' };
  var FARGER = [['Black', 'Svart'], ['Blue', 'Blå'], ['Cyan', 'Cyanblå'], ['Green', 'Grön'], ['White', 'Vit'], ['Yellow', 'Gul'], ['Red', 'Röd']];
  /* Argumentet där en funktion får stå utan parentes, som SUM i GROUPBY(...,SUM). -1: det sista. */
  var FUNKTIONSARG = { GROUPBY: 2, PIVOTBY: 3, BYROW: 1, BYCOL: 1, REDUCE: 2, SCAN: 2, MAP: -1 };

  var FELRE = FEL.reduce(function (a, p) { return a.concat(p); }, []).sort(function (a, b) { return b.length - a.length; })
    .map(function (f) { return f.replace(/[?/]/g, '\\$&'); }).join('|');

  /* Delar formeln i stycken: text, bladnamn, [tabelldel], felvärde, tal, namn, mellanrum och enskilda tecken.
     Oavslutade citattecken och hakparenteser går till slutet, så att det går att skriva i fältet. */
  function dela(s, decimalkomma) {
    var tal = decimalkomma ? '(?:\\d+(?:[.,]\\d*)?|[.,]\\d+)' : '(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
    var re = new RegExp('("[^"]*(?:""[^"]*)*"?|[“”„][^“”„]*[“”„]|[“”„][^"]*"?)|(\'[^\']*(?:\'\'[^\']*)*\'?|[‘’][^‘’\']*[‘’\']?)|(\\[)|(' + FELRE +
      ')|(' + tal + '(?:E[+-]?\\d+)?)|([\\p{L}_$][\\p{L}\\p{N}_.$?]*)|(\\s+)|[\\s\\S]', 'giu');
    var ut = [], m, i, djup;
    while ((m = re.exec(s))) {
      var typ = m[1] ? 'text' : m[2] ? 'blad' : m[3] ? 'del' : m[4] ? 'fel' : m[5] ? 'tal' : m[6] ? 'namn' : m[7] ? 'rum' : m[0];
      var bit = m[0];
      if (typ === 'del') {
        for (i = m.index, djup = 0; i < s.length; i++) {
          if (s[i] === "'") i++; /* ' skyddar nästa tecken i ett kolumnnamn */
          else if (s[i] === '[') djup++;
          else if (s[i] === ']' && !--djup) { i++; break; }
        }
        bit = s.slice(m.index, i);
        re.lastIndex = m.index + bit.length;
      }
      ut.push({ typ: typ, s: bit });
    }
    return ut;
  }

  function tabell(par, sv) {
    var ut = Object.create(null);
    par.forEach(function (p) { ut[p[sv ? 0 : 1].toUpperCase()] = p[sv ? 1 : 0]; });
    return ut;
  }

  /* Talformatet i TEXT, som Excel inte översätter. svStil: formeln har semikolon mellan argumenten. */
  function formatkod(kod, tillSv, svStil) {
    var bitar = kod.match(/"[^"]*"?|\\[\s\S]|[_*][\s\S]|\[[^\]]*\]?|AM\/PM|A\/P|General|Standard|y+|å+|m+|d+|h+|t+|s+|[\s\S]/gi) || [];
    var rena = bitar.filter(function (b) { return !/^(["\\_*]|A\/|AM\/|\[(?!h+\]|t+\]))/i.test(b); }).join('');
    /* Är koden redan på rätt språk? 0,00 i en formel med semikolon är ett svenskt decimalkomma. */
    var arSv = /[åt]/i.test(rena) || (svStil && !/[yh.]|general|,##/i.test(rena));
    if (arSv === tillSv) return kod;
    var siffra = function (b) { return !!b && /^[0#?]$/.test(b); };
    var kodAv = function (b) { var m = /^\[?([yåmdhts])\1*\]?$/i.exec(b || ''); return m ? m[1].toLowerCase() : ''; };
    var granne = function (i, steg) {
      for (i += steg; i >= 0 && i < bitar.length; i += steg) if (kodAv(bitar[i])) return kodAv(bitar[i]);
      return '';
    };
    var farg = tabell(FARGER, tillSv), efterTal = false;
    return bitar.map(function (b, i) {
      var k = kodAv(b), fore = bitar[i - 1], nasta = bitar[i + 1], varTal = efterTal;
      efterTal = siffra(b) || (varTal && /^[., ]$/.test(b));
      if (k === 'y' || k === 'å') return (tillSv ? 'Å' : 'y').repeat(b.length);
      if (k === 'd') return tillSv ? b.toUpperCase() : b.toLowerCase();
      if (k === 'h' || k === 't') return b.replace(/[ht]/gi, tillSv ? 't' : 'h');
      if (k === 's') return b.toLowerCase();
      /* m efter timmar eller före sekunder är minuter. Svenska Excel skiljer på M (månad) och m (minut). */
      if (k === 'm') return tillSv && b[0] !== '[' && !/[ht]/.test(granne(i, -1)) && granne(i, 1) !== 's' ? b.toUpperCase() : b.toLowerCase();
      if (/^(general|standard)$/i.test(b)) return tillSv ? 'Standard' : 'General';
      if (b[0] === '[') {
        var f = farg[b.slice(1, -1).toUpperCase()];
        return f ? '[' + f + ']' : b.replace(/^\[(?:Color|Färg) ?(\d+)\]$/i, tillSv ? '[Färg$1]' : '[Color$1]');
      }
      if (b === (tillSv ? '.' : ',') && (varTal || siffra(nasta) || (kodAv(fore) === 's' && nasta === '0'))) return tillSv ? ',' : '.';
      if (tillSv && b === ',' && varTal) return ' ';
      /* I svenska Excel är mellanslag efter en siffra tusentalsavgränsare, och sist i koden delar det med 1 000. */
      if (tillSv && b === ' ' && varTal && !/^"?kr/i.test(bitar.slice(i + 1).join(''))) return '\\ ';
      if (!tillSv && b === ' ' && varTal && (siffra(nasta) || nasta === ' ' || fore === ' ' || !nasta || nasta === ';' ||
        (nasta[0] === '"' && !/^"kr/i.test(nasta)))) return ',';
      return b;
    }).join('');
  }

  /* par: [[engelska, svenska], ...]. riktning: 'sv' (till svenska), 'en' (till engelska) eller tomt = känn igen.
     Ger { riktning, bitar: [[text, ändrad]], namn: [[från, till]], okanda, format, formatRef, decimal, matris }. */
  function oversatt(kalla, par, riktning) {
    /* Chattens ``` och ` samt luft runt formeln: Excel hade läst den som text. */
    kalla = kalla.trim().replace(/^`+(?:\w*\n)?|`+$/g, '').trim();
    /* {=SUM(...)} är hur guider visar en matrisformel. Klamrarna går inte att skriva in, Excel sätter dem. */
    var matris = /^\{\s*=/.test(kalla);
    if (matris) kalla = kalla.replace(/^\{\s*|\s*\}$/g, '');
    var enSv = tabell(par, true), svEn = tabell(par, false);
    var delar = dela(kalla, false);
    var poang = 0, semikolon = false, komman = 0, decimal = false, yttre = false, djup = 0, klammer = false;

    /* Första varvet: vilket språk är namnen på, och vad betyder kommat? */
    delar.forEach(function (d, i) {
      var stor = d.s.toUpperCase().replace(/^(_XLFN\.|_XLWS\.)+/, '');
      var visar = function (en, sv) { poang += (en ? 1 : 0) - (sv ? 1 : 0); };
      if (d.typ === '{') klammer = true;
      else if (d.typ === '}') klammer = false;
      else if (d.typ === '(') djup++;
      else if (d.typ === ')') djup--;
      else if (d.typ === '\\' && klammer) semikolon = true;
      else if (d.typ === ';' && !klammer) semikolon = true;
      else if (d.typ === ',' && !klammer) {
        komman++;
        decimal = !!delar[i - 1] && !!delar[i + 1] && delar[i - 1].typ === 'tal' && delar[i + 1].typ === 'tal';
        if (decimal && djup <= 0) yttre = true; /* utanför parenteser finns inga argument */
      } else if (d.typ === 'namn') {
        var andra = delar[i + 1] && delar[i + 1].typ === '(' ? enSv[stor] || svEn[stor] : /^(TRUE|FALSE|SANT|FALSKT)$/.test(stor);
        if (andra && enSv[stor] !== stor) visar(enSv[stor], !enSv[stor]);
      } else if (d.typ === 'fel') visar(tabell(FEL, true)[stor], tabell(FEL, false)[stor]);
      else if (d.typ === 'del') visar(/\[#(Headers|All|Totals|This Row)\]/i.test(d.s), /\[#(Rubriker|Alla|Summor|Denna rad)\]/i.test(d.s));
      else if (d.typ === 'text' && /^TEXT$/i.test((delar[0] && textFore(delar, i)) || '')) visar(/[yh]/i.test(d.s) && !/[åt]/i.test(d.s), /[åt]/i.test(d.s) && !/[yh]/i.test(d.s));
    });
    /* SUMMA(1,5) är ett decimaltal, SUM(1,5) är två argument. */
    var gissat = !semikolon && !yttre && poang < 0 && komman === 1 && decimal;
    var svStil = semikolon || yttre || gissat;
    var tillSv = riktning ? riktning === 'sv' : poang > 0 || (poang === 0 && !svStil);
    if (svStil) delar = dela(kalla, true);

    var till = tillSv ? enSv : svEn, fran = tillSv ? svEn : enSv;
    var fel = tabell(FEL, tillSv), sant = tabell(SANT, tillSv), del = tillSv ? tabell(DELAR, true) : DELAR_EN;
    var svar = { riktning: tillSv ? 'sv' : 'en', bitar: [], namn: [], okanda: [], format: [], formatRef: false, decimal: gissat, matris: matris };
    var stack = [], lokala = Object.create(null), fore = null, anrop = '';
    klammer = false;
    var notera = function (lista, a, b) {
      if (!lista.some(function (p) { return p[0] === a && p[1] === b; })) lista.push([a, b]);
    };
    var skilje = function (d) { return !!d && (d.typ === ';' || (d.typ === ',' && !svStil)); };

    delar.forEach(function (d, i) {
      var ut = d.s, n = i + 1;
      while (delar[n] && delar[n].typ === 'rum') n++;
      var nasta = delar[n], ram = stack[stack.length - 1] || { namn: '', arg: 0 };
      var forst = !!fore && (skilje(fore) || fore.typ === '('); /* först i sitt argument */
      var ensam = forst && (!nasta || nasta.typ === ')' || skilje(nasta));

      if (ram.namn === 'TEXT' && ram.arg === 1 && forst && d.typ !== 'rum' && !(d.typ === 'text' && (!nasta || nasta.typ === ')'))) svar.formatRef = true;

      if (d.typ === 'rum') {
        ut = ut.replace(/\u00a0/g, ' ');
        if (anrop) ut = ''; /* SUM (A1): Excel godtar inget mellanslag före parentesen */
      } else if (d.typ === 'text') {
        if (/[“”„]/.test(ut[0])) {
          var stangd = ut.length > 1 && /[“”„"]$/.test(ut);
          ut = '"' + ut.slice(1, stangd ? -1 : undefined).replace(/""?/g, '""') + (stangd ? '"' : '');
        }
        if (ram.namn === 'TEXT' && ram.arg === 1 && ensam && ut.length > 1) {
          var kod = ut.slice(1, -1).replace(/""/g, '"'), ny = formatkod(kod, tillSv, svStil);
          if (ny !== kod) { notera(svar.format, kod, ny); ut = '"' + ny.replace(/"/g, '""') + '"'; }
        }
      } else if (d.typ === 'blad') {
        if (/[‘’]/.test(ut[0])) ut = ut.replace(/[‘’]/g, "'");
      } else if (d.typ === 'del') {
        /* '. är ett skyddat tecken i ett kolumnnamn och hoppas över. */
        ut = ut.replace(/'[\s\S]|\](\s*)[,;](?=\s*\[)/g, function (hel, rum) { return hel[0] === ']' ? ']' + rum + (tillSv ? ';' : ',') : hel; })
          .replace(/'[\s\S]|\[(#[^\][']+)\]/g, function (hel, namn) { return namn ? '[' + (del[namn.toUpperCase()] || namn) + ']' : hel; });
      } else if (d.typ === 'fel') ut = fel[ut.toUpperCase()] || ut;
      else if (d.typ === 'tal') ut = tillSv ? ut.replace('.', ',') : ut.replace(',', '.');
      else if (d.typ === '{') klammer = true;
      else if (d.typ === '}') klammer = false;
      else if (klammer && d.typ !== 'namn') {
        if (d.typ === (svStil ? '\\' : ',')) ut = tillSv ? '\\' : ',';
      } else if (skilje(d)) {
        ut = tillSv ? ';' : ',';
        ram.arg++;
      } else if (d.typ === '(') {
        stack.push({ namn: anrop, arg: 0, funk: ram.funkNu && /^[HV]STACK$/.test(anrop) });
        anrop = '';
      } else if (d.typ === ')') stack.pop();
      else if (d.typ === 'namn' && !(fore && fore.typ === '!') && !(nasta && nasta.typ === '!')) {
        ut = ut.replace(/^(_xlfn\.|_xlws\.|_xlpm\.)+/i, '');
        var stor = ut.toUpperCase(), plats = FUNKTIONSARG[ram.namn];
        var funk = ram.funk || (plats === -1 ? ram.arg > 0 && !!nasta && nasta.typ === ')' : plats === ram.arg);
        ram.funkNu = funk;
        if (nasta && nasta.typ === '(' && (n === i + 1 || till[stor] || fran[stor])) {
          anrop = (tillSv ? fran[stor] || stor : till[stor] || stor).toUpperCase();
          if (till[stor]) {
            ut = till[stor];
            if (ut !== stor) notera(svar.namn, stor, ut);
          } else if (!fran[stor] && !lokala[stor]) notera(svar.okanda, ut, ut);
        } else if (sant[stor]) ut = sant[stor];
        else if (forst && skilje(nasta) && (ram.namn === 'LAMBDA' || (ram.namn === 'LET' && ram.arg % 2 === 0))) lokala[stor] = true;
        else if (funk && ensam && till[stor] && !lokala[stor]) {
          ut = till[stor];
          if (ut !== stor) notera(svar.namn, stor, ut);
        }
      }
      if (ut) svar.bitar.push([ut, ut !== d.s]);
      if (d.typ !== 'rum') fore = d;
    });
    svar.okanda = svar.okanda.map(function (p) { return p[0]; });
    svar.text = svar.bitar.map(function (b) { return b[0]; }).join('');
    return svar;
  }

  /* Namnet på funktionen vars andra argument börjar vid stycke i, för språkgissningen. */
  function textFore(delar, i) {
    for (var djup = 0, arg = 0, j = i - 1; j >= 0; j--) {
      var t = delar[j].typ;
      if (t === ')') djup++;
      else if (t === '(' && djup) djup--;
      else if (t === '(') return arg === 1 && delar[j - 1] ? delar[j - 1].s : '';
      else if ((t === ',' || t === ';') && !djup) arg++;
    }
    return '';
  }

  if (typeof module !== 'undefined') { module.exports = { oversatt: oversatt, formatkod: formatkod }; return; }

  /* ---------- sidan ---------- */
  var id = function (n) { return document.getElementById(n); };
  var falt = id('formel'), ruta = id('formel-ut'), kopiera = id('formel-kopiera'), status = id('formel-status');
  var rader = Array.prototype.slice.call(id('namn').rows);
  var par = rader.map(function (r) { return [r.cells[0].textContent, r.cells[1].textContent]; });
  var vald = '', exempel = falt.defaultValue, markerat = false, vantar;
  var knappar = document.querySelectorAll('[data-riktning]');

  var visa = function () {
    var svar = oversatt(falt.value, par, vald), tom = !falt.value.trim();
    ruta.textContent = '';
    svar.bitar.forEach(function (b) {
      var el = document.createElement(b[1] ? 'b' : 'span');
      el.textContent = b[0];
      ruta.appendChild(el);
      if (svar.bitar.length < 400 && /^[;,()]$/.test(b[0])) ruta.appendChild(document.createElement('wbr')); /* bryt raden mellan argument, inte mitt i ett ord. Tusentals wbr tar över en sekund i Firefox */
    });
    kopiera.disabled = tom;
    kopiera.textContent = 'Kopiera formeln';
    knappar.forEach(function (k) { k.setAttribute('aria-pressed', k.getAttribute('data-riktning') === svar.riktning ? 'true' : 'false'); });
    id('formel-val').textContent = vald ? 'Riktningen har du valt.' : 'Riktningen känns igen automatiskt.';

    var lista = id('formel-byten');
    lista.textContent = '';
    svar.namn.concat(svar.format).forEach(function (p) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = p[0] + ' ';
      b.textContent = '→ ' + p[1];
      li.append(a, b);
      lista.appendChild(li);
    });

    var noter = [];
    if (svar.okanda.length) noter.push('Känner inte igen: ' + svar.okanda.join(', ') + (svar.okanda.length > 1 ? '. Namnen är oförändrade.' : '. Namnet är oförändrat.'));
    if (svar.format.length) noter.push('Formatkoden i TEXT är också översatt. Det gör inte Excel själv.');
    if (svar.formatRef) noter.push('Formatkoden i TEXT hämtas från ett annat ställe. Kontrollera att den är skriven på rätt språk där.');
    if (svar.decimal) noter.push('Kommat är läst som decimalkomma. Skiljer det två argument, skriv ett mellanslag efter det.');
    if (svar.matris) noter.push('Klamrarna runt formeln är borttagna, dem sätter Excel. I Excel 2019 och äldre: avsluta med Ctrl+Skift+Enter.');
    if (/^=.*\n\s*[^\s=]/.test(svar.text)) noter.push('Formeln har flera rader. Klistra in den i formelfältet, inte direkt i en cell.');
    if (!tom && svar.text[0] !== '=') noter.push('En formel börjar med likhetstecken. Ta bort det som står före, eller lägg till = först.');
    if (!tom && svar.text === falt.value.trim()) noter.push('Inget behövde ändras. Formeln skrivs likadant på båda språken, eller är redan på ' + (svar.riktning === 'sv' ? 'svenska.' : 'engelska.'));
    id('formel-noter').textContent = '';
    noter.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; id('formel-noter').appendChild(p); });

    /* Skärmläsaren får en kort rad när man slutat skriva, inte hela formeln vid varje tangent. */
    clearTimeout(vantar);
    vantar = setTimeout(function () {
      var rad = tom ? 'Klistra in en formel, så visas översättningen.' :
        (svar.riktning === 'sv' ? 'Översatt till svenska, ' : 'Översatt till engelska, ') +
        (svar.namn.length === 1 ? 'ett funktionsnamn bytt.' : (svar.namn.length || 'inga') + ' funktionsnamn bytta.') +
        (svar.okanda.length ? ' Okänt namn: ' + svar.okanda.join(', ') + '.' : '');
      if (status.textContent !== rad) status.textContent = rad;
    }, 500);
  };

  falt.readOnly = false; /* låst i HTML: utan skriptet hade exemplets svar stått kvar bredvid en annan formel */
  falt.addEventListener('input', visa);
  falt.addEventListener('paste', function () { vald = ''; }); /* en ny formel får en ny gissning */
  var markera = function () {
    if (falt.value !== exempel || markerat) return;
    falt.select();
    /* Safari tar bort markeringen efter händelsen, och inklistringen hamnar bredvid exemplet. */
    setTimeout(function () { if (falt.value === exempel) falt.select(); });
  };
  falt.addEventListener('focus', markera);
  falt.addEventListener('click', function () { markera(); markerat = true; });
  falt.addEventListener('blur', function () { markerat = true; });
  id('formel-tom').addEventListener('click', function () { falt.value = ''; vald = ''; visa(); falt.focus(); });
  knappar.forEach(function (k) {
    k.addEventListener('click', function () { vald = k.getAttribute('data-riktning'); visa(); });
  });
  kopiera.addEventListener('click', function () {
    var ok = function () { kopiera.textContent = 'Kopierat'; };
    var manual = function () { getSelection().selectAllChildren(ruta); kopiera.textContent = 'Markerat, tryck Ctrl+C'; };
    if (navigator.clipboard) navigator.clipboard.writeText(ruta.textContent).then(ok, manual);
    else manual();
  });
  window.addEventListener('pageshow', visa); /* bakåt: webbläsaren återställer fältet */

  /* Namnlistan: sök på båda språken och sortera på valfri spalt. */
  var sok = id('namn-sok'), antal = id('namn-antal'), kropp = id('namn');
  var filtrera = function () {
    var q = sok.value.trim().toUpperCase().replace(/^=|\(.*$/g, ''), n = 0;
    rader.forEach(function (r, i) {
      var med = par[i][0].indexOf(q) !== -1 || par[i][1].indexOf(q) !== -1;
      r.hidden = !med;
      if (med) n++;
    });
    antal.textContent = q ? n + ' av ' + rader.length + ' funktioner' : rader.length + ' funktioner';
    id('namn-tomt').hidden = n > 0;
    kropp.parentNode.parentNode.hidden = !n;
  };
  sok.addEventListener('input', filtrera);
  window.addEventListener('pageshow', filtrera);
  id('namn-falt').hidden = false;

  var rubriker = Array.prototype.slice.call(document.querySelectorAll('.namn-tabell thead th'));
  var ordna = new Intl.Collator('sv', { numeric: true });
  rubriker.forEach(function (th, spalt) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = th.textContent;
    th.textContent = '';
    th.appendChild(b);
    b.addEventListener('click', function () {
      var fallande = th.getAttribute('aria-sort') === 'ascending';
      rubriker.forEach(function (r) { r.setAttribute('aria-sort', r !== th ? 'none' : fallande ? 'descending' : 'ascending'); });
      kropp.append.apply(kropp, rader.slice().sort(function (x, y) {
        return ordna.compare(x.cells[spalt].textContent, y.cells[spalt].textContent) * (fallande ? -1 : 1);
      }));
    });
  });
})();
