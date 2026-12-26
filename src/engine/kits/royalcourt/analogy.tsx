// KIT royalcourt: the balloon analogy ("You can punch it all day. One pin, and it's gone.").
//  - <FoolsBladder>: the jester's pig-bladder balloon on a fool's stick (period-correct), dents under a punch and springs back, pops on a pin
//  - <Balloon>: the same skin as a free balloon; <Fist> (lace cuff, velvet sleeve); <Hatpin>
//  - <AnalogyStage>: clean studio backdrop at RC_ANCHORS.balloon with an automatic punch-punch-pin gag (balloonGag)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {rcToon, rcGlowMat, Ink, M, Tb, G, Glow, rng, cl, sm} from './mats';
import {paintBackdrop, paintBladder} from './paint';
import {rcM, Contact} from './props';
import {RC_ANCHORS as A} from './anchors';
import {Mitten} from './hands';

let _a: ReturnType<typeof mkA> | null = null;
const mkA = () => ({
  skin: rcToon({color: '#e8b8a0', ink: '#5a2a2a'}), skinR: rcToon({color: '#d8423a', ink: '#4a0a0a', side: THREE.DoubleSide}), skinB: rcToon({map: paintBladder(), color: '#ffffff', emissive: '#5a4038', ink: '#7a4a44', side: THREE.DoubleSide}), vein: rcToon({color: '#d88a80', ink: '#5a2a2a'}), gloss: rcGlowMat('#ffffff', 1.1), string: rcToon({color: '#e8dcc0', ink: '#4a3a20'}),
  hand: rcToon({color: '#f2d6bd', ink: '#4a2a2a'}), lace: rcToon({color: '#fbf6ee', ink: '#5a5060'}), sleeve: rcToon({color: '#b3202e', ink: '#3e0612'}),
  motleyR: rcToon({color: '#d0302e', ink: '#3e0612'}), motleyY: rcToon({color: '#f2c03a', ink: '#5a3a08'}), motleyG: rcToon({color: '#2f8a4a', ink: '#0a2a14'}),
  bd: (() => { const m = new THREE.MeshBasicMaterial({map: paintBackdrop(), toneMapped: true}); m.userData.noInk = true; return m; })(),
  floor: rcToon({color: '#f0d2a8', ink: '#6a4a3a'}), puff: rcToon({color: '#fff4e6', ink: '#7a6060'}),
});
const AM = () => (_a ??= mkA());

/** spring-back wobble after a dent is released (s since release) */
export const springBack = (u: number) => (u < 0 ? 0 : Math.exp(-u * 6) * Math.cos(u * 26));
/** the balloon skin. r = radius; dent 0..1 = depth of the punch dent (fraction of r) at direction dir (local, default from -x);
 *  wob = s since release (wobble), pop = s since popped (-1 = whole). bladder = pale pig-bladder tint instead of red rubber */
export const Balloon: React.FC<{p: V3; r?: number; dent?: number; dir?: V3; wob?: number; pop?: number; bladder?: boolean; string?: boolean}> = ({p, r = 0.42, dent = 0, dir = [-1, 0, 0], wob = -1, pop = -1, bladder = false, string = true}) => {
  const a = AM(), mat = bladder ? a.skinB : a.skinR;
  const geo = useMemo(() => { const g = new THREE.SphereGeometry(1, 48, 32); g.userData.smooth = true; g.userData.base = (g.attributes.position.array as Float32Array).slice(); return g; }, []);
  const d = new THREE.Vector3(...dir).normalize(), base = geo.userData.base as Float32Array, pos = geo.attributes.position as THREE.BufferAttribute, w = springBack(wob);
  const depth = dent * 0.75 + (wob >= 0 ? -w * 0.1 : 0), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]); const c = v.dot(d), f = Math.pow(sm(0.7, 1.0, c), 1.5);
    const bulge = 1 + depth * 0.18 * (1 - Math.abs(c));   // volume pushed to the sides
    v.multiplyScalar(bulge).addScaledVector(d, -depth * f); const sq = depth * 0.45, ax = v.dot(d); v.addScaledVector(d, -ax * sq * 0.5).multiplyScalar(1).add(new THREE.Vector3()); const perp = v.clone().addScaledVector(d, -v.dot(d)).multiplyScalar(sq * 0.28); v.add(perp);
    if (bladder) { const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2], lump = 1 + 0.05 * Math.sin(bx * 3 + 1) * Math.sin(by * 2.5 + 0.4) + 0.04 * Math.sin(bz * 4 + by * 2) - 0.07 * Math.max(0, by - 0.6); v.multiplyScalar(lump); v.y *= by < 0 ? 1.08 : 0.97; }
    pos.setXYZ(i, v.x, v.y * (bladder ? 1.0 : 1.1), v.z); }
  pos.needsUpdate = true; geo.computeVertexNormals(); if (geo.getAttribute('smoothN')) geo.setAttribute('smoothN', geo.getAttribute('normal'));
  if (pop >= 0) return <group position={p}><BalloonBurst r={r} t={pop} mat={mat} /></group>;
  return <group position={p}>
    <mesh geometry={geo} material={mat} scale={r} castShadow />
    <mesh geometry={G.sph} material={a.gloss} position={[-r * 0.38, r * 0.5, r * 0.72]} scale={[r * 0.2, r * 0.1, r * 0.05]} rotation={[0, 0, 0.7]} userData={{noInk: true}} />
    <mesh geometry={G.sph} material={a.gloss} position={[-r * 0.12, r * 0.74, r * 0.6]} scale={[r * 0.07, r * 0.05, r * 0.03]} userData={{noInk: true}} />
    <mesh geometry={G.sph} material={a.gloss} position={[r * 0.55, -r * 0.45, r * 0.6]} scale={[r * 0.1, r * 0.04, r * 0.03]} rotation={[0, 0, -0.7]} userData={{noInk: true}} />
    <M g={G.cone} m={mat} p={[0, -r * (bladder ? 1.0 : 1.1) - 0.02, 0]} s={[r * 0.18, r * 0.2, r * 0.18]} r={[Math.PI, 0, 0]} />
    {[0, 1, 2].map((i) => <mesh key={'w' + i} geometry={G.torus} material={a.string} position={[0, -r * (bladder ? 1.0 : 1.1) - r * 0.08 - i * r * 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[r * 0.07, r * 0.07, 0.5]} />)}
    {[-1, 1].map((sd) => <Tb key={'e' + sd} a={[0, -r * 1.12, 0]} b={[sd * r * 0.3, -r * 1.55, r * 0.1]} r={r * 0.012} m={a.string} sh={false} />)}
    {string && !bladder && <Tb a={[0, -r * 1.1 - 0.05, 0]} b={[0.05, -r * 1.1 - 0.9, 0.02]} r={0.003} m={rcM().cream} sh={false} />}
  </group>;
};
/** rubber shards + pop puff ring. t = s since the pin went in */
const BalloonBurst: React.FC<{r: number; t: number; mat: THREE.Material}> = ({r, t, mat}) => {
  const a = AM(), shards = useMemo(() => { const rr = rng(41); return Array.from({length: 16}, () => { const th = rr() * 6.28, ph = 0.4 + rr() * 2.3; return {th, ph, g: new THREE.SphereGeometry(1, 6, 4, th, 0.5 + rr() * 0.4, ph, 0.4 + rr() * 0.4), sp: 1.5 + rr() * 2.5, spin: (rr() - 0.5) * 20}; }); }, []);
  const k = 1 - Math.exp(-t * 6), out: React.ReactNode[] = [];
  shards.forEach((s, i) => { const dir = new THREE.Vector3(Math.sin(s.ph) * Math.cos(s.th), Math.cos(s.ph), Math.sin(s.ph) * Math.sin(s.th)), q = dir.multiplyScalar(r * (1 + k * s.sp));
    if (t < 1.6) out.push(<mesh key={i} geometry={s.g} material={mat} position={[q.x - dir.x * r, q.y - 2 * t * t, q.z - dir.z * r]} scale={r * (1 - 0.5 * k)} rotation={[s.spin * t, s.spin * t * 0.5, 0]} />); });
  const fl = Math.max(0, 1 - t / 0.15);
  return <group>{out}
    {t < 0.6 && <mesh geometry={G.torus} material={a.puff} rotation={[0, 0, 0]} scale={[r * (1 + t * 4), r * (1 + t * 4), 0.4 * (1 - t / 0.6)]} />}
    {fl > 0 && <><Glow p={[0, 0, 0]} s={r * 4 * fl} kind="star" /><Glow p={[0, 0, 0]} s={r * 5} kind="glowW" op={fl} /></>}
    {Array.from({length: 8}, (_, i) => { const ang = (i / 8) * 6.28, d = r * (1.2 + t * 3); return t < 0.35 ? <Tb key={'l' + i} a={[Math.cos(ang) * d, Math.sin(ang) * d, 0]} b={[Math.cos(ang) * (d + r * 0.4), Math.sin(ang) * (d + r * 0.4), 0]} r={0.006} m={rcGlowMat('#ffffff', 1)} sh={false} /> : null; })}
  </group>;
};
/** the jester's fool's bladder: inflated pig bladder tied to a carved stick with ribbons and bells. origin = grip, stick along +y.
 *  dent / wob / pop as <Balloon>; dir = punch direction in the stick's local frame */
export const FoolsBladder: React.FC<{p?: V3; r?: V3; dent?: number; dir?: V3; wob?: number; pop?: number; t?: number; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], dent = 0, dir, wob = -1, pop = -1, t = 0, s = 1}) => {
  const a = AM(), m = rcM(), bR = 0.17, top = 0.5;
  return <group position={p} rotation={r} scale={s}>
    <Tb a={[0, -0.12, 0]} b={[0, top, 0]} r={0.011} m={m.woodL} />
    {[0.0, 0.12, 0.24].map((y, i) => <M key={y} g={G.cyl} m={[a.motleyR, a.motleyY, a.motleyG][i]} p={[0, y, 0]} s={[0.014, 0.05, 0.014]} sh={false} />)}
    <M g={G.sph} m={m.woodL} p={[0, top - 0.02, 0]} s={[0.03, 0.035, 0.03]} />
    {/* ribbons + bells at the tie */}
    {[[-1, a.motleyR], [1, a.motleyY], [0, a.motleyG]].map(([sd, mt], i) => <group key={i}><Tb a={[0, top, 0]} b={[(sd as number) * 0.06 + Math.sin(t * 3 + i) * 0.01, top - 0.16, 0.02 * i]} r={0.006} m={mt as THREE.Material} sh={false} />
      <M g={G.sph} m={m.gold} p={[(sd as number) * 0.06 + Math.sin(t * 3 + i) * 0.01, top - 0.17, 0.02 * i]} s={0.016} /></group>)}
    <mesh geometry={G.torus} material={a.motleyR} position={[0, top + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.025, 0.025, 0.4]} />
    <Balloon p={[0, top + 0.02 + bR * 1.0, 0]} r={bR} dent={dent} dir={dir} wob={wob} pop={pop} bladder string={false} />
  </group>;
};
/** a cartoon fist (punches toward +x). origin = knuckles centre */
export const Fist: React.FC<{p: V3; r?: V3; s?: number; sleeve?: THREE.Material}> = ({p, r = [0, 0, 0], s = 1, sleeve}) => {
  const a = AM();
  return <group position={p} rotation={r} scale={s}>
    <M g={G.sph} m={a.hand} p={[-0.06, 0, 0]} s={[0.09, 0.08, 0.075]} />
    {[0.045, 0.015, -0.015, -0.045].map((y, i) => <M key={y} g={G.sph} m={a.hand} p={[0.01, y * 1.05, 0.01]} s={[0.032, 0.022, 0.034 - i * 0.002]} />)}
    <M g={G.sph} m={a.hand} p={[-0.02, -0.05, 0.05]} s={[0.04, 0.022, 0.022]} r={[0, 0.4, -0.3]} />
    <Tb a={[-0.12, 0, 0]} b={[-0.6, -0.04, 0]} r={0.06} m={sleeve ?? a.sleeve} />
    <mesh geometry={G.torus} material={a.lace} position={[-0.14, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.075, 0.075, 0.6]} />
  </group>;
};
/** hatpin: pearl head, long steel shank, sharp tip toward +x. origin = tip */
export const Hatpin: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 1}) => {
  const m = rcM();
  return <group position={p} rotation={r} scale={s}>
    <Tb a={[-0.02, 0, 0]} b={[-0.22, 0, 0]} r={0.0025} m={m.steel} />
    <M g={G.cone} m={m.steel} p={[-0.01, 0, 0]} s={[0.0025, 0.02, 0.0025]} r={[0, 0, -Math.PI / 2]} />
    <M g={G.sph} m={m.pearl} p={[-0.23, 0, 0]} s={0.014} /><M g={G.sph} m={m.ruby} p={[-0.245, 0, 0]} s={0.007} />
    <Glow p={[0, 0, 0]} s={0.04} kind="star" />
  </group>;
};
/** punch-punch-punch-pin timing used by AnalogyStage (also handy for the hall window-bay version). t = seconds */
export function balloonGag(t: number, hits = [0.6, 1.4, 2.1], pinAt = 3.2) {
  let dent = 0, wob = -1, fistX = 0;
  for (const h of hits) { const u = t - h; if (u > -0.25 && u < 0) { fistX = sm(-0.25, 0, u); dent = 0; } if (u >= 0 && u < 0.12) { fistX = 1; dent = sm(0, 0.08, u) * 0.9; } if (u >= 0.12) { wob = u - 0.12; fistX = Math.max(0, 1 - (u - 0.12) / 0.2); } }
  const pinX = sm(pinAt - 0.4, pinAt, t), pop = t >= pinAt ? t - pinAt : -1;
  return {dent, wob, fistX, pinX, pop};
}
/** clean analogy stage: backdrop + soft floor; the jester's fool's bladder (held by a jester-cuff mitten) punched by the duke's mitten fist,
 *  then a hatpin. t drives balloonGag; or pass explicit values. bladder centre = RC_ANCHORS.balloon */
export const AnalogyStage: React.FC<{t?: number; manual?: {dent: number; wob: number; fistX: number; pinX: number; pop: number}}> = ({t = 0, manual}) => {
  const a = AM(), g = manual ?? balloonGag(t), B = A.balloon, R = 0.17, grip: V3 = [B[0], B[1] - 0.52 - R, B[2]];
  return <Ink>
    <group>
      <M g={G.plane} m={a.bd} p={[B[0], 2.0, B[2] - 2.5]} s={[9, 6, 1]} sh={false} rc={false} />
      <M g={G.plane} m={a.floor} p={[B[0], 0, B[2]]} s={[9, 6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <FoolsBladder p={grip} dent={g.dent} wob={g.wob} pop={g.pop} t={t} />
      <Mitten kind="fist" owner="jester" p={[grip[0] + 0.03, grip[1] + 0.12, grip[2] + 0.03]} r={[0, 0, Math.PI / 2]} s={1.1} />
      <Mitten kind="fist" owner="duke" p={[B[0] - R * (1 - 0.75 * g.dent) - 0.005 - 0.5 * (1 - g.fistX), B[1], B[2]]} s={1.6} />
      {g.pinX > 0 && g.pop < 0.5 && <Hatpin p={[B[0] + R * 1.05 + 0.3 * (1 - g.pinX), B[1] + 0.04, B[2] + 0.03]} r={[0, Math.PI, 0]} />}
      <Contact p={[B[0], 0, B[2]]} r={0.3} />
      <hemisphereLight args={['#fff2dc', '#7a6ab0', 0.5]} />
    </group>
  </Ink>;
};

