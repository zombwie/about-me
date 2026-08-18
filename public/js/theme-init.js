// Kjøres synkront i <head> så riktig tema er satt før første "paint" (ingen blinking).
(function () {
  try {
    var lagret = localStorage.getItem('tema');
    var lyst = lagret ? lagret === 'light'
      : window.matchMedia('(prefers-color-scheme: light)').matches;
    if (lyst) document.documentElement.setAttribute('data-theme', 'light');
  } catch (e) { /* localStorage kan være blokkert — mørkt tema er standard */ }
  document.documentElement.classList.add('js');
})();
