// KIT royalcourt: Charles II's throne room (Whitehall, 1660s) as an ink-outlined toon diorama.
// Hall 12 x 22.4 m x 6.4 m, entrance doors at z = +8, raised dais + throne + cloth of estate at the back (z ~ -12.5).
// Three depth layers everywhere: colonnade + banners + chandeliers (fg/mid), courtier lanes either side of the red runner,
// windows / tapestries / portraits / orange trees / armour along the walls (bg). The right wall is built AROUND its windows
// and casts shadows, so the sun pours real light shafts + window patches onto the marble (PinkCell/Jar god-light).
// Usage: <Court t={seconds} /> (+ options). Anchors: ./anchors.ts (RC_ANCHORS, RC_PROPS).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {rcToon, Ink, M, Tb, G, Shaft, Glow, rng} from './mats';
import {paintMarble, paintStone, paintRunner, paintVelvet, paintTapestry, paintBanner, paintPortrait, paintWindow, paintCeiling, paintArms, paintGilt, paintLinen, paintWood, paintSkyline, rep} from './paint';
import {rcM, Anvil, Cushion, Goblet, Crown, Sceptre, Chandelier, Sconce, Torchere, OrangeTree, Armour, FruitBowl, Jug, Pie, Candlestick, Candle, Contact, Hammer} from './props';
import {HALL, RC_ANCHORS as A} from './anchors';
import {Pedestal, DelftBowl, RoyalSocietyCrate, YardRod, PEDESTAL_TOP} from './extras';

let _h: ReturnType<typeof mkH> | null = null;
const mkH = () => {
  const L = HALL.z1 - HALL.z0;
  const basic = (map: THREE.Texture, k = 1) => { const m = new THREE.MeshBasicMaterial({map, color: new THREE.Color(k, k, k), toneMapped: true}); m.userData.noInk = true; return m; };
  const alpha = (map: THREE.Texture, ink = '#2a1b3d') => { const m = rcToon({map, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, ink}); return m; };
  return {
    floor: rcToon({map: rep(paintMarble(), 6, L / 2), ink: '#2a1b3d'}),
    wall: rcToon({map: rep(paintStone(), L / 2, HALL.h / 2), ink: '#5a4050'}), wallE: rcToon({map: rep(paintStone(), 6, HALL.h / 2), ink: '#5a4050'}),
    plaster: rcToon({color: '#efe3c8', ink: '#6a5060'}), pilaster: rcToon({color: '#f4ead4', ink: '#6a5060'}),
    marbleC: rcToon({color: '#efe6d6', ink: '#5a4a60'}), marbleV: rcToon({color: '#8a3a4a', ink: '#2a0a14'}), marbleG: rcToon({color: '#2f5a50', ink: '#0a1e1a'}),
    panel: rcToon({map: rep(paintWood('#6e3a22', 2, 41), 4, 1), ink: '#2a1008'}), panelD: rcToon({color: '#4e2414', ink: '#1a0804'}),
    ceil: rcToon({map: rep(paintCeiling(), 3, L / 4), ink: '#3a2410'}), gilt: rcToon({map: rep(paintGilt(), 4, 1), ink: '#5a3410'}),
    runner: rcToon({map: rep(paintRunner(), 1, 1), ink: '#3e0612'}), daisV: rcToon({map: rep(paintVelvet('#a8202c'), 6, 2), ink: '#3e0612'}), estate: rcToon({map: rep(paintVelvet('#2c2f7a'), 4, 8), ink: '#0a0c30'}),
    curtain: rcToon({color: '#a01a2a', ink: '#3e0612'}), curtainD: rcToon({color: '#7a1020', ink: '#2e0410'}),
    tap: [0, 1].map((v) => rcToon({map: paintTapestry(v), ink: '#3e1018'})),
    ban: [0, 1, 2].map((v) => alpha(paintBanner(v))),
    por: [0, 1, 2, 3].map((v) => basic(paintPortrait(v), 0.95)),
    win: basic(paintWindow(), 1.35), sky: basic(paintSkyline(), 1.15), arms: alpha(paintArms(), '#1a1040'),
    linen: rcToon({map: rep(paintLinen(), 3, 1), ink: '#5a5070'}),
    door: rcToon({map: rep(paintWood('#5a2e1a', 3, 51, true), 1, 1), ink: '#1a0804'}),
    fill: new THREE.Color('#ffd9b0'),
  };
};
export const hallMats = () => (_h ??= mkH());

/** round-arched window: glass (bright sky + leading), frame, arch, reveal, sill. Faces +z of the group */
const ArchWin: React.FC<{p: V3; ry: number; w: number; h: number}> = ({p, ry, w, h}) => {
  const H = hallMats(), m = rcM(), r = w / 2;
  const glassG = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h); s.absarc(0, h, r, 0, Math.PI, false); s.lineTo(-r, 0); const g = new THREE.ShapeGeometry(s, 16);
    const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + r) / w, pos.getY(i) / (h + r)); g.userData.flat = true; return g; }, [w, h]);
  const archG = useMemo(() => { const g = new THREE.TorusGeometry(r + 0.06, 0.07, 6, 24, Math.PI); return g; }, [w]);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={glassG} material={H.win} position={[0, 0, -0.02]} />
    <mesh geometry={archG} material={H.gilt} position={[0, h, 0.02]} castShadow={false} />
    {[-1, 1].map((sd) => <M key={sd} m={H.pilaster} p={[sd * (r + 0.06), h / 2, 0.02]} s={[0.14, h, 0.14]} sh={false} />)}
    <M m={H.pilaster} p={[0, -0.06, 0.1]} s={[w + 0.4, 0.12, 0.3]} sh={false} />
    <M m={m.ironD} p={[0, h * 0.5, 0.0]} s={[0.04, h, 0.04]} sh={false} /><M m={m.ironD} p={[0, h * 0.62, 0.0]} s={[w, 0.04, 0.04]} sh={false} />
    <M g={G.sph} m={H.gilt} p={[0, h + r + 0.12, 0.05]} s={[0.12, 0.16, 0.06]} sh={false} />
    {/* swagged curtains */}
    {[-1, 1].map((sd) => <group key={'c' + sd}><M m={H.curtain} p={[sd * (r + 0.3), h * 0.55, 0.16]} s={[0.32, h * 1.15, 0.12]} sh={false} /><M m={H.curtainD} p={[sd * (r + 0.3), h * 0.38, 0.2]} s={[0.36, 0.08, 0.16]} sh={false} /><M g={G.sph} m={m.gold} p={[sd * (r + 0.3), h * 0.38, 0.28]} s={0.05} sh={false} /></group>)}
    <M m={H.curtain} p={[0, h + r + 0.42, 0.18]} s={[w + 1.0, 0.36, 0.14]} sh={false} /><M m={m.gold} p={[0, h + r + 0.24, 0.22]} s={[w + 1.0, 0.05, 0.08]} sh={false} />
  </group>;
};
/** gilt frame + painting. Faces +z */
const Portrait: React.FC<{p: V3; ry?: number; v: number; w?: number; h?: number}> = ({p, ry = 0, v, w = 1.0, h = 1.25}) => {
  const H = hallMats(), m = rcM(), b = 0.11;
  return <group position={p} rotation={[0, ry, 0]}>
    <M g={G.plane} m={H.por[v]} p={[0, 0, 0.035]} s={[w, h, 1]} sh={false} />
    <M m={m.gold} p={[0, h / 2 + b / 2, 0.04]} s={[w + 2 * b, b, 0.08]} sh={false} /><M m={m.gold} p={[0, -h / 2 - b / 2, 0.04]} s={[w + 2 * b, b, 0.08]} sh={false} />
    <M m={m.gold} p={[-w / 2 - b / 2, 0, 0.04]} s={[b, h, 0.08]} sh={false} /><M m={m.gold} p={[w / 2 + b / 2, 0, 0.04]} s={[b, h, 0.08]} sh={false} />
    <M g={G.sph} m={m.gold} p={[0, h / 2 + b + 0.06, 0.05]} s={[0.14, 0.09, 0.05]} sh={false} />
  </group>;
};
const Column: React.FC<{p: V3}> = ({p}) => {
  const H = hallMats(), m = rcM(), top = 4.6;
  return <group position={p}>
    <M m={H.marbleC} p={[0, 0.17, 0]} s={[0.66, 0.34, 0.66]} /><M g={G.cyl} m={H.marbleC} p={[0, 0.4, 0]} s={[0.32, 0.12, 0.32]} /><mesh geometry={G.torus} material={m.gold} position={[0, 0.47, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.3, 0.5]} />
    <M g={G.cyl} m={H.marbleV} p={[0, (top + 0.47) / 2, 0]} s={[0.25, top - 0.47, 0.25]} />
    {[1.6, 3.2].map((y) => <mesh key={y} geometry={G.torus} material={m.gold} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.255, 0.255, 0.35]} />)}
    <M g={G.cyl} m={m.gold} p={[0, top + 0.08, 0]} s={[0.3, 0.16, 0.3]} />
    {[0, 1, 2, 3].map((i) => <M key={i} g={G.sph} m={m.gold} p={[Math.cos(i * Math.PI / 2 + 0.78) * 0.3, top + 0.22, Math.sin(i * Math.PI / 2 + 0.78) * 0.3]} s={0.09} />)}
    <M m={H.gilt} p={[0, top + 0.32, 0]} s={[0.74, 0.14, 0.74]} />
    <Contact r={0.5} />
  </group>;
};
/** the throne. origin = base centre, faces +z */
export const Throne: React.FC<{p?: V3; ry?: number; scale?: number}> = ({p = A.throne, ry = 0, scale = 1}) => {
  const m = rcM(), H = hallMats(), sy = 0.46, bz = -0.3, top = 2.0, crest = useMemo(() => new THREE.TorusGeometry(0.42, 0.05, 8, 24, Math.PI), []);
  return <group position={p} rotation={[0, ry, 0]} scale={scale}>
    {[[-0.44, 0.28], [0.44, 0.28], [-0.44, bz], [0.44, bz]].map(([x, z], i) => <group key={i}><M m={m.gold} p={[x, sy / 2, z]} s={[0.08, sy, 0.08]} /><M g={G.sph} m={m.gold} p={[x, 0.04, z]} s={[0.07, 0.05, 0.07]} /></group>)}
    <M m={m.gold} p={[0, sy - 0.08, 0.29]} s={[0.92, 0.14, 0.05]} /><M g={G.sph} m={m.ruby} p={[0, sy - 0.08, 0.32]} s={[0.04, 0.04, 0.02]} />
    <M m={m.velvet} p={[0, sy, 0]} s={[0.86, 0.12, 0.62]} /><M g={G.sph} m={m.velvet} p={[0, sy + 0.07, 0.02]} s={[0.4, 0.05, 0.28]} />
    {/* back */}
    <M m={m.velvet} p={[0, (sy + top) / 2 + 0.05, bz]} s={[0.78, top - sy, 0.07]} />
    {[-1, 1].map((sd) => <group key={sd}>
      <M m={m.gold} p={[sd * 0.44, (sy + top) / 2, bz]} s={[0.09, top - sy + 0.1, 0.1]} />
      <M g={G.sph} m={m.gold} p={[sd * 0.44, top + 0.1, bz]} s={0.08} /><M g={G.cone} m={m.gold} p={[sd * 0.44, top + 0.24, bz]} s={[0.04, 0.14, 0.04]} />
      {/* arm rest with scroll */}
      <M m={m.gold} p={[sd * 0.44, sy + 0.27, 0]} s={[0.1, 0.06, 0.66]} /><M g={G.sph} m={m.gold} p={[sd * 0.44, sy + 0.27, 0.33]} s={0.075} />
      <M m={m.gold} p={[sd * 0.44, sy + 0.14, 0.27]} s={[0.06, 0.24, 0.06]} />
      <M m={m.velvet} p={[sd * 0.44, sy + 0.31, 0]} s={[0.08, 0.03, 0.5]} />
    </group>)}
    <M m={m.gold} p={[0, top + 0.02, bz]} s={[0.98, 0.1, 0.12]} />
    <mesh geometry={crest} material={m.gold} position={[0, top + 0.02, bz]} castShadow />
    <M g={G.sph} m={m.gold} p={[0, top + 0.18, bz]} s={[0.16, 0.16, 0.06]} /><M g={G.sph} m={m.sapph} p={[0, top + 0.18, bz + 0.05]} s={[0.07, 0.07, 0.03]} />
    <Crown p={[0, top + 0.44, bz]} s={1.4} />
    <Contact r={0.75} op={1} />
  </group>;
};
/** dais (3 carpeted steps), cloth of estate, tester, side curtains, royal arms */
const Dais: React.FC = () => {
  const H = hallMats(), m = rcM(), z0 = HALL.z0;
  const steps: [number, number, number][] = [[3.3, -10.4, 0.14], [3.05, -10.8, 0.28], [2.8, -11.2, 0.42]];
  return <group>
    {steps.map(([hw, zf, y], i) => <group key={i}>
      <M m={H.daisV} p={[0, y / 2, (zf + z0) / 2]} s={[hw * 2, y, zf - z0]} />
      <M m={m.gold} p={[0, y - 0.012, zf + 0.005]} s={[hw * 2 + 0.02, 0.03, 0.04]} sh={false} />
    </group>)}
    {/* cloth of estate */}
    <M m={H.estate} p={[0, 2.6, z0 + 0.12]} s={[3.8, 4.4, 0.06]} />
    <M g={G.plane} m={H.arms} p={[0, 3.55, z0 + 0.16]} s={[1.5, 1.5, 1]} sh={false} />
    <M m={H.estate} p={[0, 4.85, z0 + 0.95]} s={[4.1, 0.14, 1.75]} />
    <M m={H.curtain} p={[0, 4.62, z0 + 1.8]} s={[4.1, 0.42, 0.06]} /><M m={m.gold} p={[0, 4.4, z0 + 1.84]} s={[4.1, 0.08, 0.08]} />
    {[-1, 1].map((sd) => <M key={sd} m={H.curtain} p={[sd * 2.02, 4.62, z0 + 0.95]} s={[0.06, 0.42, 1.75]} />)}
    {Array.from({length: 21}, (_, i) => <M key={i} g={G.cone} m={m.gold} p={[-2.0 + i * 0.2, 4.33, z0 + 1.86]} s={[0.04, 0.1, 0.04]} r={[Math.PI, 0, 0]} sh={false} />)}
    {[-1, 1].map((sd) => <group key={'cu' + sd}>
      <M m={H.curtain} p={[sd * 2.15, 2.4, z0 + 1.55]} s={[0.4, 4.2, 0.16]} /><M m={H.curtainD} p={[sd * 2.15, 1.5, z0 + 1.65]} s={[0.46, 0.1, 0.2]} />
      <M g={G.sph} m={m.gold} p={[sd * 2.2, 1.5, z0 + 1.78]} s={0.07} /><M g={G.cone} m={m.gold} p={[sd * 2.2, 1.34, z0 + 1.78]} s={[0.05, 0.2, 0.05]} />
    </group>)}
    <Crown p={[0, 4.95, z0 + 1.4]} s={3.2} />
    <Throne />
    {/* cushion on a gilt guéridon beside the throne */}
    <group position={[A.cushion[0], 0.42, A.cushion[2]]}>
      <M g={G.cyl} m={m.gold} p={[0, 0.02, 0]} s={[0.16, 0.04, 0.16]} /><Tb a={[0, 0.03, 0]} b={[0, 0.58, 0]} r={0.03} m={m.gold} />
      <M g={G.sph} m={m.gold} p={[0, 0.3, 0]} s={[0.06, 0.08, 0.06]} /><M g={G.cyl} m={m.gold} p={[0, 0.6, 0]} s={[0.24, 0.04, 0.24]} />
      <Cushion p={[0, 0.62, 0]} ry={0.3} s={1.1} />
      <Contact r={0.25} />
    </group>
    {/* little side table with sceptre + orb + goblets on the other side */}
    <group position={[-1.2, 0.42, -11.75]}>
      <M m={m.walnut} p={[0, 0.3, 0]} s={[0.5, 0.04, 0.36]} />{[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <M key={i} m={m.gold} p={[a * 0.21, 0.15, b * 0.14]} s={[0.035, 0.3, 0.035]} />)}
      <M m={m.velvet} p={[0, 0.33, 0]} s={[0.42, 0.02, 0.3]} sh={false} />
      <Sceptre p={[0.0, 0.36, 0.02]} r={[Math.PI / 2, 0, 1.2]} s={0.9} />
      <Goblet p={[-0.14, 0.34, -0.08]} s={1.2} /><Goblet p={[0.15, 0.34, -0.1]} s={1.2} />
    </group>
  </group>;
};
/** banquet table along z with a tablecloth, platters, goblets, candlesticks, pies, jugs. origin = floor centre */
export const BanquetTable: React.FC<{p: V3; len?: number; t?: number; seed?: number}> = ({p, len = 4.2, t = 0, seed = 1}) => {
  const m = rcM(), H = hallMats(), y = 0.5, r = rng(seed * 5 + 2), items: React.ReactNode[] = [];
  for (let z = -len / 2 + 0.3; z < len / 2 - 0.2; z += 0.55) { const k = Math.floor(r() * 5);
    if (k === 0) items.push(<FruitBowl key={z} p={[0, y, z]} seed={Math.floor(z * 10)} />);
    else if (k === 1) items.push(<Pie key={z} p={[0, y, z]} />);
    else if (k === 2) items.push(<Jug key={z} p={[-0.1, y, z]} />);
    else items.push(<FruitBowl key={z} p={[0, y, z]} s={0.8} seed={Math.floor(z * 7) + 3} />);
    items.push(<Goblet key={'g' + z} p={[0.3, y, z + 0.1]} kind={r() < 0.5 ? 'gold' : 'pewter'} />, <Goblet key={'h' + z} p={[-0.3, y, z - 0.12]} kind={r() < 0.5 ? 'gold' : 'pewter'} />); }
  return <group position={p}>
    <M m={H.linen} p={[0, y - 0.03, 0]} s={[0.95, 0.04, len + 0.1]} />
    {[-1, 1].map((sd) => <M key={sd} m={H.linen} p={[sd * 0.47, y - 0.22, 0]} s={[0.02, 0.4, len + 0.1]} />)}
    {[-1, 1].map((sd) => <M key={'e' + sd} m={H.linen} p={[0, y - 0.22, sd * (len / 2 + 0.05)]} s={[0.95, 0.4, 0.02]} />)}
    <M m={m.redV} p={[0, y - 0.005, 0]} s={[0.35, 0.012, len + 0.14]} sh={false} />
    {[-len / 2 + 0.25, len / 2 - 0.25].map((z) => [-0.4, 0.4].map((x) => <M key={z + ':' + x} m={m.walnut} p={[x, 0.06, z]} s={[0.07, 0.12, 0.07]} />))}
    {[-len / 3, 0, len / 3].map((z) => <Candlestick key={'c' + z} p={[0.05, y, z + 0.2]} t={t} />)}
    {items}
    <Contact r={1.2} p={[0, 0, 0]} />
  </group>;
};
/** sideboard / credenza with stacked gold plate (dressing). origin = floor, faces +z */
const Sideboard: React.FC<{p: V3; ry?: number; t?: number}> = ({p, ry = 0, t = 0}) => {
  const m = rcM(), H = hallMats();
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={m.walnut} p={[0, 0.3, 0]} s={[1.6, 0.6, 0.5]} /><M m={H.panelD} p={[0, 0.62, 0]} s={[1.7, 0.04, 0.56]} />
    {[-0.5, 0, 0.5].map((x) => <M key={x} m={m.gold} p={[x, 0.3, 0.26]} s={[0.36, 0.36, 0.02]} sh={false} />)}
    {[[-0.55, 0.64], [-0.2, 0.64], [0.2, 0.64], [0.55, 0.64]].map(([x, y], i) => <M key={i} g={G.cyl} m={m.gold} p={[x, y + 0.2, -0.15]} s={[0.17, 0.02, 0.17]} r={[Math.PI / 2 - 0.25, 0, 0]} />)}
    <Goblet p={[-0.35, 0.64, 0.1]} s={1.3} /><Goblet p={[0.35, 0.64, 0.1]} s={1.3} /><Jug p={[0, 0.64, 0.05]} s={1.2} /><Candlestick p={[0.7, 0.64, 0.05]} t={t} /><Candlestick p={[-0.7, 0.64, 0.05]} t={t} />
  </group>;
};
const DoubleDoor: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const H = hallMats(), m = rcM();
  return <group position={p} rotation={[0, ry, 0]}>
    {[-1, 1].map((sd) => <group key={sd}><M m={H.door} p={[sd * 0.62, 1.7, 0]} s={[1.2, 3.4, 0.1]} />
      {[0.8, 2.4].map((y) => <M key={y} m={H.panelD} p={[sd * 0.62, y, 0.06]} s={[0.85, y > 2 ? 1.4 : 1.0, 0.03]} />)}
      <M g={G.sph} m={m.gold} p={[sd * 0.12, 1.5, 0.12]} s={0.05} /></group>)}
    <M m={H.pilaster} p={[0, 3.6, 0.08]} s={[3.0, 0.3, 0.3]} /><M m={H.gilt} p={[0, 3.8, 0.1]} s={[3.2, 0.12, 0.34]} />
    <M g={G.sph} m={m.gold} p={[0, 4.2, 0.12]} s={[0.4, 0.3, 0.08]} />
    {[-1, 1].map((sd) => <M key={'p' + sd} m={H.pilaster} p={[sd * 1.42, 1.8, 0.08]} s={[0.24, 3.6, 0.24]} />)}
  </group>;
};
/** hanging banner on a gilt rod (swallowtail), from ceiling chains. origin = rod centre */
const Banner: React.FC<{p: V3; v: number; ry?: number; t?: number}> = ({p, v, ry = 0, t = 0}) => {
  const H = hallMats(), m = rcM(), sway = Math.sin(t * 0.8 + p[2]) * 0.04;
  return <group position={p} rotation={[sway, ry, 0]}>
    <Tb a={[-0.48, 0, 0]} b={[0.48, 0, 0]} r={0.022} m={m.gold} />{[-1, 1].map((sd) => <M key={sd} g={G.sph} m={m.gold} p={[sd * 0.5, 0, 0]} s={0.05} />)}
    <Tb a={[0, 0, 0]} b={[0, HALL.h - p[1], 0]} r={0.008} m={m.ironD} sh={false} />
    <M g={G.plane} m={H.ban[v]} p={[0, -1.1, 0]} s={[0.9, 2.2, 1]} sh={false} />
  </group>;
};

const Spot: React.FC<{p: V3; at: V3; i?: number}> = ({p, at, i = 22}) => {
  const tg = useMemo(() => new THREE.Object3D(), []); tg.position.set(...at); tg.updateMatrixWorld();
  return <><primitive object={tg} /><spotLight position={p} target={tg} angle={0.55} penumbra={0.8} intensity={i} distance={14} decay={1.2} color="#ffd6a0" /></>;
};
/** options: anvil (+ crack/split/chips, block), sledge lying by it; test = pedestal + black cushion + king's chair + Delft bowl table;
 *  cushionOnPedestal; yardRod; dusk 0..1 (window light afternoon -> amber -> blue, shafts fade, candles carry the room);
 *  variant 'later' = "days later": new banners + the ROYAL SOCIETY 1661 crate; tadpoleT = Delft bowl tadpole clock */
export type CourtO = {t?: number; anvil?: boolean; anvilCrack?: number; anvilSplit?: number; anvilChips?: number; anvilAt?: V3; anvilBlock?: boolean; sledge?: boolean;
  test?: boolean; cushionOnPedestal?: boolean; yardRod?: boolean; table?: boolean; shafts?: boolean; lights?: boolean; dusk?: number; variant?: 'day' | 'later'; tadpoleT?: number};
/** the whole throne room. t = seconds (candle flicker, banner sway) */
export const Court: React.FC<CourtO> = ({t = 0, anvil = false, anvilCrack = 0, anvilSplit = 0, anvilChips = -1, anvilAt = A.anvil, anvilBlock = true, sledge = false, test = true, cushionOnPedestal = true, yardRod = false,
  table = true, shafts = true, lights = true, dusk = 0, variant = 'day', tadpoleT = 0}) => {
  const H = hallMats(), dk = Math.max(0, Math.min(1, dusk));
  H.win.color.setRGB(1.35, 1.35, 1.35).lerp(new THREE.Color(1.5, 0.95, 0.6), Math.min(1, dk * 2)).lerp(new THREE.Color(0.45, 0.5, 1.0), Math.max(0, dk * 2 - 1));
  H.sky.color.setRGB(1.15, 1.15, 1.15).lerp(new THREE.Color(1.2, 0.8, 0.55), Math.min(1, dk * 2)).lerp(new THREE.Color(0.35, 0.4, 0.85), Math.max(0, dk * 2 - 1));
  const later = variant === 'later', m = rcM(), {x0, x1, z0, z1, h} = HALL, L = z1 - z0, zc = (z0 + z1) / 2;
  const winZ = [-9.6, -5.2, -0.8, 3.6], ww = 1.5, wh = 3.0, wy = 1.5, wtop = wy + wh + ww / 2;
  // right wall (x = x1) is built in pieces around the windows so the sun really comes through them
  const rightWall: React.ReactNode[] = [], edges = [z0, ...winZ.flatMap((z) => [z - ww / 2, z + ww / 2]), z1];
  for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; rightWall.push(<M key={'rw' + i} m={H.wall} p={[x1 + 0.15, h / 2, (a + b) / 2]} s={[0.3, h, b - a]} rc />); }
  winZ.forEach((z, i) => { rightWall.push(<M key={'rb' + i} m={H.wall} p={[x1 + 0.15, wy / 2, z]} s={[0.3, wy, ww]} />, <M key={'rt' + i} m={H.wall} p={[x1 + 0.15, (wtop + h) / 2, z]} s={[0.3, h - wtop, ww]} />,
    <M key={'ra' + i} m={H.wall} p={[x1 + 0.15, wy + wh + ww * 0.35, z - ww * 0.4]} s={[0.3, ww * 0.7, ww * 0.2]} />, <M key={'rc' + i} m={H.wall} p={[x1 + 0.15, wy + wh + ww * 0.35, z + ww * 0.4]} s={[0.3, ww * 0.7, ww * 0.2]} />); });
  const sunD = new THREE.Vector3(-8, -9, -7).normalize();
  const shaftL = (z: number) => { const from: V3 = [x1 - 0.05, wy + wh * 0.55, z], k = from[1] / -sunD.y; return {from, to: [from[0] + sunD.x * k, 0, from[2] + sunD.z * k] as V3}; };
  return <Ink>
    <group>
      {/* ---------- shell ---------- */}
      <M g={G.plane} m={H.floor} p={[0, 0, zc]} s={[x1 - x0, L, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={H.wall} p={[x0 - 0.15, h / 2, zc]} s={[0.3, h, L]} sh={false} />
      {rightWall}
      <M m={H.wallE} p={[0, h / 2, z0 - 0.15]} s={[x1 - x0, h, 0.3]} sh={false} />
      <M m={H.wallE} p={[0, h / 2, z1 + 0.15]} s={[x1 - x0, h, 0.3]} />
      <M g={G.plane} m={H.ceil} p={[0, h, zc]} s={[x1 - x0, L, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={m.woodD} p={[0, h + 0.2, zc]} s={[x1 - x0 + 1, 0.3, L + 1]} rc={false} />
      {Array.from({length: 6}, (_, i) => <M key={'bm' + i} m={H.gilt} p={[0, h - 0.12, z0 + 2 + i * 4]} s={[x1 - x0, 0.24, 0.3]} sh={false} rc={false} />)}
      {/* cornice + wainscot along the long walls */}
      {[x0, x1].map((x) => { const sd = x < 0 ? 1 : -1; return <group key={'wl' + x}>
        <M m={H.gilt} p={[x + sd * 0.12, h - 0.3, zc]} s={[0.24, 0.3, L]} sh={false} /><M m={H.plaster} p={[x + sd * 0.2, h - 0.55, zc]} s={[0.12, 0.2, L]} sh={false} />
        <M m={H.panel} p={[x + sd * 0.04, 0.55, zc]} s={[0.08, 1.1, L]} sh={false} /><M m={H.gilt} p={[x + sd * 0.09, 1.12, zc]} s={[0.1, 0.06, L]} sh={false} /><M m={H.panelD} p={[x + sd * 0.07, 0.06, zc]} s={[0.1, 0.12, L]} sh={false} />
        {Array.from({length: 11}, (_, i) => <M key={i} m={H.panelD} p={[x + sd * 0.09, 0.58, z0 + 1 + i * 2]} s={[0.04, 0.8, 1.6]} sh={false} />)}
      </group>; })}
      {[x0, x1].map((x) => <M key={'we' + x} m={H.gilt} p={[x * 0.5, h - 0.3, z0 + 0.12]} s={[6, 0.3, 0.24]} sh={false} />)}
      {/* ---------- windows (both long walls) ---------- */}
      {winZ.map((z) => <ArchWin key={'wr' + z} p={[x1 - 0.02, wy, z]} ry={-Math.PI / 2} w={ww} h={wh} />)}
      {winZ.map((z) => <ArchWin key={'wl' + z} p={[x0 + 0.02, wy, z]} ry={Math.PI / 2} w={ww} h={wh} />)}
      <M g={G.plane} m={H.sky} p={[x1 + 3, 3.2, -3]} s={[26, 9, 1]} r={[0, -Math.PI / 2, 0]} sh={false} rc={false} />
      {/* ---------- tapestries (left wall) / portraits (right wall) between the windows ---------- */}
      {[-7.4, -3.0, 1.4].map((z, i) => <group key={'tp' + z}><M m={H.tap[i % 2]} p={[x0 + 0.06, 3.1, z]} s={[0.04, 2.7, 1.8]} sh={false} />
        <Tb a={[x0 + 0.1, 4.5, z - 1.0]} b={[x0 + 0.1, 4.5, z + 1.0]} r={0.03} m={m.gold} /></group>)}
      {[-7.4, -3.0, 1.4].map((z, i) => <Portrait key={'pr' + z} p={[x1 - 0.04, 3.0, z]} ry={-Math.PI / 2} v={[1, 2, 3][i]} />)}
      <Portrait p={[-3.9, 2.7, z0 + 0.04]} v={0} w={1.2} h={1.55} /><Portrait p={[3.9, 2.7, z0 + 0.04]} v={1} w={1.2} h={1.55} />
      <Portrait p={[-3.6, 2.6, z1 - 0.04]} ry={Math.PI} v={2} w={1.4} h={1.1} /><Portrait p={[3.6, 2.6, z1 - 0.04]} ry={Math.PI} v={3} w={1.4} h={1.1} />
      <DoubleDoor p={[0, 0, z1 - 0.02]} ry={Math.PI} />
      {/* ---------- colonnade + entablature ---------- */}
      {[-HALL.colX, HALL.colX].map((x) => <group key={'cx' + x}>
        {[-9, -5.4, -1.8, 1.8, 5.4].map((z) => <Column key={z} p={[x, 0, z]} />)}
        <M m={H.plaster} p={[x, 5.25, -1.8]} s={[0.7, 0.42, 14.6]} sh={false} /><M m={H.gilt} p={[x, 5.02, -1.8]} s={[0.76, 0.08, 14.6]} sh={false} /><M m={H.gilt} p={[x, 5.5, -1.8]} s={[0.8, 0.1, 14.7]} sh={false} />
      </group>)}
      {/* ---------- dais + throne + carpets ---------- */}
      <Dais />
      <M m={H.runner} p={[0, 0.006, (-10.4 + z1) / 2 - 0.3]} s={[1.8, 0.012, z1 + 10.4 - 0.8]} sh={false} />
      {/* ---------- banners (along the nave, in front of the colonnade) ---------- */}
      {[-8.0, -4.0, 0, 4.0].map((z, i) => [-2.95, 2.95].map((x, j) => <Banner key={x + ':' + z} p={[x, later ? 5.3 : 5.0, z]} v={later ? 2 - (j % 2) * 2 : (i + j) % 3} ry={x < 0 ? Math.PI / 2 : -Math.PI / 2} t={t} />))}
      {/* ---------- chandeliers, sconces, torchères ---------- */}
      {[-8.2, -3.0, 2.4].map((z, i) => <Chandelier key={'ch' + z} p={[0, h, z]} drop={1.5} t={t} light={lights ? (i === 0 ? 7 : 5) : 0} />)}
      {[-7.4, -3.0, 1.4, 5.4].flatMap((z) => [<Sconce key={'sl' + z} p={[x0 + 0.1, 2.2, z + (z > 5 ? 0 : 1.2)]} ry={Math.PI / 2} t={t} />, <Sconce key={'sr' + z} p={[x1 - 0.1, 2.2, z + (z > 5 ? 0 : 1.2)]} ry={-Math.PI / 2} t={t} />])}
      <Torchere p={[-1.55, 0.42, -11.4]} t={t} /><Torchere p={[1.75, 0.42, -11.0]} h={1.2} t={t} />
      <Torchere p={[-1.3, 0, -9.9]} h={1.1} t={t} /><Torchere p={[1.3, 0, -9.9]} h={1.1} t={t} />
      {/* ---------- dressing along the aisles ---------- */}
      {[[-4.8, -10.4], [4.8, -10.4], [-4.9, -3.6], [4.9, -3.6], [-4.9, 3.6], [4.9, 3.6]].map(([x, z], i) => <OrangeTree key={'ot' + i} p={[x, 0, z]} box={i % 2 === 1} seed={i} />)}
      <OrangeTree p={[-2.4, 0.42, -12.8]} s={0.9} seed={8} /><OrangeTree p={[2.4, 0.42, -12.8]} s={0.9} box seed={9} />
      {[[-5.2, -7.2], [5.2, -7.2], [-5.2, 0.6], [5.2, 0.6]].map(([x, z], i) => <Armour key={'ar' + i} p={[x, 0, z]} ry={x < 0 ? Math.PI / 2 : -Math.PI / 2} />)}
      <Sideboard p={[-5.55, 0, 5.4]} ry={Math.PI / 2} t={t} />
      {table && <BanquetTable p={A.table} t={t} />}
      {/* stools / benches for the courtier lanes */}
      {[-1, 1].map((sd) => [-8.1, -5.1, -2.1].map((z) => <group key={sd + ':' + z} position={[sd * 3.25, 0, z]}>
        <M m={m.velvet} p={[0, 0.36, 0]} s={[0.4, 0.08, 1.0]} /><M m={m.gold} p={[0, 0.3, 0]} s={[0.42, 0.04, 1.02]} sh={false} />
        {[-0.42, 0.42].map((zz) => [-0.15, 0.15].map((xx) => <M key={zz + ':' + xx} m={m.gold} p={[xx, 0.15, zz]} s={[0.04, 0.3, 0.04]} />))}<Contact r={0.55} /></group>))}
      {/* ---------- story props ---------- */}
      {anvil && <Anvil p={anvilAt} crack={anvilCrack} split={anvilSplit} chips={anvilChips} block={anvilBlock} />}
      {sledge && <Hammer p={[anvilAt[0] - 0.25, 0.012, anvilAt[2] + 0.35]} r={[Math.PI / 2, 0, Math.PI / 2 + 0.4]} kind="sledge" />}
      {test && <>
        <Pedestal p={A.pedestal} />{cushionOnPedestal && <Cushion p={[A.pedestal[0], PEDESTAL_TOP, A.pedestal[2]]} black s={0.5} ry={0.4} />}
        <Throne p={A.kingChair} ry={0.75} scale={0.72} />
        <group position={A.kingTable}><M g={G.cyl} m={m.walnut} p={[0, 0.5, 0]} s={[0.3, 0.04, 0.3]} /><Tb a={[0, 0, 0]} b={[0, 0.5, 0]} r={0.035} m={m.gold} /><M g={G.cyl} m={m.gold} p={[0, 0.02, 0]} s={[0.18, 0.04, 0.18]} />
          <DelftBowl p={[0, 0.52, 0]} t={tadpoleT} /><Goblet p={[0.18, 0.52, 0.1]} /><Contact r={0.3} /></group>
      </>}
      {yardRod && <YardRod a={A.yardRod[0]} b={A.yardRod[1]} />}
      {later && <><RoyalSocietyCrate p={[2.6, 0, 3.0]} ry={-0.5} /><RoyalSocietyCrate p={[2.4, 0, 2.3]} ry={-0.2} s={0.8} /></>}
      {/* ---------- light: sun shafts through the right windows + a warm fill so the hall never goes murky ---------- */}
      {shafts && winZ.map((z) => { const s = shaftL(z); return <Shaft key={'sh' + z} from={s.from} to={s.to} w={ww * 0.9} op={0.3 * (1 - dk)} c={dk > 0.3 ? '#ffb070' : '#ffe2b0'} />; })}
      {lights && <><hemisphereLight args={[dk > 0.5 ? '#7080d0' : '#ffe6c8', '#6b5fb0', 0.55]} />{dk > 0 && <pointLight position={[3, 2.2, -1]} intensity={6 * dk} distance={7} color="#ffb35c" />}<Spot p={[0, 5.6, -7]} at={[0, 0.8, -12.4]} /></>}
    </group>
  </Ink>;
};
