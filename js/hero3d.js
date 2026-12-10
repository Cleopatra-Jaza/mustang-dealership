/* ============================================================
   HERO3D.JS — Full-screen 3D hero for the Mustang homepage
   Three.js (r128, global build). No models or textures to
   download: the car, floor, speed streaks and embers are all
   generated in code and tinted from style.css variables.

   • Mouse  → car and camera lean toward the cursor
   • Scroll → camera orbits front → side → rear while the
              hero scrolls away
   • Pauses when the tab is hidden or the hero is off screen
   • Falls back to the still photo if WebGL is unavailable or
     the visitor prefers reduced motion
   ============================================================ */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  var cssVar = function (name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---------- procedural Mustang silhouette ----------
     x = length (nose at +x), y = height. Wheel arches are
     cut into the path so the wheels sit inside real openings. */
  function makeCarShape(T) {
    var s = new T.Shape();
    s.moveTo(-2.4, 0.2);
    s.lineTo(-1.96, 0.2);
    s.lineTo(-1.96, 0.36);
    s.absarc(-1.5, 0.36, 0.46, Math.PI, 0, true);   // rear arch
    s.lineTo(-1.04, 0.2);
    s.lineTo(1.04, 0.2);
    s.lineTo(1.04, 0.36);
    s.absarc(1.5, 0.36, 0.46, Math.PI, 0, true);    // front arch
    s.lineTo(1.96, 0.2);
    s.lineTo(2.4, 0.2);
    s.lineTo(2.46, 0.5);                            // nose
    s.quadraticCurveTo(2.5, 0.72, 2.3, 0.78);
    s.lineTo(0.9, 0.92);                            // long hood
    s.quadraticCurveTo(0.62, 0.95, 0.46, 1.08);     // cowl
    s.lineTo(0.02, 1.38);                           // windshield
    s.quadraticCurveTo(-0.1, 1.45, -0.42, 1.45);    // roof
    s.lineTo(-0.82, 1.42);
    s.quadraticCurveTo(-1.5, 1.32, -2.06, 1.02);    // fastback
    s.lineTo(-2.42, 0.99);                          // short deck
    s.lineTo(-2.46, 0.5);
    s.closePath();
    return s;
  }

  function makeWindowShape(T) {
    var s = new T.Shape();
    s.moveTo(0.72, 0.99);
    s.lineTo(0.08, 1.35);
    s.quadraticCurveTo(-0.08, 1.4, -0.42, 1.4);
    s.lineTo(-0.8, 1.37);
    s.quadraticCurveTo(-1.45, 1.27, -1.82, 1.03);
    s.lineTo(-1.2, 0.99);
    s.closePath();
    return s;
  }

  function glowTexture(T) {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }

  function gridTexture(T, hex) {
    var size = 256, c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    g.clearRect(0, 0, size, size);
    g.strokeStyle = hex;
    g.lineWidth = 3;
    g.globalAlpha = 0.9;
    g.strokeRect(0, 0, size, size);
    g.globalAlpha = 0.25;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(size / 2, 0); g.lineTo(size / 2, size);
    g.moveTo(0, size / 2); g.lineTo(size, size / 2);
    g.stroke();
    var tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  /* ---------- the car ---------- */
  function buildCar(T, colors) {
    var car = new T.Group();
    var wheels = [];
    var glows = [];

    var bodyGeo = new T.ExtrudeGeometry(makeCarShape(T), {
      depth: 1.9, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08,
      bevelSegments: 3, curveSegments: 20
    });
    bodyGeo.translate(0, 0, -0.95);
    var body = new T.Mesh(bodyGeo, new T.MeshStandardMaterial({
      color: 0x3a0b14, metalness: 0.5, roughness: 0.34, emissive: 0x240009
    }));
    car.add(body);

    var edges = new T.LineSegments(
      new T.EdgesGeometry(bodyGeo, 32),
      new T.LineBasicMaterial({
        color: colors.redBright, transparent: true, opacity: 0.85,
        blending: T.AdditiveBlending, depthWrite: false
      })
    );
    car.add(edges);

    var glassGeo = new T.ExtrudeGeometry(makeWindowShape(T), { depth: 2.24, bevelEnabled: false });
    glassGeo.translate(0, 0, -1.12);
    car.add(new T.Mesh(glassGeo, new T.MeshStandardMaterial({
      color: 0x020306, metalness: 0.95, roughness: 0.05
    })));

    /* wheels */
    var tireGeo = new T.CylinderGeometry(0.37, 0.37, 0.34, 28).rotateX(Math.PI / 2);
    var rimGeo = new T.CylinderGeometry(0.25, 0.25, 0.36, 10).rotateX(Math.PI / 2);
    var tireMat = new T.MeshStandardMaterial({ color: 0x060607, roughness: 0.92, metalness: 0.1 });
    var rimMat = new T.MeshStandardMaterial({
      color: colors.red, metalness: 0.8, roughness: 0.3, emissive: 0x330008
    });
    var ringGeo = new T.EdgesGeometry(rimGeo, 10);
    var ringMat = new T.LineBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.55, blending: T.AdditiveBlending
    });
    [[1.5, 0.86], [1.5, -0.86], [-1.5, 0.86], [-1.5, -0.86]].forEach(function (p) {
      var w = new T.Group();
      w.add(new T.Mesh(tireGeo, tireMat));
      w.add(new T.Mesh(rimGeo, rimMat));
      w.add(new T.LineSegments(ringGeo, ringMat));
      w.position.set(p[0], 0.37, p[1]);
      car.add(w);
      wheels.push(w);
    });

    /* lights: twin headlights, grille bar, three-bar tail lights */
    var hlMat = new T.MeshBasicMaterial({ color: 0xfff1e0 });
    var tlMat = new T.MeshBasicMaterial({ color: colors.redBright });
    [-0.66, 0.66].forEach(function (z) {
      var h = new T.Mesh(new T.BoxGeometry(0.08, 0.13, 0.3), hlMat);
      h.position.set(2.5, 0.66, z);
      car.add(h);
    });
    var bar = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 1.1), tlMat);
    bar.position.set(2.52, 0.5, 0);
    car.add(bar);

    [1, -1].forEach(function (side) {
      [0.3, 0.52, 0.74].forEach(function (z) {
        var t = new T.Mesh(new T.BoxGeometry(0.05, 0.22, 0.1), tlMat);
        t.position.set(-2.5, 0.8, z * side);
        car.add(t);
      });
    });

    var gTex = glowTexture(T);
    function addGlow(x, y, z, hex, size) {
      var s = new T.Sprite(new T.SpriteMaterial({
        map: gTex, color: hex, transparent: true, opacity: 0.9,
        blending: T.AdditiveBlending, depthWrite: false
      }));
      s.position.set(x, y, z);
      s.scale.set(size, size, 1);
      car.add(s);
      glows.push(s);
    }
    addGlow(2.78, 0.66, 0.66, 0xffe2c0, 1.1);
    addGlow(2.78, 0.66, -0.66, 0xffe2c0, 1.1);
    addGlow(-2.78, 0.8, 0.52, colors.redBright, 1.3);
    addGlow(-2.78, 0.8, -0.52, colors.redBright, 1.3);

    var under = new T.PointLight(colors.redBright, 1.6, 5);
    under.position.set(0, 0.08, 0);
    car.add(under);

    return { group: car, wheels: wheels, glows: glows };
  }

  /* ---------- streaks (speed lines) ---------- */
  function buildStreaks(T, count, colors) {
    var pos = new Float32Array(count * 6);
    var col = new Float32Array(count * 6);
    var data = [];
    var head = new T.Color(colors.redBright);
    for (var i = 0; i < count; i++) {
      var d = {
        x: Math.random() * 60 - 30,
        y: 0.05 + Math.pow(Math.random(), 2) * 4,
        z: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 12),
        len: 1.5 + Math.random() * 5,
        v: 14 + Math.random() * 22
      };
      data.push(d);
      var b = 6 * i;
      col[b] = 0; col[b + 1] = 0; col[b + 2] = 0;                     // tail fades to black
      col[b + 3] = head.r; col[b + 4] = head.g; col[b + 5] = head.b;  // head glows
    }
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    var mesh = new T.LineSegments(geo, new T.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.9,
      blending: T.AdditiveBlending, depthWrite: false
    }));
    mesh.frustumCulled = false;
    return { mesh: mesh, data: data, pos: pos };
  }

  function updateStreaks(s, dt, speed) {
    for (var i = 0; i < s.data.length; i++) {
      var d = s.data[i];
      d.x -= d.v * speed * dt;
      if (d.x < -30) { d.x = 30 + Math.random() * 8; d.z = (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 12); }
      var b = 6 * i;
      s.pos[b] = d.x;           s.pos[b + 1] = d.y; s.pos[b + 2] = d.z;
      s.pos[b + 3] = d.x + d.len * (0.4 + speed); s.pos[b + 4] = d.y; s.pos[b + 5] = d.z;
    }
    s.mesh.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- embers ---------- */
  function buildEmbers(T, count, gTex) {
    var pos = new Float32Array(count * 3);
    var vel = [];
    for (var i = 0; i < count; i++) {
      pos[3 * i] = Math.random() * 40 - 20;
      pos[3 * i + 1] = Math.random() * 5;
      pos[3 * i + 2] = Math.random() * 20 - 10;
      vel.push(0.1 + Math.random() * 0.4);
    }
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    var pts = new T.Points(geo, new T.PointsMaterial({
      map: gTex, color: 0xff5a2a, size: 0.22, transparent: true, opacity: 0.8,
      blending: T.AdditiveBlending, depthWrite: false
    }));
    pts.frustumCulled = false;
    return { mesh: pts, pos: pos, vel: vel };
  }

  function updateEmbers(e, dt, speed) {
    for (var i = 0; i < e.vel.length; i++) {
      e.pos[3 * i] -= (3 + 10 * speed) * dt;
      e.pos[3 * i + 1] += e.vel[i] * dt;
      if (e.pos[3 * i] < -20) e.pos[3 * i] = 20;
      if (e.pos[3 * i + 1] > 5) e.pos[3 * i + 1] = 0;
    }
    e.mesh.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- exports for tests (ignored in the browser) ---------- */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { buildCar: buildCar, makeCarShape: makeCarShape, buildStreaks: buildStreaks };
  }

  /* ---------- boot ---------- */
  var canvas = typeof document !== 'undefined' && document.getElementById('hero3d');
  if (!canvas || typeof THREE === 'undefined') return;

  var hero = canvas.closest('.hero') || canvas.parentElement;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = Math.min(window.innerWidth, window.innerHeight) < 640;

  var colors = {
    red: new THREE.Color(cssVar('--red', '#d6001c')).getHex(),
    redBright: new THREE.Color(cssVar('--red-bright', '#ff1a35')).getHex(),
    black: new THREE.Color(cssVar('--black', '#0a0a0b')).getHex()
  };

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isSmall, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return; // keep the fallback photo
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(colors.black, 9, 34);

  var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);

  /* lights */
  scene.add(new THREE.HemisphereLight(0x8a93a8, 0x1a0408, 0.55));
  var key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(-4, 7, 5);
  scene.add(key);
  var rim = new THREE.PointLight(colors.red, 2.4, 22);
  rim.position.set(-6, 3, -4);
  scene.add(rim);
  var front = new THREE.PointLight(colors.redBright, 1.3, 20);
  front.position.set(6, 2, 4);
  scene.add(front);

  /* floor: scrolling red grid + soft pool of light under the car */
  var floorTex = gridTexture(THREE, '#' + new THREE.Color(colors.redBright).getHexString());
  floorTex.repeat.set(26, 26);
  var floor = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 64),
    new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  var gTex = glowTexture(THREE);
  var pool = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ map: gTex, color: colors.red, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.01;
  scene.add(pool);

  var carParts = buildCar(THREE, colors);
  var car = carParts.group;
  scene.add(car);

  var streaks = buildStreaks(THREE, isSmall ? 50 : 110, colors);
  scene.add(streaks.mesh);
  var embers = buildEmbers(THREE, isSmall ? 60 : 160, gTex);
  scene.add(embers.mesh);

  /* ---------- input state ---------- */
  var mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  var scrollP = 0, scrollSmooth = 0;
  var target = new THREE.Vector3(0, 0.7, 0);

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function readScroll() {
    var h = hero.offsetHeight || window.innerHeight;
    scrollP = clamp(window.scrollY / h, 0, 1);
  }
  window.addEventListener('scroll', readScroll, { passive: true });

  /* ---------- sizing ---------- */
  var W = 1, H = 1;
  function resize() {
    var r = (canvas.parentElement || hero).getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    var wide = W / H > 1.15;
    // push the car to the right on wide screens so the headline has room
    if (wide) camera.setViewOffset(W, H, -W * 0.15, 0, W, H);
    else camera.clearViewOffset();
    camera.fov = wide ? 40 : 52;
    camera.updateProjectionMatrix();
    if (reduced) renderFrame(0, true);
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement || hero);

  /* ---------- render loop ---------- */
  var clock = new THREE.Clock();
  var elapsed = 0, running = false, visible = true;
  var speed = 0;                        // 0 → 1 after intro
  var yawS = 0, pitchS = 0;

  function renderFrame(dt, still) {
    elapsed += dt;
    var intro = still ? 1 : easeOut(clamp(elapsed / 2.6, 0, 1));
    speed = still ? 0.15 : lerp(speed, 1, 1 - Math.pow(0.001, dt * 0.35));

    mouse.sx = lerp(mouse.sx, mouse.x, 1 - Math.pow(0.0005, dt));
    mouse.sy = lerp(mouse.sy, mouse.y, 1 - Math.pow(0.0005, dt));
    scrollSmooth = lerp(scrollSmooth, scrollP, 1 - Math.pow(0.0002, dt));
    if (still) scrollSmooth = scrollP;

    /* camera orbit around the car: front 3/4 → side → rear 3/4 on scroll */
    var theta = 0.62 + scrollSmooth * 2.35 + Math.sin(elapsed * 0.25) * 0.05 + mouse.sx * 0.28;
    var radius = lerp(12.5, 8.2, intro) - scrollSmooth * 1.2;
    var height = lerp(1.2, 2.1, intro) + mouse.sy * -0.45 + scrollSmooth * 0.5;
    if (W / H < 1.15) radius += 2.2;
    camera.position.set(Math.cos(theta) * radius, height, Math.sin(theta) * radius);
    camera.lookAt(target);

    /* car: tiny body roll + hover, wheels spin with speed */
    car.position.y = Math.sin(elapsed * 2.2) * 0.012;
    car.rotation.y = mouse.sx * -0.08;
    car.rotation.z = Math.sin(elapsed * 1.3) * 0.004;
    var spin = (still ? 0 : dt) * (12 + 26 * speed);
    for (var i = 0; i < carParts.wheels.length; i++) carParts.wheels[i].rotation.z -= spin;

    /* headlight pulse */
    var pulse = 0.85 + Math.sin(elapsed * 3) * 0.08;
    for (var g = 0; g < carParts.glows.length; g++) carParts.glows[g].material.opacity = pulse;

    /* world: floor scrolls toward -x so the car appears to drive forward */
    floorTex.offset.x += (still ? 0 : dt) * (0.09 + 0.26 * speed) * 1.0;
    pool.material.opacity = 0.45 + Math.sin(elapsed * 1.6) * 0.05;
    updateStreaks(streaks, still ? 0 : dt, speed);
    updateEmbers(embers, still ? 0 : dt, speed);

    renderer.render(scene, camera);
  }

  function loop() {
    if (!running) return;
    var dt = Math.min(clock.getDelta(), 0.05);
    renderFrame(dt, false);
    requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduced || !visible || document.hidden) return;
    running = true;
    clock.getDelta();
    requestAnimationFrame(loop);
  }
  function stop() { running = false; }

  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }, { threshold: 0 }).observe(hero);
  }

  /* ---------- go ---------- */
  readScroll();
  resize();
  hero.classList.add('hero-3d-on');
  if (reduced) renderFrame(0, true); else start();
})();
