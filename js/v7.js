/* UPDATE v7: petunjuk hanya tampil pada pembukaan pertama, beberapa detik saja */
(function () {
  const h = document.getElementById('hint'); if (!h) return;
  let seen = false;
  try { seen = localStorage.getItem('lfr_hint') === '1'; localStorage.setItem('lfr_hint', '1'); } catch (_) { }
  if (seen) return h.remove();
  setTimeout(() => h.remove(), 6000);   // dihapus total, tidak bergantung CSS
})();
