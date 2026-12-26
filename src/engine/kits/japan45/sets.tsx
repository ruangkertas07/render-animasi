// JAPAN45 interiors + vehicles: Nagasaki drafting office (big harbour window, drafting tables, calendar, clock), the
// Nagasaki harbour view, the Hiroshima lodging room, Hiroshima station + steam train, the coast railway, the old man's room.
// Every set sits on y = 0 (floor) at its own origin; builders are static (memoised), only the small props take time.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Builder, G, toon, RNG} from '../stormtown/ink';
import {cityMats, house, buildShipyard} from './city';
import {cached, calendarTex, clockTex, shipPlan, namePlate, stationSign, certificate, modernView, shoji, tatami, floorboards, plaster, signTex, scrollTex} from './tex';
import type {V3} from '../../core/clock';

const tm = (k: string, map: THREE.Texture, o: THREE.MeshToonMaterialParameters = {}) => toon('j45t' + k, {map, ...o});
const Plane: React.FC<{p: V3; s: [number, number]; r?: V3; map: THREE.Texture; k: string}> = ({p, s, r = [0, 0, 0], map, k}) => {
  const m = useMemo(() => new THREE.MeshToonMaterial({map, alphaTest: 0.5}), [map, k]);   // alphaTest: round textures (clock) keep transparent corners (were a black square)
  return <mesh position={p} rotation={r} material={m} receiveShadow><planeGeometry args={[s[0], s[1]]} /></mesh>;
};

// =============================================================================================== OFFICE (Nagasaki)
/** office frame: origin = room centre on the floor. Window wall at z = -5 (glass faces -z: harbour), door on the +x wall.
 *  Desks: Tsutomu's drafting table by the window (left), the boss's desk centre in front of the window. */
export const OFFICE = {o: [500, 0, 0] as V3, W: 14, D: 10, H: 3.6,
  tsuDesk: [497.2, 0, -2.6] as V3, bossDesk: [501.6, 0, -3.3] as V3, door: [506.9, 0, 1.5] as V3, cal: [506.88, 1.75, 3.3] as V3, clock: [501.6, 3.25, -4.86] as V3,
  winY: [0.9, 2.85] as [number, number], winX: [-6, 6] as [number, number]};
function buildOffice(wrecked: boolean) {
  const b = new Builder(), m = cityMats(), r = RNG(wrecked ? 91 : 90), {W, D, H} = OFFICE;
  const fl = toon('j45floorb', {map: floorboards(), uvm: 2.4}), pl = toon('j45offwall', {map: plaster(), uvm: 3});
  const green = '#8fb8a0', wood = '#7a4e30', dk = '#4a2e1c';
  b.push(OFFICE.o);
  b.box(fl, [0, -0.05, 0], [W, 0.1, D], undefined, '#e0b890');
  b.box(m.flat, [0, H + 0.05, 0], [W, 0.1, D], undefined, '#efe8da');
  // walls: lower wood wainscot + upper green plaster (Rick office palette)
  for (const [p, s] of [[[-W / 2, H / 2, 0], [0.2, H, D]], [[W / 2, H / 2, 0], [0.2, H, D]], [[0, H / 2, D / 2], [W, H, 0.2]]] as [V3, V3][]) b.box(pl, p, s, undefined, green);
  for (const [p, s] of [[[-W / 2 + 0.12, 0.55, 0], [0.06, 1.1, D]], [[W / 2 - 0.12, 0.55, 0], [0.06, 1.1, D]], [[0, 0.55, D / 2 - 0.12], [W, 1.1, 0.06]]] as [V3, V3][]) b.box(m.flat, p, s, undefined, '#8a5a36');
  // window wall: sill below, header above, 6 tall bays with mullions + transoms
  const [y0, y1] = OFFICE.winY, z = -D / 2;
  b.box(pl, [0, y0 / 2, z], [W, y0, 0.25], undefined, green); b.box(pl, [0, (y1 + H) / 2, z], [W, H - y1, 0.25], undefined, green);
  b.box(m.flat, [0, y0 + 0.04, z + 0.2], [W, 0.08, 0.45], undefined, '#e8dcc8');
  for (let i = 0; i <= 6; i++) { const x = -W / 2 + 0.6 + i * (W - 1.2) / 6;
    if (wrecked && (i === 2 || i === 4)) {   /* v9: blast-snapped mullions - a stub from the sill, a bent piece hanging from the header */
      b.box(m.flat, [x + 0.06, y0 + 0.3, z + 0.08], [0.14, 0.6, 0.18], [0.25, 0, -0.22 * (i === 2 ? 1 : -1)], '#e8e0d0');
      b.box(m.flat, [x - 0.1, y1 - 0.42, z + 0.25], [0.14, 0.85, 0.18], [0.55, 0, 0.35 * (i === 2 ? 1 : -1)], '#e8e0d0');
    } else b.box(m.flat, [x, (y0 + y1) / 2, z], [0.14, y1 - y0, 0.18], undefined, '#f2ece0'); }
  if (wrecked) for (let i = 0; i < 6; i++) { const x0 = -W / 2 + 0.6 + i * (W - 1.2) / 6, x1 = x0 + (W - 1.2) / 6;   /* jagged glass left in the frames */
    /* v10: small irregular slivers hugging the frame edges (tinted, never big white 'axe heads') */
    for (let k = 0; k < 7; k++) { const top = k < 3, bot = k >= 3 && k < 5, u = r();
      const ex = top || bot ? x0 + 0.1 + u * (x1 - x0 - 0.2) : (k === 5 ? x0 + 0.05 : x1 - 0.05), ey = top ? y1 - 0.06 : bot ? y0 + 0.06 : y0 + 0.3 + u * (y1 - y0 - 0.6);
      const rot = top ? Math.PI : bot ? 0 : (k === 5 ? -Math.PI / 2 : Math.PI / 2);
      b.add(G.prism, m.flat, [ex, ey, z + 0.02], [0.07 + r() * 0.1, 0.12 + r() * 0.2, 0.015], [0, 0, rot + (r() - 0.5) * 0.7], r() > 0.5 ? '#9fb8c0' : '#b7cbd0'); } }
  if (!wrecked) for (let i = 0; i < 6; i++) { const x0 = -W / 2 + 0.6 + i * (W - 1.2) / 6, x1 = x0 + (W - 1.2) / 6; for (const y of [y0 + (y1 - y0) * 0.62]) b.box(m.flat, [(x0 + x1) / 2, y, z], [x1 - x0, 0.06, 0.1], undefined, '#f2ece0');
    for (const x of [x0 + (x1 - x0) / 2]) b.box(m.flat, [x, y0 + (y1 - y0) * 0.31, z], [0.05, (y1 - y0) * 0.62, 0.08], undefined, '#f2ece0'); }
  for (const s of [-1, 1]) b.box(m.flat, [s * (W / 2 - 0.3), (y0 + y1) / 2, z], [0.6, y1 - y0, 0.25], undefined, green);
  // door on +x wall (opening is the wall itself: dark wood door slightly open)
  b.box(m.flat, [W / 2 - 0.08, 1.1, 1.5], [0.08, 2.2, 1.0], [0, 0.0, 0], '#6a4028');
  b.box(m.flat, [W / 2 - 0.12, 2.25, 1.5], [0.12, 0.1, 1.2], undefined, dk);
  b.box(m.flat, [W / 2 - 0.13, 1.05, 1.15], [0.05, 0.05, 0.12], undefined, '#d8b040');
  // drafting tables: tilted boards on trestles, plans pinned (texture set separately), lamps
  const desks: [number, number, number][] = [[-2.8, -2.6, 0], [-4.9, 0.6, 0.0], [-1.6, 0.9, 0.0], [1.8, 1.0, 0.0], [4.4, 0.2, 0.0], [-4.8, 3.2, 0.0], [0.4, 3.4, 0]];
  desks.forEach(([x, zz], i) => {
    const tip = wrecked && i % 2 === 1;
    b.push([x, 0, zz], tip ? 0.6 : (r() - 0.5) * 0.1);
    if (tip) { b.box(m.flat, [0, 0.12, 0], [1.6, 0.06, 1.0], [0.3, 0, 1.4], '#c89a6a'); b.box(m.flat, [0.3, 0.4, 0.2], [0.08, 0.8, 0.08], [0, 0, 1.2], wood); b.pop(); return; }
    for (const sx of [-0.7, 0.7]) for (const sz of [-0.35, 0.35]) b.box(m.flat, [sx, 0.35 + (sz < 0 ? 0.07 : -0.07), sz], [0.07, 0.7 + (sz < 0 ? 0.14 : -0.14), 0.07], undefined, wood);
    b.box(m.flat, [0, 0.72, 0], [1.7, 0.06, 1.05], [0.28, 0, 0], '#c89a6a');
    if (i !== 0) b.box(m.flat, [0, 0.76, -0.02], [1.3, 0.01, 0.8], [0.28, 0, 0], i % 2 ? '#e8eef6' : '#f2ead6');            // paper
    b.box(m.flat, [0, 0.66, 0.42], [1.5, 0.04, 0.05], undefined, '#e8dcb8');                                  // parallel rule
    b.tube(m.flat, [0.75, 0.75, -0.45], [0.85, 1.35, -0.3], 0.02, '#3a3a40'); b.add(G.cone, m.flat, [0.75, 1.3, -0.1], [0.24, 0.2, 0.24], [0.6, 0, 0], '#2f6a5a');   // desk lamp
    b.box(m.flat, [-0.45, 0.42, 0.75], [0.36, 0.04, 0.36], undefined, wood); b.tube(m.flat, [-0.45, 0, 0.75], [-0.45, 0.42, 0.75], 0.03, dk);   // stool
    b.pop();
  });
  // the boss's desk: a solid wooden desk with drawers, papers, a phone, ink pot; chair
  b.push([OFFICE.bossDesk[0] - OFFICE.o[0], 0, OFFICE.bossDesk[2]], 0);
  if (wrecked) b.box(m.flat, [0, 0.4, 0], [2.0, 0.8, 0.9], [0, 0.3, 0.2], '#5a3420');
  else {
    b.box(m.flat, [0, 0.62, 0], [2.0, 0.06, 0.95], undefined, '#5a3420');
    for (const sx of [-0.75, 0.75]) b.box(m.flat, [sx, 0.31, 0], [0.45, 0.62, 0.9], undefined, '#6a3e24');
    for (const sx of [-0.75, 0.75]) for (const y of [0.15, 0.35, 0.52]) b.box(m.flat, [sx, y, 0.46], [0.3, 0.02, 0.02], undefined, '#d8b040');
    b.box(m.flat, [-0.4, 0.66, 0.1], [0.5, 0.02, 0.35], [0, 0.2, 0], '#f2ecdc'); b.box(m.flat, [-0.35, 0.68, 0.1], [0.45, 0.02, 0.32], [0, -0.1, 0], '#f6f0e2');
    b.box(m.flat, [0.6, 0.69, -0.15], [0.22, 0.08, 0.16], undefined, '#1e1a22'); b.add(G.torus, m.flat, [0.6, 0.79, -0.15], [0.18, 0.18, 0.18], [0, 0, 0], '#1e1a22');   // phone
    b.cyl(m.flat, [0.2, 0.68, -0.25], 0.04, 0.07, '#1e2a4a');
    b.box(m.flat, [0.75, 0.68, 0.25], [0.3, 0.1, 0.3], undefined, '#3a2418');   // in-tray
    /* v15: green banker's lamp (warm pool on the desk) */ b.cyl(m.flat, [0.45, 0.66, -0.25], 0.09, 0.03, '#c8a040', 'cyl24'); b.tube(m.flat, [0.45, 0.66, -0.25], [0.45, 0.98, -0.25], 0.015, '#c8a040'); b.add(G.halfCyl, m.flat, [0.45, 1.02, -0.25], [0.16, 0.36, 0.1], [0, Math.PI / 2, Math.PI], '#2f6a4a');
  }
  b.pop();
  // filing cabinets, bookcase with binders + a ship model, rolled plans in a barrel, coat stand, wall maps
  for (let i = 0; i < 3; i++) { b.box(m.flat, [-W / 2 + 0.4, 0.7, -1.2 + i * 0.62], [0.6, 1.4, 0.58], undefined, '#6a7a6a'); for (let k = 0; k < 3; k++) b.box(m.flat, [-W / 2 + 0.71, 0.3 + k * 0.42, -1.2 + i * 0.62], [0.02, 0.06, 0.2], undefined, '#d8c8a0'); }
  b.box(m.flat, [W / 2 - 0.35, 1.0, -2.6], [0.5, 2.0, 1.8], undefined, '#6a4028');
  for (let s = 0; s < 4; s++) { b.box(m.flat, [W / 2 - 0.38, 0.3 + s * 0.48, -2.6], [0.46, 0.03, 1.7], undefined, '#4a2a18');
    for (let k = 0; k < 12; k++) b.box(m.flat, [W / 2 - 0.4, 0.45 + s * 0.48, -3.35 + k * 0.12], [0.3, 0.3, 0.09], undefined, ['#2a4a7a', '#7a2a2a', '#d8c8a0', '#3a5a3a', '#e0d4b8'][(k + s) % 5]); }
  b.push([W / 2 - 0.4, 2.15, -2.6], Math.PI / 2, 0.5); b.box(m.flat, [0, 0.1, 0], [2.2, 0.35, 0.5], undefined, '#a8402a'); b.box(m.flat, [0, 0.4, 0], [2.0, 0.3, 0.46], undefined, '#2a2a30'); b.box(m.flat, [0.3, 0.75, 0], [0.5, 0.4, 0.3], undefined, '#e8e4dc'); b.tube(m.flat, [0.3, 0.9, 0], [0.3, 1.5, 0], 0.03, '#3a2418'); b.pop();   // ship model
  b.cyl(m.flat, [-W / 2 + 0.6, 0.4, 2.0], 0.3, 0.8, '#8a5a32'); for (let k = 0; k < 7; k++) b.cyl(m.flat, [-W / 2 + 0.5 + (k % 3) * 0.12, 0.9, 1.9 + Math.floor(k / 3) * 0.12], 0.045, 1.0, k % 2 ? '#f2ecdc' : '#e8eef6', 'cyl8', [0.1 * (k - 3) * 0.2, 0, 0.05 * (k - 3)]);
  b.tube(m.flat, [W / 2 - 0.6, 0, 4.55], [W / 2 - 0.6, 1.9, 4.55], 0.035, dk); for (const a of [0, 2.1, 4.2]) b.tube(m.flat, [W / 2 - 0.6, 1.8, 4.55], [W / 2 - 0.6 + Math.cos(a) * 0.25, 1.95, 4.55 + Math.sin(a) * 0.25], 0.02, dk);
  b.sph(m.flat, [W / 2 - 0.6, 1.75, 4.4], [0.35, 0.5, 0.2], '#3a3a48');   // coat
  b.box(m.flat, [W / 2 - 0.6, 1.98, 4.55], [0.3, 0.1, 0.3], undefined, '#2a2a30');
  // pendant lamps + ceiling fan
  for (const [x, zz] of [[-3, -1], [2.5, -1], [-3, 2.5], [2.5, 2.5]]) { b.tube(m.flat, [x, H, zz], [x, H - 0.8, zz], 0.012, '#2a2a30'); b.add(G.cone, m.flat, [x, H - 0.9, zz], [0.5, 0.25, 0.5], undefined, '#2f6a5a'); b.sph(m.flat, [x, H - 1.0, zz], 0.12, '#fff4d0'); }
  // potted palm, wastepaper basket, umbrella stand
  b.cyl(m.flat, [W / 2 - 0.6, 0.25, -4.3], 0.25, 0.5, '#a8502a', 'cyl'); for (let k = 0; k < 7; k++) { const a = k * 0.9; b.add(G.sph, m.flat, [W / 2 - 0.6 + Math.cos(a) * 0.3, 0.95 + (k % 3) * 0.1, -4.3 + Math.sin(a) * 0.3], [0.7, 0.12, 0.22], [0, a, 0.4], '#4a8a4a'); }
  b.cyl(m.flat, [-1.0, 0.18, -3.4], 0.16, 0.36, '#6a5a40');
  if (wrecked) {   // glass + papers all over the floor, a fallen lamp, dust
    for (let i = 0; i < 160; i++) b.box(m.flat, [(r() - 0.5) * (W - 1), 0.012, (r() - 0.6) * (D - 1)], [0.2 + r() * 0.2, 0.01, 0.26 + r() * 0.1], [0, r() * 3, 0], r() < 0.7 ? '#f4eee0' : '#d8e8f0');
    for (let i = 0; i < 30; i++) b.box(m.flat, [(r() - 0.5) * (W - 2), 0.05, -D / 2 + 0.4 + r() * 2.5], [0.3 + r() * 0.5, 0.05, 0.05], [0, r() * 3, 0], '#f2ece0');   // window frame bits
  }
  b.pop();
  return b.build({ink: false});
}
/** the office: static room + calendar (day d), clock (11:02 by default), ship plan + name plate on his table, window glow */
export const Office: React.FC<{day: number; wrecked?: boolean; flip?: number; clock?: [number, number]; glow?: number; hideClock?: boolean}> = ({day, wrecked = false, flip = 0, clock = [11, 2], glow = 0, hideClock = false}) => {
  const g = useMemo(() => cached('office' + wrecked, () => buildOffice(wrecked)), [wrecked]);
  const O = OFFICE.o, ty = OFFICE.tsuDesk;
  return <>
    <primitive object={g} />
    {/* wall calendar on the -x wall, facing +x; flip = 0..1 page curling up */}
    {day > 0 && <group position={OFFICE.cal} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.005]}><boxGeometry args={[0.66, 0.84, 0.02]} /><meshToonMaterial color="#3a2418" /></mesh>
      <Plane p={[0, 0, 0.01]} s={[0.6, 0.75]} map={calendarTex(day)} k={'cal' + day} />
      {flip > 0 && flip < 1 && <group position={[0.04 * flip, 0.375 - 0.7 * flip * flip, 0.02 + 0.12 * flip]} rotation={[-flip * 0.9, 0, flip * 0.5]}>{/* v6: the torn page drops away from the pad (no edge-on curl) */}<Plane p={[0, -0.375, 0]} s={[0.6, 0.75]} map={calendarTex(day - 1)} k={'calf' + day} /></group>}
    </group>}
    <group position={OFFICE.clock} rotation={[0, 0, 0]} visible={!hideClock}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}><cylinderGeometry args={[0.31, 0.31, 0.06, 32]} /><meshToonMaterial color="#3a2418" /></mesh>
      <Plane p={[0, 0, 0.155]} s={[0.56, 0.56]} map={clockTex(clock[0], clock[1])} k="offclock" />
    </group>
    {/* his drafting table: the cargo-ship plan + his name plate */}
    {!wrecked && <Plane p={[O[0] - 2.8, 0.765, -2.6 - 0.02]} s={[1.28, 0.8]} r={[-Math.PI / 2 + 0.28, 0, 0]} map={shipPlan()} k="plan" />}
    {!wrecked && <group position={[O[0] - 2.25, 0.94, -2.6 - 0.56]} rotation={[0, Math.PI, 0]}><mesh position={[0, 0, -0.03]}><boxGeometry args={[0.52, 0.15, 0.04]} /><meshToonMaterial color="#3a2418" /></mesh><Plane p={[0, 0, 0]} s={[0.5, 0.125]} map={namePlate()} k="np" /></group>}
    {/* wall map + framed ship photo on the back wall (+z), facing -z */}
    <Plane p={[O[0] - 1.5, 2.1, OFFICE.D / 2 - 0.11]} s={[2.0, 1.2]} r={[0, Math.PI, 0]} map={shipPlan()} k="wallplan" />
    <Plane p={[O[0] + 2.5, 2.2, OFFICE.D / 2 - 0.11]} s={[1.4, 0.45]} r={[0, Math.PI, 0]} map={signTex('三菱長崎造船所', {bg: '#2a1e18'})} k="mitsu" />
    {glow > 0 && <mesh position={[O[0], 1.875, -OFFICE.D / 2 - 0.05]}><planeGeometry args={[OFFICE.W, 1.95]} /><meshBasicMaterial color={new THREE.Color('#fffaf0').multiplyScalar(1 + 3 * glow)} transparent opacity={Math.min(1, glow)} toneMapped={false} fog={false} depthWrite={false} /></mesh>}
  </>;
};

// =============================================================================================== NAGASAKI harbour (outside the office window)
/** harbour seen from the office (view toward -z). Hills both sides of a long bay, the hill city, the shipyard on the far shore. */
export function buildHarbour(o: V3, bluff = false) {
  const b = new Builder(), m = cityMats(), r = RNG(55);
  b.push(o);
  b.box(m.sea, [0, -6, -230], [700, 0.2, 420], undefined, '#8ab0e0');
  if (!bluff) { b.box(m.earth, [0, -0.2, -12], [80, 0.4, 24], undefined, '#8a7a60');   /* v16: darker yard ground - the window view reads in depth, not a beige strip */   // ground under the office
  // near shore: quay + warehouses directly below the window
  b.box(m.flat, [0, -3, -30], [120, 6, 12], undefined, '#7a6c54'); }   /* v16: town-ground colour (read as a pale tray rim from the aerial) */   // bluff: the office stands on a bluff - the caller builds the slope below
  // (v3: the plain box warehouses below the window are gone - they hid the harbour and the cloud)
  for (let i = 0; i < 8; i++) r();
  // the ship he designs: a cargo hull on the slipway right below the window (broadside to the office), scaffold + a crane
  { const red = '#a8402a', st = '#5a6a7a', z0 = -125, X = -14;
    b.box(m.flat, [X, -3.0, z0], [54, 6.6, 11], undefined, '#6f6a64');   /* v15: slipway - dark wet concrete, narrow (read as a pink slab from the aerial) */
    for (const dz of [-3.2, 3.2]) b.box(m.flat, [X, 0.38, z0 + dz], [52, 0.25, 0.5], undefined, '#3a3430');   /* launch rails */
    /* v7: a real ship: shaped hull (raked bow, stern overhang, sheer), red below the boot line, black topsides, white
       superstructure with windows, funnel with a band, two masts with derrick booms, hatches on deck */
    const hx0 = (y: number) => -20.2 - 2.2 * Math.pow(y / 9, 0.7), hx1 = (y: number) => 16 + 7.5 * Math.pow(y / 9, 1.5);
    const band = (y0: number, y1: number) => { const sh = new THREE.Shape(), N = 8; sh.moveTo(hx0(y0), y0);
      for (let k = 0; k <= N; k++) { const y = y0 + (y1 - y0) * k / N; sh.lineTo(hx1(y), y + (k === N ? 0.6 * Math.pow(Math.max(0, hx1(y) - 10) / 13.5, 2) : 0)); }
      for (let k = N; k >= 0; k--) { const y = y0 + (y1 - y0) * k / N; sh.lineTo(hx0(y), y + (k === N ? 0.35 : 0)); }
      const g = new THREE.ExtrudeGeometry(sh, {depth: 7.6, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelSegments: 2, curveSegments: 4}); g.translate(0, 0, -3.8); return g; };
    b.add(band(0, 4.2), m.flat, [X, 0.8, z0], [1, 1, 1], undefined, red); b.add(band(4.2, 9), m.flat, [X, 0.8, z0], [1, 1, 1], undefined, '#26262e');
    b.box(m.flat, [X - 1, 4.95, z0 + 4.45], [40, 0.35, 0.1], undefined, '#e8e4dc');                                          // boot line
    b.box(m.flat, [X + 16, 10.8, z0], [10, 1.4, 8.4], undefined, '#26262e');                                                  // forecastle
    b.box(m.flat, [X - 9, 12.4, z0], [12, 4.4, 7.6], undefined, '#eeeae0'); b.box(m.flat, [X - 9.5, 15.6, z0], [7.5, 2.2, 7.0], undefined, '#eeeae0');
    b.box(m.flat, [X - 9.5, 16.9, z0], [8.4, 0.4, 7.8], undefined, '#5a4a3a');                                                 // bridge roof
    for (let k = 0; k < 6; k++) b.box(m.flat, [X - 13.6 + k * 1.7, 13.0, z0 + 3.85], [1.0, 0.9, 0.08], undefined, '#2a3040'); // windows
    for (let k = 0; k < 4; k++) b.box(m.flat, [X - 12.0 + k * 1.7, 15.8, z0 + 3.55], [1.1, 0.8, 0.08], undefined, '#2a3040');
    b.cyl(m.flat, [X - 4.5, 17.5, z0], 1.3, 5.2, '#26262e', 'cyl24'); b.cyl(m.flat, [X - 4.5, 18.6, z0], 1.33, 1.1, '#c8302c', 'cyl24');  // funnel + band
    for (const hx of [X + 7, X + 1, X - 17]) b.box(m.flat, [hx, 10.0, z0], [4, 0.9, 4.6], undefined, '#6a5a48');               // hatches
    for (const [mx, mh] of [[X + 4, 13], [X - 16, 11]] as [number, number][]) { b.tube(m.flat, [mx, 9.5, z0], [mx, 9.5 + mh, z0], 0.22, '#3a3030');
      b.tube(m.flat, [mx - 1.6, 9.5 + mh * 0.75, z0], [mx + 1.6, 9.5 + mh * 0.75, z0], 0.12, '#3a3030');
      b.tube(m.flat, [mx, 10.2, z0], [mx + (mx > X ? 6 : -5), 15.5, z0], 0.14, '#4a3a30'); }                                // derrick boom
    b.tube(m.flat, [X + 23.5, 10.2, z0], [X + 4, 22.5, z0], 0.04, '#2a2a30'); b.tube(m.flat, [X + 4, 22.5, z0], [X - 16, 20.5, z0], 0.04, '#2a2a30');   // stays
    for (let x = X - 22; x <= X + 20; x += 4) for (const zz of [z0 - 5.4]) b.tube(m.flat, [x, 0.6, zz], [x, 11, zz], 0.12, '#8a6a4a');   // scaffold poles
    for (let y = 3; y < 11; y += 3.5) b.tube(m.flat, [X - 23, y, z0 - 5.4], [X + 21, y, z0 - 5.4], 0.1, '#8a6a4a');
    b.push([X + 18, 0, z0 - 12], 0.4); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.tube(m.flat, [sx * 1.0, 0, sz * 1.0], [sx * 0.8, 26, sz * 0.8], 0.16, st);
    for (let y = 2; y < 26; y += 3) b.tube(m.flat, [-0.9, y, -0.9], [0.9, y + 3, -0.9], 0.06, st);
    b.box(m.flat, [0, 27, 0], [2.6, 2, 2.6], undefined, '#e8c040'); b.box(m.flat, [-8, 28.2, 0], [22, 0.9, 1.0], undefined, st); b.tube(m.flat, [-17, 28, 0], [-17, 16, 0], 0.03, '#2a2a30'); b.pop(); }
  // hills: left + right ranges with houses climbing them, far range closing the bay
  const hill = (x: number, z: number, sx: number, sy: number, sz: number) => { b.add(HILL_SMOOTH, m.hill, [x, -20, z], [sx, sy, sz], undefined, '#9ab878');   /* v17: smooth hill = the analytic height (low-poly facets left trees floating) */ return (px: number, pz: number) => { const dx = (px - x) / (sx / 2), dz = (pz - z) / (sz / 2), k = 1 - dx * dx - dz * dz; return k > 0 ? -20 + (sy / 2) * Math.sqrt(k) : -99; }; };
  const hs = [hill(-170, -170, 260, 220, 230), hill(170, -190, 260, 200, 240), hill(0, -420, 520, 260, 160), hill(-120, -330, 220, 200, 160), hill(140, -330, 220, 180, 160)];
  for (let i = 0; i < 900; i++) {
    const x = -300 + r() * 600, z = -60 - r() * 300; let y = -99; for (const h of hs) y = Math.max(y, h(x, z));
    if (y < -4) continue; if (Math.abs(x) < 40 && z > -300) continue;
    b.push([x, y - 0.5, z], Math.floor(r() * 4) * Math.PI / 2); house(b, m, r, 4 + r() * 3, 4 + r() * 3, 0, {two: r() < 0.3}); b.pop();
  }
  // trees on the hill tops
  for (let i = 0; i < 260; i++) { const x = -320 + r() * 640, z = -80 - r() * 330; let y = -99; for (const h of hs) y = Math.max(y, h(x, z)); if (y < 8) continue; const th = 6 + r() * 4; if (Math.hypot(x, y - 110, z - 80) > 420) continue;   /* v17: no tree past the aerial sky dome - its hill is hidden there, the crown hung in the sky */ b.add(G.sphLo, m.flat, [x, y + th * 0.3, z], [7 + r() * 5, th, 7 + r() * 5], undefined, r() < 0.5 ? '#4a7a44' : '#5e8a4a'); }   /* v17: crown sits ON the hill (bottom 20 % sunk), never above it */
  b.pop();
  return b.build({ink: false});
}
export const Harbour: React.FC<{o: V3; bluff?: boolean}> = ({o, bluff = false}) => {
  const g = useMemo(() => cached('harbour' + o.join(',') + bluff, () => { const grp = new THREE.Group(); grp.add(buildHarbour(o, bluff)); if (!bluff) { const y = buildShipyard(cityMats(), 1); y.position.set(o[0] + 55, -5.5, o[2] - 150); y.rotation.y = 2.4; grp.add(y); } /* bluff view: the caller adds its own bay */ return grp; }), [o[0], o[2], bluff]);
  return <primitive object={g} />;
};

// =============================================================================================== LODGING room (Hiroshima)
export const LODGE = {o: [200, 0, 0] as V3, cal: [201.6, 1.55, -2.38] as V3, case: [200.1, 0, -0.6] as V3, me: [199.2, 0, -0.9] as V3};
function buildLodge() {
  const b = new Builder(), m = cityMats(), o = LODGE.o;
  b.push(o);
  const ta = toon('j45tatami', {map: tatami()});
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) b.add(G.box, ta, [-1.5 + i * 1.0 + 0.5 - 0.5, -0.02, -1.6 + k * 2 + 1 - 0.0], [0.98, 0.04, 1.98], undefined, '#ffffff');
  b.box(m.flat, [0, -0.08, 0], [9, 0.1, 9], undefined, '#6a4a30');
  // walls: shoji + wooden posts; back wall plaster with a tokonoma alcove (scroll + vase)
  b.box(m.plas, [0, 1.3, -2.6], [5, 2.6, 0.12], undefined, '#e8dcc4');
  for (const x of [-2.5, -1.0, 1.0, 2.5]) b.box(m.flat, [x, 1.3, -2.52], [0.12, 2.6, 0.14], undefined, '#6a4428');
  b.box(m.flat, [0, 2.45, -2.5], [5.2, 0.12, 0.16], undefined, '#6a4428'); b.box(m.flat, [0, 0.03, -2.5], [5.2, 0.06, 0.16], undefined, '#4a2e1c');
  b.box(m.flat, [-1.8, 0.12, -2.35], [1.3, 0.12, 0.4], undefined, '#7a5236');   // tokonoma step
  b.cyl(m.flat, [-1.5, 0.38, -2.35], 0.09, 0.4, '#3a5a8a'); b.tube(m.flat, [-1.5, 0.5, -2.35], [-1.6, 0.95, -2.35], 0.012, '#4a6a3a'); b.sph(m.flat, [-1.62, 0.98, -2.35], 0.06, '#e8606a');
  b.box(m.flat, [2.6, 1.3, -1.0], [0.12, 2.6, 3.5], undefined, '#e8dcc4');
  // low table, cushions, folded futon, tea set, hanging lamp
  b.box(m.flat, [0.9, 0.32, 0.4], [1.0, 0.06, 0.7], undefined, '#5a3420'); for (const sx of [-0.42, 0.42]) for (const sz of [-0.28, 0.28]) b.box(m.flat, [0.9 + sx, 0.15, 0.4 + sz], [0.06, 0.3, 0.06], undefined, '#4a2a18');
  b.cyl(m.flat, [0.75, 0.39, 0.35], 0.05, 0.08, '#e8e4dc'); b.sph(m.flat, [1.05, 0.42, 0.45], [0.14, 0.12, 0.14], '#6a5a4a');
  b.box(m.flat, [0.9, 0.05, 1.05], [0.55, 0.1, 0.55], undefined, '#8a2a3a');
  for (let k = 0; k < 4; k++) b.box(m.flat, [-1.9, 0.08 + k * 0.13, 0.6], [0.95, 0.12, 1.3], undefined, ['#e8e0f0', '#5a6a9a', '#f2ece0', '#c8505a'][k]);
  b.tube(m.flat, [0.2, 2.6, -0.4], [0.2, 2.1, -0.4], 0.01, '#2a2a30'); b.add(G.cyl, m.flat, [0.2, 1.95, -0.4], [0.4, 0.3, 0.4], undefined, '#f4e8c8');
  /* v7 dressing: a lit window in the back wall, his work shirt on a hanger, a paper floor lamp, the futon laid out */
  b.box(m.flat, [-0.4, 1.75, -2.53], [0.92, 0.72, 0.04], undefined, '#5a3a22'); b.box(m.flat, [-0.4, 1.75, -2.505], [0.8, 0.6, 0.02], undefined, '#fff1cf');
  for (const wx of [-0.67, -0.4, -0.13]) b.box(m.flat, [wx, 1.75, -2.49], [0.03, 0.6, 0.02], undefined, '#5a3a22'); b.box(m.flat, [-0.4, 1.75, -2.49], [0.8, 0.03, 0.02], undefined, '#5a3a22');
  b.cyl(m.flat, [0.48, 2.0, -2.47], 0.02, 0.06, '#3a2a20', 'cyl', [Math.PI / 2, 0, 0]); b.tube(m.flat, [0.3, 1.86, -2.47], [0.66, 1.86, -2.47], 0.01, '#6a4a30'); b.tube(m.flat, [0.3, 1.86, -2.47], [0.48, 1.98, -2.47], 0.008, '#6a4a30'); b.tube(m.flat, [0.66, 1.86, -2.47], [0.48, 1.98, -2.47], 0.008, '#6a4a30');
  b.box(m.flat, [0.48, 1.56, -2.465], [0.4, 0.58, 0.03], undefined, '#eeeadf'); for (const sx of [-1, 1]) b.box(m.flat, [0.48 + sx * 0.25, 1.66, -2.465], [0.12, 0.36, 0.03], [0, 0, sx * 0.45], '#e4e0d4');
  for (let k = 0; k < 4; k++) b.sph(m.flat, [0.48, 1.75 - k * 0.13, -2.445], 0.018, '#8a7a60');
  b.box(m.flat, [1.45, 0.38, -1.95], [0.3, 0.48, 0.3], undefined, '#f8e8c0'); b.box(m.flat, [1.45, 0.64, -1.95], [0.34, 0.04, 0.34], undefined, '#4a2e1c'); for (const lx of [-0.14, 0.14]) for (const lz of [-0.14, 0.14]) b.box(m.flat, [1.45 + lx, 0.32, -1.95 + lz], [0.03, 0.64, 0.03], undefined, '#4a2e1c');
  b.box(m.flat, [-0.95, 0.05, 0.95], [1.0, 0.1, 1.9], undefined, '#efe8da'); b.box(m.flat, [-0.95, 0.11, 1.25], [1.04, 0.07, 1.3], undefined, '#4f6492'); b.box(m.flat, [-0.95, 0.14, 0.18], [0.5, 0.1, 0.26], undefined, '#c8505a');
  b.pop();
  return b.build({ink: false});
}
/** suitcase lid open 0..1 (packing), clothes inside */
export const Lodge: React.FC<{lid?: number; day?: number}> = ({lid = 1, day = 6}) => {
  const g = useMemo(() => cached('lodge', buildLodge), []);
  const c = LODGE.case, o = LODGE.o;
  return <>
    <primitive object={g} />
    {/* shoji panels on the left wall, lit from outside (morning) */}
    {[0, 1, 2].map((i) => <Plane key={i} p={[o[0] - 2.55, 1.2, -1.6 + i * 1.0]} s={[0.98, 2.3]} r={[0, Math.PI / 2, 0]} map={shoji(true)} k={'sh' + i} />)}
    {/* scroll in the alcove */}
    <Plane p={[o[0] - 1.8, 1.5, -2.53]} s={[0.4, 1.2]} map={signTex('山水', {vertical: true, bg: '#f2ead6', fg: '#2a1e18'})} k="scroll" />
    {/* calendar on the post */}
    <Plane p={LODGE.cal} s={[0.42, 0.53]} map={calendarTex(day)} k={'lcal' + day} />
    {/* the suitcase on the floor: brown leather, straps, lid hinged at the back */}
    <group position={c}>
      <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[0.7, 0.2, 0.45]} /><meshToonMaterial color="#8a5230" /></mesh>
      <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.62, 0.04, 0.38]} /><meshToonMaterial color="#f2ece0" /></mesh>
      <mesh position={[-0.12, 0.215, 0.05]}><boxGeometry args={[0.28, 0.03, 0.22]} /><meshToonMaterial color="#5a6a9a" /></mesh>
      <group position={[0, 0.2, -0.225]} rotation={[-lid * 1.75, 0, 0]}><mesh position={[0, 0.04, 0.225]} castShadow><boxGeometry args={[0.7, 0.08, 0.45]} /><meshToonMaterial color="#9a5c36" /></mesh>
        {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0.085, 0.225]}><boxGeometry args={[0.05, 0.01, 0.46]} /><meshToonMaterial color="#4a2a18" /></mesh>)}</group>
      {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0.1, 0.228]}><boxGeometry args={[0.05, 0.2, 0.01]} /><meshToonMaterial color="#4a2a18" /></mesh>)}
      <mesh position={[0, 0.17, 0.235]}><boxGeometry args={[0.12, 0.04, 0.02]} /><meshToonMaterial color="#d8b040" /></mesh>
    </group>
  </>;
};

// =============================================================================================== TRAIN
/** locomotive + n carriages, along +x (loco at the front, +x end). origin = rail level, start of the loco front. */
/** v8: the lit carriage interior seen through a window, painted: warm wall, luggage rack + a case, lamp, green seat backs */
let _twt: THREE.CanvasTexture | null = null;
function trainWinTex() { if (_twt) return _twt; const c = document.createElement('canvas'); c.width = 210; c.height = 150; const g = c.getContext('2d')!;
  g.fillStyle = '#d9bf92'; g.fillRect(0, 0, 210, 150); g.fillStyle = '#6a4a2a'; g.fillRect(0, 22, 210, 10); g.fillStyle = '#8a5a36'; g.fillRect(60, 8, 56, 14);
  g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(186, 44, 12, 0, 7); g.fill(); g.strokeStyle = '#8a6a40'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#4f7a5a'; g.fillRect(0, 96, 210, 54); g.fillStyle = '#3a5a44'; g.fillRect(0, 94, 210, 6);
  _twt = new THREE.CanvasTexture(c); _twt.colorSpace = THREE.SRGBColorSpace; _twt.anisotropy = 8; return _twt; }
export function buildTrain(n = 2) {
  const b = new Builder(), m = cityMats(), blk = '#26242a', red = '#a8302a', brown = '#6a3a26', winM = toon('j45trainwin', {map: trainWinTex()});
  // loco: boiler, smokebox, chimney, dome, cab, wheels, cowcatcher, headlamp
  b.cyl(m.flat, [-4, 2.3, 0], 1.05, 6.5, blk, 'cyl24', [0, 0, Math.PI / 2]);
  b.cyl(m.flat, [-0.75, 2.3, 0], 1.12, 0.3, '#3a3a40', 'cyl24', [0, 0, Math.PI / 2]);
  b.cyl(m.flat, [-1.5, 3.7, 0], 0.32, 1.0, blk, 'cyl'); b.cyl(m.flat, [-1.5, 4.25, 0], 0.42, 0.15, blk, 'cyl');
  b.sph(m.flat, [-3.5, 3.3, 0], [0.8, 0.7, 0.8], blk); b.sph(m.flat, [-5.0, 3.3, 0], [0.7, 0.6, 0.7], '#c8a040');
  b.box(m.flat, [-8.4, 2.6, 0], [2.6, 3.0, 2.6], undefined, blk); b.box(m.flat, [-8.4, 4.2, 0], [3.0, 0.2, 2.9], undefined, '#1a181e');
  for (const s of [-1, 1]) b.box(m.flat, [-8.2, 3.0, s * 1.31], [1.0, 0.8, 0.02], undefined, '#e8d8a0');
  b.box(m.flat, [-4.6, 1.0, 0], [8.5, 0.5, 2.2], undefined, red);
  for (const x of [-2.2, -4.2, -6.2]) for (const s of [-1, 1]) { b.cyl(m.flat, [x, 0.85, s * 1.1], 0.85, 0.15, red, 'cyl24', [Math.PI / 2, 0, 0]); b.cyl(m.flat, [x, 0.85, s * 1.19], 0.2, 0.05, '#e8e4dc', 'cyl', [Math.PI / 2, 0, 0]); }
  b.tube(m.flat, [-2.2, 0.85, 1.25], [-6.2, 0.85, 1.25], 0.07, '#b8b8c0'); b.tube(m.flat, [-2.2, 0.85, -1.25], [-6.2, 0.85, -1.25], 0.07, '#b8b8c0');
  b.add(G.prism, m.flat, [0.2, 0.2, 0], [1.6, 0.9, 2.2], [0, Math.PI / 2, -Math.PI / 2], red);
  b.cyl(m.flat, [-0.5, 3.2, 0], 0.25, 0.3, '#e8e4dc', 'cyl', [0, 0, Math.PI / 2]); b.sph(m.flat, [-0.35, 3.2, 0], [0.05, 0.35, 0.35], '#fff6c0');
  // tender
  b.box(m.flat, [-11.6, 2.0, 0], [3.4, 2.4, 2.6], undefined, blk); b.box(m.flat, [-11.6, 3.3, 0], [3.0, 0.4, 2.3], undefined, '#1a1a1a');
  for (const x of [-10.6, -12.6]) for (const s of [-1, 1]) b.cyl(m.flat, [x, 0.55, s * 1.1], 0.5, 0.15, red, 'cyl24', [Math.PI / 2, 0, 0]);
  // carriages: brown wood, cream window band, windows (dark), roof arc
  for (let i = 0; i < n; i++) {
    const x0 = -13.6 - 0.8 - i * 15.4, cx = x0 - 7.2;
    b.box(m.wood, [cx, 2.2, 0], [14.4, 2.6, 2.8], undefined, brown);
    b.box(m.flat, [cx, 2.75, 0], [14.42, 0.9, 2.82], undefined, '#e8d8b0');
    // v6: windows show a LIT interior (warm wall, green seat backs, luggage rack, lamp) instead of a black void
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const wx = x0 - 1.0 - k * 1.5;
      b.add(G.box, winM, [wx, 2.8, s * 1.415], [1.09, 0.79, 0.02], undefined, '#ffffff'); }   /* v8: one painted box (wall, seat backs, rack, case, lamp) - the stacked 5 mm layers shimmered */
    b.add(G.halfCyl, m.flat, [cx, 3.5, 0], [2.9, 0.5, 14.6], [0, Math.PI / 2, 0], '#4a4a52');
    for (const x of [x0 - 1.5, x0 - 3, x0 - 11.4, x0 - 12.9]) for (const s of [-1, 1]) b.cyl(m.flat, [x, 0.5, s * 1.1], 0.45, 0.15, '#2a2a30', 'cyl24', [Math.PI / 2, 0, 0]);
    b.box(m.flat, [cx, 0.85, 0], [14, 0.4, 2.4], undefined, '#2a2a30');
    b.box(m.flat, [cx, 1.7, 1.42], [14.4, 0.12, 0.02], undefined, '#d8b040');
  }
  return b.build({ink: false});
}
export const Train: React.FC<{p: V3; ry?: number; n?: number}> = ({p, ry = 0, n = 2}) => {
  const g = useMemo(() => cached('train' + n, () => buildTrain(n)), [n]);
  return <primitive object={g} position={p} rotation={[0, ry, 0]} />;
};
/** the window slot of carriage i, seat k (+z side), in train-local coords: where a passenger's head appears */
/** a carriage window with a passenger: dark interior behind, the passenger (rig, drawn by the caller) between, and this
 *  wall frame IN FRONT of him so only the window shows him. Train-local (+z side), carriage i seat k. */
export const WindowFrame: React.FC<{i: number; k: number}> = ({i, k}) => {
  const [x, y, z] = trainWindow(i, k), w = 1.05, h = 0.75;
  const m = useMemo(() => ({br: toon('j45wfb', {color: '#ffffff'}), cr: toon('j45wfc', {color: '#ffffff'})}), []);
  const g = useMemo(() => cached('wf' + i + k, () => { const b = new Builder(); const cm = cityMats();
    /* v8: no coplanar overlaps (they z-fought into a jagged flicker): the brown panel stops at the lower bar, the side
       panels fit exactly between the bars, all in ONE plane (a 1 cm step read as a dashed ink edge), the sill sits ON the lower bar, 10 cm proud */
    const yb = y - h / 2 - 0.12;   /* butts exactly against the lower bar, same plane: no overlap, no depth step */
    b.box(cm.wood, [x, (1.15 + yb) / 2, z + 0.1], [w + 1.2, yb - 1.15, 0.04], undefined, '#6a3a26');
    b.box(cm.flat, [x, y + h / 2 + 0.06, z + 0.1], [w + 1.2, 0.12, 0.04], undefined, '#e8d8b0');
    b.box(cm.flat, [x, y - h / 2 - 0.06, z + 0.1], [w + 1.2, 0.12, 0.04], undefined, '#e8d8b0');
    for (const s of [-1, 1]) b.box(cm.flat, [x + s * (w / 2 + 0.3), y, z + 0.1], [0.6, h, 0.04], undefined, '#e8d8b0');
    b.box(cm.flat, [x, y - h / 2 + 0.03, z + 0.2], [w + 0.1, 0.06, 0.12], undefined, '#4a2a18');   // sill
    b.box(cm.flat, [x, y + h / 2 - 0.025, z + 0.06], [w + 0.02, 0.05, 0.16], undefined, '#5a3a22');   // v8: a solid lintel soffit (the 4 cm bar underside shimmered)
    for (const s2 of [-1, 1]) b.box(cm.flat, [x + s2 * (w / 2 - 0.02), y, z + 0.06], [0.05, h, 0.16], undefined, '#5a3a22');   // jambs
    /* v13: carriage detail - panel seams, rivet rows, a brass-edged number plate, a weathering streak under the sill */
    const zf = z + 0.125;
    for (const s2 of [-1, 1]) { b.box(cm.flat, [x + s2 * (w / 2 + 0.6), y + 0.03, zf], [0.018, h + 0.3, 0.01], undefined, '#a8946c');
      for (let r = 0; r < 6; r++) b.sph(cm.flat, [x + s2 * (w / 2 + 0.53), y - h / 2 + 0.06 + r * (h / 5), zf], [0.035, 0.035, 0.02], '#c8b48a'); }
    for (let r = 0; r < 9; r++) { b.sph(cm.flat, [x - (w + 1.0) / 2 + r * ((w + 1.0) / 8), y + h / 2 + 0.06, zf], [0.035, 0.035, 0.02], '#c8b48a'); b.sph(cm.flat, [x - (w + 1.0) / 2 + r * ((w + 1.0) / 8), y - h / 2 - 0.3, zf - 0.02], [0.04, 0.04, 0.02], '#3a2014'); }
    b.box(cm.flat, [x + 0.78, y - h / 2 - 0.62, zf - 0.01], [0.5, 0.2, 0.015], undefined, '#b8902a');   /* v14: plate moved off-centre (the caption sits mid-frame) */
    b.add(G.box, toon('j45plate', {map: signTex('スハ 32', {bg: '#1e2a44', fg: '#f0e4c0'})}), [x + 0.78, y - h / 2 - 0.62, zf + 0.002], [0.45, 0.15, 0.012], undefined, '#ffffff');
    b.box(cm.flat, [x - 0.25, y - h / 2 - 0.2, zf - 0.025], [0.1, 0.22, 0.01], undefined, '#4e2a1a');
    return b.build({ink: false}); }), [i, k]);
  void m; return <primitive object={g} />;
};
export const trainWindow = (i: number, k: number): V3 => [-13.6 - 0.8 - i * 15.4 - 1.0 - k * 1.5, 2.8, 1.42];

// =============================================================================================== STATION (Hiroshima)
export const STATION = {o: [300, 0, 0] as V3};
function buildStation() {
  const b = new Builder(), m = cityMats(), r = RNG(71);
  b.push(STATION.o);
  // platform top = y 0; track bed below (rails at y -1.1)
  b.box(m.flat, [0, -0.55, -3], [80, 1.1, 6], undefined, '#b8ac98'); b.box(m.flat, [0, -0.02, -0.15], [80, 0.06, 0.3], undefined, '#e8dcb8');   // platform + edge line
  b.box(m.earth, [0, -1.25, 3], [200, 0.1, 10], undefined, '#8a7a6a');
  for (let x = -100; x < 100; x += 0.9) b.box(m.flat, [x, -1.15, 3], [0.25, 0.1, 2.4], undefined, '#5a4232');
  for (const z of [2.3, 3.7]) b.box(m.flat, [0, -1.05, z], [200, 0.1, 0.08], undefined, '#8a8a92');
  // canopy: posts + sloped roof; benches, lamps, luggage cart, fire buckets
  for (let x = -30; x <= 30; x += 6) { b.cyl(m.flat, [x, 1.7, -3.5], 0.12, 3.4, '#5a3a26'); b.tube(m.flat, [x, 3.2, -3.5], [x, 3.0, -1.0], 0.08, '#5a3a26'); b.tube(m.flat, [x, 3.2, -3.5], [x, 3.0, -5.5], 0.08, '#5a3a26'); }
  b.box(m.tile, [0, 3.45, -3.2], [62, 0.15, 5.6], [0.06, 0, 0], '#5a6070');
  b.box(m.flat, [0, 3.3, -0.5], [62, 0.3, 0.12], undefined, '#3a2618');
  for (const x of [-20, -8, 10, 22]) { b.box(m.flat, [x, 0.42, -4.6], [1.8, 0.06, 0.45], undefined, '#8a5a32'); b.box(m.flat, [x, 0.75, -4.82], [1.8, 0.5, 0.05], undefined, '#8a5a32'); for (const s of [-0.8, 0.8]) b.box(m.flat, [x + s, 0.21, -4.6], [0.06, 0.42, 0.4], undefined, '#3a2618'); }
  for (const x of [-14, 4, 16]) { b.tube(m.flat, [x, 0, -1.2], [x, 2.6, -1.2], 0.05, '#2a3a34'); b.add(G.cone, m.flat, [x, 2.7, -1.2], [0.4, 0.3, 0.4], undefined, '#2a3a34'); b.sph(m.flat, [x, 2.55, -1.2], 0.12, '#fff0c0'); }
  b.box(m.flat, [-2, 0.45, -4.2], [1.6, 0.12, 0.9], undefined, '#7a5236'); for (const [x, z] of [[-2.7, -3.85], [-1.3, -3.85], [-2.7, -4.55], [-1.3, -4.55]]) b.cyl(m.flat, [x, 0.2, z], 0.2, 0.06, '#2a2a30', 'cyl', [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 4; k++) b.box(m.flat, [-2.3 + (k % 2) * 0.6, 0.65 + Math.floor(k / 2) * 0.3, -4.2], [0.55, 0.28, 0.6], undefined, ['#8a5230', '#6a6a50', '#a87a4a', '#5a4a3a'][k]);
  for (let k = 0; k < 4; k++) b.add(G.pot, m.flat, [8 + k * 0.45, 0.2, -5.6], [0.32, 0.36, 0.32], undefined, '#c8302c');
  // station building behind the platform + far town roofs
  b.box(m.plas, [0, 2.5, -8.5], [40, 5, 5], undefined, '#efe6d6'); b.add(G.prism, m.tile, [0, 5, -8.5], [6, 2.4, 41], [0, Math.PI / 2, 0], '#4a5060');
  for (let i = 0; i < 12; i++) b.box(m.flat, [-18 + i * 3.3, 2.0, -5.98], [1.4, 2.2, 0.05], undefined, '#3a3040');
  for (let i = 0; i < 160; i++) { const x = -120 + r() * 240, z = -16 - r() * 80; b.push([x, 0, z], Math.floor(r() * 4) * Math.PI / 2); house(b, m, r, 4 + r() * 4, 5 + r() * 3, 0); b.pop(); }
  b.pop();
  return b.build({ink: false});
}
export const Station: React.FC = () => {
  const g = useMemo(() => cached('station', buildStation), []), o = STATION.o;
  return <><primitive object={g} />
    <Plane p={[o[0] - 6, 2.75, -0.45]} s={[2.6, 0.76]} map={stationSign('広島', 'HIROSHIMA', 'ひろしま')} k="stH" />
    <Plane p={[o[0] - 6, 2.75, -0.55]} s={[2.6, 0.76]} r={[0, Math.PI, 0]} map={stationSign('広島', 'HIROSHIMA', 'ひろしま')} k="stH2" />
    <Plane p={[o[0] + 12, 2.75, -0.45]} s={[2.6, 0.76]} map={stationSign('広島', 'HIROSHIMA', 'ひろしま')} k="stH3" />
    <Plane p={[o[0] + 2, 4.1, -5.95]} s={[6, 1.4]} map={signTex('広島駅', {bg: '#2a1e18'})} k="stB" />
  </>;
};

// =============================================================================================== COAST railway
export const COAST = {o: [800, 0, 0] as V3, rail: -1.62};
/** train carriage floor = y 0 (so passengers stand at 0); rails at y -1.3, sea at y -6 on +z, hills on -z */
export function buildCoast() {
  const b = new Builder(), m = cityMats(), r = RNG(81);
  b.push(COAST.o);
  b.box(m.flat, [0, -2.35, 0], [900, 1.2, 5], undefined, '#a89a88');                // embankment (top -1.75)
  for (let x = -450; x < 450; x += 0.9) b.box(m.flat, [x, -1.72, 0], [0.25, 0.08, 2.4], undefined, '#5a4232');
  for (const z of [-0.7, 0.7]) b.box(m.flat, [0, -1.66, z], [900, 0.08, 0.08], undefined, '#8a8a92');
  b.box(m.sea, [0, -6, 170], [900, 0.2, 330], undefined, '#8ab0e0');
  b.box(m.earth, [0, -3, 8], [900, 2, 8], [0.18, 0, 0], '#d8c8a8');                  // beach slope
  for (let i = 0; i < 60; i++) b.box(m.flat, [-450 + r() * 900, -4.4, 10 + r() * 4], [1 + r() * 2, 0.8 + r(), 1 + r()], [0, r() * 3, 0], '#8a8278');   // rocks
  for (let i = 0; i < 30; i++) b.add(HILL_SMOOTH, m.hill, [-450 + i * 32 + r() * 10, -12, -70 - r() * 60], [80 + r() * 60, 70 + r() * 60, 70], undefined, '#8ab070');
  for (let i = 0; i < 240; i++) { const x = -450 + r() * 900, z = -8 - r() * 30; b.add(G.sphLo, m.flat, [x, -1 + r() * 2, z], [3 + r() * 3, 4 + r() * 4, 3 + r() * 3], undefined, r() < 0.5 ? '#4a7a44' : '#6a9a4a'); }
  for (let i = 0; i < 40; i++) { const x = -450 + r() * 900; b.push([x, -1.4, -10 - r() * 8], (r() - 0.5) * 0.3); house(b, m, r, 4 + r() * 3, 5, 0, {two: false}); b.pop(); }
  for (let x = -440; x < 450; x += 40) { b.cyl(m.flat, [x, 1.5, -2.2], 0.1, 6, '#5a4232', 'cyl8'); b.box(m.flat, [x, 4.2, -2.2], [0.1, 0.1, 1.2], undefined, '#4a3424'); }
  b.add(G.sphLo, m.hill, [300, -40, 260], [200, 90, 120], undefined, '#8aa070');    // far island
  b.pop();
  return b.build({ink: false});
}
const HILL_SMOOTH = new THREE.SphereGeometry(0.5, 48, 28);   /* v15 (twobombs): smooth rolling hills */
export const Coast: React.FC<{dx?: number}> = ({dx = 0}) => { const g = useMemo(() => cached('coast', buildCoast), []); return <primitive object={g} position={[dx, 0, 0]} />; };

// =============================================================================================== OLD MAN's room (Nagasaki, 2009)
export const OLDROOM = {win: [257, 1.55, -0.3] as V3, o: [260, 0, 0] as V3, cert: [260.6, 1.5, -2.42] as V3, table: [259.6, 0, -0.6] as V3};
function buildOldRoom() {
  const b = new Builder(), m = cityMats(), o = OLDROOM.o;
  b.push(o);
  b.box(toon('j45tatami2', {map: tatami()}), [0, -0.02, 0], [6, 0.04, 6], undefined, '#ffffff');
  b.box(m.plas, [0, 1.4, -2.55], [6, 2.8, 0.1], undefined, '#f2e2c8');
  // left wall with a 2.0 x 1.4 window opening centred at z -0.3, y 1.55
  b.box(m.plas, [-3, 1.4, -2.0], [0.1, 2.8, 1.4], undefined, '#f2e2c8'); b.box(m.plas, [-3, 1.4, 1.85], [0.1, 2.8, 2.3], undefined, '#f2e2c8');
  b.box(m.plas, [-3, 0.425, -0.3], [0.1, 0.85, 2.0], undefined, '#f2e2c8'); b.box(m.plas, [-3, 2.525, -0.3], [0.1, 0.55, 2.0], undefined, '#f2e2c8');
  for (const z of [-1.3, -0.3, 0.7]) b.box(m.flat, [-2.97, 1.55, z], [0.08, 1.44, 0.06], undefined, '#6a4630');
  for (const y of [0.85, 2.25]) b.box(m.flat, [-2.97, y, -0.3], [0.08, 0.06, 2.06], undefined, '#6a4630');
  b.box(m.flat, [-2.9, 0.86, -0.3], [0.22, 0.04, 2.1], undefined, '#7a5236');   // sill
  /* v8: the window corner is lived-in - a potted bonsai + a framed photo on the sill, a wall calendar, a folded blanket on a low chest */
  b.cyl(m.flat, [-2.88, 0.95, 0.52], 0.085, 0.14, '#9a5a3a'); b.cyl(m.flat, [-2.88, 1.03, 0.52], 0.07, 0.03, '#4a3020');
  b.tube(m.flat, [-2.88, 1.03, 0.52], [-2.86, 1.16, 0.47], 0.012, '#5a3a22'); b.add(G.sph, m.flat, [-2.86, 1.2, 0.45], [0.2, 0.14, 0.2], undefined, '#4f7a3c'); b.add(G.sph, m.flat, [-2.87, 1.17, 0.58], [0.14, 0.1, 0.14], undefined, '#5a8a44');
  b.box(m.flat, [-2.86, 1.0, -1.0], [0.03, 0.22, 0.17], [0, 0, -0.12], '#2a2024'); b.box(m.flat, [-2.84, 1.0, -1.0], [0.01, 0.17, 0.12], [0, 0, -0.12], '#d8c8a8');
  b.box(m.flat, [-2.94, 1.75, 1.45], [0.02, 0.5, 0.36], undefined, '#f4ecdc'); b.box(m.flat, [-2.93, 1.92, 1.45], [0.02, 0.12, 0.36], undefined, '#b0302a'); b.box(m.flat, [-2.935, 2.02, 1.45], [0.02, 0.02, 0.04], undefined, '#2a2024');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) b.box(m.flat, [-2.928, 1.8 - r * 0.08, 1.33 + c * 0.048], [0.005, 0.025, 0.025], undefined, '#6a6060');
  b.box(m.flat, [-2.6, 0.22, 1.6], [0.5, 0.44, 0.7], undefined, '#6a4630'); b.box(m.flat, [-2.6, 0.47, 1.6], [0.44, 0.06, 0.6], undefined, '#8a6aa0'); b.box(m.flat, [-2.6, 0.52, 1.6], [0.42, 0.04, 0.58], undefined, '#c8b8d8');
  for (const x of [-2.9, -0.6, 2.2]) b.box(m.flat, [x, 1.4, -2.48], [0.12, 2.8, 0.1], undefined, '#7a5236');
  b.box(m.flat, [0, 2.7, -2.47], [6, 0.12, 0.1], undefined, '#7a5236');
  // low table (kotatsu), cushions, tea, flowers, family photos, a radio
  b.box(m.flat, [-0.4, 0.72, -0.6], [1.3, 0.05, 0.85], undefined, '#6a3e24'); b.box(m.flat, [-0.4, 0.66, -0.6], [1.2, 0.08, 0.75], undefined, '#5a3420');
  for (const sx of [-0.58, 0.58]) for (const sz of [-0.36, 0.36]) b.box(m.flat, [-0.4 + sx, 0.35, -0.6 + sz], [0.06, 0.7, 0.06], undefined, '#4a2a18');
  b.box(m.flat, [-0.4, 0.735, -0.6], [1.0, 0.01, 0.4], undefined, '#e8e0f0');   // table runner
  b.cyl(m.flat, [-0.85, 0.79, -0.75], 0.05, 0.08, '#e8e4dc'); b.cyl(m.flat, [-0.98, 0.79, -0.5], 0.05, 0.08, '#e8e4dc');
  // v6: the unexplained blue vase is gone -> a tansu chest with family photos + a potted plant, a wall shelf of books, a hanging scroll
  b.box(m.flat, [2.3, 0.45, -2.25], [1.1, 0.9, 0.45], undefined, '#5a3420');
  for (const y of [0.2, 0.48, 0.74]) { b.box(m.flat, [2.3, y, -2.02], [1.02, 0.02, 0.01], undefined, '#3a2014'); for (const sx of [-0.25, 0.25]) b.box(m.flat, [2.3 + sx, y + 0.12, -2.01], [0.14, 0.03, 0.03], undefined, '#c8a040'); }
  for (const [x, c, h] of [[1.95, '#c8a878', 0.3], [2.22, '#b8a888', 0.24]] as [number, string, number][]) { b.box(m.flat, [x, 0.9 + h / 2 + 0.01, -2.3], [0.22, h, 0.03], [-0.12, 0, 0], '#2a1a12'); b.box(m.flat, [x, 0.9 + h / 2 + 0.01, -2.28], [0.17, h - 0.06, 0.01], [-0.12, 0, 0], c);
    b.sph(m.flat, [x, 0.9 + h * 0.45, -2.272], [0.1, 0.07, 0.01], '#6a5240'); b.sph(m.flat, [x, 0.9 + h * 0.66, -2.27], [0.065, 0.07, 0.01], '#efe2cc'); b.sph(m.flat, [x, 0.9 + h * 0.7, -2.268], [0.066, 0.035, 0.01], '#3a2a22'); }   // sepia portrait: shoulders, face, hair
  b.cyl(m.flat, [2.62, 1.0, -2.25], 0.09, 0.18, '#a8502a'); b.tube(m.flat, [2.62, 1.05, -2.25], [2.6, 1.3, -2.25], 0.015, '#5a4030');
  for (let k = 0; k < 7; k++) { const a2 = k * 0.9; b.add(G.sph, m.flat, [2.62 + Math.cos(a2) * 0.12, 1.28 + (k % 3) * 0.05, -2.25 + Math.sin(a2) * 0.08], [0.3, 0.06, 0.1], [0, a2, 0.5], '#4a8a4a'); }
  b.box(m.flat, [2.35, 1.95, -2.38], [1.0, 0.04, 0.24], undefined, '#6a3e24');
  for (let k = 0; k < 9; k++) b.box(m.flat, [1.95 + k * 0.085, 2.09, -2.38], [0.06, 0.24 - (k % 3) * 0.03, 0.18], undefined, ['#7a2a2a', '#2a4a7a', '#d8c8a0', '#3a5a3a'][k % 4]);
  b.box(m.flat, [-1.0, 1.75, -2.48], [0.42, 1.1, 0.01], undefined, '#e8dcc0'); b.box(m.flat, [-1.0, 2.3, -2.47], [0.5, 0.04, 0.04], undefined, '#4a2a18'); b.box(m.flat, [-1.0, 1.2, -2.47], [0.5, 0.04, 0.04], undefined, '#4a2a18');
  b.add(G.box, toon('j45scrollA', {map: scrollTex('平和')}), [-1.0, 1.75, -2.474], [0.4, 1.06, 0.004], undefined, '#ffffff');   // v13: real brush characters (peace)
  b.cyl(m.flat, [-0.6, 0.79, -0.55], 0.09, 0.12, '#8a6a4a'); b.tube(m.flat, [-0.51, 0.82, -0.55], [-0.45, 0.86, -0.55], 0.015, '#8a6a4a');   // teapot on the table
  b.box(m.flat, [-2.2, 0.3, -2.25], [0.9, 0.6, 0.4], undefined, '#6a3e24'); b.box(m.flat, [-2.2, 0.75, -2.25], [0.5, 0.3, 0.25], undefined, '#8a6a4a'); b.cyl(m.flat, [-2.05, 0.78, -2.12], 0.07, 0.02, '#2a2a30', 'cyl', [Math.PI / 2, 0, 0]);
  for (const [x, c] of [[-2.0, '#c8a878'], [-1.4, '#a8b8c8']] as [number, string][]) { b.box(m.flat, [x, 1.9, -2.47], [0.42, 0.55, 0.03], undefined, '#3a2418'); b.box(m.flat, [x, 1.9, -2.45], [0.34, 0.46, 0.01], undefined, c); }
  /* v12 (twobombs): the certificate wall is lived-in too - a hanging scroll, a framed photo of young Tsutomu, a little shelf with keepsakes, a paper floor lamp */
  b.box(m.flat, [-0.32, 1.62, -2.485], [0.34, 0.86, 0.01], undefined, '#efe4c8'); for (const y of [2.06, 1.18]) b.box(m.flat, [-0.32, y, -2.475], [0.42, 0.035, 0.035], undefined, '#4a2a18');
  b.add(G.box, toon('j45scrollB', {map: scrollTex('生', {sun: true})}), [-0.32, 1.62, -2.478], [0.32, 0.82, 0.004], undefined, '#ffffff');   // v13: red sun + one bold brush character (life)
  b.box(m.flat, [1.3, 1.72, -2.47], [0.3, 0.38, 0.03], undefined, '#2a1a12'); b.box(m.flat, [1.3, 1.72, -2.452], [0.24, 0.31, 0.01], undefined, '#d9c49a');
  b.sph(m.flat, [1.3, 1.635, -2.445], [0.2, 0.12, 0.01], '#f2eee4'); b.sph(m.flat, [1.3, 1.75, -2.443], [0.13, 0.135, 0.01], '#f4e6d0'); b.sph(m.flat, [1.3, 1.8, -2.441], [0.135, 0.07, 0.01], '#1e1a1c'); for (const ex of [-0.025, 0.025]) b.box(m.flat, [1.3 + ex, 1.752, -2.436], [0.012, 0.016, 0.004], undefined, '#1e1a1c'); b.box(m.flat, [1.3, 1.715, -2.436], [0.03, 0.006, 0.004], undefined, '#6a3a30');   // young him: white shirt, face, black hair
  b.box(m.flat, [1.3, 1.22, -2.4], [0.62, 0.03, 0.18], undefined, '#6a3e24'); for (const sx of [-0.25, 0.25]) b.box(m.flat, [1.3 + sx, 1.16, -2.46], [0.03, 0.1, 0.06], undefined, '#4a2a18');
  b.cyl(m.flat, [1.1, 1.31, -2.4], 0.045, 0.15, '#2f5f8a'); b.add(G.sph, m.flat, [1.1, 1.42, -2.4], [0.08, 0.06, 0.08], undefined, '#e8a0b0');   // small vase + flower
  b.box(m.flat, [1.32, 1.3, -2.42], [0.06, 0.14, 0.12], [0, 0, 0.06], '#7a2a2a'); b.box(m.flat, [1.39, 1.29, -2.42], [0.05, 0.12, 0.12], undefined, '#d8c8a0');   // two books
  b.cyl(m.flat, [1.52, 1.27, -2.38], 0.05, 0.06, '#b88a3a');   // tea tin
  b.box(m.flat, [1.5, 0.04, -2.15], [0.3, 0.08, 0.3], undefined, '#3a2418'); b.box(m.flat, [1.5, 0.42, -2.15], [0.26, 0.66, 0.26], undefined, '#ffe6a0');
  for (const sx of [-0.13, 0.13]) for (const sz of [-0.13, 0.13]) b.box(m.flat, [1.5 + sx, 0.42, -2.15 + sz], [0.025, 0.7, 0.025], undefined, '#3a2418'); b.box(m.flat, [1.5, 0.78, -2.15], [0.3, 0.03, 0.3], undefined, '#3a2418');   // andon paper lamp
  /* v9: the chair behind the table is gone (it hid him as he crosses to the certificate); two floor cushions instead */
  for (const cz of [-1.25, 0.1]) b.box(m.flat, [-0.4, 0.04, cz], [0.5, 0.08, 0.5], undefined, '#8a3a3a');
  b.pop();
  return b.build({ink: false});
}
export const OldRoom: React.FC<{candles?: number}> = ({candles = 1}) => {
  const g = useMemo(() => cached('oldroom', buildOldRoom), []), t = OLDROOM.table;
  return <><primitive object={g} />
    {/* the framed certificate on the back wall */}
    <mesh position={[OLDROOM.cert[0], OLDROOM.cert[1], OLDROOM.cert[2] - 0.03]}><boxGeometry args={[0.78, 0.96, 0.04]} /><meshToonMaterial color="#b08a3a" /></mesh>
    <Plane p={[OLDROOM.cert[0], OLDROOM.cert[1], OLDROOM.cert[2]]} s={[0.68, 0.85]} map={certificate()} k="cert" />
    {/* window over modern Nagasaki (left wall): painted view + glass sheen + wooden frame */}
    <mesh position={[OLDROOM.o[0] - 3.6, 1.45, OLDROOM.win[2]]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4.2, 2.6]} /><meshBasicMaterial map={modernView()} /></mesh>
    <mesh position={[OLDROOM.o[0] - 2.93, 1.55, OLDROOM.win[2]]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.0, 1.4]} /><meshBasicMaterial color="#e8f2ff" transparent opacity={0.08} depthWrite={false} /></mesh>
  </>;
};

