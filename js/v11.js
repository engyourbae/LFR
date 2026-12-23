/* UPDATE v11: bayangan matahari hanya dihitung saat mataharinya memang terlihat (malam & badai lebat: mati) */
(function () {
  'use strict';
  const warm = () => { const was = sun.castShadow; try { [false, true].forEach(v => { sun.castShadow = v; renderer.compile(scene, camera); }); } catch (e) { console.warn('v11', e); } sun.castShadow = was; };
  let swapping = false;
  const up = updateDay;
  updateDay = function (dt) {
    up(dt);
    if (window.LF1 && LF1.busy) swapping = true; else if (swapping) { swapping = false; warm(); }   // map baru: siapkan shader-nya
    const on = sun.castShadow ? sun.intensity > 0.05 && env.storm < 0.75 : sun.intensity > 0.2 && env.storm < 0.6;
    if (on !== sun.castShadow) { sun.castShadow = on; renderer.shadowMap.needsUpdate = true; }
  };
  warm();
})();
