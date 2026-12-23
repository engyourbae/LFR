/* UPDATE v10: cuaca ringan di layar + cuaca baru "Berkabut" */
(function () {
  'use strict';
  WEATHERS.push('Berkabut');
  WSET['Berkabut'] = { cover: 0.6, rain: 0, wind: 0.1, dim: 0.9 };
  W_ICO['Berkabut'] = 'wind';
  const roll = updateWeather;
  updateWeather = function (dt) {
    const before = state.weatherTimer;
    roll(dt);
    if (state.weatherTimer > before && state.weather === 'Cerah' && Math.random() < 0.35) { state.weather = 'Berkabut'; showToast('Kabut tipis turun'); }
  };

  const root = document.createElement('div'); root.id = 'wx'; document.body.appendChild(root);
  const layer = cls => { const d = document.createElement('div'); d.className = cls; root.appendChild(d); return d; };
  const item = (parent, cls, css) => { const i = document.createElement('i'); i.className = cls; Object.assign(i.style, css); parent.appendChild(i); return i; };

  const sun = layer('sun'), mist = layer('mist'), wind = layer('wind'), rain = layer('rain');
  item(mist, '', {});
  for (let i = 0; i < 7; i++) item(wind, 'leaf', { top: (12 + i * 11) + '%', animationDuration: (6 + (i % 3) * 1.7) + 's', animationDelay: (-i * 1.3) + 's' });
  const drops = [];
  for (let i = 0; i < 14; i++) {
    const s = 0.7 + (i * 7 % 6) / 9;
    drops.push(item(rain, 'drop', { left: ((i * 37 + 6) % 97) + '%', marginTop: (i * 13 % 22) + 'vh', scale: String(s),
      animationDuration: (5 + i * 5 % 7 * 0.7) + 's', animationDelay: (-i * 1.1) + 's' }));
  }

  function refresh() {
    const loc = state.locId, outdoor = loc !== 'kaca' && loc !== 'kristal', w = state.weather;
    const wet = outdoor && env.rain > 0.15;
    rain.classList.toggle('on', wet);
    drops.forEach((d, i) => { d.style.display = i < (env.storm > 0.75 ? 14 : 8) ? '' : 'none'; });
    mist.classList.toggle('on', outdoor && (w === 'Berkabut' || wet));
    mist.firstChild.style.opacity = w === 'Berkabut' ? '1' : '0.45';
    wind.classList.toggle('on', outdoor && w === 'Berangin');
    sun.classList.toggle('on', outdoor && w === 'Cerah' && DAYSTATE.night < 0.3);
  }
  setInterval(refresh, 600); refresh();
})();
