/* UPDATE v4: peta bisa disembunyikan, pilihan diingat */
(function () {
  const rail = $('locRail'), b = document.createElement('button');
  b.id = 'mapToggle'; b.className = 'btn'; rail.before(b);
  let hide = false;
  try { hide = localStorage.getItem('lfr_hidemap') === '1'; } catch (_) { }
  const apply = () => { rail.classList.toggle('hide', hide); b.textContent = hide ? 'Tampilkan peta' : 'Sembunyikan peta'; b.setAttribute('aria-expanded', !hide); };
  b.onclick = () => { hide = !hide; try { localStorage.setItem('lfr_hidemap', hide ? '1' : '0'); } catch (_) { } apply(); };
  apply();
})();
