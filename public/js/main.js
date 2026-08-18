// Felles skript: tema, meny, scroll-avsløring og lead-skjema.
(function () {
  'use strict';

  var d = document;

  /* ---------- tema ("Bytt farge!") ---------- */
  var temaKnapp = d.getElementById('theme-toggle');
  if (temaKnapp) {
    temaKnapp.addEventListener('click', function () {
      var rot = d.documentElement;
      var lyst = rot.getAttribute('data-theme') === 'light';
      if (lyst) rot.removeAttribute('data-theme');
      else rot.setAttribute('data-theme', 'light');
      try { localStorage.setItem('tema', lyst ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* ---------- mobilmeny ---------- */
  var burger = d.getElementById('nav-burger');
  var meny = d.getElementById('nav-meny');
  if (burger && meny) {
    burger.addEventListener('click', function () {
      var apen = meny.classList.toggle('apen');
      d.body.classList.toggle('meny-apen', apen);
      burger.setAttribute('aria-expanded', apen ? 'true' : 'false');
      burger.setAttribute('aria-label', apen ? 'Lukk meny' : 'Åpne meny');
    });
    meny.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        meny.classList.remove('apen');
        d.body.classList.remove('meny-apen');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- scroll-avsløring ---------- */
  var elementer = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && elementer.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('vist');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elementer.forEach(function (el) { io.observe(el); });
  } else {
    elementer.forEach(function (el) { el.classList.add('vist'); });
  }

  /* ---------- "Start her"-knappene velger pakke i skjemaet ---------- */
  d.querySelectorAll('[data-pakke]').forEach(function (knapp) {
    knapp.addEventListener('click', function () {
      var valg = d.getElementById('f-pakke');
      if (valg) valg.value = knapp.getAttribute('data-pakke');
    });
  });

  /* ---------- årstall i footer ---------- */
  var aar = d.getElementById('aar');
  if (aar) aar.textContent = String(new Date().getFullYear());

  /* ---------- lead-skjema ---------- */
  var skjema = d.getElementById('lead-form');
  if (!skjema) return;

  var status = d.getElementById('form-status');
  var sendKnapp = d.getElementById('lead-submit');

  function visStatus(tekst, type) {
    status.textContent = tekst;
    status.className = 'form-status ' + (type || '');
  }

  function lagLead() {
    return {
      navn: d.getElementById('f-navn').value.trim(),
      bedrift: d.getElementById('f-bedrift').value.trim(),
      epost: d.getElementById('f-epost').value.trim(),
      telefon: d.getElementById('f-telefon').value.trim(),
      pakke: d.getElementById('f-pakke').value,
      melding: d.getElementById('f-melding').value.trim(),
      nettsted: d.getElementById('f-nettsted').value // honningfelle for roboter
    };
  }

  // Reserveløsning uten server: åpner e-postklienten med et strukturert utkast.
  function sendSomEpost(lead) {
    var emne = '[LEAD] ' + lead.pakke + ' — ' + lead.navn;
    var kropp = 'Navn: ' + lead.navn +
      '\nBedrift: ' + (lead.bedrift || '—') +
      '\nE-post: ' + lead.epost +
      '\nTelefon: ' + (lead.telefon || '—') +
      '\nPakke: ' + lead.pakke +
      '\n\nHva stjeler mest tid:\n' + lead.melding;
    window.location.href = 'mailto:post@oliverw.no?subject=' +
      encodeURIComponent(emne) + '&body=' + encodeURIComponent(kropp);
    visStatus('E-postklienten din åpnet seg med meldingen klar — bare trykk send!', 'ok');
  }

  skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!skjema.reportValidity()) return;

    var lead = lagLead();
    if (lead.nettsted) return; // robot — ignorer stille

    sendKnapp.disabled = true;
    visStatus('Sender …', '');

    var stopp = setTimeout(function () {}, 0);
    var kontroller = ('AbortController' in window) ? new AbortController() : null;
    if (kontroller) stopp = setTimeout(function () { kontroller.abort(); }, 6000);

    fetch('api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: kontroller ? kontroller.signal : undefined
    }).then(function (res) {
      clearTimeout(stopp);
      if (!res.ok) throw new Error('serverfeil');
      skjema.reset();
      visStatus('Mottatt! 🎉 Du hører fra meg innen én arbeidsdag — ofte mye raskere.', 'ok');
    }).catch(function () {
      clearTimeout(stopp);
      // Statisk hosting eller server nede → e-post i stedet.
      sendSomEpost(lead);
    }).finally(function () {
      sendKnapp.disabled = false;
    });
  });
})();
