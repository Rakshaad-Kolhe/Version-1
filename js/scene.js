// Procedural molecular scene: one set of particles morphs through five states as the visitor scrolls.
//   0  bis-glycinate chelate (a mineral ion held by two glycine rings) + orbital halo
//   1  a protein chain (alpha-helix)
//   2  hydrolysis: the chain cut into peptide fragments
//   3  chelation: fragments re-form as small chelate clusters around mineral ions
//   4  spray drying: a cloud of fine powder
// Geometry is generated in code; it is a scientific illustration, not a model of a product.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const C = {
  ion: new THREE.Color('#C98A1E'), carbon: new THREE.Color('#3B2766'), nitrogen: new THREE.Color('#2F62C4'),
  oxygen: new THREE.Color('#B4472A'), hydrogen: new THREE.Color('#F2F4F3'), halo: new THREE.Color('#8D7FB0'),
  green: new THREE.Color('#3D8A4F'), violet: new THREE.Color('#5B3FA0'),
  powder: [new THREE.Color('#E9DDBF'), new THREE.Color('#D9B979'), new THREE.Color('#F4EEE0'), new THREE.Color('#C9A46A'), new THREE.Color('#B8875A')],
};
const MINERALS = ['#C98A1E', '#9C3B1E', '#2F62C4', '#3D8A4F', '#8C3A70', '#5B3FA0'].map(c => new THREE.Color(c));

// deterministic random so every visit looks the same
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + (b - a) * rnd();

export function createScene(canvas, { reduced = false, onLabel } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const N = small ? 300 : 460;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 26);

  const key = new THREE.DirectionalLight('#ffffff', 1.4); key.position.set(6, 9, 10); scene.add(key);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9c4c0', 0.5));

  const group = new THREE.Group(); scene.add(group);

  // ── Atoms of the hero molecule (indices 0..A-1); everything else is "halo"
  const atoms = []; // {p:[x,y,z], s, c}
  const bonds = [];
  const add = (p, s, c) => (atoms.push({ p, s, c }), atoms.length - 1);
  const ion = add([0, 0, 0], 1.05, C.ion);
  const ring = (side) => {
    // five-membered chelate ring M–N–Cα–C–O, square-planar-ish with a slight twist for depth
    const R = 1.75, cx = side * R * 1.02, tw = side * 0.35;
    const pt = (k) => { const a = Math.PI * (side > 0 ? 1 : 0) + k * (2 * Math.PI / 5); return [cx + Math.cos(a) * R, Math.sin(a) * R, Math.sin(a) * tw]; };
    const N = add(pt(1), 0.62, C.nitrogen), Ca = add(pt(2), 0.66, C.carbon), Cc = add(pt(3), 0.66, C.carbon), O = add(pt(4), 0.62, C.oxygen);
    const cc = atoms[Cc].p, ca = atoms[Ca].p, n = atoms[N].p;
    const out = (p, k, r) => [p[0] + (p[0] - cx) * k, p[1] + (p[1]) * k * 0.9, p[2] + r];
    const O2 = add(out(cc, 0.75, side * 0.4), 0.6, C.oxygen);
    const H = [add(out(n, 0.55, 0.9), 0.36, C.hydrogen), add(out(n, 0.5, -0.9), 0.36, C.hydrogen), add(out(ca, 0.55, 0.85), 0.36, C.hydrogen), add(out(ca, 0.5, -0.85), 0.36, C.hydrogen)];
    bonds.push([ion, N], [N, Ca], [Ca, Cc], [Cc, O], [O, ion], [Cc, O2], [N, H[0]], [N, H[1]], [Ca, H[2]], [Ca, H[3]]);
    return { N, O, O2 };
  };
  const g1 = ring(-1), g2 = ring(1);
  const A = atoms.length;

  // ── Five state buffers
  const S = 5;
  const pos = Array.from({ length: S }, () => new Float32Array(N * 3));
  const scl = Array.from({ length: S }, () => new Float32Array(N));
  const col = Array.from({ length: S }, () => new Float32Array(N * 3));
  const setP = (s, i, x, y, z, sc, c) => { pos[s][i * 3] = x; pos[s][i * 3 + 1] = y; pos[s][i * 3 + 2] = z; scl[s][i] = sc; col[s][i * 3] = c.r; col[s][i * 3 + 1] = c.g; col[s][i * 3 + 2] = c.b; };

  // State 0: molecule + halo on three tilted orbits
  const orbit = []; // per-particle orbit params for idle motion in state 0
  for (let i = 0; i < N; i++) {
    if (i < A) { const a = atoms[i]; setP(0, i, a.p[0], a.p[1], a.p[2], a.s, a.c); orbit.push(null); continue; }
    const k = i % 3, r = [4.6, 5.6, 6.8][k] + rr(-0.25, 0.25), th = rr(0, Math.PI * 2);
    const tilt = [0.35, -0.6, 1.1][k], yaw = [0, 1.2, 2.3][k];
    orbit.push({ r, th, tilt, yaw, sp: (0.12 + 0.05 * k) * (k === 1 ? -1 : 1) });
    const o = orbitPos(orbit[i], 0);
    setP(0, i, o[0], o[1], o[2], rr(0.05, 0.11), C.halo);
  }

  // State 1: alpha helix along a gentle S-curve (3.6 residues per turn)
  const helix = (t) => {
    const x = (t - 0.5) * 22, y = Math.sin(t * Math.PI * 2) * 1.6, z = Math.cos(t * Math.PI * 1.3) * 1.2;
    const a = t * N * (2 * Math.PI / 3.6) / 1.0;
    return [x, y + Math.cos(a) * 0.85, z + Math.sin(a) * 0.85];
  };
  const chainColor = (t) => C.violet.clone().lerp(C.oxygen, Math.pow(t, 1.2) * 0.85);
  for (let i = 0; i < N; i++) { const t = i / (N - 1), p = helix(t); setP(1, i, p[0], p[1], p[2], 0.25, i % 9 === 0 ? C.nitrogen : chainColor(t)); }

  // State 2: hydrolysis — cut into fragments, drifted apart, each slightly rotated
  const FR = small ? 11 : 15;
  const cuts = [0]; for (let f = 1; f < FR; f++) cuts.push(Math.round((f / FR + rr(-0.02, 0.02)) * N)); cuts.push(N);
  const fragOf = new Int16Array(N);
  for (let f = 0; f < FR; f++) {
    const a = cuts[f], b = cuts[f + 1], mid = Math.floor((a + b) / 2);
    const c = [pos[1][mid * 3], pos[1][mid * 3 + 1], pos[1][mid * 3 + 2]];
    const off = [rr(-1.2, 1.2) + c[0] * 0.18, rr(-3.6, 3.6), rr(-3, 2)], rot = rr(-1.1, 1.1);
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = a; i < b; i++) {
      fragOf[i] = f;
      const lx = pos[1][i * 3] - c[0], ly = pos[1][i * 3 + 1] - c[1], lz = pos[1][i * 3 + 2] - c[2];
      setP(2, i, c[0] + off[0] + lx * cs - ly * sn, c[1] + off[1] + lx * sn + ly * cs, c[2] + off[2] + lz, 0.26,
        new THREE.Color().setRGB(col[1][i * 3], col[1][i * 3 + 1], col[1][i * 3 + 2]));
    }
  }

  // State 3: chelation — each fragment gathers around its own mineral ion
  const CL = FR;
  const centers = [];
  for (let f = 0; f < CL; f++) {
    const a = (f / CL) * Math.PI * 2 + 0.3, rad = small ? 4.6 : 6, ring2 = f % 2 ? 0.58 : 1;
    centers.push([Math.cos(a) * rad * ring2 * 1.15, Math.sin(a) * rad * ring2 * 0.72, rr(-2.5, 2.5)]);
  }
  const counter = new Int16Array(CL);
  for (let i = 0; i < N; i++) {
    const f = fragOf[i], c = centers[f], k = counter[f]++;
    if (k === 0) { setP(3, i, c[0], c[1], c[2], 0.62, MINERALS[f % MINERALS.length]); continue; }
    // fibonacci shell around the ion
    const n = cuts[f + 1] - cuts[f], j = k / n, phi = Math.acos(1 - 2 * j), th = k * 2.399963;
    const r = 0.95 + (k % 3) * 0.16;
    setP(3, i, c[0] + Math.sin(phi) * Math.cos(th) * r, c[1] + Math.sin(phi) * Math.sin(th) * r, c[2] + Math.cos(phi) * r, 0.17,
      k % 4 === 0 ? C.nitrogen : (k % 4 === 1 ? C.oxygen : C.carbon));
  }

  // State 4: spray-dried powder — a broad, soft cloud of fine particles
  for (let i = 0; i < N; i++) {
    const u = rnd(), v = rnd(), th = u * Math.PI * 2, r = Math.sqrt(v) * (small ? 6.5 : 9.5);
    const y = (rnd() + rnd() + rnd() - 1.5) * 2.4;
    setP(4, i, Math.cos(th) * r * 1.15, y, Math.sin(th) * r * 0.6, rr(0.06, 0.16), C.powder[i % C.powder.length]);
  }

  // ── Meshes
  const sphere = new THREE.IcosahedronGeometry(1, small ? 2 : 3);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 1.0 });
  const mesh = new THREE.InstancedMesh(sphere, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  group.add(mesh);

  const bondGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); bondGeo.translate(0, 0.5, 0); bondGeo.rotateX(Math.PI / 2);
  const bondMat = new THREE.MeshPhysicalMaterial({ color: '#CBC5D8', roughness: 0.35, clearcoat: 0.6 });
  const bondMesh = new THREE.InstancedMesh(bondGeo, bondMat, bonds.length);
  bondMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(bondMesh);

  // ── State
  let progress = 0, target = 0, time = 0, w = 1, h = 1, layout = { x: 0, y: 0, s: 1 }, band = null;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), sv = new THREE.Vector3(), tmpC = new THREE.Color();
  const cur = new Float32Array(N * 3);
  const up = new THREE.Vector3(0, 0, 1);

  function orbitPos(o, t) {
    const a = o.th + t * o.sp;
    let x = Math.cos(a) * o.r, y = Math.sin(a) * o.r * 0.35, z = Math.sin(a) * o.r;
    // tilt around x, then yaw around y
    const y1 = y * Math.cos(o.tilt) - z * Math.sin(o.tilt), z1 = y * Math.sin(o.tilt) + z * Math.cos(o.tilt);
    const x2 = x * Math.cos(o.yaw) + z1 * Math.sin(o.yaw), z2 = -x * Math.sin(o.yaw) + z1 * Math.cos(o.yaw);
    return [x2, y1, z2];
  }
  const ease = (t) => t * t * (3 - 2 * t);

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const narrow = w / h < 0.9;
    // desktop: molecule sits right of the headline; phones: above the copy, smaller
    layout = narrow ? { x: 0, y: 4.3, s: 0.5 } : (w < 1100 ? { x: 4.2, y: 1.2, s: 0.82 } : { x: 5.4, y: 1.0, s: 1 });
    if (narrow && band) {
      // fit the molecule into the empty band above the hero copy (pixels → world units at z = 0)
      const ppu = h / (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      const cy = (band.top + band.bottom) / 2;
      layout = { x: 0, y: (h / 2 - cy) / ppu, s: Math.max(0.32, Math.min(0.62, (band.bottom - band.top) / ppu / 6.4, (w * 0.92) / ppu / 9.6)) };
    }
  }

  function frame(dt) {
    time += reduced ? 0 : dt;
    progress += (target - progress) * Math.min(1, dt * 4.5);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3); pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);

    const p = Math.max(0, Math.min(S - 1, progress));
    const i0 = Math.min(S - 2, Math.floor(p)), f = ease(p - i0), i1 = i0 + 1;
    const w0 = 1 - Math.min(1, p); // weight of the hero molecule state

    // live halo orbit in state 0
    for (let i = A; i < N; i++) { const o = orbitPos(orbit[i], time); pos[0][i * 3] = o[0]; pos[0][i * 3 + 1] = o[1]; pos[0][i * 3 + 2] = o[2]; }

    for (let i = 0; i < N; i++) {
      const a = pos[i0], b = pos[i1], k = i * 3;
      // stagger: particles leave in sequence so the morph reads as a process rather than a crossfade
      const st = Math.max(0, Math.min(1, f * 1.6 - (i / N) * 0.6));
      const wob = reduced ? 0 : Math.sin(time * 1.3 + i * 0.7) * 0.06 * (p > 3.5 ? 3 : 1);
      const x = a[k] + (b[k] - a[k]) * st, y = a[k + 1] + (b[k + 1] - a[k + 1]) * st + wob, z = a[k + 2] + (b[k + 2] - a[k + 2]) * st;
      cur[k] = x; cur[k + 1] = y; cur[k + 2] = z;
      const s = scl[i0][i] + (scl[i1][i] - scl[i0][i]) * st;
      m4.compose(v3.set(x, y, z), q.identity(), sv.set(s, s, s));
      mesh.setMatrixAt(i, m4);
      tmpC.setRGB(col[i0][k] + (col[i1][k] - col[i0][k]) * st, col[i0][k + 1] + (col[i1][k + 1] - col[i0][k + 1]) * st, col[i0][k + 2] + (col[i1][k + 2] - col[i0][k + 2]) * st);
      mesh.setColorAt(i, tmpC);
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;

    // bonds only exist while the molecule holds together
    const br = 0.14 * Math.max(0, 1 - p * 2.2);
    bonds.forEach(([a, b], j) => {
      const ax = cur[a * 3], ay = cur[a * 3 + 1], az = cur[a * 3 + 2];
      const d = new THREE.Vector3(cur[b * 3] - ax, cur[b * 3 + 1] - ay, cur[b * 3 + 2] - az);
      const len = d.length();
      q.setFromUnitVectors(up, d.normalize());
      m4.compose(v3.set(ax, ay, az), q, sv.set(br, br, br > 0 ? len : 0));
      bondMesh.setMatrixAt(j, m4);
    });
    bondMesh.instanceMatrix.needsUpdate = true;

    // group placement: hero offset → centred for the process steps (text on the left, so drift right)
    const narrow = w / h < 0.9;
    const stepX = narrow ? 0 : (w < 1100 ? 3.2 : 4.2), stepY = narrow ? 2.4 : 0;
    const gx = layout.x * w0 + stepX * (1 - w0), gy = layout.y * w0 + stepY * (1 - w0);
    const gs = layout.s * w0 + (narrow ? 0.58 : 0.92) * (1 - w0);
    group.position.set(gx, gy, 0); group.scale.setScalar(gs);
    const spin = reduced ? 0 : time * 0.12;
    group.rotation.set(0.18 + pointer.y * 0.18, (p < 1 ? spin * (1 - p) - 0.35 * (1 - p) : 0) + pointer.x * 0.3 + (p > 1 ? Math.sin(time * 0.15) * 0.15 : 0), 0);

    renderer.render(scene, camera);

    // screen-space labels for the hero molecule
    if (onLabel) {
      const vis = Math.max(0, 1 - p * 4);
      const proj = (idx) => { v3.set(cur[idx * 3], cur[idx * 3 + 1], cur[idx * 3 + 2]).applyMatrix4(group.matrixWorld).project(camera); return [(v3.x * 0.5 + 0.5) * w, (-v3.y * 0.5 + 0.5) * h]; };
      onLabel({ vis, ion: proj(ion), gly: proj(g1.O2), gly2: proj(g2.O2) });
    }
  }

  let last = performance.now(), raf = 0, running = true, visible = true;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    frame(dt);
  }
  resize();
  group.updateMatrixWorld();
  frame(0.016);
  raf = requestAnimationFrame(loop);

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => { pointer.tx = (e.clientX / window.innerWidth - 0.5); pointer.ty = (e.clientY / window.innerHeight - 0.5); }, { passive: true });

  return {
    setProgress(v) { target = v; if (reduced) progress = v; },
    setBand(top, bottom) { band = { top, bottom }; resize(); },
    setVisible(v) { visible = v; if (v) last = performance.now(); },
    states: S,
  };
}
