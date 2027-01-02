/* Karta "Zainstaluj aplikację" w Ustawieniach: przycisk, gdy przeglądarka na to pozwala, w innym razie instrukcja. */
(function () {
  'use strict';
  var deferred = null, justInstalled = false;

  function isStandalone() {
    return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }

  function steps() {
    var ua = navigator.userAgent || '';
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) return ['Otwórz tę stronę w Safari.', 'Stuknij Udostępnij (kwadrat ze strzałką w górę).', 'Wybierz „Do ekranu początkowego” i potwierdź „Dodaj”.'];
    if (/Android/.test(ua)) {
      if (/SamsungBrowser/.test(ua)) return ['Stuknij menu ☰ na dole ekranu.', 'Wybierz „Dodaj stronę do”, a potem „Ekran startowy”.'];
      return ['Stuknij ⋮ w Chrome, obok paska adresu (nie ⋮ wewnątrz aplikacji).', 'Wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.', 'Potwierdź.'];
    }
    if (/Edg\//.test(ua)) return ['Otwórz menu … w prawym górnym rogu.', 'Wybierz „Aplikacje”, a potem „Zainstaluj tę witrynę jako aplikację”.'];
    if (/Firefox\//.test(ua)) return ['Firefox na komputerze zwykle nie instaluje takich aplikacji.', 'Otwórz ten adres w Chrome lub Edge i wróć do tej karty.'];
    if (/Chrome\//.test(ua)) return ['Kliknij ikonę instalacji po prawej stronie paska adresu.', 'Nie ma jej? Otwórz menu ⋮ i poszukaj „Zainstaluj stronę jako aplikację” (w „Prześlij, zapisz i udostępnij”).'];
    if (/Safari\//.test(ua)) return ['Otwórz menu „Plik” na górze ekranu.', 'Wybierz „Dodaj do Docka”.'];
    return ['Otwórz ten adres w Chrome, Edge lub Safari i wróć do tej karty.'];
  }

  function render() {
    var card = document.getElementById('pwaInstallCard');
    if (!card) return;
    card.style.display = isStandalone() ? 'none' : '';
    var badge = document.getElementById('pwaInstallBadge'), btn = document.getElementById('btnInstallApp');
    var help = document.getElementById('pwaInstallHelp'), done = isStandalone() || justInstalled;
    badge.textContent = done ? 'Zainstalowana' : 'W przeglądarce';
    badge.className = 'badge ' + (done ? 'badge-ok' : 'badge-warn');
    if (!done && deferred) btn.style.removeProperty('display');
    else btn.style.setProperty('display', 'none', 'important'); // style aplikacji wymuszają widoczność przycisków
    help.textContent = '';
    if (done) { help.textContent = 'Uruchamiaj ją ikoną na telefonie lub laptopie. Działa też bez internetu.'; return; }
    if (deferred) { help.textContent = 'Doda ikonę na ekranie głównym lub w menu Start. Zapisane dane zostają.'; return; }
    var ol = document.createElement('ol');
    ol.style.cssText = 'margin:0 0 6px;padding-left:18px;';
    steps().forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    help.appendChild(ol);
    help.appendChild(document.createTextNode('Nie widzisz tej opcji? Aplikacja może być już zainstalowana albo blokują to ustawienia firmowe.'));
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; render(); });
  window.addEventListener('appinstalled', function () { deferred = null; justInstalled = true; render(); });

  /* Prośba, by przeglądarka nie kasowała danych sama, np. przy braku miejsca */
  async function keepData(ask) {
    var el = document.getElementById('storageStatus'), st = navigator.storage, on = false;
    try { on = !!(st && st.persisted && await st.persisted()); if (!on && ask && st && st.persist) on = await st.persist(); } catch (e) {}
    if (el) el.textContent = on ? 'Dane chronione przed automatycznym usunięciem' : 'Przeglądarka może usunąć dane przy braku miejsca. Rób kopie.';
  }

  function init() {
    keepData(false);
    document.addEventListener('click', function () { keepData(true); }, { once: true, capture: true });
    window.addEventListener('appinstalled', function () { keepData(true); });
    var btn = document.getElementById('btnInstallApp');
    if (btn) btn.addEventListener('click', async function () {
      var ev = deferred;
      if (!ev) return;
      deferred = null;
      try { await ev.prompt(); await ev.userChoice; } catch (e) {}
      render();
    });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
