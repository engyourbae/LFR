/* UPDATE v14: LATAR DISIMPAN. Benda diam (hasil gabungan v1 + tanah) digambar ke tekstur warna+kedalaman,
   lalu tiap frame cukup ditempel; yang bergerak digambar di atasnya. Matikan untuk debug: ?nocache */
(function () {
  'use strict';
  let on = coarse;
  try { const v = localStorage.getItem('lfr_ringan'); if (v !== null) on = v === '1'; } catch (_) { }
  if (!on || /[?&]nocache/.test(location.search) || !renderer.capabilities.isWebGL2) return;

  const size = new T.Vector2();
  const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 2, depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) });
  const paste = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture } }, depthFunc: T.AlwaysDepth,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tC, tD; varying vec2 vUv;
      void main(){ float d = texture2D(tD, vUv).x; if (d >= 1.0) discard; gl_FragDepth = d + 0.0001; gl_FragColor = texture2D(tC, vUv);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  }));
  paste.frustumCulled = false; paste.renderOrder = -10000; paste.visible = false; scene.add(paste);

  let key = '', lastCam = '', fails = 0;
  const still = o => o.isMesh && (o.userData.merged || o.material === groundMat || (o.parent === scene && o.geometry.type === 'CircleGeometry' && !o.material.transparent));
  const draw = renderer.render;
  renderer.render = function (s, c) {
    const flash = flashPoint.intensity > 0.5;   // saat kilat menyambar gambar penuh seperti biasa
    const busy = (window.LF1 && LF1.busy) || document.querySelector('.modal-backdrop.open');
    c.updateMatrixWorld();
    const cam = c.matrixWorld.elements.join() + c.projectionMatrix.elements.join(), moved = cam !== lastCam; lastCam = cam;
    if (s !== scene || flash || busy || moved || fails > 2 || window.__noCache) { if (moved || busy) key = ''; draw.call(this, s, c); return; }

    const stat = [], dyn = [];
    scene.traverseVisible(o => { if (o === paste) return; if (still(o)) stat.push(o); else if (o.isMesh || o.isSprite || o.isPoints || o.isLine) dyn.push(o); });
    renderer.getDrawingBufferSize(size);
    const k = [size.x, size.y, state.locId, stat.length, (sun.intensity * 8) | 0, (sun.color.r * 24) | 0, (sun.color.g * 24) | 0, (sun.color.b * 24) | 0, (hemi.intensity * 16) | 0, (LAMP_GLOW.value.r * 12) | 0,
      (scene.background.r * 20) | 0, (scene.background.b * 20) | 0, (env.wet * 4) | 0, Math.floor(performance.now() / 15000)].join();   // digambar ulang hanya saat cahaya berubah
    if (k !== key) {
      if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
      dyn.forEach(o => { o.visible = false; });
      try { renderer.setRenderTarget(rt); renderer.clear(); draw.call(this, s, c); key = k; }
      catch (e) { fails++; console.warn('v14', e); }
      finally { renderer.setRenderTarget(null); dyn.forEach(o => { o.visible = true; }); }
    }
    if (key !== k) { draw.call(this, s, c); return; }
    stat.forEach(o => { o.visible = false; }); paste.visible = true;
    try { draw.call(this, s, c); }
    finally { paste.visible = false; stat.forEach(o => { o.visible = true; }); }
  };
})();
