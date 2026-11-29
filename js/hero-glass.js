/* Opening scene · liquid glass (three r164, ES module)
   The headline is drawn INSIDE the WebGL scene so the glass can really refract it.
   Reads window.HERO_STATE (driven by GSAP in home.js): lines[i].v (1 below · 0 visible · -1 gone up), curve, p, tint, intro, active. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const S = window.HERO_STATE;
const canvas = document.getElementById('glass');
const open = document.getElementById('open');
if (S && canvas && open) init().catch(err => { console.warn('glass scene off:', err); });

async function init() {
  const mobile = innerWidth <= 860;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  await document.fonts.load('100px Anton');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let DPR = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
  renderer.setPixelRatio(DPR);
  renderer.transmissionResolutionScale = .7;   // refraction buffer at half resolution: same look, much lighter
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const CREAM = new THREE.Color(0xF6EFEA), CRACK = new THREE.Color(0x8C847E);   // light mode, same paper as the loader
  const BG = CREAM.clone();
  scene.background = BG;
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const CAMZ = 15; camera.position.z = CAMZ;

  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const rim = new THREE.PointLight(0xff4f9a, 30, 40); rim.position.set(-6, -3, 7); scene.add(rim);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 8); scene.add(key);

  /* ---------- pink world (curve) ---------- */
  const curve = new THREE.Mesh(new THREE.CircleGeometry(1, 160), new THREE.MeshBasicMaterial({ color: 0xff4f9a, toneMapped: false }));
  curve.position.z = -.6; scene.add(curve);

  /* ---------- headline lines: one plane per line, drawn in a shader ----------
     · sharp: each texture covers only the letters, at up to 2.5x the screen pixels
     · opaque (discard) so the glass refracts them; edges smoothed with alpha-to-coverage
     · the highlighted word (FEEL / BEHIND THEM.) has a soft gloss
     · hover: the letters crack where the mouse passes. A small "damage" map follows the mouse; the letters are cut
       into glass-like cells, damaged cells split along the cracks, shift and tilt, then slowly mend. */
  const domLines = [...document.querySelectorAll('#hl1 .ln, #hl2 .ln')];
  const gsap = window.gsap;
  const lineEls = domLines.map(ln => [ln.querySelector('.lt'), ln.querySelector('.lt2') || ln.querySelector('.lt')]);
  const NONE = new THREE.DataTexture(new Uint8Array(4), 1, 1); NONE.needsUpdate = true;
  const col = h => new THREE.Color(h);
  const LIQ = { pink: [col(0xff4f9a), col(0xffa3c9)], white: [col(0xffffff), col(0xffd3e6)] };
  const CELL = 34;                                   // size of a glass cell, css px
  const VERT = `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const FRAG = `
    uniform sampler2D map, mask, dmg; uniform float uOff, uT, uHas, uHot, uMx; uniform vec3 uC2, uC3; uniform vec2 uPx;
    varying vec2 vUv;
    vec2 h22(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
    vec4 letters(vec2 s) {
      vec2 uv = vec2(s.x, clamp(s.y, 0., 1.) / 3. + uOff);
      vec4 c = texture2D(map, uv); float a = c.a; vec3 rgb = c.rgb;
      if (uHas > .5) {
        float m = texture2D(mask, uv).a;
        float pos = mod(uT * .22, 1.6) - .3;
        float sweep = exp(-pow((s.x - (s.y - .5) * .25 - pos) / .07, 2.));
        float near = exp(-pow((s.x - .5 - uMx) / .09, 2.)) * uHot;
        rgb = mix(rgb, mix(uC2, uC3, clamp(sweep * .55 + near * .6, 0., 1.)), m); a = max(a, m);
      }
      return vec4(rgb, a);
    }
    void main() {
      vec2 cells = uPx / ${CELL}.;
      vec2 q = vUv * cells, ip = floor(q), fp = fract(q);
      float d1 = 9., d2 = 9.; vec2 rel = vec2(0.), id = vec2(0.);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j)), o = .15 + .7 * h22(ip + g), r = g + o - fp; float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; rel = r; id = ip + g; } else if (d < d2) d2 = d;
      }
      float edge = sqrt(d2) - sqrt(d1);                       // ~ distance to the crack, in cells
      vec2 cc = (q + rel) / cells;                            // this cell's centre, in plane uv
      float dm = texture2D(dmg, cc).r;
      vec2 s = vUv; vec2 rn = h22(id * 1.7 + 3.1) - .5;
      if (dm > .02) {
        float k = smoothstep(.2, 1., dm);                      // light damage: nothing yet; then the cracks open
        if (k > 0. && edge < .025 + .07 * k) discard;
        float ang = rn.x * .6 * k, cs = cos(ang), sn = sin(ang);
        vec2 px = (vUv - cc) * uPx;
        px = mat2(cs, -sn, sn, cs) * px;
        vec2 off = rn * vec2(16., 12.) * k + vec2(0., -12. * k * k);    // the piece shifts and sags a little
        s = cc + (px - off) / uPx;
      }
      vec4 c = letters(s);
      vec3 rgb = c.rgb;
      if (dm > .02) {
        float k2 = smoothstep(.2, 1., dm);
        rgb *= 1. + rn.y * .22 * k2;                                         // each piece catches the light differently
        rgb = mix(rgb, vec3(1.), smoothstep(.12, .03, edge) * k2 * .18);     // a faint glint along the crack
      }
      float fw = max(fwidth(c.a), 1e-4);
      float cov = smoothstep(.5 - fw, .5 + fw, c.a);
      if (cov < .02) discard;
      gl_FragColor = vec4(rgb, cov);
      #include <colorspace_fragment>
    }`;
  const planes = domLines.map(ln => {
    const mk = () => { const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; return { cv, tex }; };
    const base = mk(), special = ln.querySelector('em, .wt') ? mk() : null;
    const kind = ln.querySelector('.wt') ? 'white' : 'pink';
    const U = { map: { value: base.tex }, mask: { value: special ? special.tex : NONE }, dmg: { value: NONE }, uHas: { value: special ? 1 : 0 },
      uC2: { value: LIQ[kind][0] }, uC3: { value: LIQ[kind][1] }, uPx: { value: new THREE.Vector2(1, 1) },
      uOff: { value: 1 / 3 }, uT: { value: 0 }, uHot: { value: 0 }, uMx: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, alphaToCoverage: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    scene.add(m);
    return { m, base, special, U, mx: 0, hot: 0, half: .5, wpx: 1, lh: 1, D: null, any: false, last: null };
  });
  // damage map of a line: one value per ~10 css px, 0 (whole) → 1 (broken)
  const makeDamage = p => {
    const nx = Math.max(8, Math.ceil(p.wpx / 10)), ny = Math.max(4, Math.ceil(p.lh / 10));
    const data = new Uint8Array(nx * ny * 4), tex = new THREE.DataTexture(data, nx, ny);
    tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    if (p.D) p.D.tex.dispose();
    p.D = { nx, ny, v: new Float32Array(nx * ny), data, tex }; p.U.dmg.value = tex;
  };

  let K = 1, W = 1, H = 1;                       // world units per css pixel
  const toWorld = (x, y) => [(x - W / 2) * K, -(y - H / 2) * K];
  const layout = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    K = (2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / H;
    const box = open.getBoundingClientRect();
    domLines.forEach((ln, i) => {
      const lt = ln.querySelector('.lt2') || ln.querySelector('.lt'), r = ln.getBoundingClientRect(), cs = getComputedStyle(ln);
      const fs = parseFloat(cs.fontSize), lh = r.height, P = planes[i];
      const whole = !!ln.querySelector('.wt');
      const segs = [...lt.childNodes].map(n => [n.textContent.toUpperCase(), getComputedStyle(n.nodeType === 1 ? n : lt).color, whole || n.nodeType === 1]);
      const meas = document.createElement('canvas').getContext('2d'); meas.font = `400 ${fs}px Anton`;
      const textW = segs.reduce((a, [t]) => a + meas.measureText(t).width, 0);
      const wpx = textW + fs * .9;                                         // room for the swell on both sides
      const R = Math.max(1, Math.min(2.5, 4096 / wpx, 4096 / (lh * 3)));   // texture pixels per css pixel
      const paint = (cv, onlySpecial) => {
        cv.width = Math.round(wpx * R); cv.height = Math.round(lh * 3 * R);
        const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
        c.font = `400 ${fs * R}px Anton`; c.textBaseline = 'alphabetic';
        const asc = c.measureText('H').actualBoundingBoxAscent;
        let x = (cv.width - textW * R) / 2; const y = cv.height / 2 + asc / 2;
        segs.forEach(([t, color, sp]) => { if (sp === onlySpecial) { c.fillStyle = onlySpecial ? '#fff' : color; c.fillText(t, x, y); } x += c.measureText(t).width; });
      };
      paint(P.base.cv, false); P.base.tex.dispose(); P.base.tex.needsUpdate = true;
      if (P.special) { paint(P.special.cv, true); P.special.tex.dispose(); P.special.tex.needsUpdate = true; }
      P.half = textW / wpx / 2; P.wpx = wpx; P.lh = lh; P.U.uPx.value.set(wpx, lh); makeDamage(P);
      const [wx, wy] = toWorld(W / 2, r.top - box.top + lh / 2);
      P.m.scale.set(wpx * K, lh * K, 1); P.m.position.set(wx, wy, 0);
    });
    curve.scale.setScalar(Math.max(W, H) * 1.4 * K);
  };
  layout();
  addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 150); });
  open.classList.add('webgl');                    // hides the DOM headline copy

  /* ---------- glass shards: the real pieces of the broken name, quiet and thin ---------- */
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .04, transmission: 1, thickness: .22, ior: 1.18,
    dispersion: .35, attenuationColor: new THREE.Color(0xffeef4), attenuationDistance: 14,
    clearcoat: .25, clearcoatRoughness: .05, specularIntensity: .45, envMapIntensity: .32,
  });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const N = mobile ? 6 : 11, shards = [];
  const spanX = (W * K) / 2, spanY = (H * K) / 2;

  /* ---------- the loading screen shatters like real glass, and the name becomes the shards ---------- */
  const frags = []; let fragMat = null, keepMat = null; const BRK = { k: 0, b: 0, shake: 0, on: false };
  let shatterCam = false;
  const buildFragments = () => {
    // paint the loading screen exactly as it looks right now
    const dpr = Math.min(devicePixelRatio, 2), cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.fillStyle = '#F6EFEA'; c.fillRect(0, 0, cv.width, cv.height);
    const drawText = (el, color) => {
      if (!el) return; const r = el.getBoundingClientRect(), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      const lines = el.innerText.split('\n').filter(Boolean), lh = parseFloat(cs.lineHeight) || fs * .9;
      c.font = `400 ${fs * dpr}px ${cs.fontFamily}`; c.fillStyle = color; c.textAlign = cs.textAlign === 'center' ? 'center' : 'left'; c.textBaseline = 'top';
      const x = cs.textAlign === 'center' ? (r.left + r.width / 2) : r.left;
      lines.forEach((t, i) => c.fillText(t.toUpperCase(), x * dpr, (r.top + i * lh + (lh - fs) * .2) * dpr));
    };
    drawText(document.querySelector('.ld-name'), '#FF4F9A');
    drawText(document.querySelector('.ld-pct'), '#0B0A0B');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    fragMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false, vertexColors: true });                 // opaque: falling pieces
    keepMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false, transparent: true, vertexColors: true }); // the name's pieces, which turn into glass

    // radial fracture: rays out of the impact point, crossed by uneven rings
    const hit = [W / 2 + rnd(-.04, .04) * W, H * .5 + rnd(-.04, .04) * H];
    const NR = mobile ? 10 : 13, NK = mobile ? 5 : 7, RMAX = Math.hypot(W, H) * .78;
    const ang = Array.from({ length: NR }, (_, i) => (i + rnd(-.3, .3)) * Math.PI * 2 / NR);
    const ring = Array.from({ length: NK + 1 }, (_, k) => k === 0 ? 0 : RMAX * Math.pow(k / NK, 1.25));
    const P = ring.map((r, k) => ang.map(a => { const rr = k === 0 ? 0 : r * (1 + rnd(-.14, .14)); return [hit[0] + Math.cos(a) * rr, hit[1] + Math.sin(a) * rr]; }));
    const pieces = [];
    for (let i = 0; i < NR; i++) {
      const j = (i + 1) % NR;
      pieces.push([P[0][0], P[1][i], P[1][j]]);
      for (let k = 1; k < NK; k++) {
        const q = [P[k][i], P[k][j], P[k + 1][j], P[k + 1][i]];
        if (Math.random() < .3) pieces.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else pieces.push(q);
      }
    }
    pieces.forEach(poly => {
      const cx = poly.reduce((s2, v) => s2 + v[0], 0) / poly.length, cy = poly.reduce((s2, v) => s2 + v[1], 0) / poly.length;
      const pos = [], uv = [];
      poly.forEach(([x, y]) => { pos.push((x - cx) * K, -(y - cy) * K, 0); uv.push(x / W, 1 - y / H); });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(poly.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
      const tone = rnd(.9, 1); g.setAttribute('color', new THREE.Float32BufferAttribute(poly.flatMap(() => [tone, tone, tone * .99]), 3));   // each piece catches the light a little differently
      const m = new THREE.Mesh(g, fragMat); const [wx, wy] = toWorld(cx, cy); m.userData.poly = poly.map(([x, y]) => [(x - cx) * K, -(y - cy) * K]);
      m.position.set(wx, wy, .01); m.renderOrder = 10; scene.add(m);
      const dx = cx - hit[0], dy = cy - hit[1], dist = Math.hypot(dx, dy) || 1, dn = Math.min(1, dist / (Math.hypot(W, H) * .6));
      frags.push({ m, cx, cy, base: m.position.clone(), dir: new THREE.Vector3(dx / dist, -dy / dist, 0),
        crack: rnd(1.6, 3.4) * K,                          // hairline gap, in world units (≈ 2–3 px)
        tilt: new THREE.Vector3(rnd(-.006, .006), rnd(-.006, .006), rnd(-.004, .004)),
        delay: dn * .1 + rnd(0, .05),                       // near the impact goes first
        burst: (W * K) * rnd(.45, .9) * (.55 + dn),          // how far it is thrown, outwards from the impact
        fz: rnd(.6, 3.2), rot: new THREE.Vector3(rnd(-1.8, 1.8), rnd(-1.8, 1.8), rnd(-1.2, 1.2)) });
    });
  };
  const assignSurvivors = () => {
    // the pieces closest to the centre (where LUCAS REIS is) each become one glass shard, with their exact shape
    const byCentre = [...frags].sort((p2, q) => Math.hypot(p2.cx - W / 2, (p2.cy - H / 2) * 1.5) - Math.hypot(q.cx - W / 2, (q.cy - H / 2) * 1.5));
    for (let i = 0; i < N; i++) {
      const f = byCentre[i + 1] || byCentre[i]; if (!f || f.shard) continue;
      const sh = new THREE.Shape(); f.m.userData.poly.forEach(([x, y], j) => j ? sh.lineTo(x, y) : sh.moveTo(x, y));
      const g = new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelThickness: .018, bevelSize: .014, bevelSegments: 1 });
      g.translate(0, 0, -.0175); g.computeVertexNormals();
      const m = new THREE.Mesh(g, glass);
      const out = rnd(.25, .75), sc = rnd(.7, .95);
      const base = new THREE.Vector3(
        Math.max(-spanX * 1.05, Math.min(spanX * 1.05, f.base.x + f.dir.x * spanX * out)),
        Math.max(-spanY * 1.05, Math.min(spanY * 1.05, f.base.y + f.dir.y * spanY * out * 1.1)), rnd(.6, 2.4));
      const o = { m, base, sc, r0: new THREE.Euler(rnd(-.45, .45), rnd(-.45, .45), rnd(-.5, .5)),
        spin: new THREE.Vector3(rnd(-.05, .05), rnd(-.05, .05), rnd(-.06, .06)), ph: rnd(0, 6), lift: rnd(6, 14) };
      m.rotation.copy(o.r0); m.scale.setScalar(0); scene.add(m);
      f.shard = o; f.m.material = keepMat; shards.push(o);
    }
  };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const smooth = (a2, b2, x) => { const t = Math.min(1, Math.max(0, (x - a2) / (b2 - a2))); return t * t * (3 - 2 * t); };
  const updateFragments = () => {
    if (!BRK.on) return;
    const { k, b } = BRK;
    frags.forEach(f => {
      const cx = f.base.x + f.dir.x * f.crack * k, cy = f.base.y + f.dir.y * f.crack * k;
      if (f.shard) {                                        // the name's pieces travel to their spot and become glass
        const o = f.shard, lin = Math.min(1, b / .85), t = 1 - Math.pow(1 - lin, 3);   // thrown out, then it settles
        const px = cx + (o.base.x - cx) * t, py = cy + (o.base.y - cy) * t, pz = f.base.z + (o.base.z - f.base.z) * t;
        f.m.position.set(px, py, pz);
        f.m.rotation.set(f.tilt.x * k + o.r0.x * t, f.tilt.y * k + o.r0.y * t, f.tilt.z * k + o.r0.z * t);
        const g = smooth(.35, .85, b);
        f.m.scale.setScalar(1 - .35 * g);
        o.m.position.set(px, py, pz); o.m.rotation.copy(f.m.rotation); o.m.scale.setScalar(o.sc * smooth(.3, .8, b));
        return;
      }
      // explosion: fast out of the impact point, then easing off, tumbling towards the camera
      const lt = Math.min(1, Math.max(0, (b - f.delay) / .9)), e = 1 - Math.pow(1 - lt, 3);
      f.m.position.set(cx + f.dir.x * f.burst * e, cy + f.dir.y * f.burst * e - 2.2 * lt * lt, f.base.z + f.fz * e);
      f.m.rotation.set(f.tilt.x * k + f.rot.x * e, f.tilt.y * k + f.rot.y * e, f.tilt.z * k + f.rot.z * e);
      f.m.scale.setScalar(1 - .45 * e);
    });
    keepMat.opacity = 1 - smooth(.4, .82, b);
    // the cracks read as dark hairlines on the light paper, then the room is light again as the pieces fall
    BG.copy(CREAM).lerp(CRACK, Math.min(1, k) * (1 - smooth(0, .3, b)));
  };
  window.HERO_GLASS = {
    // onSwap: the DOM loader can go (the WebGL copy is on screen) · onBoom: the glass is born
    break(onSwap, onBoom) {
      return new Promise(resolve => {
        buildFragments(); assignSurvivors(); Object.assign(BRK, { on: true, k: 0, b: 0, shake: 0 }); S.active = true; shatterCam = true;
        const tScale = renderer.transmissionResolutionScale; renderer.transmissionResolutionScale = .3;   // lighter while hundreds of pieces fall
        renderer.compile(scene, camera); renderer.render(scene, camera); onSwap && onSwap();   // shaders ready before anything moves
        window.gsap.timeline({ onComplete: () => {
            frags.forEach(f => { scene.remove(f.m); f.m.geometry.dispose(); }); fragMat.map.dispose(); fragMat.dispose(); keepMat.dispose();
            frags.length = 0; BRK.on = false; shatterCam = false; BG.copy(CREAM); renderer.transmissionResolutionScale = tScale; resolve(); } })
          .to(BRK, { k: 1, duration: .12, ease: 'power4.out' }, .25)              // impact: the glass cracks
          .fromTo(BRK, { shake: 1 }, { shake: 0, duration: .35, ease: 'power2.out' }, '<')
          .to({}, { duration: .28 })                                               // a held breath
          .call(() => onBoom && onBoom())
          .to(BRK, { b: 1, duration: 1.5, ease: 'none' });                         // it bursts; the name becomes glass
      });
    },
  };

  /* ---------- loop ---------- */
  const M = { x: 0, y: 0, tx: 0, ty: 0 };
  const P = { x: -1e4, y: -1e4, vx: 0 };
  addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth - .5; M.ty = e.clientY / innerHeight - .5;
    if (e.pointerType === 'mouse') { P.vx = e.clientX - P.x; P.x = e.clientX; P.y = e.clientY; } }, { passive: true });
  document.addEventListener('pointerleave', () => { P.x = P.y = -1e4; });

  const clock = new THREE.Clock();
  const PINK = new THREE.Color(0xffe3ef), PALE = new THREE.Color(0xffffff);
  // adaptive quality: if the machine can't keep up, drop resolution and the colour dispersion
  const perf = { frames: 0, t0: performance.now(), done: false };
  renderer.setAnimationLoop(() => {
    if (!S.active) return;
    if (!perf.done) { perf.frames++; const el = performance.now() - perf.t0;
      if (el > 2000) { perf.done = true; const fps = perf.frames / (el / 1000);
        if (fps < 40) { DPR = Math.max(.6, DPR * .7); renderer.setPixelRatio(DPR); renderer.transmissionResolutionScale = .35; glass.dispersion = 0; glass.needsUpdate = true; layout(); } } }
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    M.x += (M.tx - M.x) * .05; M.y += (M.ty - M.y) * .05;
    const cm = shatterCam ? 0 : 1;   // camera stays still while the screen breaks, so the pieces line up
    camera.position.x = M.x * .9 * cm + (Math.random() - .5) * BRK.shake * .07; camera.position.y = -M.y * .6 * cm + (Math.random() - .5) * BRK.shake * .07;
    camera.lookAt(camera.position.x * .0, camera.position.y * .0, 0);

    // headline lines: v = 1 (below) → 0 (in place) → -1 (rolled out upwards)
    planes.forEach((p, i) => {   // follow the DOM lines (intro layer + scroll layer), in percent of the line height
      const v = (gsap.getProperty(lineEls[i][0], 'yPercent') + gsap.getProperty(lineEls[i][1], 'yPercent')) / 115;
      p.U.uOff.value = 1 / 3 + Math.max(-1, Math.min(1, v)) / 3; p.U.uT.value = t;
      const r = domLines[i].getBoundingClientRect(), live = !reduce && !BRK.on && Math.abs(v) < .3;
      const lx = (P.x - W / 2) / p.wpx;                                   // mouse in plane units
      const on = live && P.y > r.top - 20 && P.y < r.bottom + 20 && Math.abs(lx) < p.half + .04;
      if (on) p.mx += (lx - p.mx) * .3;
      p.hot += ((on ? 1 : 0) - p.hot) * .06;
      p.U.uMx.value = p.mx; p.U.uHot.value = p.hot;
      // cracks: paint damage along the path the mouse just travelled, then let it mend
      const D = p.D; if (!D) return;
      const mx = (lx + .5) * p.wpx, my = (1 - (P.y - r.top) / r.height) * p.lh;    // mouse in plane px (y up)
      const moved = p.last ? Math.hypot(mx - p.last[0], my - p.last[1]) : 0;
      let dirty = p.any;
      if (on && moved > .5) {
        const R = 46, steps = Math.min(12, Math.ceil(moved / 12));
        for (let k = 1; k <= steps; k++) {
          const cx = p.last[0] + (mx - p.last[0]) * k / steps, cy = p.last[1] + (my - p.last[1]) * k / steps;
          const i0 = Math.max(0, Math.floor((cx - R) / p.wpx * D.nx)), i1 = Math.min(D.nx - 1, Math.ceil((cx + R) / p.wpx * D.nx));
          const j0 = Math.max(0, Math.floor((cy - R) / p.lh * D.ny)), j1 = Math.min(D.ny - 1, Math.ceil((cy + R) / p.lh * D.ny));
          for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
            const dx = (ii + .5) / D.nx * p.wpx - cx, dy = (j + .5) / D.ny * p.lh - cy, f = 1 - Math.hypot(dx, dy) / R;
            if (f > 0) { const n = j * D.nx + ii; D.v[n] = Math.max(D.v[n], Math.min(1, f * 1.8)); }
          }
        }
        dirty = true;
      }
      p.last = on ? [mx, my] : null;
      if (dirty) {
        let any = false;
        for (let n = 0; n < D.v.length; n++) {
          let x = D.v[n]; if (x > 0) { x = Math.max(0, x - dt * .55); D.v[n] = x; any = any || x > 0; }   // mends in ~2s
          D.data[n * 4] = x * 255;
        }
        D.tex.needsUpdate = true; p.any = any;
      }
    });
    P.vx *= .85; P.tap = null;
    // pink world rising from the bottom (same motion as the DOM curve)
    const R = curve.scale.x, topPx = H + (-.4 * H - H) * S.curve;           // top edge: 100% → -40vh
    curve.position.y = -((topPx - H / 2) * K) - R;
    // shards
    const spin = reduce ? 0 : 1 + S.p * .6;
    shards.forEach((o, i) => {
      o.acc = (o.acc || 0) + dt * spin;
      if (!BRK.on) { o.m.rotation.x = o.r0.x + Math.sin(t * .35 + o.ph) * .12 + o.spin.x * o.acc; o.m.rotation.y = o.r0.y + Math.cos(t * .3 + o.ph) * .14 + o.spin.y * o.acc; o.m.rotation.z = o.r0.z + o.spin.z * o.acc; }
      const k = Math.min(1, Math.max(0, S.intro * 1.5 - i / N * .5));
      o.m.scale.setScalar(o.sc * k);
      o.m.position.set(o.base.x + Math.sin(t * .3 + o.ph) * .3, o.base.y + S.p * o.lift + (reduce ? 0 : Math.sin(t * .6 + o.ph) * .25), o.base.z);
    });
    updateFragments();
    glass.attenuationColor.copy(PINK).lerp(PALE, S.tint);
    renderer.render(scene, camera);
  });
}
