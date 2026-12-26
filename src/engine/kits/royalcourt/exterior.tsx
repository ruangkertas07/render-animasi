// KIT royalcourt: <PalaceExterior t time='golden'|'dusk' /> — establishing shot of Whitehall, 1660s, as an ink-outlined toon diorama.
// Banqueting House (Portland stone, rusticated base, two orders of columns, balustrade + urns), Holbein Gate (chequer + 4 turrets),
// Tudor brick wings with smoking chimneys, royal standards, cobbled courtyard with a coach + horses, lamp posts, sentry boxes,
// a fountain, the Thames with masts on the right, golden/dusk painted sky with sun rays + birds, dense foreground (railings, lamp, tree, urn).
// Lives at RC_EXT.origin (x = -120). Anchors: RC_EXT (crane-down camera, coach path, guard + courtier spots, glowing window).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {rcToon, rcGlowMat, Ink, M, Tb, G, Glow, Shaft, rng, cl, sm} from './mats';
import {rcM, OrangeTree, Contact} from './props';
import {SmokeWisp} from './extras';
import {paintCobbles, paintRustic, paintAshlar, paintTudorBrick, paintChequer, paintSlate, paintStandard, paintSky, paintRiver} from './paintExt';
import {paintWindow, paintBanner} from './paint';

const O: V3 = [-120, 0, 0];
const at = (x: number, y: number, z: number): V3 => [O[0] + x, O[1] + y, O[2] + z];
/** exterior anchors (world). Crane-down: camera from craneTop (looking at lookTop) to craneBottom (looking at lookBottom). */
export const RC_EXT = {
  origin: O, facade: at(0, 0, -12), door: at(0, 0, -11.2), gate: at(-10.5, 0, -5.5), coachStart: at(9, 0, -3.2), coachEnd: at(-9, 0, -3.2),
  craneTop: at(1.5, 15, 22), lookTop: at(0, 8, -12), craneBottom: at(1.2, 1.7, 10.5), lookBottom: at(0, 4.2, -12),
  glowWindow: at(-3.14, 9.5, -11.4), guards: [at(-2.6, 0, -10.3), at(2.6, 0, -10.3), at(-8.4, 0, -2.8), at(-6.9, 0, -4.6)] as V3[],
  courtiers: [at(-4, 0, 1), at(-2.8, 0, 1.6), at(4.5, 0, 0.5), at(5.4, 0, 1.2), at(-7.5, 0, -6), at(7, 0, -7.5)] as V3[], river: at(34, 0, -10),
};
export const RC_EXT_PROPS: Record<string, [V3, number | V3]> = {ext: [at(0, 6, -10), [14, 7, 4]], extFacade: [at(0, 7, -12), [11, 7, 1]], extCoach: [at(3, 1, -3.2), [2.4, 1.2, 1]], extGate: [at(-10.5, 6, -5.5), [4, 6, 3]]};

let _e: ReturnType<typeof mkE> | null = null;
const mkE = () => {
  const r = (t: THREE.Texture, x: number, y: number) => { t.repeat.set(x, y); return t; };
  return {
    cob: rcToon({map: r(paintCobbles(), 48, 30), ink: '#2a1b3d'}), rustic: rcToon({map: r(paintRustic(), 5.5, 1), emissive: '#2a1c0a', ink: '#4a4050'}),
    ashlar: rcToon({map: r(paintAshlar(), 5.5, 2.2), emissive: '#3a2a14', ink: '#5a5060'}), stone: rcToon({color: '#f8eed8', emissive: '#3a2a14', ink: '#5a5060'}), stoneD: rcToon({color: '#e0d0ac', emissive: '#2a1c0a', ink: '#4a4050'}),
    brick: rcToon({map: r(paintTudorBrick(), 4, 3), ink: '#3a1410'}), brickS: rcToon({map: r(paintTudorBrick(), 1, 4), ink: '#3a1410'}), chq: rcToon({map: r(paintChequer(), 3, 3), ink: '#2a1b3d'}),
    slate: rcToon({map: r(paintSlate(), 8, 2), ink: '#1a1830'}), lead: rcToon({color: '#6a6a88', ink: '#1a1830'}), dome: rcToon({color: '#5a6a9a', ink: '#141838'}),
    glass: rcToon({color: '#2a3460', ink: '#0a0c20'}), glassLit: rcGlowMat('#ffc070', 1.25), glassSun: (() => { const m = new THREE.MeshBasicMaterial({map: paintWindow(), color: new THREE.Color(1.1, 1.0, 0.95)}); m.userData.noInk = true; return m; })(),
    door: rcToon({color: '#3a2418', ink: '#120804'}), iron: rcToon({color: '#26242e', ink: '#08060c'}), gilt: rcToon({color: '#f0c050', ink: '#5a3410'}),
    red: rcToon({color: '#c4222e', ink: '#3e0612'}), redD: rcToon({color: '#8a1420', ink: '#2e0410'}), white: rcToon({color: '#f8f2e6', ink: '#5a5060'}),
    horse: rcToon({color: '#8a5a34', ink: '#2a1408'}), horseW: rcToon({color: '#efe6da', ink: '#4a4050'}), mane: rcToon({color: '#2a1a14', ink: '#0a0604'}),
    coach: rcToon({color: '#2a2a5a', ink: '#0a0a24'}), wheel: rcToon({color: '#b02a2a', ink: '#300808'}), leather: rcToon({color: '#4a2a1a', ink: '#140804'}),
    water: rcToon({map: r(paintRiver(), 10, 14), ink: '#102040'}), waterD: rcToon({map: r(paintRiver(true), 10, 14), ink: '#102040'}),
    hull: rcToon({color: '#6a3a22', ink: '#1a0a04'}), sail: rcToon({color: '#f4ead2', ink: '#5a4a40'}), grass: rcToon({color: '#7aa84a', ink: '#1e3a12'}),
    std: rcToon({map: paintStandard(), side: THREE.DoubleSide, ink: '#2a1b3d'}), ban: [0, 1].map((v) => rcToon({map: paintBanner(v), alphaTest: 0.5, side: THREE.DoubleSide, ink: '#2a1b3d'})), bird: rcGlowMat('#2a2030', 1),
    skyG: (() => { const m = new THREE.MeshBasicMaterial({map: paintSky('golden'), fog: false, toneMapped: true}); m.userData.noInk = true; return m; })(),
    skyD: (() => { const m = new THREE.MeshBasicMaterial({map: paintSky('dusk'), fog: false, toneMapped: true}); m.userData.noInk = true; return m; })(),
    water2: rcToon({color: '#7ac0d8', ink: '#103040'}), smoke: rcToon({color: '#e8e2ea', emissive: '#6a6070', ink: '#5a5070'}),
  };
};
export const extMats = () => (_e ??= mkE());
const GC: Record<string, THREE.BufferGeometry> = {}; const lazy = (k: string, f: () => THREE.BufferGeometry) => (GC[k] ??= f());
const lathe = (pts: [number, number][], seg = 16) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.userData.smooth = true; return g; };
const baluster = () => lazy('bal', () => lathe([[0.001, 0], [0.09, 0], [0.09, 0.08], [0.05, 0.14], [0.1, 0.42], [0.05, 0.62], [0.08, 0.68], [0.08, 0.76], [0.001, 0.76]], 10));
const urnG = () => lazy('urn', () => lathe([[0.001, 0], [0.18, 0], [0.12, 0.1], [0.28, 0.35], [0.3, 0.5], [0.2, 0.62], [0.24, 0.68], [0.1, 0.72], [0.06, 0.9], [0.001, 0.92]]));
const prism = () => lazy('prism', () => { const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.5)]); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; });

// ---------------- Banqueting House ----------------
const BAYS = 7, BW = 3.14, FW = BAYS * BW;
const Window: React.FC<{x: number; y: number; w: number; h: number; ped: 'tri' | 'seg' | 'ear'; lit?: number; sun?: boolean}> = ({x, y, w, h, ped, lit = 0, sun}) => {
  const e = extMats(), f = 0.14;
  return <group position={[x, y, 0.06]}>
    <M g={G.plane} m={lit > 0 ? e.glassLit : sun ? e.glassSun : e.glass} p={[0, h / 2, 0.01]} s={[w, h, 1]} sh={false} />
    {lit > 0 && <Glow p={[0, h / 2, 0.4]} s={w * 2.4 * lit} kind="glowO" op={0.8 * lit} />}
    {[[0, h + f / 2, w + 2 * f, f], [0, -f / 2, w + 2 * f + 0.1, f]].map(([px, py, sx, sy], i) => <M key={i} m={e.stone} p={[px, py, 0.06]} s={[sx, sy, 0.16]} />)}
    {[-1, 1].map((sd) => <M key={sd} m={e.stone} p={[sd * (w / 2 + f / 2), h / 2, 0.06]} s={[f, h, 0.16]} />)}
    <M m={e.iron} p={[0, h / 2, 0.03]} s={[0.05, h, 0.04]} sh={false} /><M m={e.iron} p={[0, h * 0.62, 0.03]} s={[w, 0.05, 0.04]} sh={false} />
    {ped === 'tri' && <mesh geometry={prism()} material={e.stone} position={[0, h + f + 0.02, 0.1]} scale={[w + 0.6, 0.9, 0.25]} castShadow />}
    {ped === 'seg' && <mesh geometry={lazy('seg', () => new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, -Math.PI / 2, Math.PI))} material={e.stone} position={[0, h + f, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[(w + 0.5) / 2, 0.25, 0.35]} castShadow />}
    {ped === 'ear' && <><M m={e.stone} p={[0, h + 0.35, 0.08]} s={[w + 0.5, 0.12, 0.22]} /><mesh geometry={lazy('swag', () => new THREE.TorusGeometry(1, 0.22, 6, 16, Math.PI))} material={e.gilt} position={[0, h + 0.85, 0.12]} rotation={[0, 0, Math.PI]} scale={[0.6, 0.3, 0.4]} /></>}
    <M m={e.stoneD} p={[0, -0.35, 0.08]} s={[w * 0.8, 0.4, 0.1]} />
  </group>;
};
const Column: React.FC<{x: number; y0: number; y1: number; r: number; order: 'ionic' | 'cor'; pil?: boolean}> = ({x, y0, y1, r, order, pil}) => {
  const e = extMats(), h = y1 - y0;
  return <group position={[x, y0, pil ? 0.1 : r * 0.6]}>
    <M m={e.stone} p={[0, 0.12, 0]} s={[r * 2.6, 0.24, r * 2.6]} />
    {pil ? <M m={e.stone} p={[0, h / 2, 0]} s={[r * 2, h, 0.2]} /> : <M g={G.cyl} m={e.stone} p={[0, h / 2, 0]} s={[r, h, r]} />}
    {order === 'ionic' ? <>{[-1, 1].map((sd) => <mesh key={sd} geometry={G.torus} material={e.stone} position={[sd * r * 0.95, h - 0.05, r * 0.3]} scale={[r * 0.38, r * 0.38, 1.2]} />)}<M m={e.stone} p={[0, h, 0]} s={[r * 2.6, 0.14, r * 2.2]} /></>
      : <><M g={G.cone} m={e.stone} p={[0, h - 0.2, 0]} s={[r * 1.35, 0.4, r * 1.35]} r={[Math.PI, 0, 0]} />{[0, 1, 2, 3, 4].map((i) => <M key={i} g={G.sph} m={e.stone} p={[Math.cos(i * 1.26) * r * 1.0, h - 0.18, Math.abs(Math.sin(i * 1.26)) * r * 0.9]} s={0.09} />)}<M m={e.stone} p={[0, h + 0.04, 0]} s={[r * 2.8, 0.12, r * 2.4]} /></>}
  </group>;
};
export const BanquetingHouse: React.FC<{p?: V3; lit?: number; t?: number}> = ({p = at(0, 0, -12), lit = 0.3, t = 0}) => {
  const e = extMats(), cols: React.ReactNode[] = [], wins: React.ReactNode[] = [], bal: React.ReactNode[] = [], urns: React.ReactNode[] = [];
  for (let i = 0; i <= BAYS; i++) { const x = -FW / 2 + i * BW, pil = i === 0 || i === BAYS || i === 1 || i === BAYS - 1;
    cols.push(<Column key={'l' + i} x={x} y0={3.3} y1={7.2} r={0.3} order="ionic" pil={pil} />, <Column key={'u' + i} x={x} y0={7.85} y1={11.4} r={0.27} order="cor" pil={pil} />);
    urns.push(<group key={'u' + i} position={[x, 13.6, 0.25]}><M m={e.stone} p={[0, 0.25, 0]} s={[0.55, 0.5, 0.55]} /><mesh geometry={urnG()} material={e.stone} position={[0, 0.5, 0]} castShadow /></group>); }
  for (let i = 0; i < BAYS; i++) { const x = -FW / 2 + (i + 0.5) * BW, li = i === 1 || i === 4 ? lit : i === 2 ? lit * 0.6 : 0;
    wins.push(<Window key={'w' + i} x={x} y={3.95} w={1.25} h={2.35} ped={i % 2 ? 'seg' : 'tri'} sun={!li} />, <Window key={'v' + i} x={x} y={8.35} w={1.25} h={2.5} ped="ear" lit={li} sun={!li} />);
    for (let k = 0; k < 7; k++) bal.push(<mesh key={i + ':' + k} geometry={baluster()} material={e.stone} position={[x - 1.2 + k * 0.4, 12.62, 0.12]} castShadow />); }
  return <group position={p}>
    <M m={e.rustic} p={[0, 1.65, -0.5]} s={[FW + 0.6, 3.3, 1.2]} />
    <M m={e.ashlar} p={[0, 8.3, -0.55]} s={[FW, 10.0, 1.1]} />
    <M m={e.stoneD} p={[0, 3.35, 0.02]} s={[FW + 0.7, 0.3, 0.3]} />
    <M m={e.stone} p={[0, 7.45, 0.05]} s={[FW + 0.4, 0.5, 0.45]} /><M m={e.stoneD} p={[0, 7.72, 0.08]} s={[FW + 0.6, 0.14, 0.55]} />
    <M m={e.stone} p={[0, 11.75, 0.08]} s={[FW + 0.5, 0.6, 0.6]} /><M m={e.stoneD} p={[0, 12.15, 0.1]} s={[FW + 0.9, 0.22, 0.85]} />
    {Array.from({length: BAYS}, (_, i) => <mesh key={'g' + i} geometry={lazy('swag3', () => new THREE.TorusGeometry(1, 0.1, 6, 16, Math.PI))} material={e.stone} position={[-FW / 2 + (i + 0.5) * BW, 11.75, 0.42]} rotation={[0, 0, Math.PI]} scale={[1.1, 0.35, 0.8]} />)}
    <M m={e.stone} p={[0, 12.37, 0.05]} s={[FW + 0.4, 0.22, 0.6]} /><M m={e.stone} p={[0, 13.45, 0.05]} s={[FW + 0.4, 0.2, 0.6]} />
    {bal}{urns}{cols}{wins}
    {[1, 2, 5, 6].map((i, k) => <group key={'bn' + i} position={[-FW / 2 + i * BW, 10.9, 0.75]}><Tb a={[-0.5, 0, 0]} b={[0.5, 0, 0]} r={0.04} m={e.gilt} /><M g={G.plane} m={e.ban[k % 2]} p={[0, -1.45, 0]} s={[0.95, 2.8, 1]} sh={false} /></group>)}
    {[-1, 1].map((sd) => <group key={'pt' + sd} position={[sd * 3.0, 0, 1.6]}><M m={e.stone} p={[0, 0.45, 0]} s={[0.8, 0.9, 0.8]} /><M g={G.sph} m={rcM().leaf} p={[0, 1.45, 0]} s={0.75} /><M g={G.sph} m={rcM().leafL} p={[0.25, 1.75, 0.2]} s={0.45} /></group>)}
    <M m={e.lead} p={[0, 13.7, -1.2]} s={[FW - 0.5, 0.9, 2.6]} />
    {/* entrance: steps, door, lanterns */}
    {[0, 1, 2].map((i) => <M key={'s' + i} m={e.stoneD} p={[0, 0.1 + i * 0.18, 0.9 - i * 0.3]} s={[4.2 - i * 0.6, 0.2, 0.6]} />)}
    <M m={e.door} p={[0, 1.55, 0.12]} s={[1.5, 2.6, 0.1]} /><mesh geometry={lazy('arch', () => new THREE.CylinderGeometry(0.75, 0.75, 0.1, 20, 1, false, -Math.PI / 2, Math.PI))} material={e.door} position={[0, 2.85, 0.12]} rotation={[Math.PI / 2, 0, 0]} />
    <M m={e.stone} p={[0, 3.0, 0.2]} s={[2.3, 0.25, 0.3]} />
    {[-1.25, 1.25].map((x) => <group key={x} position={[x, 2.2, 0.35]}><M m={e.iron} p={[0, 0, -0.1]} s={[0.06, 0.06, 0.3]} /><M m={e.iron} p={[0, -0.05, 0.05]} s={[0.22, 0.32, 0.22]} /><M g={G.sph} m={e.glassLit} p={[0, -0.05, 0.05]} s={0.08} noInk /><Glow p={[0, -0.05, 0.1]} s={1.2} kind="glowO" op={0.7 + 0.3 * lit} /></group>)}
    {/* royal standard on the roof */}
    <Tb a={[0, 13.6, -1]} b={[0, 17.2, -1]} r={0.06} m={e.iron} /><M g={G.sph} m={e.gilt} p={[0, 17.25, -1]} s={0.12} /><Flag p={[0, 16.9, -1]} t={t} s={2.2} />
    <Contact p={[0, 0, 0.6]} r={0.01} />
  </group>;
};
/** waving flag on a pole top: hoist edge at p, flies toward +x */
export const Flag: React.FC<{p: V3; t?: number; s?: number; ry?: number}> = ({p, t = 0, s = 1, ry = 0}) => {
  const e = extMats(), geo = useMemo(() => { const g = new THREE.PlaneGeometry(1.6, 1, 12, 4); g.translate(0.8, -0.5, 0); g.userData.flat = true; g.userData.base = (g.attributes.position.array as Float32Array).slice(); return g; }, []);
  const b = geo.userData.base as Float32Array, pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; pos.setXYZ(i, x, y - x * 0.06, Math.sin(x * 3.2 - t * 6 + p[0]) * 0.12 * x); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} material={e.std} position={p} rotation={[0, ry, 0]} scale={s} castShadow />;
};
// ---------------- Holbein Gate ----------------
const Turret: React.FC<{p: V3; h: number; r: number}> = ({p, h, r}) => { const e = extMats();
  return <group position={p}>
    <M g={G.cyl8} m={e.brick} p={[0, h / 2, 0]} s={[r, h, r]} />
    {[0.3, 0.6].map((k) => <M key={k} g={G.cyl8} m={e.stone} p={[0, h * k, 0]} s={[r * 1.04, 0.14, r * 1.04]} />)}
    <M g={G.cyl8} m={e.stone} p={[0, h + 0.1, 0]} s={[r * 1.12, 0.2, r * 1.12]} />
    <mesh geometry={lazy('ogee', () => lathe([[0.001, 0], [1, 0], [0.95, 0.35], [0.55, 0.75], [0.25, 1.1], [0.12, 1.5], [0.001, 1.55]], 8))} material={e.dome} position={[0, h + 0.2, 0]} scale={[r, r * 1.2, r]} castShadow />
    <M g={G.sph} m={e.gilt} p={[0, h + 0.2 + r * 1.95, 0]} s={0.12} /><Tb a={[0, h + 0.2 + r * 1.9, 0]} b={[0, h + 0.2 + r * 1.9 + 0.8, 0]} r={0.025} m={e.gilt} />
    {[0.45, 0.75].map((k) => <M key={'w' + k} m={e.glass} p={[0, h * k, r * 0.93]} s={[r * 0.5, 0.6, 0.05]} sh={false} />)}
  </group>; };
export const HolbeinGate: React.FC<{p?: V3; ry?: number; t?: number}> = ({p = at(-10.5, 0, -5.5), ry = 0.55, t = 0}) => {
  const e = extMats(), W = 6, D = 3.6, H = 8.4;
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={e.chq} p={[0, H / 2, 0]} s={[W, H, D]} />
    <M m={e.stone} p={[0, H, 0]} s={[W + 0.3, 0.3, D + 0.3]} />
    {Array.from({length: 7}, (_, i) => <M key={i} m={e.brick} p={[-W / 2 + 0.45 + i * 0.85, H + 0.45, D / 2]} s={[0.45, 0.6, 0.3]} />)}
    <M m={e.door} p={[0, 1.9, D / 2 + 0.01]} s={[2.4, 3.8, 0.05]} sh={false} /><mesh geometry={lazy('garch', () => new THREE.CylinderGeometry(1.2, 1.2, 0.05, 20, 1, false, -Math.PI / 2, Math.PI))} material={e.door} position={[0, 3.8, D / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={lazy('garch2', () => new THREE.TorusGeometry(1.32, 0.16, 6, 20, Math.PI))} material={e.stone} position={[0, 3.8, D / 2 + 0.05]} />
    <M m={e.stone} p={[0, 6.2, D / 2 + 0.25]} s={[2.4, 1.6, 0.5]} /><M m={e.glass} p={[0, 6.2, D / 2 + 0.51]} s={[1.9, 1.1, 0.02]} sh={false} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Turret key={i} p={[a * (W / 2), 0, b * (D / 2)]} h={H + 1.6} r={0.75} />)}
    <Flag p={[W / 2, H + 1.6 + 0.2 + 0.75 * 1.9 + 0.75, D / 2]} t={t + 1} s={1.2} />
  </group>;
};
// ---------------- brick wings with chimneys + smoke ----------------
const Wing: React.FC<{p: V3; w: number; d: number; h: number; ry?: number; t?: number; chim?: number[]; lit?: number}> = ({p, w, d, h, ry = 0, t = 0, chim = [], lit = 0}) => {
  const e = extMats(), wins: React.ReactNode[] = [];
  for (let x = -w / 2 + 1; x < w / 2 - 0.5; x += 1.6) for (const y of [1.4, 4.0]) wins.push(<group key={x + ':' + y}><M m={(Math.round(x * 3 + y) % 4 === 0 && lit) ? e.glassLit : e.glass} p={[x, y + 0.7, d / 2 + 0.02]} s={[0.8, 1.3, 0.04]} sh={false} /><M m={e.stone} p={[x, y + 1.42, d / 2 + 0.06]} s={[1.0, 0.14, 0.12]} /><M m={e.stone} p={[x, y, d / 2 + 0.06]} s={[1.0, 0.12, 0.14]} /></group>);
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={e.brick} p={[0, h / 2, 0]} s={[w, h, d]} />
    <M m={e.stone} p={[0, h, 0]} s={[w + 0.2, 0.2, d + 0.2]} />
    <mesh geometry={prism()} material={e.slate} position={[0, h + 0.1, 0]} rotation={[0, Math.PI / 2, 0]} scale={[d + 0.4, 4.2, w + 0.3]} castShadow />
    {chim.map((x, i) => <group key={i} position={[x, h + 1.6, 0]}><M m={e.brickS} p={[0, 0.9, 0]} s={[0.7, 2.2, 0.5]} /><M m={e.stone} p={[0, 2.05, 0]} s={[0.85, 0.14, 0.65]} />
      {[-0.15, 0.15].map((dx) => <M key={dx} g={G.cyl} m={e.redD} p={[dx, 2.3, 0]} s={[0.09, 0.4, 0.09]} />)}<SmokeWisp p={[0.15, 2.5, 0]} t={t + i * 0.7} s={9} n={10} /></group>)}
    {wins}
  </group>;
};
// ---------------- coach + horses ----------------
export const Horse: React.FC<{p: V3; ry?: number; t?: number; walk?: number; white?: boolean}> = ({p, ry = 0, t = 0, walk = 1, white}) => {
  const e = extMats(), mat = white ? e.horseW : e.horse, ph = t * 6 * walk, leg = (x: number, z: number, o: number) => { const a = Math.sin(ph + o) * 0.35 * walk, k: V3 = [x + Math.sin(a) * 0.32, 0.38, z], f: V3 = [x + Math.sin(a) * 0.5 + Math.max(0, Math.sin(ph + o)) * 0.06 * walk, 0.04, z];
    return <group key={x + ':' + z}><Tb a={[x, 0.78, z]} b={k} r={0.065} m={mat} /><Tb a={k} b={f} r={0.05} m={mat} /><M g={G.cyl} m={e.mane} p={[f[0], 0.04, z]} s={[0.07, 0.08, 0.07]} /></group>; };
  const bob = Math.abs(Math.sin(ph)) * 0.03 * walk;
  return <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, bob, 0]}>
      <M g={G.sph} m={mat} p={[0, 0.95, 0]} s={[0.62, 0.3, 0.27]} />
      <Tb a={[0.45, 1.05, 0]} b={[0.72, 1.48, 0]} r={0.15} m={mat} g={G.sph} />
      <Tb a={[0.72, 1.5, 0]} b={[0.98, 1.3, 0]} r={0.11} m={mat} g={G.sph} />
      {[-1, 1].map((sd) => <M key={sd} g={G.cone} m={mat} p={[0.7, 1.68, sd * 0.06]} s={[0.04, 0.12, 0.04]} />)}
      {[0, 1, 2, 3].map((i) => <M key={'m' + i} g={G.sph} m={e.mane} p={[0.5 + i * 0.07, 1.25 + i * 0.1, 0]} s={[0.08, 0.1, 0.05]} />)}
      <M g={G.sph} m={e.mane} p={[0.68, 1.55, 0.12]} s={0.025} />
      <Tb a={[-0.58, 1.0, 0]} b={[-0.78, 0.55 + Math.sin(t * 2) * 0.05, 0]} r={0.08} m={e.mane} g={G.sph} />
      <M m={e.red} p={[0, 1.24, 0]} s={[0.5, 0.05, 0.56]} sh={false} /><M m={e.leather} p={[0.25, 1.0, 0]} s={[0.05, 0.42, 0.58]} sh={false} />
    </group>
    {leg(0.38, 0.13, 0)}{leg(0.38, -0.13, Math.PI)}{leg(-0.4, 0.13, Math.PI)}{leg(-0.4, -0.13, 0)}
    <Contact r={0.7} />
  </group>;
};
const Wheel: React.FC<{p: V3; r: number; rot: number}> = ({p, r, rot}) => { const e = extMats();
  return <group position={p} rotation={[0, 0, rot]}><mesh geometry={G.torus} material={e.wheel} scale={[r, r, 0.7]} />
    {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; return <Tb key={i} a={[0, 0, 0]} b={[Math.cos(a) * r, Math.sin(a) * r, 0]} r={0.018} m={e.wheel} sh={false} />; })}
    <M g={G.cyl} m={e.gilt} s={[0.07, 0.12, 0.07]} r={[Math.PI / 2, 0, 0]} /></group>; };
export const Coach: React.FC<{p: V3; ry?: number; t?: number; speed?: number; lit?: number}> = ({p, ry = 0, t = 0, speed = 1, lit = 0}) => {
  const e = extMats(), rot = -t * speed * 1.6;
  return <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, 0, 0]}>
      <M m={e.coach} p={[0, 1.25, 0]} s={[1.7, 1.15, 1.15]} />
      <mesh geometry={lazy('croof', () => new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, -Math.PI / 2, Math.PI))} material={e.coach} position={[0, 1.82, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[0.6, 1.75, 0.28]} castShadow />
      <M m={e.gilt} p={[0, 1.84, 0]} s={[1.78, 0.06, 1.2]} sh={false} /><M m={e.gilt} p={[0, 0.7, 0]} s={[1.78, 0.08, 1.2]} sh={false} />
      {[-1, 1].map((sd) => <group key={sd}><M m={e.glass} p={[sd * 0.45, 1.45, 0.58]} s={[0.45, 0.45, 0.02]} sh={false} /><M m={e.red} p={[0, 1.1, sd * 0.585]} s={[0.55, 0.65, 0.02]} sh={false} /><M g={G.sph} m={e.gilt} p={[0, 1.15, sd * 0.6]} s={[0.12, 0.14, 0.03]} /></group>)}
      {[[-0.8, 0.95], [0.8, 0.95]].map(([x, z], i) => <group key={i}><M g={G.sph} m={e.gilt} p={[x * 1.05, 2.05, 0]} s={0.07} /></group>)}
      <M m={e.leather} p={[1.15, 1.55, 0]} s={[0.5, 0.12, 0.9]} /><M m={e.coach} p={[1.05, 1.2, 0]} s={[0.3, 0.6, 0.9]} />
      <Tb a={[1.2, 0.75, 0]} b={[2.6, 0.95, 0]} r={0.04} m={e.leather} />
      {[[-0.6, 0.62, 0.62], [0.6, 0.48, 0.62], [-0.6, 0.62, -0.62], [0.6, 0.48, -0.62]].map(([x, r, z], i) => <Wheel key={i} p={[x, r, z]} r={r} rot={rot / r} />)}
      {[-1, 1].map((sd) => <group key={'l' + sd} position={[0.9, 1.75, sd * 0.62]}><M m={e.iron} s={[0.14, 0.22, 0.14]} /><M g={G.sph} m={e.glassLit} s={0.05} noInk />{lit > 0 && <Glow p={[0, 0, 0]} s={0.8 * lit} kind="glowO" />}</group>)}
    </group>
    <Horse p={[2.4, 0, 0.42]} t={t} walk={speed} /><Horse p={[2.4, 0, -0.42]} t={t + 0.4} walk={speed} white />
    <Contact r={1.4} />
  </group>;
};
// ---------------- small dressing ----------------
export const LampPost: React.FC<{p: V3; h?: number; lit?: number; t?: number}> = ({p, h = 3.0, lit = 0, t = 0}) => { const e = extMats();
  return <group position={p}>
    <M g={G.cyl} m={e.iron} p={[0, 0.2, 0]} s={[0.16, 0.4, 0.16]} /><Tb a={[0, 0.3, 0]} b={[0, h, 0]} r={0.05} m={e.iron} />
    {[0.8, 1.8].map((y) => <mesh key={y} geometry={G.torus} material={e.gilt} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.07, 0.07, 0.5]} />)}
    <M g={G.cone} m={e.iron} p={[0, h + 0.55, 0]} s={[0.24, 0.24, 0.24]} />
    <M m={lit > 0 ? e.glassLit : e.white} p={[0, h + 0.25, 0]} s={[0.3, 0.42, 0.3]} noInk={lit > 0} />
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <Tb key={i} a={[a * 0.16, h, b * 0.16]} b={[a * 0.16, h + 0.46, b * 0.16]} r={0.018} m={e.iron} sh={false} />)}
    {lit > 0 && <><Glow p={[0, h + 0.25, 0]} s={2.2 * lit * (1 + 0.04 * Math.sin(t * 9 + p[0]))} kind="glowO" /><pointLight position={[0, h + 0.2, 0]} intensity={3 * lit} distance={7} color="#ffb35c" /></>}
    <Contact r={0.3} />
  </group>; };
const SentryBox: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const e = extMats();
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={e.red} p={[0, 1.15, 0]} s={[1.0, 2.3, 0.9]} /><M m={e.door} p={[0, 1.05, 0.46]} s={[0.7, 1.9, 0.02]} sh={false} />
    <mesh geometry={prism()} material={e.gilt} position={[0, 2.3, 0]} scale={[1.2, 0.9, 1.05]} castShadow />
    {[0.4, 1.5].map((y) => <M key={y} m={e.gilt} p={[0, y, 0.46]} s={[1.02, 0.08, 0.04]} sh={false} />)}
    <Tb a={[0.62, 0, 0.4]} b={[0.62, 2.4, 0.4]} r={0.025} m={e.leather} /><M m={rcM().steel} p={[0.62, 2.45, 0.4]} s={[0.22, 0.2, 0.02]} /><M g={G.cone} m={rcM().steel} p={[0.62, 2.62, 0.4]} s={[0.04, 0.18, 0.04]} />
    <Contact r={0.7} />
  </group>; };
const Fountain: React.FC<{p: V3; t?: number}> = ({p, t = 0}) => { const e = extMats();
  return <group position={p}>
    <M g={G.cyl32} m={e.stone} p={[0, 0.3, 0]} s={[1.6, 0.6, 1.6]} /><M g={G.cyl32} m={e.water2} p={[0, 0.58, 0]} s={[1.45, 0.04, 1.45]} sh={false} />
    <M g={G.cyl} m={e.stoneD} p={[0, 1.2, 0]} s={[0.22, 1.4, 0.22]} /><M g={G.cyl32} m={e.stone} p={[0, 1.9, 0]} s={[0.6, 0.12, 0.6]} />
    <M g={G.sph} m={e.gilt} p={[0, 2.15, 0]} s={0.18} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2, ph = (t * 1.5 + i * 0.17) % 1; return <M key={i} g={G.sph} m={e.water2} p={[Math.cos(a) * (0.6 + ph * 0.6), 1.9 - ph * ph * 1.3, Math.sin(a) * (0.6 + ph * 0.6)]} s={0.05} sh={false} />; })}
    <Contact r={1.7} />
  </group>; };
const Railing: React.FC<{a: V3; b: V3}> = ({a, b}) => { const e = extMats(), n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.22), out: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u; out.push(<Tb key={i} a={[x, 0.3, z]} b={[x, 1.2, z]} r={0.022} m={e.iron} sh={false} />, <M key={'f' + i} g={G.cone} m={e.gilt} p={[x, 1.26, z]} s={[0.045, 0.14, 0.045]} sh={false} />); }
  return <group><M m={e.stone} p={[(a[0] + b[0]) / 2, 0.15, (a[2] + b[2]) / 2]} s={[Math.abs(b[0] - a[0]) + 0.3, 0.3, Math.abs(b[2] - a[2]) + 0.35]} /><Tb a={[a[0], 1.08, a[2]]} b={[b[0], 1.08, b[2]]} r={0.025} m={e.iron} sh={false} /><Tb a={[a[0], 0.42, a[2]]} b={[b[0], 0.42, b[2]]} r={0.025} m={e.iron} sh={false} />{out}
    {[a, b].map((q, i) => <group key={'p' + i}><M m={e.stone} p={[q[0], 0.75, q[2]]} s={[0.5, 1.5, 0.5]} /><M g={G.sph} m={e.stone} p={[q[0], 1.65, q[2]]} s={0.22} /></group>)}</group>; };
const Ship: React.FC<{p: V3; s?: number; t?: number; ry?: number}> = ({p, s = 1, t = 0, ry = 0}) => { const e = extMats(), roll = Math.sin(t * 0.9 + p[0]) * 0.03;
  return <group position={p} rotation={[roll, ry, 0]} scale={s}>
    <M m={e.hull} p={[0, 0.6, 0]} s={[6, 1.2, 1.6]} /><M m={e.hull} p={[-2.6, 1.6, 0]} s={[1.4, 1.2, 1.5]} /><M m={e.gilt} p={[0, 1.22, 0]} s={[6.1, 0.1, 1.65]} sh={false} />
    {[[-1.2, 6], [0.9, 7.2], [2.6, 5]].map(([x, h], i) => <group key={i}><Tb a={[x, 1, 0]} b={[x, h, 0]} r={0.07} m={e.hull} />
      {[0.55, 0.85].map((k) => <group key={k}><Tb a={[x, h * k, -1.4 + k]} b={[x, h * k, 1.4 - k]} r={0.04} m={e.hull} sh={false} /><M g={G.cyl} m={e.sail} p={[x, h * k - 0.08, 0]} s={[0.12, 2.6 - k * 1.6, 0.12]} r={[Math.PI / 2, 0, 0]} sh={false} /></group>)}
      <Flag p={[x, h, 0]} t={t + i} s={0.45} /></group>)}
    <Tb a={[3, 1.2, 0]} b={[5, 2.0, 0]} r={0.05} m={e.hull} />
  </group>; };
const Birds: React.FC<{t: number; n?: number}> = ({t, n = 9}) => { const e = extMats(), r = rng(31), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const x = -30 + ((r() * 60 + t * (2 + r() * 1.5)) % 60), y = 18 + r() * 10, z = -30 - r() * 12, f = Math.sin(t * 9 + i * 1.7) * 0.5, sz = 0.35 + r() * 0.2;
    out.push(<group key={i} position={at(x, y, z)} scale={sz}>{[-1, 1].map((sd) => <M key={sd} m={e.bird} p={[0, sd * 0 + Math.abs(f) * 0.15, sd * 0.45]} s={[0.12, 0.04, 0.9]} r={[sd * (0.5 + f), 0, 0]} sh={false} noInk />)}</group>); }
  return <group>{out}</group>; };

// ---------------- the whole establishing set ----------------
export const PalaceExterior: React.FC<{t?: number; time?: 'golden' | 'dusk'; coach?: number}> = ({t = 0, time = 'golden', coach}) => {
  const e = extMats(), dusk = time === 'dusk', lit = dusk ? 1 : 0.35, cu = coach ?? ((t / 16) % 1), cp: V3 = [RC_EXT.coachStart[0] + (RC_EXT.coachEnd[0] - RC_EXT.coachStart[0]) * cu, 0, RC_EXT.coachStart[2]];
  return <Ink>
    <group>
      {/* sky + ground */}
      <M g={G.plane} m={dusk ? e.skyD : e.skyG} p={at(10, 32, -78)} s={[240, 120, 1]} sh={false} rc={false} noInk />
      <M g={G.plane} m={e.cob} p={at(-8, 0, 0)} s={[64, 40, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M g={G.plane} m={dusk ? e.waterD : e.water} p={at(52, -0.5, -20)} s={[60, 140, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M g={G.plane} m={e.grass} p={at(-8, -0.02, -40)} s={[80, 40, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      {/* buildings */}
      <BanquetingHouse lit={lit} t={t} />
      <HolbeinGate t={t} />
      <Wing p={at(-28, 0, -12)} w={12} d={6} h={7} ry={0.25} t={t} chim={[-3.5, 2.5]} lit={lit} />
      <Wing p={at(18, 0, -14)} w={9} d={6} h={8} ry={-0.2} t={t + 0.3} chim={[-2.5, 2.8]} lit={lit} />
      <Wing p={at(-4, 0, -26)} w={20} d={6} h={9} t={t + 0.6} chim={[-7, 0, 6]} lit={lit} />
      {/* the Thames: river wall, masts */}
      <M m={e.stoneD} p={at(23.5, 0.4, -10)} s={[0.8, 1.2, 60]} />
      <Ship p={at(34, -0.5, -18)} t={t} ry={0.3} s={1.1} /><Ship p={at(46, -0.5, -36)} t={t + 2} ry={-0.2} s={1.2} /><Ship p={at(30, -0.5, 6)} t={t + 4} ry={0.6} s={0.9} />
      {/* courtyard life */}
      <Coach p={cp} ry={Math.PI} t={t} speed={coach === undefined ? 1 : 0} lit={lit} />
      <Fountain p={at(-7.5, 0, -2)} t={t} />
      <SentryBox p={at(-3.4, 0, -10.6)} /><SentryBox p={at(3.4, 0, -10.6)} />
      {[[-6, -7], [6, -7], [-11, 2], [11, 1]].map(([x, z], i) => <LampPost key={i} p={at(x, 0, z)} lit={dusk ? 1 : 0} t={t} />)}
      {[[-12, -9], [12, -9.5], [-20, 1]].map(([x, z], i) => <OrangeTree key={'o' + i} p={at(x, 0, z)} s={1.6} box={i % 2 === 0} seed={i + 3} />)}
      {/* foreground: railings, lamp post, potted tree, urn on a plinth */}
      <Railing a={at(-10, 0, 8)} b={at(-3.4, 0, 8)} /><Railing a={at(3.6, 0, 8)} b={at(10, 0, 8)} />
      <LampPost p={at(4.1, 0, 9.0)} h={2.8} lit={dusk ? 1 : 0} t={t} />
      <OrangeTree p={at(-4.4, 0, 9.0)} s={1.4} seed={11} />
      <group position={at(-6.2, 0, 6.6)}><M m={e.stone} p={[0, 0.5, 0]} s={[0.7, 1.0, 0.7]} /><mesh geometry={urnG()} material={e.stone} position={[0, 1.0, 0]} scale={1.3} castShadow /></group>
      {[[-13.5, -7.2], [-12.8, -6.4], [13.2, -8.6], [12.6, -7.6], [14, -8]].map(([x, z], i) => <group key={'b' + i} position={at(x, 0, z)}><M g={G.cyl} m={i % 2 ? e.hull : e.leather} p={[0, 0.45, 0]} s={[0.38, 0.9, 0.38]} />{[0.15, 0.75].map((y) => <M key={y} g={G.cyl} m={e.iron} p={[0, y, 0]} s={[0.4, 0.05, 0.4]} sh={false} />)}<Contact r={0.45} /></group>)}
      {[[11.5, -5.5], [12.3, -5.2], [11.9, -4.6]].map(([x, z], i) => <M key={'c' + i} m={e.hull} p={at(x, 0.35 + (i === 2 ? 0.7 : 0), z)} s={[0.7, 0.7, 0.7]} r={[0, i * 0.4, 0]} />)}
      {[[-15, 4], [15, 3]].map(([x, z], i) => <group key={'bp' + i}><Tb a={at(x, 0, z)} b={at(x, 6, z)} r={0.07} m={e.iron} /><M g={G.sph} m={e.gilt} p={at(x, 6.05, z)} s={0.14} /><Flag p={at(x, 5.8, z)} t={t + i * 2} s={1.1} /></group>)}
      <Birds t={t} />
      <Glow p={at(28, 12, -70)} s={36} kind="glow" op={dusk ? 0.25 : 0.3} c={dusk ? '#ff9a70' : '#ffe0a0'} />
      <hemisphereLight args={[dusk ? '#9a80d0' : '#ffe2b0', '#6a5a9a', dusk ? 0.35 : 0.5]} />
      {dusk && <pointLight position={at(0, 9, -9)} intensity={8} distance={18} color="#ffb35c" />}
    </group>
  </Ink>;
};
