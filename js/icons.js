/* ============================ IKON VEKTOR (pengganti emoji) ============================
   Semua ikon UI digambar sebagai SVG di sini, tanpa emoji/logo bawaan perangkat.
   Pakai: ic('coin', 18) -> string SVG. Atau <i data-i="coin"></i> lalu hydrateIcons(root). */
(function () {
  const S = 'stroke-linecap="round" stroke-linejoin="round"';
  const defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    g('gGold', '#ffe27a', '#e8a21c') + g('gGem', '#c9f6ff', '#4fb8e6') + g('gRed', '#ff8a7a', '#c93a2f') +
    g('gBlue', '#8fd3ff', '#2f7fd6') + g('gGreen', '#9be56d', '#3f9a3a') + g('gOrange', '#ffb35c', '#d8651c') +
    g('gPurple', '#c9a0ff', '#7a45d6') + g('gSilver', '#eef3f7', '#9fb0bf') + g('gBrown', '#d79a5a', '#9a5f2a') +
    g('gNight', '#fff3b0', '#f0c04a') + g('gSun', '#fff0a0', '#ffb326') + g('gDusk', '#ffd0a0', '#ff6a3d') + g('gDark', '#8d97a6', '#4d5666') +
    '</defs></svg>';
  function g(id, a, b) { return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; }

  const CLOUD = 'M9.5 22a5 5 0 0 1-.3-10 7 7 0 0 1 13.3-1.6A5.3 5.3 0 0 1 23.4 22z';
  const P = {
    coin: `<circle cx="16" cy="16" r="13" fill="url(#gGold)" stroke="#a8730f" stroke-width="1.6"/><circle cx="16" cy="16" r="9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/><path d="M16 9.5l1.9 4 4.3.5-3.2 3 .9 4.3L16 19l-3.9 2.3.9-4.3-3.2-3 4.3-.5z" fill="#fff" fill-opacity=".75"/>`,
    gem: `<path d="M9 6h14l6 7-13 15L3 13z" fill="url(#gGem)" stroke="#2f86a8" stroke-width="1.5" ${S}/><path d="M3 13h26M9 6l3 7 4 15M23 6l-3 7-4 15" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.1" ${S}/>`,
    flask: `<path d="M12 4h8v2.5h-1.4V13l6.8 11a3.2 3.2 0 0 1-2.7 4.8H9.3A3.2 3.2 0 0 1 6.6 24l6.8-11V6.5H12z" fill="#eaf6ff" stroke="#5b6f86" stroke-width="1.5" ${S}/><path d="M8.6 20.5h14.8l2.4 3.9a2 2 0 0 1-1.7 3H7.9a2 2 0 0 1-1.7-3z" fill="url(#gPurple)"/><circle cx="14" cy="24.2" r="1.3" fill="#fff" fill-opacity=".8"/><circle cx="19.2" cy="23" r="1" fill="#fff" fill-opacity=".8"/>`,
    spkOn: `<path d="M4 12h5l7-6v20l-7-6H4z" fill="url(#gBlue)" stroke="#1f5ea8" stroke-width="1.5" ${S}/><path d="M21 11a7 7 0 0 1 0 10M24.5 7.5a12 12 0 0 1 0 17" fill="none" stroke="#2f7fd6" stroke-width="2.2" ${S}/>`,
    spkOff: `<path d="M4 12h5l7-6v20l-7-6H4z" fill="url(#gSilver)" stroke="#6b7a88" stroke-width="1.5" ${S}/><path d="M21 12l7 8M28 12l-7 8" stroke="#d9473f" stroke-width="2.6" ${S}/>`,
    sun: `<g stroke="#f0a420" stroke-width="2.4" ${S}><path d="M16 2.5v3.5M16 26v3.5M2.5 16H6M26 16h3.5M6.4 6.4l2.5 2.5M23.1 23.1l2.5 2.5M25.6 6.4l-2.5 2.5M8.9 23.1l-2.5 2.5"/></g><circle cx="16" cy="16" r="7.2" fill="url(#gSun)" stroke="#d98a10" stroke-width="1.5"/>`,
    sunrise: `<g stroke="#f0a420" stroke-width="2.2" ${S}><path d="M16 5v3.5M6.5 9.5l2.5 2.5M25.5 9.5L23 12M3 19h3M26 19h3"/></g><path d="M8.5 22a7.5 7.5 0 0 1 15 0z" fill="url(#gSun)" stroke="#d98a10" stroke-width="1.5" ${S}/><path d="M4 25.5h24M9 29h14" stroke="#e08a3a" stroke-width="2" ${S}/>`,
    sunset: `<g stroke="#ff6a3d" stroke-width="2.2" ${S}><path d="M16 6v3M7 10.5l2.2 2.2M25 10.5l-2.2 2.2M3.5 19.5H6M26 19.5h2.5"/></g><path d="M8.5 23a7.5 7.5 0 0 1 15 0z" fill="url(#gDusk)" stroke="#c4421c" stroke-width="1.5" ${S}/><path d="M4 26h24M9 29.5h14" stroke="#c4421c" stroke-opacity=".75" stroke-width="2" ${S}/>`,
    moon: `<path d="M21 3.5a12.5 12.5 0 1 0 7.5 21.5A10.5 10.5 0 0 1 21 3.5z" fill="url(#gNight)" stroke="#c9972a" stroke-width="1.5" ${S}/><circle cx="12" cy="15" r="1.6" fill="#d9b04a" fill-opacity=".6"/><circle cx="17" cy="22" r="1.2" fill="#d9b04a" fill-opacity=".6"/>`,
    wind: `<g fill="none" stroke="#4e9ccc" stroke-width="2.6" ${S}><path d="M3 11h14.5a3.6 3.6 0 1 0-3.6-3.6"/><path d="M3 17h21a3.6 3.6 0 1 1-3.6 3.6"/><path d="M3 23h10a3 3 0 1 1-3 3"/></g>`,
    rain: `<path d="${CLOUD}" fill="url(#gSilver)" stroke="#6f8196" stroke-width="1.5" ${S}/><path d="M11 24.5l-1.6 3.6M17 24.5l-1.6 3.6M23 24.5l-1.6 3.6" stroke="#2f7fd6" stroke-width="2.4" ${S}/>`,
    storm: `<path d="${CLOUD}" fill="url(#gDark)" stroke="#39414f" stroke-width="1.5" ${S}/><path d="M17.5 20l-4.5 5.5h3.4L14.6 31l5.6-7.2h-3.5z" fill="url(#gGold)" stroke="#b9800d" stroke-width="1" ${S}/>`,
    dog: `<ellipse cx="6.8" cy="14" rx="3.4" ry="6.8" transform="rotate(14 6.8 14)" fill="#a5552a" stroke="#6b3718" stroke-width="1.2"/><ellipse cx="25.2" cy="14" rx="3.4" ry="6.8" transform="rotate(-14 25.2 14)" fill="#a5552a" stroke="#6b3718" stroke-width="1.2"/><ellipse cx="16" cy="17.5" rx="9.6" ry="9.4" fill="#f8f2e6" stroke="#7a5a3a" stroke-width="1.4"/><path d="M7.2 15.5c1.6-6.2 16-6.2 17.6 0-3.4-2.6-14.2-2.6-17.6 0z" fill="#a5552a"/><circle cx="12" cy="16.2" r="1.5" fill="#15100c"/><circle cx="20" cy="16.2" r="1.5" fill="#15100c"/><ellipse cx="16" cy="22" rx="4.4" ry="3.2" fill="#fff" stroke="#d8cdb8" stroke-width="1"/><ellipse cx="16" cy="20.4" rx="2.2" ry="1.5" fill="#15100c"/><path d="M16 21.8v1.6M13.6 23.6a2.6 2.6 0 0 0 2.4-.9 2.6 2.6 0 0 0 2.4.9" fill="none" stroke="#15100c" stroke-width="1.1" ${S}/>`,
    bag: `<path d="M10.5 9.5a5.5 5.5 0 0 1 11 0" fill="none" stroke="#7a1f1f" stroke-width="2.2" ${S}/><rect x="5.5" y="8.5" width="21" height="21" rx="7" fill="url(#gRed)" stroke="#7a1f1f" stroke-width="1.6"/><rect x="9.5" y="18" width="13" height="8.5" rx="3" fill="#7a1f1f" fill-opacity=".25" stroke="#7a1f1f" stroke-width="1.2"/><path d="M9.5 22h13" stroke="#7a1f1f" stroke-width="1.2"/><rect x="13.5" y="12.5" width="5" height="2.6" rx="1.2" fill="#f3cf52" stroke="#a8730f" stroke-width=".9"/>`,
    museum: `<path d="M3 11.5L16 3l13 8.5z" fill="#efe0b6" stroke="#8a6f3a" stroke-width="1.5" ${S}/><circle cx="16" cy="8.3" r="1.7" fill="url(#gGold)" stroke="#a8730f" stroke-width=".8"/><rect x="5" y="12.5" width="22" height="2.4" fill="#dcc88e" stroke="#8a6f3a" stroke-width="1.1"/><g fill="#f6ecc9" stroke="#8a6f3a" stroke-width="1.1"><rect x="7" y="15" width="3.2" height="10"/><rect x="12" y="15" width="3.2" height="10"/><rect x="16.8" y="15" width="3.2" height="10"/><rect x="21.8" y="15" width="3.2" height="10"/></g><rect x="4" y="25" width="24" height="3" fill="#cdb67c" stroke="#8a6f3a" stroke-width="1.1"/><rect x="2.5" y="28" width="27" height="2.2" rx="1" fill="#b39a62" stroke="#8a6f3a" stroke-width="1"/>`,
    vase: `<path d="M12 3h8l-.4 3.3c5 1.8 8.2 6 7 11.5C25.4 23 21.6 28.5 16 28.5S6.6 23 5.4 17.8C4.2 12.3 7.4 8.1 12.4 6.3z" fill="url(#gOrange)" stroke="#8a3f10" stroke-width="1.6" ${S}/><path d="M5.8 15h20.4M6.6 20h18.8" stroke="#6b2d0a" stroke-opacity=".65" stroke-width="1.4"/><path d="M8 17.5h2.4v-1.6H8zM12 17.5h2.4v-1.6H12zM16 17.5h2.4v-1.6H16zM20 17.5h2.4v-1.6H20z" fill="#fff" fill-opacity=".55"/><ellipse cx="16" cy="3.2" rx="4.6" ry="1.4" fill="#c8601a" stroke="#8a3f10" stroke-width="1.1"/>`,
    drop: `<path d="M16 3C12 10 7 14.5 7 20.5a9 9 0 0 0 18 0C25 14.5 20 10 16 3z" fill="url(#gBlue)" stroke="#1f5ea8" stroke-width="1.6" ${S}/><ellipse cx="12.4" cy="20.5" rx="2" ry="3.6" transform="rotate(14 12.4 20.5)" fill="#fff" fill-opacity=".6"/>`,
    basket: `<circle cx="11.5" cy="12.5" r="4" fill="#e04238" stroke="#8f1f18" stroke-width="1"/><circle cx="17.5" cy="10.5" r="4" fill="#f0a21c" stroke="#a8620c" stroke-width="1"/><circle cx="22" cy="13" r="3.6" fill="#7ac14a" stroke="#3f7a1f" stroke-width="1"/><path d="M4 14.5h24l-2.7 12.8a2 2 0 0 1-2 1.7H8.7a2 2 0 0 1-2-1.7z" fill="url(#gBrown)" stroke="#6b4018" stroke-width="1.5" ${S}/><path d="M10 16.5l.9 11M16 16.5v12M22 16.5l-.9 11M5.5 21h21M6.6 25h18.8" fill="none" stroke="#6b4018" stroke-opacity=".55" stroke-width="1.2"/>`,
    seedling: `<path d="M16 28V15" stroke="#4b7a2b" stroke-width="2.6" ${S}/><path d="M16 17.5C16 10.5 11 7 4.5 8c0 6.2 4.2 9.5 11.5 9.5z" fill="url(#gGreen)" stroke="#2f6a2a" stroke-width="1.4" ${S}/><path d="M16 15c0-5 4-8.5 11.5-8.5 0 5.2-3.2 8.5-11.5 8.5z" fill="url(#gGreen)" stroke="#2f6a2a" stroke-width="1.4" ${S}/><ellipse cx="16" cy="28.4" rx="7.5" ry="2.2" fill="#7a5232"/>`,
    lock: `<path d="M10.5 14v-3.6a5.5 5.5 0 0 1 11 0V14" fill="none" stroke="#9aa6b2" stroke-width="2.8" ${S}/><rect x="6.5" y="13.5" width="19" height="15" rx="3.4" fill="url(#gGold)" stroke="#a8730f" stroke-width="1.6"/><circle cx="16" cy="20" r="2.3" fill="#7a4c08"/><rect x="15.1" y="20.5" width="1.8" height="4" rx=".9" fill="#7a4c08"/>`,
    sparkle: `<path d="M13 3l2.6 7.4L23 13l-7.4 2.6L13 23l-2.6-7.4L3 13l7.4-2.6z" fill="url(#gGold)" stroke="#b9800d" stroke-width="1.2" ${S}/><path d="M24 17l1.4 3.6L29 22l-3.6 1.4L24 27l-1.4-3.6L19 22l3.6-1.4z" fill="url(#gGold)" stroke="#b9800d" stroke-width="1" ${S}/>`,
    weight: `<path d="M11.5 11.5a4.5 4.5 0 0 1 9 0" fill="none" stroke="#5c6a78" stroke-width="2.4" ${S}/><path d="M8 12.5h16l3.2 13.2a2.6 2.6 0 0 1-2.5 3.3H7.3a2.6 2.6 0 0 1-2.5-3.3z" fill="url(#gSilver)" stroke="#5c6a78" stroke-width="1.5" ${S}/><text x="16" y="24.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="8.5" fill="#44525f">kg</text>`,
    clover: `<g fill="url(#gGreen)" stroke="#2f6a2a" stroke-width="1.3"><circle cx="11.5" cy="11.5" r="5.2"/><circle cx="20.5" cy="11.5" r="5.2"/><circle cx="11.5" cy="19.5" r="5.2"/><circle cx="20.5" cy="19.5" r="5.2"/></g><path d="M16 17c.6 5 2.4 9 6 12" fill="none" stroke="#2f6a2a" stroke-width="2.2" ${S}/><circle cx="16" cy="15.5" r="2" fill="#2f6a2a" fill-opacity=".35"/>`,
    close: `<path d="M8 8l16 16M24 8L8 24" stroke="currentColor" stroke-width="3.2" ${S} fill="none"/>`,
    plus: `<path d="M16 7v18M7 16h18" stroke="currentColor" stroke-width="3.2" ${S} fill="none"/>`,
    check: `<path d="M7 17l6 6.5L25.5 9" stroke="#3f8a3f" stroke-width="4" ${S} fill="none"/>`,
    star: `<path d="M16 3.5l3.8 8 8.7 1.1-6.4 6 1.7 8.7L16 23l-7.8 4.3 1.7-8.7-6.4-6 8.7-1.1z" fill="url(#gGold)" stroke="#b9800d" stroke-width="1.5" ${S}/>`,
    bolt: `<path d="M18.5 2.5L7 18h7.2L12 29.5 25 13h-7.4z" fill="url(#gGold)" stroke="#b9800d" stroke-width="1.5" ${S}/>`,
    tap: `<circle cx="11" cy="9.5" r="5.2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/><circle cx="11" cy="9.5" r="8.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.3"/><path d="M11 9.5v13.2l-1.9-1.8a2.2 2.2 0 0 0-3.1 3.1l5 5.2c1 1 2.2 1.5 3.6 1.5h6c2.6 0 4.6-2 4.6-4.6v-6.2a2 2 0 0 0-3.6-1.2 2 2 0 0 0-3.6-.4 2 2 0 0 0-3.2-.2V9.5a2 2 0 0 0-4 0z" fill="#ffe3c2" stroke="#9a6a40" stroke-width="1.5" ${S}/>`,
    fence: `<rect x="4" y="9" width="4" height="17" rx="1" fill="url(#gBrown)" stroke="#6b4018"/><rect x="14" y="9" width="4" height="17" rx="1" fill="url(#gBrown)" stroke="#6b4018"/><rect x="24" y="9" width="4" height="17" rx="1" fill="url(#gBrown)" stroke="#6b4018"/><rect x="2" y="13" width="28" height="3" rx="1" fill="#c98a45" stroke="#6b4018"/><rect x="2" y="20" width="28" height="3" rx="1" fill="#c98a45" stroke="#6b4018"/>`,
    leaf: `<path d="M5 27C4 14 12 5 27 5c0 14-8 22-20 22z" fill="url(#gGreen)" stroke="#2f6a2a" stroke-width="1.5" ${S}/><path d="M5 27C12 19 17 14 24 8" fill="none" stroke="#2f6a2a" stroke-opacity=".7" stroke-width="1.4" ${S}/>`,
    bug: `<ellipse cx="16" cy="18" rx="8" ry="9.5" fill="url(#gGreen)" stroke="#2f6a2a" stroke-width="1.5"/><circle cx="16" cy="7.5" r="3.6" fill="#2a2a2a"/><path d="M16 10v17M8 14l-5-3M8 19H3M8 24l-5 3M24 14l5-3M24 19h5M24 24l5 3" stroke="#2f6a2a" stroke-width="1.5" ${S} fill="none"/>`
  };

  window.ic = function (name, size, cls) {
    const body = P[name]; if (!body) return '';
    const s = size ? ` width="${size}" height="${size}"` : '';
    return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 32 32"${s} aria-hidden="true" focusable="false">${body}</svg>`;
  };
  window.hydrateIcons = function (root) {
    (root || document).querySelectorAll('[data-i]').forEach(el => {
      if (el.dataset.done === el.dataset.i + (el.dataset.s || '')) return;
      el.innerHTML = ic(el.dataset.i, el.dataset.s ? +el.dataset.s : 0); el.dataset.done = el.dataset.i + (el.dataset.s || '');
    });
  };

  /* ---------- gambar bungkus makanan Bobi (untuk menu pakan) ---------- */
  const T = (x, y, s, w, f, t, extra) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka,'Plus Jakarta Sans',sans-serif" font-weight="${w}" font-size="${s}" fill="${f}" ${extra || ''}>${t}</text>`;
  const zig = (x0, x1, y, h, n, col) => { let d = `M${x0} ${y}`; const st = (x1 - x0) / n; for (let i = 0; i < n; i++) d += `l${st / 2} ${i % 2 ? h : -h}l${st / 2} ${i % 2 ? -h : h}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.2"/>`; };
  window.foodPack = function (kind) {
    if (kind === 'steak') {
      return `<svg class="pack" viewBox="0 0 100 124" aria-hidden="true"><defs><linearGradient id="pkB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f86"/><stop offset="1" stop-color="#241446"/></linearGradient><linearGradient id="pkM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8c9a"/><stop offset="1" stop-color="#c63a52"/></linearGradient></defs>
        <ellipse cx="50" cy="118" rx="38" ry="4.5" fill="#000" fill-opacity=".18"/>
        <path d="M13 12h74l3 6-2 84-4 8H16l-4-8-2-84z" fill="url(#pkB)" stroke="#150a30" stroke-width="2" stroke-linejoin="round"/>
        <path d="M13 12h74v9H13z" fill="#f0c04a" stroke="#150a30" stroke-width="2"/>${zig(15, 85, 16.5, 2.2, 14, '#8a5f08')}
        <path d="M12 101h76v9H12z" fill="#f0c04a" stroke="#150a30" stroke-width="2"/>${zig(14, 86, 105.5, 2.2, 14, '#8a5f08')}
        <path d="M18 27h64" stroke="#f0c04a" stroke-opacity=".5" stroke-width="1.2"/>
        <circle cx="50" cy="55" r="27" fill="#fff3d6" stroke="#f0c04a" stroke-width="2.4"/><circle cx="50" cy="55" r="23.5" fill="none" stroke="#c9972a" stroke-width="1" stroke-dasharray="2 2.4"/>
        <path d="M31 56c0-10 9-17 20-15 10 2 17 9 14 19-3 9-16 13-26 8-5-3-8-7-8-12z" fill="url(#pkM)" stroke="#8f2036" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M37 52c5-3 9-2 13 1M44 62c5 2 10 0 14-4M40 46c3 0 6 1 9 3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="58" cy="49" r="5" fill="#fbf3df" stroke="#a88a52" stroke-width="1.3"/><circle cx="58" cy="49" r="2" fill="#e7d8b4"/>
        <path d="M70 30l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="url(#gGold)" stroke="#a8730f" stroke-width="1"/>
        ${T(50, 89, 11.5, 700, '#ffe27a', 'DAGING')}${T(50, 98, 7.6, 700, '#fff', 'SPESIAL', 'letter-spacing=".9"')}
        <path d="M17 15v90" stroke="#fff" stroke-opacity=".12" stroke-width="5"/></svg>`;
    }
    return `<svg class="pack" viewBox="0 0 100 124" aria-hidden="true"><defs><linearGradient id="pkA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#d8501c"/></linearGradient><linearGradient id="pkD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e79a4c"/><stop offset="1" stop-color="#a8531a"/></linearGradient></defs>
      <ellipse cx="50" cy="118" rx="38" ry="4.5" fill="#000" fill-opacity=".18"/>
      <path d="M14 12h72l3 6-2 84-4 8H17l-4-8-2-84z" fill="url(#pkA)" stroke="#7a2a0c" stroke-width="2" stroke-linejoin="round"/>
      <path d="M14 12h72v9H14z" fill="#fff0c8" stroke="#7a2a0c" stroke-width="2"/>${zig(16, 84, 16.5, 2.2, 14, '#b66a1c')}
      <path d="M13 101h74v9H13z" fill="#fff0c8" stroke="#7a2a0c" stroke-width="2"/>${zig(15, 85, 105.5, 2.2, 14, '#b66a1c')}
      <circle cx="50" cy="54" r="27" fill="#fff6dd" stroke="#7a2a0c" stroke-width="2"/>
      <ellipse cx="46" cy="49" rx="15" ry="11.5" transform="rotate(-38 46 49)" fill="url(#pkD)" stroke="#6b3010" stroke-width="1.8"/>
      <path d="M38 44c3-4 8-5 12-3M42 54c4 1 8-1 10-4" fill="none" stroke="#ffd9a0" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M55 59l11 11" stroke="#fbf3df" stroke-width="5.4" stroke-linecap="round"/><path d="M55 59l11 11" stroke="#a88a52" stroke-width="5.4" stroke-linecap="round" stroke-opacity=".25" transform="translate(.7 .9)"/>
      <circle cx="68.5" cy="68" r="3.6" fill="#fbf3df" stroke="#a88a52" stroke-width="1.2"/><circle cx="65" cy="72.5" r="3.6" fill="#fbf3df" stroke="#a88a52" stroke-width="1.2"/>
      ${T(50, 89, 11.5, 700, '#fff', 'PAHA')}${T(50, 98, 9, 700, '#fff0c8', 'AYAM', 'letter-spacing=".9"')}
      <path d="M18 15v90" stroke="#fff" stroke-opacity=".16" stroke-width="5"/></svg>`;
  };

  document.body.insertAdjacentHTML('afterbegin', defs);
  hydrateIcons(document);
})();
