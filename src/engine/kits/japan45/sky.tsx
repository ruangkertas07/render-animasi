// JAPAN45 sky + blast: the B-29 (long wings, 4 engines, glint), parachutes, the atomic flash, the mushroom cloud (rolling
// cap, stem, ground skirt, shock ring, dust wall), flying debris. Everything is a pure function of time.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Builder, G, toon, withColor, hash} from '../stormtown/ink';
import {LAYER_FX} from '../../look/post';
import {softTex} from './tex';
import type {V3} from '../../core/clock';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const fxL = <T extends THREE.Object3D>(o: T) => { o.layers.set(LAYER_FX); o.traverse((c) => c.layers.set(LAYER_FX)); return o; };
const addMat = (c: string, op = 1) => new THREE.SpriteMaterial({map: softTex(), color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false});

/** planform slab: a tapered flat surface. pts = [x, y] outline in the slab plane, extruded `th` thick along local z, centred */
const slab = (pts: [number, number][], th: number) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: th, bevelEnabled: false}); g.translate(0, 0, -th / 2); return g; };
/** a wing / stabiliser half: root chord at span r0 (x from te0 to le0), tip chord at span r1; side s = +1 (+z) / -1 (-z). Lies flat (y = thickness) */
const half = (te0: number, le0: number, te1: number, le1: number, r0: number, r1: number, s: 1 | -1, th: number) => {
  const pts: [number, number][] = [[te0, r0], [le0, r0], [le1, r1 - 0.4], [le1 - 0.5, r1], [te1 + 0.3, r1], [te1, r1 - 0.4]];
  const g = slab(s > 0 ? pts : pts.map(([x, y]) => [x, -y] as [number, number]).reverse(), th); g.rotateX(Math.PI / 2); return g; };
/** B-29 at real size (30 m long, 43 m span), flying along +x, origin = centre. Long thin high-aspect wings (5.6 m root, 2 m tip),
 *  four engines with 4-blade props forward of the wing, fully glazed round nose, tall swept fin, bare-metal two-tone, inked */
export function buildB29() {
  const b = new Builder(), m = toon('j45silver', {color: '#ffffff', side: THREE.DoubleSide}), glass = toon('j45glass', {color: '#9ab4d8'}), dark = toon('j45dkmetal', {color: '#ffffff'});
  const S = '#c9ced8', Sd = '#9098a8';
  b.cyl(m, [0, 0, 0], 1.45, 24, S, 'cyl24', [0, 0, Math.PI / 2]);
  b.cyl(m, [0, -0.35, 0], 1.38, 23.6, '#a4abb8', 'cyl24', [0, 0, Math.PI / 2]);                 // darker belly
  for (const x of [-8, -3, 4, 9]) b.cyl(dark, [x, 0, 0], 1.47, 0.08, '#7a8090', 'cyl24', [0, 0, Math.PI / 2]);   // panel seams
  b.sph(glass, [12.0, 0.05, 0], [3.0, 2.9, 2.9], '#b8d0ee');                                       // glazed round nose
  for (const [x, a] of [[12.4, 0], [12.8, 0.6], [12.8, -0.6], [13.2, 0]] as [number, number][]) b.box(dark, [x, 0.1 + 0.6 * Math.sin(a), 0], [0.05, 0.05, 2.7], [a, 0, 0], '#3a3a44');   // nose frames
  b.add(G.cone, m, [-14.5, 0.35, 0], [2.6, 7, 2.6], [0, 0, Math.PI / 2], S);                         // tail cone
  for (const s of [-1, 1] as const) {
    b.add(half(-1.9, 3.7, 0.4, 2.4, 1.2, 21.6, s, 0.42), m, [0, -0.25, 0], [1, 1, 1], undefined, S);  // main wing (high aspect, tapered)
    b.add(half(-14.2, -11.4, -13.4, -12.2, 0.8, 6.6, s, 0.25), m, [0, 0.55, 0], [1, 1, 1], undefined, S);   // tailplane
    for (const z of [6.0, 11.8]) {
      b.cyl(m, [4.3, -0.55, s * z], 0.78, 4.6, Sd, 'cyl', [0, 0, Math.PI / 2]);                     // nacelle
      b.cyl(dark, [6.65, -0.55, s * z], 0.82, 0.2, '#3a3a44', 'cyl', [0, 0, Math.PI / 2]);           // cowl ring
      b.sph(dark, [6.85, -0.55, s * z], [0.5, 0.5, 0.5], '#5a5a64');                                 // spinner
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; b.box(dark, [6.95, -0.55 + Math.cos(a) * 1.05, s * z + Math.sin(a) * 1.05], [0.06, 2.1, 0.32], [a, 0, 0], '#2a2a32'); }   // 4-blade prop
    }
  }
  // tall swept fin (B-29 signature) + tail letter
  b.add(slab([[-15.6, 0.9], [-10.2, 0.9], [-12.6, 6.6], [-13.6, 9.2], [-15.0, 9.2]], 0.32), m, [0, 0, 0], [1, 1, 1], undefined, S);
  b.box(dark, [-13.6, 6.4, 0.18], [1.6, 1.5, 0.04], undefined, '#2a2a34');
  // insignia on the left wing (top + bottom)
  for (const y of [-0.5, 0.2]) { b.cyl(dark, [0.8, y, -15.5], 1.2, 0.04, '#26326a', 'cyl24'); b.cyl(m, [0.8, y + (y < 0 ? -0.02 : 0.02), -15.5], 0.78, 0.04, '#f4f4f4', 'cyl24'); }
  b.box(dark, [0, 1.25, 0], [2, 0.5, 0.8], undefined, '#3a3a44');   // turret
  return b.build({ink: true});
}
export const B29: React.FC<{p: V3; ry?: number; bank?: number; glint?: number}> = ({p, ry = 0, bank = 0, glint = 0}) => {
  const g = useMemo(() => { const grp = new THREE.Group(); const body = buildB29(); grp.add(body); const sp = fxL(new THREE.Sprite(addMat('#fff6e0', 1))); sp.position.set(2, 1.6, -4); grp.add(sp); grp.traverse((o) => { o.frustumCulled = false; }); return {grp, sp}; }, []);
  g.sp.scale.setScalar(4 + 30 * glint); (g.sp.material as THREE.SpriteMaterial).opacity = glint;
  return <primitive object={g.grp} position={p} rotation={[bank, ry, 0]} />;
};

/** parachute with its instrument canister: 12 alternating white / cream gores with dark seams, a vent hole, 12 shroud lines
 *  converging on a riser, and the cylinder canister hanging well below. open 0..1 (canopy blooms), swing (rad) */
export const Parachute: React.FC<{p: V3; open: number; swing?: number; s?: number}> = ({p, open, swing = 0, s = 1}) => {
  const g = useMemo(() => {
    const b = new Builder(), m = toon('j45chute', {color: '#ffffff', side: THREE.DoubleSide}), d = toon('j45can', {color: '#ffffff'});
    const N = 12, R = 3, H = 4.5;
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2;
      b.add(new THREE.SphereGeometry(1, 3, 8, a, (Math.PI * 2) / N, 0.12, Math.PI / 2 - 0.12), m, [0, H, 0], [R, 1.9, R], undefined, i % 2 ? '#f8f6f0' : '#e2dccd');
      b.add(new THREE.SphereGeometry(1, 2, 8, a - 0.012, 0.024, 0.12, Math.PI / 2 - 0.12), m, [0, H, 0], [R * 1.005, 1.91, R * 1.005], undefined, '#3a3340');   // seam
    }
    b.add(new THREE.TorusGeometry(R, 0.06, 4, 36), d, [0, H, 0], [1, 1, 1], [Math.PI / 2, 0, 0], '#3a3340');   // hem
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; b.tube(d, [Math.cos(a) * R, H, Math.sin(a) * R], [0, 1.2, 0], 0.045, '#2e2830'); }
    b.tube(d, [0, 1.2, 0], [0, 0.55, 0], 0.06, '#2e2830');                                         // riser
    b.cyl(d, [0, 0, 0], 0.45, 1.1, '#5a6058'); b.cyl(d, [0, 0.57, 0], 0.47, 0.08, '#2e2830'); b.cyl(d, [0, -0.57, 0], 0.47, 0.08, '#2e2830');   // canister + bands
    const grp = b.build({ink: true}); grp.traverse((o) => { o.frustumCulled = false; }); return grp;
  }, []);
  const k = 0.2 + 0.8 * open;
  return <group position={p} rotation={[swing, 0, swing * 0.6]} scale={[s * k, s * (0.6 + 0.4 * open), s * k]}><primitive object={g} /></group>;
};

/** puffy cartoon cumulus: clusters of flattened white spheres (flat-ish bottoms), placed in a band of sky. Static, cached. */
export const SkyClouds: React.FC<{c: V3; n?: number; spread?: number; y?: number; seed?: number; size?: number}> = ({c, n = 14, spread = 400, y = 260, seed = 7, size = 1}) => {
  const g = useMemo(() => {
    const b = new Builder(), m = toon('j45cloud', {color: '#ffffff'}); let r = seed * 9301 + 49297; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (let i = 0; i < n; i++) {
      const cx = c[0] + (rnd() - 0.5) * spread, cz = c[2] + (rnd() - 0.5) * spread, cy = y + (rnd() - 0.5) * 60, w = (20 + rnd() * 26) * size;
      for (let k = 0; k < 7; k++) { const u = (k / 6 - 0.5) * 2, rr = w * (0.45 + 0.35 * (1 - Math.abs(u))) * (0.8 + 0.4 * rnd());
        b.add(G.sph, m, [cx + u * w * 1.1, cy + rr * 0.25 * (1 - Math.abs(u)), cz + (rnd() - 0.5) * w * 0.6], [rr, rr * 0.62, rr * 0.8], undefined, k % 3 ? '#ffffff' : '#eef2f8'); }
    }
    const grp = b.build({ink: false, shadow: false}); grp.traverse((o) => { o.frustumCulled = false; (o as any).castShadow = false; }); return grp;
  }, [c[0], c[1], c[2], n, spread, y, seed, size]);
  return <primitive object={g} />;
};

/** the mushroom cloud. t = seconds since detonation (any size: it matures and then holds). S = cap radius at maturity (m).
 *  fireball 0-0.6 s, rises into the cap, stem + ground skirt, shock ring + dust wall racing out at `wave` m/s. */
/** v7: a DESIGNED cartoon mushroom: one smooth dome cap (lit cream top, warm mid, dark mauve underside, a soft rim light),
 *  a fat rolling rim torus with a few big lobes, a defined tapered stem (lathe, flared foot + collar), a ring of skirt
 *  clouds around the upper stem, the ground base surge. Few, big, clean shapes - no stacked-ball read. */
const vcol = (geo: THREE.BufferGeometry) => { const n = geo.attributes.position.count; geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return geo; };
const rimMat = () => {
  const m = toon('j45cloudRim', {color: '#ffffff', emissive: new THREE.Color('#2e2424')}) as any;
  if (!m.userData.rim) { m.userData.rim = true; const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh: any, r: any) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>',
      'float rimK = pow(1.0 - abs(normalize(vNormal).z), 3.0) * smoothstep(-0.2, 0.6, normalize(vNormal).y);\n gl_FragColor.rgb += vec3(1.0, 0.86, 0.68) * rimK * 0.42;\n#include <dithering_fragment>'); };
    m.customProgramCacheKey = () => 'stormToonRim'; }
  return m as THREE.MeshToonMaterial; };
/** paint a geometry's vertex colours by its local normal.y: top / mid / under, then tint */
function paint(geo: THREE.BufferGeometry, top: THREE.Color, mid: THREE.Color, under: THREE.Color, tint: THREE.Color, tk: number, yBias = 0) {
  const nA = geo.attributes.normal, cA = geo.attributes.color as THREE.BufferAttribute, c = new THREE.Color();
  for (let i = 0; i < nA.count; i++) { const ny = nA.getY(i) + yBias;
    if (ny >= 0.15) c.copy(mid).lerp(top, ss(0.15, 0.75, ny)); else c.copy(under).lerp(mid, ss(-0.55, 0.15, ny));
    c.lerp(tint, tk); cA.setXYZ(i, c.r, c.g, c.b); }
  cA.needsUpdate = true; }
export const MushroomCloud: React.FC<{at: V3; t: number; S?: number; wave?: number; seed?: number; burn?: number; waveMax?: number; smoky?: number; skirtK?: number}> = ({at, t, S = 70, wave = 65, seed = 3, burn = 1, waveMax = 470, smoky = 0, skirtK = 1}) => {   /* smoky (opt-in, twobombs v17): dark smoky stem + base surge, deeper cap underside */
  const NC = 18, NR = 14, NSk = 70, ND = 220;
  const g = useMemo(() => {
    const grp = new THREE.Group(), ico = withColor(new THREE.IcosahedronGeometry(0.5, 4));
    const mat = toon('j45cloud', {color: '#ffffff', emissive: new THREE.Color('#3a2e2a')}), rm = rimMat();
    const domeG = vcol(new THREE.SphereGeometry(1, 56, 28, 0, Math.PI * 2, 0, Math.PI * 0.6));
    const torG = vcol(new THREE.TorusGeometry(1, 0.36, 24, 80).rotateX(Math.PI / 2));
    const undG = vcol(new THREE.CircleGeometry(1, 48).rotateX(Math.PI / 2));
    // stem profile (unit height, radius in S units): flared foot, slim waist, widening collar under the cap
    const prof: THREE.Vector2[] = []; for (let k = 0; k <= 40; k++) { const u = k / 40; prof.push(new THREE.Vector2(0.11 + 0.2 * Math.pow(1 - u, 4) + 0.2 * Math.pow(u, 3.2) + 0.012 * Math.sin(u * 23), u)); }
    const stemG = vcol(new THREE.LatheGeometry(prof, 40)); stemG.computeVertexNormals();
    const dome = new THREE.Mesh(domeG, rm), tor = new THREE.Mesh(torG, rm), und = new THREE.Mesh(undG, mat), stemM = new THREE.Mesh(stemG, rm);
    const cap = new THREE.InstancedMesh(ico, rm, NC), ringC = new THREE.InstancedMesh(ico, rm, NR), skirt = new THREE.InstancedMesh(ico, mat, NSk), dust = new THREE.InstancedMesh(ico, mat, ND);
    const fb = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({color: new THREE.Color('#fff4d8').multiplyScalar(2.2), transparent: true, fog: false, toneMapped: false}));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({color: '#fffaf0', transparent: true, depthWrite: false, fog: false}));
    const glow = new THREE.Sprite(addMat('#ff8a3a', 1)), glow2 = new THREE.Sprite(addMat('#ffe0a0', 1));
    [cap, ringC, skirt, dust, dome, tor, und, stemM].forEach((x) => { x.castShadow = false; x.receiveShadow = false; });
    grp.add(dome, tor, und, stemM, cap, ringC, skirt, dust, fxL(fb), fxL(ring), fxL(glow), fxL(glow2)); grp.traverse((o) => { o.frustumCulled = false; });
    return {grp, cap, ringC, skirt, dust, dome, tor, und, stemM, fb, ring, glow, glow2, last: ''};
  }, []);
  const [X, Y, Z] = at, o = new THREE.Object3D(), c = new THREE.Color(), on = t >= 0;
  g.grp.visible = on; if (!on) return <primitive object={g.grp} />;
  const K = 1 - Math.exp(-Math.max(0, t - 0.25) / 2.0);                 // maturity 0..1
  const capY = Y + S * (0.45 + 2.3 * K), capR = S * (0.45 + 0.6 * K), heat = Math.exp(-Math.max(0, t - 0.4) / 2.2), roll = t * 0.35;
  const grow = ss(0.15, 1.2, t), gk = 0.35 + 0.65 * grow, R = capR * gk;
  // fireball (white -> yellow), shrinks into the cap
  const fm = g.fb.material as THREE.MeshBasicMaterial; fm.opacity = cl(1 - ss(0.6, 1.6, t)); g.fb.visible = fm.opacity > 0.01;
  g.fb.scale.setScalar(S * (0.25 + 0.5 * ss(0, 0.35, t))); g.fb.position.set(X, Y + S * (0.4 + 1.2 * ss(0.2, 1.6, t)), Z);
  // palette (heat tints everything warm early on)
  const TOP = new THREE.Color('#fff4e6'), MID = new THREE.Color('#f2b9a2'), UND = new THREE.Color('#8e4f58'), HOT = new THREE.Color('#ffb060'), tk = heat * 0.75;
  const key = (Math.round(tk * 40)).toString() + ':' + smoky; const SMK = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), smoky);
  if (key !== g.last) { g.last = key;
    paint(g.dome.geometry, TOP, MID, UND, HOT, tk, 0.1); paint(g.tor.geometry, TOP, MID, UND, HOT, tk, -0.05);
    const U2 = SMK('#8e4f58', '#4a3034'); paint(g.und.geometry, U2, U2, U2, HOT, tk * 0.6); paint(g.stemM.geometry, SMK('#f0c4ae', '#8a6c62'), SMK('#cf8f7c', '#4e3a36'), SMK('#a8686a', '#2a2022'), HOT, tk * (1 - 0.85 * smoky), 0.35 - 0.45 * smoky); }
  // cap: dome + rolling rim + dark underside disc
  g.dome.position.set(X, capY + R * 0.08, Z); g.dome.scale.set(R * 0.9, R * 0.78, R * 0.9); g.dome.rotation.y = roll * 0.2;
  g.tor.position.set(X, capY - R * 0.06, Z); g.tor.scale.set(R * 0.86, R * 0.9, R * 0.86); g.tor.rotation.y = -roll * 0.3;
  g.und.position.set(X, capY - R * 0.22, Z); g.und.scale.setScalar(R * 0.95); g.und.rotation.x = Math.PI;
  // a few BIG lobes: 11 on the rim (rolling), 7 on the dome shoulder - silhouette bumps, not a pile of balls
  for (let i = 0; i < NC; i++) {
    const h = hash(i, seed), rimL = i < 11, a = rimL ? (i / 11) * Math.PI * 2 + 0.3 * h + roll * 0.25 : ((i - 11) / 7) * Math.PI * 2 + 0.25 + h * 0.4;
    const rr = rimL ? R * 0.9 : R * 0.5, y = rimL ? capY - R * 0.04 + R * 0.08 * Math.sin(a * 3 + roll) : capY + R * 0.62, s = rimL ? R * (0.62 + 0.14 * h) : R * (0.6 + 0.15 * h);
    o.position.set(X + Math.cos(a) * rr, y, Z + Math.sin(a) * rr); o.scale.set(s, s * (rimL ? 0.86 : 0.7), s); o.rotation.set(0, a, 0); o.updateMatrix(); g.cap.setMatrixAt(i, o.matrix);
    c.set(rimL ? '#f8d4bf' : '#fff2e2').lerp(HOT, tk); g.cap.setColorAt(i, c);
  }
  // stem: one tapered column from the ground into the underside
  const sh = Math.max(0.01, capY - R * 0.15 - Y), sw = S * ss(0.4, 2.2, t + 0.4);
  g.stemM.position.set(X, Y, Z); g.stemM.scale.set(Math.max(0.01, sw), sh, Math.max(0.01, sw)); g.stemM.rotation.y = t * 0.1;
  // ring of skirt clouds (the condensation collar) around the upper stem
  const ry = Y + sh * 0.62, rR = S * 0.34 * ss(0.8, 2.6, t);
  for (let i = 0; i < NR; i++) { const h = hash(i, seed + 11), a = (i / NR) * Math.PI * 2 + h * 0.2 + t * 0.05;
    o.position.set(X + Math.cos(a) * rR, ry + S * 0.03 * Math.sin(i * 2.1), Z + Math.sin(a) * rR); const s2 = S * (0.2 + 0.06 * h) * ss(0.8, 2.6, t);
    o.scale.set(s2 * 1.25, s2 * 0.62, s2 * 1.25); o.rotation.set(0, a, 0); o.updateMatrix(); g.ringC.setMatrixAt(i, o.matrix);
    c.set('#f6d6c4').lerp(new THREE.Color('#d9a596'), h * 0.4).lerp(new THREE.Color('#8a6a60'), smoky * 0.6).lerp(HOT, tk); g.ringC.setColorAt(i, c); }
  // ground skirt (base surge) around the stem foot
  for (let i = 0; i < NSk; i++) {
    const a = (i / NSk) * Math.PI * 2 + hash(i, seed + 6) * 0.2, h = hash(i, seed + 7), R = S * (0.3 + 0.9 * ss(0.3, 4, t)) * (0.6 + 0.5 * h);
    o.position.set(X + Math.cos(a) * R, Y + S * 0.08 * (1 + h), Z + Math.sin(a) * R); o.scale.set(S * (0.3 + 0.16 * h) * ss(0.2, 1.4, t), S * (0.18 + 0.1 * h) * ss(0.2, 1.4, t), S * (0.3 + 0.16 * h) * ss(0.2, 1.4, t)); o.scale.multiplyScalar(Math.max(1e-3, skirtK)); o.updateMatrix(); g.skirt.setMatrixAt(i, o.matrix);
    c.set('#c8a88a').lerp(new THREE.Color('#8a6a5a'), h * 0.5).lerp(new THREE.Color('#463634'), smoky * (0.55 + 0.35 * h)).lerp(new THREE.Color('#ff9a50'), heat * 0.5 * (1 - 0.5 * smoky)); g.skirt.setColorAt(i, c);
  }
  // dust wall: a ring of low puffs racing outward at `wave` m/s (it is what throws him), fading after it passes 420 m
  const Rw = wave * Math.max(0, t - 0.3);
  for (let i = 0; i < ND; i++) {
    const a = (i / ND) * Math.PI * 2 + hash(i, seed + 8) * 0.03, h = hash(i, seed + 9), R = Rw * (0.94 + 0.08 * h);
    o.position.set(X + Math.cos(a) * R, Y + 1 + h * 4 + R * 0.012, Z + Math.sin(a) * R); o.scale.setScalar((4 + 6 * h + R * 0.03) * ss(0.3, 1.5, t) * (1 - ss(Math.min(380, waveMax - 40), waveMax, R))); o.updateMatrix(); g.dust.setMatrixAt(i, o.matrix);   // waveMax: shrink the wall away before it reaches a camera
    c.set('#d8c0a0').lerp(new THREE.Color('#9a8070'), h * 0.6); g.dust.setColorAt(i, c);
  }
  for (const x of [g.cap, g.ringC, g.skirt, g.dust]) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }
  // shock ring (white, fast, thin, on the ground) — ahead of the dust wall
  const rm = g.ring.material as THREE.MeshBasicMaterial, Rr = wave * 1.15 * Math.max(0, t - 0.1); rm.opacity = 0.85 * (1 - ss(2.5, 6.5, t)) * (1 - ss(S * 2.6, S * 3.8, Rr)); g.ring.visible = rm.opacity > 0.01;
  g.ring.position.set(X, Y + 2, Z); g.ring.scale.set(Rr + 0.01, 0.3, Rr + 0.01);
  // glow inside the cap underside (fades)
  g.glow.position.set(X, capY - capR * 0.25, Z); g.glow.scale.setScalar(S * 3.2 * (0.35 + heat)); (g.glow.material as THREE.SpriteMaterial).opacity = 0.55 * heat + 0.12 * burn;
  g.glow2.position.set(X, Y + S * 0.5, Z); g.glow2.scale.setScalar(S * 9 * (1 - ss(0.1, 1.2, t)) + 0.01); (g.glow2.material as THREE.SpriteMaterial).opacity = 1 - ss(0.1, 1.2, t);
  return <primitive object={g.grp} />;
};

/** flying debris (tiles, boards, paper) blown along +dir past a point: t = seconds since the wave arrived */
export const Debris: React.FC<{at: V3; dir: V3; t: number; n?: number; spread?: number; seed?: number}> = ({at, dir, t, n = 70, spread = 6, seed = 5}) => {
  const g = useMemo(() => { const im = new THREE.InstancedMesh(withColor(new THREE.BoxGeometry(1, 1, 1)), toon('j45deb', {color: '#ffffff'}), n); im.frustumCulled = false; im.castShadow = true; return im; }, [n]);
  const o = new THREE.Object3D(), c = new THREE.Color(), D = new THREE.Vector3(...dir).normalize();
  for (let i = 0; i < n; i++) {
    const h = hash(i, seed), start = hash(i, seed + 1) * 0.8, tt = t - start, v = 14 + 18 * h, k = hash(i, seed + 2);
    if (tt < 0 || t < 0) { o.scale.setScalar(0); o.updateMatrix(); g.setMatrixAt(i, o.matrix); continue; }
    const back = -18 - 10 * k;
    o.position.set(at[0] + D.x * (back + v * tt) + (hash(i, seed + 3) - 0.5) * spread * Math.abs(D.z) * 2, Math.max(0.1, at[1] + 0.4 + hash(i, seed + 4) * 3.5 + 2.5 * tt - 3 * tt * tt), at[2] + D.z * (back + v * tt) + (hash(i, seed + 5) - 0.5) * spread * (Math.abs(D.x) * 2));
    o.rotation.set(tt * 9 * h, tt * 7, tt * 5 * k); const kind = i % 3;
    if (kind === 0) o.scale.set(0.32, 0.05, 0.26); else if (kind === 1) o.scale.set(0.9, 0.06, 0.16); else o.scale.set(0.22, 0.01, 0.3);
    o.updateMatrix(); g.setMatrixAt(i, o.matrix); g.setColorAt(i, c.set(['#4a5060', '#8a6040', '#f2ecdc'][kind]));
  }
  g.instanceMatrix.needsUpdate = true; if (g.instanceColor) g.instanceColor.needsUpdate = true;
  return <primitive object={g} />;
};

/** a big low sun-like flash sprite (the sky turning white) */
export const FlashSprite: React.FC<{at: V3; k: number; size: number}> = ({at, k, size}) => {
  const s = useMemo(() => fxL(new THREE.Sprite(addMat('#fffaf0', 1))), []);
  s.position.set(...at); s.scale.setScalar(size * (0.3 + k)); (s.material as THREE.SpriteMaterial).opacity = cl(k); s.visible = k > 0.005; s.frustumCulled = false;
  return <primitive object={s} />;
};
