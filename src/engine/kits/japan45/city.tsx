// JAPAN45 city: a 1945 Japanese wooden city (machiya rows with dark kawara roofs, lattice fronts, noren, kanji signboards,
// utility poles with sagging wires, a street clock), the shipyard (cranes + ship hull on the slipway), far roofscapes and hills.
// One generator serves Hiroshima (HIRO, origin) and the Nagasaki harbour view (NAGA). Static geometry: built once, merged.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Builder, G, toon, RNG} from '../stormtown/ink';
import {kawara, boards, clap, plaster, earth, lattice, signTex, norenTex, clockTex, seaTex, hillTex} from './tex';
import type {V3} from '../../core/clock';

export const HIRO = {street: 2.8, z0: 40, z1: -104, crossZ: -40, crossW: 3.2, hypo: [-330, 0, -40] as V3};
const SIGNS = ['米', '酒', '薬', '茶', '呉服', '本屋', '菓子', '宿', '床屋', '金物', '豆腐', '醤油', '雑貨', '煙草', '時計'];
const NOREN = ['米', '酒', '茶', '湯', '菓', '薬'];

/** shared materials (browser only) */
export function cityMats() {
  return {
    wood: toon('j45wood', {map: boards(), uvm: 2}), clap: toon('j45clap', {map: clap(), uvm: 2}), plas: toon('j45plas', {map: plaster(), uvm: 3}),
    tile: toon('j45tile', {map: kawara(), uvm: 2}), flat: toon('j45flat', {color: '#ffffff'}), lat: toon('j45lat', {map: lattice()}),
    earth: toon('j45earth', {map: earth(), uvm: 8}), sea: toon('j45sea', {map: seaTex(), uvm: 30}), hill: toon('j45hill', {map: hillTex(), uvm: 40}),
  };
}
type M = ReturnType<typeof cityMats>;
const signMat = (t: string, v: boolean, bg: string) => toon(`j45sign${t}${v}${bg}`, {map: signTex(t, {vertical: v, bg})});
const norenMat = (ch: string, col: string) => toon(`j45noren${ch}${col}`, {map: norenTex(ch, col), side: THREE.DoubleSide});

/** one machiya, local frame: front face on +x... we build in a frame where the FRONT faces +z, frontage w along x, depth d along -z.
 *  detail: 0 = far (body + roof), 1 = mid (+ eave + windows), 2 = hero (lattice, noren, sign, posts, downpipe, planters) */
export function house(b: Builder, m: M, r: () => number, w: number, d: number, detail: number, o: {two?: boolean; kura?: boolean; sign?: number} = {}) {
  const two = o.two ?? r() < 0.75, h1 = 2.9, h2 = two ? 2.1 : 0, kura = o.kura ?? r() < 0.12;
  const woodC = new THREE.Color().setHSL(0.07 + r() * 0.03, 0.35 + r() * 0.15, 0.3 + r() * 0.12), tileC = new THREE.Color().setHSL(0.62 + r() * 0.04, 0.08 + r() * 0.06, 0.32 + r() * 0.08);
  /* v15 (twobombs aerials): far roofs come in 4 families (blue-grey kawara, charcoal, rust-brown, green-grey) - hash of the size, no RNG draw */
  if (detail === 0) { const hk = Math.abs(Math.sin(w * 12.9898 + d * 78.233) * 43758.5453) % 1; if (hk < 0.22) tileC.setHSL(0.04, 0.32, 0.36); else if (hk < 0.4) tileC.setHSL(0.6, 0.06, 0.22); else if (hk < 0.52) tileC.setHSL(0.36, 0.12, 0.34); }
  const wallM = kura ? m.plas : r() < 0.5 ? m.wood : m.clap, wallC = kura ? '#f4efe6' : woodC;
  // ground floor body + upper floor (set back 0.35)
  b.box(wallM, [0, h1 / 2, -d / 2], [w, h1, d], undefined, wallC);
  if (two) b.box(kura ? m.plas : m.wood, [0, h1 + h2 / 2, -d / 2 - 0.35], [w - 0.1, h2, d - 0.7], undefined, kura ? '#f4efe6' : woodC.clone().multiplyScalar(1.05));
  const topY = h1 + h2;
  // main roof: gable, ridge parallel to the street (x), overhang 0.5
  const rd = (two ? d - 0.7 : d) + 1.0, rh = rd * 0.32, rz = two ? -d / 2 - 0.35 : -d / 2;
  b.add(G.prism, m.tile, [0, topY, rz], [rd, rh, w + 0.7], [0, Math.PI / 2, 0], tileC);
  b.box(m.flat, [0, topY + rh + 0.06, rz], [w + 0.8, 0.22, 0.32], undefined, tileC.clone().multiplyScalar(0.55));   // ridge cap
  for (const s of [-1, 1]) b.box(m.flat, [s * (w / 2 + 0.38), topY + rh * 0.95, rz], [0.12, 0.34, 0.34], undefined, tileC.clone().multiplyScalar(0.5));   // onigawara
  if (detail < 1) return;
  // eave (hisashi) over the ground floor front, sloping to the street
  if (two) { b.box(m.tile, [0, h1 + 0.12, 0.45], [w + 0.2, 0.12, 1.25], [0.32, 0, 0], tileC); b.box(m.flat, [0, h1 - 0.12, 0.95], [w + 0.2, 0.1, 0.1], undefined, '#3a2618'); }
  // posts + beams (dark timber frame)
  for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) b.box(m.flat, [x, h1 / 2, 0.06], [0.16, h1, 0.14], undefined, '#3a2618');
  b.box(m.flat, [0, h1 - 0.1, 0.06], [w, 0.2, 0.16], undefined, '#3a2618');
  // upper floor window: mushiko lattice band
  if (two) b.add(G.plane, m.lat, [0, h1 + h2 * 0.55, -0.33], [w * 0.7, h2 * 0.45, 1], undefined, '#ffffff');
  // ground floor front: lattice + doorway (dark) + noren
  const door = w * 0.34, dx = (r() - 0.5) * (w - door - 0.6);
  b.add(G.plane, m.lat, [dx - door / 2 - (w / 2 + dx - door / 2) / 2 + 0.0, 1.35, 0.075], [Math.max(0.3, w / 2 + dx - door / 2 - 0.2), 2.3, 1], undefined, '#ffffff');
  b.add(G.plane, m.lat, [dx + door / 2 + (w / 2 - dx - door / 2) / 2, 1.35, 0.075], [Math.max(0.3, w / 2 - dx - door / 2 - 0.2), 2.3, 1], undefined, '#ffffff');
  b.box(m.flat, [dx, 1.2, 0.02], [door, 2.4, 0.08], undefined, '#1e1418');
  if (detail < 2) return;
  if (r() < 0.75) b.add(G.plane, norenMat(NOREN[Math.floor(r() * NOREN.length)], ['#2c3e78', '#7a2a2a', '#2a4a3a', '#3a2a4a'][Math.floor(r() * 4)]), [dx, 1.95, 0.2], [door * 0.95, 0.75, 1]);
  const si = o.sign ?? Math.floor(r() * SIGNS.length);
  if (r() < 0.5) b.add(G.plane, signMat(SIGNS[si % SIGNS.length], false, r() < 0.5 ? '#2a1e18' : '#5a2418'), [0, h1 + (two ? 0.62 : 0.4), 1.13], [Math.min(w * 0.8, 2.4), 0.75, 1], [-0.32, 0, 0]);
  else b.add(G.plane, signMat(SIGNS[si % SIGNS.length], true, '#2a1e18'), [w / 2 - 0.35, 1.8, 0.55], [0.42, 1.35, 1], [0, Math.PI / 2, 0]);
  // planters, barrel, bench (street clutter)
  if (r() < 0.6) { b.cyl(m.flat, [-w / 2 + 0.45, 0.22, 0.5], 0.22, 0.44, '#6a4a30'); b.sph(m.flat, [-w / 2 + 0.45, 0.62, 0.5], [0.55, 0.45, 0.55], '#5a8a3a'); }
  if (r() < 0.35) b.cyl(m.flat, [w / 2 - 0.5, 0.35, 0.55], 0.28, 0.7, '#8a5a32');
  if (r() < 0.3) { b.box(m.flat, [dx + door, 0.42, 0.55], [1.2, 0.08, 0.4], undefined, '#7a5236'); for (const s of [-1, 1]) b.box(m.flat, [dx + door + s * 0.5, 0.2, 0.55], [0.08, 0.4, 0.35], undefined, '#5a3a22'); }
  // downpipe
  b.box(m.flat, [w / 2 - 0.12, (h1 + 0.2) / 2, 0.15], [0.08, h1 + 0.2, 0.08], undefined, '#4a4a50');
}
/** a row of houses: start p0, street direction dir (unit xz), every house front faces `face` (unit xz, toward the street) */
function row(b: Builder, m: M, r: () => number, p0: V3, dir: [number, number], face: [number, number], len: number, detail: number, depth = 7, skip?: (u: number) => boolean) {
  let u = 0; const yaw = Math.atan2(face[0], face[1]);
  while (u < len) {
    const w = 3.6 + r() * 2.8, d = depth * (0.85 + r() * 0.3); if (u + w > len) break;
    const cu = u + w / 2; u += w + (r() < 0.15 ? 0.6 : 0.05);
    if (skip && skip(cu)) continue;
    b.push([p0[0] + dir[0] * cu, 0, p0[2] + dir[1] * cu], yaw); house(b, m, r, w, d, detail); b.pop();
  }
}

/** HIROSHIMA: main street along -z (x = 0), cross street along -x at z = crossZ toward the city centre, back rows, roofscape to
 *  the hypocentre, shipyard at the end of the main street, hills around the delta. */
export function buildHiro(m: M, ruined = false) {
  const b = new Builder(), r = RNG(17), S = HIRO.street;
  // ground
  b.box(m.earth, [0, -0.05, -150], [900, 0.1, 900], undefined, '#d8c4a4');
  // gutters along the main street
  for (const s of [-1, 1]) b.box(m.flat, [s * (S - 0.25), 0.03, (HIRO.z0 + HIRO.z1) / 2], [0.35, 0.06, HIRO.z0 - HIRO.z1], undefined, '#8a7a68');
  const gap = (z: number) => Math.abs(z - HIRO.crossZ) < HIRO.crossW + 2.5;
  // main street rows (hero detail). row along -z: start at z0, yaw = -90deg in world (axis -z)
  const L = HIRO.z0 - HIRO.z1;
  row(b, m, r, [S, 0, HIRO.z0], [0, -1], [-1, 0], L, 2, 7.5);
  row(b, m, r, [-S, 0, HIRO.z0], [0, -1], [1, 0], L, 2, 7.5, (u) => gap(HIRO.z0 - u));
  // second rows behind (mid detail), facing the back alleys
  row(b, m, r, [S + 19, 0, HIRO.z0], [0, -1], [1, 0], L, 1, 7);
  row(b, m, r, [-S - 19, 0, HIRO.z0], [0, -1], [-1, 0], L, 1, 7, (u) => gap(HIRO.z0 - u));
  // cross street toward the city centre (-x): rows on both sides, hero detail near, mid further
  for (const [z, fz] of [[HIRO.crossZ + HIRO.crossW, -1], [HIRO.crossZ - HIRO.crossW, 1]] as [number, number][]) {
    row(b, m, r, [-S - 0.5, 0, z], [-1, 0], [0, fz], 70, 2, 7.5);
    row(b, m, r, [-S - 72, 0, z], [-1, 0], [0, fz], 110, 1, 7.5);
  }
  // roofscape blocks: far houses (body + roof only) filling the city out to the centre and around
  for (let i = 0; i < 1300; i++) {
    const x = -340 + r() * 420, z = -330 + r() * 340;
    if (Math.abs(x) < 26 && z > HIRO.z1 - 6) continue;          // keep the main street corridor clear
    if (Math.abs(z - HIRO.crossZ) < 13 && x < 0 && x > -190) continue;   // cross street corridor
    if (Math.hypot(x - HIRO.hypo[0], z - HIRO.hypo[2]) < 18) continue;
    if (z < -110 && x > -30 && x < 70) continue;                 // shipyard
    const w = 4 + r() * 5, d = 5 + r() * 4;
    b.push([x, 0, z], Math.floor(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.15); house(b, m, r, w, d, 0, {two: r() < 0.55}); b.pop();
  }
  // a few big buildings: the domed exhibition hall + concrete offices near the centre (landmarks on the skyline)
  b.box(m.plas, [HIRO.hypo[0] + 25, 9, HIRO.hypo[2] - 18], [26, 18, 14], undefined, '#e8dcc8');
  b.cyl(m.flat, [HIRO.hypo[0] + 25, 21, HIRO.hypo[2] - 18], 5, 6, '#4a7a6a', 'cyl24'); b.sph(m.flat, [HIRO.hypo[0] + 25, 24, HIRO.hypo[2] - 18], [10, 7, 10], '#4a7a6a');
  for (const [x, z, h] of [[-250, -90, 16], [-280, 10, 12], [-210, -150, 14], [-300, -120, 20]]) b.box(m.plas, [x, h / 2, z], [18, h, 14], undefined, '#d8ccb8');
  // hills ringing the delta (fog takes them)
  for (let i = 0; i < 16; i++) { const a = Math.PI * 0.35 + (i / 15) * Math.PI * 1.3, R = 520 + r() * 120; b.add(G.sphLo, m.hill, [Math.cos(a) * R - 120, -30, -150 + Math.sin(a) * R * -1], [260 + r() * 160, 150 + r() * 90, 200], undefined, '#a8c088'); }
  // rivers (delta): flat blue strips
  for (const [x, z, w, l, a] of [[-120, -150, 22, 600, 0.2], [-230, -40, 18, 600, -0.1]] as number[][]) b.box(m.sea, [x, 0.02, z], [w, 0.04, l], [0, a, 0], '#9ab8e0');
  // utility poles + wires along the main street and the cross street
  const poles: V3[] = [];
  for (let z = HIRO.z0 - 4; z > HIRO.z1; z -= 11) for (const s of [-1, 1]) if (!gap(z)) poles.push([s * (S - 0.55), 0, z + (s > 0 ? 5 : 0)]);
  for (let x = -8; x > -150; x -= 12) poles.push([x, 0, HIRO.crossZ + HIRO.crossW - 0.6]);
  const top = (p: V3) => [p[0], 7.4, p[2]] as V3;
  const lean = (i: number) => (ruined ? (RNG(i + 3)() - 0.5) * 0.3 : 0);
  poles.forEach((p, i) => { const L = lean(i);
    b.push(p, 0); b.cyl(m.flat, [0, 3.8, 0], 0.13, 7.6, '#5a4232', 'cyl8', [L, 0, L * 0.5]);
    b.box(m.flat, [0, 7.0, 0], [1.8, 0.12, 0.12], [L, 0, 0], '#4a3424'); b.box(m.flat, [0, 6.4, 0], [1.3, 0.1, 0.1], [L, 0, 0], '#4a3424');
    for (const x of [-0.75, -0.25, 0.25, 0.75]) b.cyl(m.flat, [x, 7.12, 0], 0.045, 0.12, '#f2eee6', 'cyl8');
    b.cyl(m.flat, [0.25, 5.4, 0], 0.22, 0.55, '#6a6a72', 'cyl8');   // transformer can on some
    b.pop(); });
  const wire = (a: V3, c: V3, dy: number, sag: number) => { const pts: V3[] = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([a[0] + (c[0] - a[0]) * u, a[1] + dy + (c[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (c[2] - a[2]) * u]); } b.line(m.flat, pts, 0.012, '#1e1a22'); };
  const sides = [-1, 1].map((s) => poles.filter((p) => Math.sign(p[0]) === s && Math.abs(p[0]) < 4));
  for (const L of sides) for (let i = 0; i + 1 < L.length; i++) for (const off of [-0.75, 0.25, 0.75]) wire([L[i][0] + off * 0.3, 7.15, L[i][2]], [L[i + 1][0] + off * 0.3, 7.15, L[i + 1][2]], 0, 0.45 + off * 0.05);
  for (let i = 0; i < Math.min(sides[0].length, sides[1].length); i += 2) wire(top(sides[0][i]), top(sides[1][i]), -0.3, 0.35);   // across the street
  const cr = poles.filter((p) => p[0] < -4); for (let i = 0; i + 1 < cr.length; i++) for (const off of [-0.6, 0.6]) wire([cr[i][0], 7.15, cr[i][2] + off * 0.2], [cr[i + 1][0], 7.15, cr[i + 1][2] + off * 0.2], 0, 0.5);
  // street clock on its own post (reads 8:15) — at the main-street corner
  return b.build({ink: false});
}

/** street clock post: face toward +z */
export const StreetClock: React.FC<{p: V3; h: number; m: number; ry?: number}> = ({p, h, m, ry = 0}) => {
  const g = useMemo(() => {
    const grp = new THREE.Group(), post = toon('j45clockpost', {color: '#2a3a34'});
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 10), post); pole.position.y = 1.7; grp.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.5), post); arm.position.set(0, 3.1, 0.15); grp.add(arm);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 32).rotateX(Math.PI / 2), post); drum.position.set(0, 3.55, 0.12); grp.add(drum);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.37, 40), new THREE.MeshToonMaterial({map: clockTex(h, m, '#2a3a34')})); face.position.set(0, 3.55, 0.225); grp.add(face);
    const back = face.clone(); back.rotation.y = Math.PI; back.position.z = 0.015; grp.add(back);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.25, 12), post); cap.position.set(0, 3.95, 0.12); grp.add(cap);
    grp.traverse((o) => { (o as any).castShadow = true; o.frustumCulled = false; }); return grp;
  }, [h, m]);
  return <primitive object={g} position={p} rotation={[0, ry, 0]} />;
};

/** shipyard: slipway with a ship hull under construction (scaffold), 3 jib cranes. origin = slipway foot, ship along -z */
export function buildShipyard(m: M, scale = 1) {
  const b = new Builder(), S = scale, steel = '#5a6a7a', red = '#a8402a';
  b.push([0, 0, 0], 0, S);
  // slipway concrete
  b.box(m.flat, [0, 0.4, -35], [24, 0.8, 80], undefined, '#b8b0a4');
  // hull: long box + tapered bow (prism) + stern, red-brown primer, black upper band
  b.box(m.flat, [0, 6, -35], [11, 10, 56], undefined, red);
  b.box(m.flat, [0, 10.6, -35], [11.2, 1.4, 56.2], undefined, '#2a2a30');
  b.add(G.prism, m.flat, [0, 1, -4], [11, 10.6, 14], [-Math.PI / 2, 0, 0], red);   // bow wedge pointing +z
  b.box(m.flat, [0, 13, -55], [8, 5, 8], undefined, '#d8d4cc');   // bridge block (unfinished)
  for (let z = -60; z <= -8; z += 4) { b.tube(m.flat, [-6.5, 0.8, z], [-6.5, 14, z], 0.12, '#8a6a4a'); b.tube(m.flat, [6.5, 0.8, z], [6.5, 14, z], 0.12, '#8a6a4a'); }   // timber scaffold poles
  for (let y = 3; y < 14; y += 3.5) for (const x of [-6.5, 6.5]) b.tube(m.flat, [x, y, -62], [x, y, -6], 0.1, '#8a6a4a');
  // jib cranes: lattice tower + jib + counter jib + cab
  for (const [x, z, a] of [[-18, -20, 0.6], [18, -45, -2.2], [-18, -70, 0.2]] as number[][]) {
    b.push([x, 0, z], a);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.tube(m.flat, [sx * 1.2, 0, sz * 1.2], [sx * 0.9, 34, sz * 0.9], 0.18, steel);
    for (let y = 2; y < 34; y += 3) { b.tube(m.flat, [-1.1, y, -1.1], [1.1, y + 3, -1.1], 0.07, steel); b.tube(m.flat, [-1.1, y, 1.1], [1.1, y + 3, 1.1], 0.07, steel); b.tube(m.flat, [-1.1, y, -1.1], [-1.1, y + 3, 1.1], 0.07, steel); b.tube(m.flat, [1.1, y, -1.1], [1.1, y + 3, 1.1], 0.07, steel); }
    b.box(m.flat, [0, 35, 0], [3, 2.2, 3], undefined, '#e8c040');
    b.box(m.flat, [10, 36.5, 0], [26, 1.0, 1.2], undefined, steel); b.box(m.flat, [-6, 36.5, 0], [10, 1.0, 1.4], undefined, steel); b.box(m.flat, [-10, 35.6, 0], [3, 2.5, 2], undefined, '#3a3a40');
    b.tube(m.flat, [0, 39.5, 0], [20, 36.9, 0], 0.06, '#2a2a30'); b.tube(m.flat, [0, 39.5, 0], [-10, 36.9, 0], 0.06, '#2a2a30'); b.tube(m.flat, [0, 36, 0], [0, 40, 0], 0.15, steel);
    b.tube(m.flat, [18, 36, 0], [18, 22, 0], 0.03, '#2a2a30'); b.box(m.flat, [18, 21.6, 0], [0.8, 0.8, 0.8], undefined, '#e8c040');
    b.pop();
  }
  // sheds
  for (const [x, z] of [[-30, -10], [30, -15], [32, -60]]) { b.box(m.wood, [x, 5, z], [14, 10, 22], undefined, '#6a5a50'); b.add(G.prism, m.tile, [x, 10, z], [15, 4, 23], [0, 0, 0], '#5a6070'); }
  b.pop();
  return b.build({ink: false});
}
