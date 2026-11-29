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
  let DPR = Math.min(devicePixelRatio, mobile ? 1 : 1.25);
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

  /* ---------- headline lines as textured planes (opaque via alphaTest so the glass refracts them) ---------- */
  const domLines = [...document.querySelectorAll('#hl1 .ln, #hl2 .ln')];
  const gsap = window.gsap;
  const lineEls = domLines.map(ln => [ln.querySelector('.lt'), ln.querySelector('.lt2') || ln.querySelector('.lt')]);
  const planes = domLines.map(() => {
    const cv = document.createElement('canvas');
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1, 1 / 3);
    const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, toneMapped: false });
    const U = { uMx: { value: 0 }, uAmp: { value: 0 }, uTilt: { value: 0 }, uW: { value: .08 }, uT: { value: 0 } };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform float uMx, uAmp, uTilt, uW, uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float d = (position.x - uMx) / uW, g = exp(-d * d);
        transformed.x += (position.x - uMx) * g * uAmp * .9;                       // letters push apart (lens)
        transformed.y *= 1. + g * uAmp * (.55 + .12 * sin(uT * 9. + position.x * 40.));   // and swell taller, jiggling
        transformed.y += g * uTilt * (position.x - uMx) * 6.;                       // lean with the mouse speed
      `);
    };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 240, 1), mat);
    scene.add(m); return { m, cv, tex, U, amp: 0, vel: 0, tilt: 0, mx: 0, half: .5 };
  });

  let K = 1, W = 1, H = 1;                       // world units per css pixel
  const toWorld = (x, y) => [(x - W / 2) * K, -(y - H / 2) * K];
  const layout = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    K = (2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / H;
    const box = open.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    domLines.forEach((ln, i) => {
      const lt = ln.querySelector('.lt2') || ln.querySelector('.lt'), r = ln.getBoundingClientRect(), cs = getComputedStyle(ln);
      const fs = parseFloat(cs.fontSize), lh = r.height, { cv, tex, m } = planes[i];
      cv.width = Math.round(W * dpr); cv.height = Math.round(lh * 3 * dpr);
      const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
      c.font = `400 ${fs * dpr}px Anton`; c.textBaseline = 'alphabetic';
      const segs = [...lt.childNodes].map(n => [n.textContent.toUpperCase(), getComputedStyle(n.nodeType === 1 ? n : lt).color]);
      const total = segs.reduce((a, [t]) => a + c.measureText(t).width, 0);
      const mH = c.measureText('H'), asc = mH.actualBoundingBoxAscent;
      let x = (cv.width - total) / 2; const y = cv.height / 2 + asc / 2;
      segs.forEach(([t, col]) => { c.fillStyle = col; c.fillText(t, x, y); x += c.measureText(t).width; });
      planes[i].half = total / cv.width / 2; planes[i].U.uW.value = Math.min(.09, 150 / W);
      tex.needsUpdate = true;
      const [wx, wy] = toWorld(W / 2, r.top - box.top + lh / 2);
      m.scale.set(W * K, lh * K, 1); m.position.set(wx, wy, 0);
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
      p.tex.offset.y = 1 / 3 + Math.max(-1, Math.min(1, v)) / 3;
      // hover: only over the letters of a line that is on screen
      const r = domLines[i].getBoundingClientRect(), lx = P.x / W - .5;
      const on = !reduce && !BRK.on && Math.abs(v) < .3 && P.y > r.top && P.y < r.bottom && Math.abs(lx) < p.half + .01;
      if (on) p.mx += (lx - p.mx) * .25;
      p.vel += ((on ? 1 : 0) - p.amp) * .09; p.vel *= .8; p.amp += p.vel;           // spring: overshoots, then settles
      p.tilt += ((on ? Math.max(-1, Math.min(1, P.vx / 40)) : 0) - p.tilt) * .12;
      p.U.uMx.value = p.mx; p.U.uAmp.value = p.amp * .6; p.U.uTilt.value = p.tilt * .05; p.U.uT.value = t;
    });
    P.vx *= .85;
    // pink world rising from the bottom (same motion as the DOM curve)
    const R = curve.scale.x, topPx = H + (-.4 * H - H) * S.curve;           // top edge: 100% → -40vh
    curve.position.y = -((topPx - H / 2) * K) - R;
    // shards
    const spin = reduce ? 0 : 1 + S.p * 3;
    shards.forEach((o, i) => {
      if (!BRK.on) { o.m.rotation.x = o.r0.x + Math.sin(t * .35 + o.ph) * .12 + o.spin.x * t * spin; o.m.rotation.y = o.r0.y + Math.cos(t * .3 + o.ph) * .14 + o.spin.y * t * spin; o.m.rotation.z = o.r0.z + o.spin.z * t * spin; }
      const k = Math.min(1, Math.max(0, S.intro * 1.5 - i / N * .5));
      o.m.scale.setScalar(o.sc * k);
      o.m.position.set(o.base.x + Math.sin(t * .3 + o.ph) * .3, o.base.y + S.p * o.lift + (reduce ? 0 : Math.sin(t * .6 + o.ph) * .25), o.base.z);
    });
    updateFragments();
    glass.attenuationColor.copy(PINK).lerp(PALE, S.tint);
    renderer.render(scene, camera);
  });
}
