/* underlag.html: beslutsunderlag att skriva ut, mejla eller kopiera. Laddas efter site.js,
   som fyller i e-postadressen. Alla uppgifter läses ur bladen i HTML:en. */
(function () {
  'use strict';

  var chips = document.querySelectorAll('.underlag-val .chip');
  var kryss = document.querySelectorAll('.underlag-val input');
  var blad = document.querySelectorAll('.underlag');
  var hitta = function (id) { return document.getElementById(id); };
  var skriv = hitta('underlag-skriv'), mejl = hitta('underlag-mejl'), kopiera = hitta('underlag-kopiera');
  var status = hitta('underlag-status'), text = hitta('underlag-text');
  var amne = function (el) { return el.getAttribute('data-amne'); };
  var vald = function (a) { return document.querySelector('.underlag-val .chip[data-amne="' + a + '"][aria-pressed="true"]'); };
  var valda = function () { return Array.prototype.filter.call(blad, function (b) { return !b.hidden; }); };

  /* Radbrytning i en faktarad blir komma, mjuka bindestreck och hårda mellanslag försvinner. */
  var ren = function (el) {
    return el.innerText.replace(/\u00ad/g, '').replace(/\u00a0/g, ' ').trim().replace(/\s*\n\s*/g, ', ');
  };
  var rader = function (b, bara) {
    return Array.prototype.map.call(b.querySelectorAll('.facts div'), function (d) {
      var namn = d.firstElementChild.textContent;
      if (bara && bara.indexOf(namn) === -1) return '';
      return namn + ': ' + (namn === 'Läs mer' ? 'https://' : '') + ren(d.lastElementChild);
    }).filter(Boolean);
  };
  var mal = function (b) {
    var punkter = Array.prototype.map.call(b.querySelectorAll('.underlag-mal li'), function (li) { return '- ' + li.textContent; });
    return punkter.length ? [b.querySelector('h3').textContent + ':'].concat(punkter, '') : [];
  };
  var helText = function () {
    return valda().map(function (b) {
      return [ren(b.querySelector('h2')), '', ren(b.querySelector('.underlag-ingress')), ''].concat(mal(b), rader(b)).join('\n');
    }).join('\n\n\n');
  };
  /* Outlook på Windows kan kapa långa mailto-länkar. Mejlet är hela bladet så länge länken ryms i
     2 000 tecken, annars färre rader per utbildning och det gemensamma en gång sist. */
  var mejlLank = function () {
    var kort = function (medMal, namn) {
      return valda().map(function (b) {
        return [ren(b.querySelector('h2'))].concat(medMal ? mal(b) : [], rader(b, namn)).join('\n');
      }).concat(rader(valda()[0], ['Pris', 'Nästa steg', 'Kontakt']).join('\n')).join('\n\n');
    };
    var amnen = valda().map(function (b) { return ren(b.querySelector('h2')).replace('Underlag: ', ''); }).join(', ');
    var lankar = [helText(), kort(true, ['Längd', 'Plats', 'Hålls av', 'Läs mer']), kort(true, ['Längd', 'Läs mer']), kort(false, ['Längd', 'Läs mer'])].map(function (t) {
      return 'mailto:?subject=' + encodeURIComponent('Underlag: ' + amnen) + '&body=' + encodeURIComponent(t);
    });
    return lankar.filter(function (l) { return l.length <= 2000; })[0] || lankar[3];
  };

  var visa = function () {
    var q = new URLSearchParams();
    chips.forEach(function (c) { if (vald(amne(c))) q.append('amne', amne(c)); });
    kryss.forEach(function (k) {
      k.parentNode.hidden = !vald(amne(k));
      if (k.checked && vald(amne(k))) q.append('mal', k.value);
    });
    blad.forEach(function (b) {
      b.hidden = !vald(amne(b));
      var lista = b.querySelector('.underlag-mal ul');
      lista.textContent = '';
      kryss.forEach(function (k) {
        if (!k.checked || amne(k) !== amne(b)) return;
        var li = document.createElement('li');
        li.textContent = k.value;
        lista.appendChild(li);
      });
      lista.parentNode.hidden = !lista.children.length;
    });
    var tomt = !valda().length;
    hitta('underlag-tomt').hidden = !tomt;
    hitta('val-mal').hidden = tomt;
    skriv.disabled = kopiera.disabled = tomt;
    if (tomt) { mejl.removeAttribute('href'); mejl.setAttribute('aria-disabled', 'true'); }
    else { mejl.href = mejlLank(); mejl.removeAttribute('aria-disabled'); }
    status.textContent = '';
    text.hidden = true;
    var fraga = q.toString() ? '?' + q : '';
    hitta('underlag-begar').href = '/kontakt.html' + fraga;
    return fraga;
  };

  /* Adressen bär valen, så bakåt, omladdning och en sparad länk ger samma blad. Bara värden som
     redan finns på sidan godtas: annars kunde en länk visa egen text i Patriks namn. */
  var lasAdress = function () {
    var p = new URLSearchParams(window.location.search);
    chips.forEach(function (c) { c.setAttribute('aria-pressed', p.getAll('amne').indexOf(amne(c)) !== -1 ? 'true' : 'false'); });
    kryss.forEach(function (k) { k.checked = p.getAll('mal').indexOf(k.value) !== -1; });
    visa();
  };
  var andrat = function () { history.replaceState(null, '', window.location.pathname + visa()); };

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      c.setAttribute('aria-pressed', vald(amne(c)) ? 'false' : 'true');
      andrat();
    });
  });
  kryss.forEach(function (k) { k.addEventListener('change', andrat); });
  skriv.addEventListener('click', function () { window.print(); });
  kopiera.addEventListener('click', function () {
    var manuellt = function () {
      text.hidden = false;
      text.value = helText();
      text.focus();
      text.select();
      status.textContent = 'Texten är markerad, tryck Ctrl+C.';
    };
    if (navigator.clipboard) navigator.clipboard.writeText(helText()).then(function () { status.textContent = 'Kopierat'; }, manuellt);
    else manuellt();
  });

  document.querySelector('.underlag-val').hidden = false;
  document.querySelector('.underlag-yta .ask-box').hidden = false;
  lasAdress();
  /* Webbläsaren återställer kryssrutorna efter bakåt, klart först vid pageshow. */
  window.addEventListener('pageshow', lasAdress);
})();
