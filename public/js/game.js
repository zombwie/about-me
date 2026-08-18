// Klikkeren — et lite klikkespill i ren JavaScript.
// Videreføring av det aller første spillet jeg kodet, i ny og penere drakt.
(function () {
  'use strict';

  var LAGRINGSNOKKEL = 'klikkeren-v2';

  var standard = {
    penger: 100,
    niva: 1,
    multiplikator: 1,
    kostnad: 100,
    sekunder: 0,
    milepaler: []
  };

  var spill = last();

  var el = {
    penger: document.getElementById('g-penger'),
    niva: document.getElementById('g-niva'),
    rate: document.getElementById('g-rate'),
    tid: document.getElementById('g-tid'),
    bar: document.getElementById('g-bar'),
    progress: document.getElementById('g-progress'),
    kost: document.getElementById('g-kost'),
    klikk: document.getElementById('g-klikk'),
    oppgrader: document.getElementById('g-oppgrader'),
    milepaler: document.getElementById('g-milepaler'),
    reset: document.getElementById('g-reset'),
    toast: document.getElementById('g-toast')
  };
  if (!el.klikk) return; // ikke på spillsiden

  var belonninger = {
    5:  'Milepæl! 🥳 «Den som klikker, den vinner.» — gammelt norsk ordtak (kanskje)',
    10: 'Halvveis! 🚀 Visste du at denne siden er bygget helt uten rammeverk? Bare ren kode.',
    15: 'Imponerende! 🏆 På dette nivået hadde du fått jobb i klikke-industrien.',
    20: 'NIVÅ 20! 👑 Du klarte det! Send meg en melding med kodeordet «klikkekonge», så får du 10 % rabatt på første prosjekt.'
  };

  function last() {
    try {
      var data = JSON.parse(localStorage.getItem(LAGRINGSNOKKEL));
      if (data && typeof data.penger === 'number') {
        data.milepaler = data.milepaler || [];
        return data;
      }
    } catch (e) { /* korrupt lagring — start på nytt */ }
    return JSON.parse(JSON.stringify(standard));
  }

  function lagre() {
    try { localStorage.setItem(LAGRINGSNOKKEL, JSON.stringify(spill)); } catch (e) {}
  }

  function formater(tall) {
    return Math.floor(tall).toLocaleString('nb-NO');
  }

  function tegn() {
    el.penger.textContent = formater(spill.penger);
    el.niva.textContent = spill.niva;
    el.rate.textContent = formater(spill.multiplikator) + '/s';

    var min = Math.floor(spill.sekunder / 60);
    var sek = spill.sekunder % 60;
    el.tid.textContent = min + ':' + (sek < 10 ? '0' : '') + sek;

    var prosent = Math.min(100, Math.floor((spill.penger / spill.kostnad) * 100));
    el.bar.style.width = prosent + '%';
    el.bar.textContent = prosent + '%';
    el.progress.setAttribute('aria-valuenow', String(prosent));
    el.kost.textContent = 'Neste oppgradering: ' + formater(spill.kostnad) + ' penger';
    el.oppgrader.disabled = spill.penger < spill.kostnad;

    el.milepaler.querySelectorAll('li').forEach(function (li) {
      var kravNiva = Number(li.getAttribute('data-niva'));
      var opplaast = spill.milepaler.indexOf(kravNiva) !== -1;
      li.classList.toggle('laast-opp', opplaast);
      li.textContent = 'Nivå ' + kravNiva + (opplaast ? ' ✓' : ' 🔒');
    });
  }

  var toastTimer;
  function visToast(html) {
    el.toast.innerHTML = html;
    el.toast.classList.add('synlig');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.remove('synlig');
    }, 6000);
  }

  function svevendeTall(x, y, tekst) {
    var span = document.createElement('span');
    span.className = 'svev-tall';
    span.textContent = tekst;
    span.style.left = (x - 10) + 'px';
    span.style.top = (y - 30) + 'px';
    document.body.appendChild(span);
    setTimeout(function () { span.remove(); }, 900);
  }

  el.klikk.addEventListener('click', function (e) {
    spill.penger += 5;
    if (e.clientX || e.clientY) svevendeTall(e.clientX, e.clientY, '+5');
    tegn();
    lagre();
  });

  el.oppgrader.addEventListener('click', function () {
    if (spill.penger < spill.kostnad) return;
    spill.penger -= spill.kostnad;
    spill.niva += 1;
    spill.multiplikator += 0.5;
    spill.kostnad += spill.niva * 15;

    if (belonninger[spill.niva] && spill.milepaler.indexOf(spill.niva) === -1) {
      spill.milepaler.push(spill.niva);
      visToast('<b>Nivå ' + spill.niva + ' låst opp!</b><br>' + belonninger[spill.niva]);
    } else {
      visToast('<b>Nivå ' + spill.niva + '!</b> Inntekten din er nå ' + formater(spill.multiplikator) + ' per sekund.');
    }
    tegn();
    lagre();
  });

  el.reset.addEventListener('click', function () {
    if (!confirm('Sikker? All fremgang slettes.')) return;
    spill = JSON.parse(JSON.stringify(standard));
    lagre();
    tegn();
    visToast('Spillet er nullstilt. Lykke til på nytt! 🍀');
  });

  setInterval(function () {
    spill.penger += spill.multiplikator;
    spill.sekunder += 1;
    tegn();
    if (spill.sekunder % 5 === 0) lagre();
  }, 1000);

  tegn();
})();
