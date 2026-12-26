import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, seq, type PersonP} from './chars/rig';

export const FPS = 30;
export const DUR = 66.6;
export const TOTAL = Math.round(FPS * DUR);

// ---------- helpers ----------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeIO = (u: number) => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

type V3 = [number, number, number];
const B: React.FC<{p: V3; s: V3; c: string; r?: V3; e?: number; o?: number; rough?: number}> = ({p, s, c, r, e = 0, o = 1, rough = 0.92}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} emissive={c} emissiveIntensity={e} transparent={o < 1} opacity={o} />
  </mesh>
);
const CY: React.FC<{p: V3; rt: number; rb: number; h: number; c: string; r?: V3; e?: number; o?: number}> = ({p, rt, rb, h, c, r, e = 0, o = 1}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[rt, rb, h, 20]} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={c} emissiveIntensity={e} transparent={o < 1} opacity={o} />
  </mesh>
);
const SP: React.FC<{p: V3; r: number; c: string; e?: number; o?: number; sc?: V3}> = ({p, r, c, e = 0, o = 1, sc}) => (
  <mesh position={p} scale={sc} castShadow>
    <sphereGeometry args={[r, 24, 18]} />
    <meshStandardMaterial color={c} roughness={0.85} emissive={c} emissiveIntensity={e} transparent={o < 1} opacity={o} />
  </mesh>
);
// limb: capsule-ish cylinder between two points (mostly XY plane)
const Limb: React.FC<{a: V3; b: V3; r: number; c: string; e?: number}> = ({a, b, r, c, e = 0}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  return (
    <group>
      <mesh position={mid} quaternion={quat} castShadow>
        <cylinderGeometry args={[r, r * 0.88, len, 14]} />
        <meshStandardMaterial color={c} roughness={0.8} emissive={c} emissiveIntensity={e} />
      </mesh>
      <SP p={a} r={r} c={c} e={e} /><SP p={b} r={r * 0.92} c={c} e={e} />
    </group>
  );
};

// ---------- figure ----------
type Pose = {hip: V3; sho: V3; head: V3; elL: V3; haL: V3; elR: V3; haR: V3; knL: V3; ftL: V3; knR: V3; ftR: V3};
const mixPose = (A: Pose, Bq: Pose, u: number): Pose => {
  const m = (a: V3, b: V3): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  return {hip: m(A.hip, Bq.hip), sho: m(A.sho, Bq.sho), head: m(A.head, Bq.head), elL: m(A.elL, Bq.elL), haL: m(A.haL, Bq.haL), elR: m(A.elR, Bq.elR), haR: m(A.haR, Bq.haR), knL: m(A.knL, Bq.knL), ftL: m(A.ftL, Bq.ftL), knR: m(A.knR, Bq.knR), ftR: m(A.ftR, Bq.ftR)};
};
// poses are relative to root (floor under hip x), facing +x mostly; z: L limbs slightly front
const P = {
  sit: {hip: [0, 1.18, 0], sho: [0.06, 2.02, 0], head: [0.10, 2.52, 0], elL: [0.34, 1.55, 0.16], haL: [0.62, 1.16, 0.20], elR: [0.30, 1.52, -0.16], haR: [0.58, 1.14, -0.20], knL: [0.66, 1.12, 0.17], ftL: [0.68, 0.06, 0.19], knR: [0.60, 1.10, -0.17], ftR: [0.60, 0.06, -0.19]} as Pose,
  sitBow: {hip: [0, 1.18, 0], sho: [0.30, 1.86, 0], head: [0.52, 2.24, 0], elL: [0.52, 1.42, 0.16], haL: [0.66, 1.08, 0.20], elR: [0.48, 1.40, -0.16], haR: [0.62, 1.06, -0.20], knL: [0.66, 1.12, 0.17], ftL: [0.68, 0.06, 0.19], knR: [0.60, 1.10, -0.17], ftR: [0.60, 0.06, -0.19]} as Pose,
  sitPhone: {hip: [0, 1.18, 0], sho: [0.10, 2.00, 0], head: [0.20, 2.46, 0], elL: [0.36, 1.52, 0.14], haL: [0.58, 1.72, 0.10], elR: [0.34, 1.50, -0.14], haR: [0.56, 1.70, -0.08], knL: [0.66, 1.12, 0.17], ftL: [0.68, 0.06, 0.19], knR: [0.60, 1.10, -0.17], ftR: [0.60, 0.06, -0.19]} as Pose,
  stand: {hip: [0, 1.42, 0], sho: [0.02, 2.30, 0], head: [0.04, 2.82, 0], elL: [0.14, 1.86, 0.20], haL: [0.20, 1.44, 0.24], elR: [-0.10, 1.86, -0.20], haR: [-0.14, 1.44, -0.24], knL: [0.10, 0.76, 0.14], ftL: [0.16, 0.06, 0.16], knR: [-0.10, 0.76, -0.14], ftR: [-0.16, 0.06, -0.16]} as Pose,
  standGive: {hip: [0, 1.42, 0], sho: [0.10, 2.28, 0], head: [0.14, 2.78, 0], elL: [0.48, 2.02, 0.12], haL: [0.92, 2.02, 0.08], elR: [-0.08, 1.86, -0.20], haR: [-0.10, 1.46, -0.24], knL: [0.12, 0.76, 0.14], ftL: [0.20, 0.06, 0.16], knR: [-0.12, 0.76, -0.14], ftR: [-0.18, 0.06, -0.16]} as Pose,
  standReceive: {hip: [0, 1.42, 0], sho: [-0.04, 2.30, 0], head: [-0.02, 2.82, 0], elL: [-0.42, 1.94, 0.14], haL: [-0.80, 2.00, 0.10], elR: [-0.40, 1.90, -0.14], haR: [-0.76, 1.94, -0.10], knL: [0.10, 0.76, 0.14], ftL: [0.16, 0.06, 0.16], knR: [-0.10, 0.76, -0.14], ftR: [-0.16, 0.06, -0.16]} as Pose,
  sitHold: {hip: [0, 1.14, 0], sho: [-0.16, 1.98, 0], head: [-0.22, 2.48, 0], elL: [-0.52, 1.58, 0.14], haL: [-0.98, 1.52, 0.10], elR: [0.16, 1.54, -0.18], haR: [0.34, 1.18, -0.20], knL: [-0.52, 1.08, 0.17], ftL: [-0.56, 0.06, 0.19], knR: [-0.46, 1.06, -0.17], ftR: [-0.48, 0.06, -0.19]} as Pose,
  sitCalm: {hip: [0, 1.14, 0], sho: [-0.06, 2.00, 0], head: [-0.08, 2.50, 0], elL: [-0.48, 1.62, 0.14], haL: [-0.92, 1.78, 0.10], elR: [0.20, 1.56, -0.18], haR: [0.36, 1.20, -0.20], knL: [-0.52, 1.08, 0.17], ftL: [-0.56, 0.06, 0.19], knR: [-0.46, 1.06, -0.17], ftR: [-0.48, 0.06, -0.19]} as Pose,
};

const Figure: React.FC<{pose: Pose; x: number; z?: number; s?: number; body: string; shirt?: string; glow?: number; face?: number; hair?: string; flip?: boolean}> = ({pose, x, z = 0, s = 1, body, shirt, glow = 0, face = 1, hair, flip}) => {
  const f = flip ? -1 : 1;
  const q = (v: V3): V3 => [x + v[0] * s * f, v[1] * s, z + v[2] * s];
  const head = q(pose.head);
  const e = glow;
  return (
    <group>
      {glow > 0 && <SP p={[x + pose.sho[0] * s * f, 1.95 * s, z - 0.25]} r={1.55 * s} c="#fff3d6" e={0.5} o={0.045} sc={[1, 1.25, 0.4]} />}
      <Limb a={q(pose.hip)} b={q(pose.knL)} r={0.085 * s} c={body} e={e} />
      <Limb a={q(pose.knL)} b={q(pose.ftL)} r={0.075 * s} c={body} e={e} />
      <Limb a={q(pose.hip)} b={q(pose.knR)} r={0.085 * s} c={body} e={e} />
      <Limb a={q(pose.knR)} b={q(pose.ftR)} r={0.075 * s} c={body} e={e} />
      <Limb a={q(pose.hip)} b={q(pose.sho)} r={0.19 * s} c={shirt ?? body} e={e} />
      <Limb a={q(pose.sho)} b={q(pose.elR)} r={0.07 * s} c={body} e={e} />
      <Limb a={q(pose.elR)} b={q(pose.haR)} r={0.062 * s} c={body} e={e} />
      <Limb a={q(pose.sho)} b={q(pose.elL)} r={0.07 * s} c={body} e={e} />
      <Limb a={q(pose.elL)} b={q(pose.haL)} r={0.062 * s} c={body} e={e} />
      <SP p={head} r={0.335 * s} c={body} e={e} sc={[0.92, 1.05, 0.92]} />
      {hair && <SP p={[head[0] - 0.06 * s * face, head[1] + 0.10 * s, head[2] - 0.05]} r={0.34 * s} c={hair} sc={[0.95, 0.95, 0.95]} />}
      {hair && <SP p={head} r={0.325 * s} c={body} e={e} sc={[0.92, 1.05, 0.92]} />}
      {/* face: dot eyes + small mouth, toward camera + facing dir */}
      <SP p={[head[0] + 0.10 * s * face, head[1] + 0.04 * s, head[2] + 0.29 * s]} r={0.032 * s} c="#1c1a18" />
      <SP p={[head[0] - 0.11 * s * face, head[1] + 0.04 * s, head[2] + 0.27 * s]} r={0.032 * s} c="#1c1a18" />
      <mesh position={[head[0] + 0.01 * s * face, head[1] - 0.13 * s, head[2] + 0.30 * s]} rotation={[0.25, 0, Math.PI]}>
        <torusGeometry args={[0.055 * s, 0.014 * s, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#1c1a18" roughness={0.8} />
      </mesh>
      {glow > 0 && <pointLight position={[head[0], head[1] + 0.2, head[2] + 0.7]} intensity={2.2} distance={4.5} color="#ffe9c4" />}
    </group>
  );
};

let FRAME = 0;

// ---------- hero: rig karakter penangkal petir (youngman engine studio) ----------
const CAMV = new THREE.Vector3(0, 1.25, 5.4);
const Rig: React.FC<{x: number; y?: number; z?: number; s?: number; c: Partial<PersonP>}> = ({x, y = 0, z = 0, s = 2.05, c}) => (
  <group position={[x, y, z]} scale={[s, s, s]}>
    <Character c={{who: 'youngman', p: [0, 0, 0], hat: 'none', seed: 7, ...c} as PersonP} f={FRAME} cam={CAMV} />
  </group>
);
const Hero = Rig;

// ---------- set pieces ----------
const WindowNight: React.FC<{x: number; y: number; w: number; h: number; z?: number; curtain?: string}> = ({x, y, w, h, z = -1.55, curtain = '#6e2f2a'}) => (
  <group>
    <B p={[x, y, z]} s={[w + 0.16, h + 0.16, 0.1]} c="#3a2c20" />
    <B p={[x, y, z + 0.04]} s={[w, h, 0.06]} c="#16233f" e={0.25} />
    <SP p={[x + w * 0.28, y + h * 0.28, z + 0.09]} r={0.13} c="#f5ead0" e={0.9} />
    {[[ -0.32, 0.3], [-0.1, 0.12], [0.05, 0.36], [-0.38, -0.05], [0.36, -0.12], [-0.18, -0.3], [0.15, -0.28]].map(([dx, dy], i) => (
      <SP key={i} p={[x + dx * w, y + dy * h, z + 0.09]} r={0.022} c="#dfe8ff" e={1} />
    ))}
    <B p={[x, y, z + 0.09]} s={[0.05, h, 0.04]} c="#3a2c20" />
    <B p={[x, y, z + 0.09]} s={[w, 0.05, 0.04]} c="#3a2c20" />
    <B p={[x - w / 2 - 0.14, y + 0.05, z + 0.14]} s={[0.30, h + 0.35, 0.10]} c={curtain} />
    <B p={[x + w / 2 + 0.14, y + 0.05, z + 0.14]} s={[0.30, h + 0.35, 0.10]} c={curtain} />
    <CY p={[x, y + h / 2 + 0.28, z + 0.16]} rt={0.03} rb={0.03} h={w + 0.8} c="#8a6a3c" r={[0, 0, Math.PI / 2]} />
    <B p={[x, y - h / 2 - 0.10, z + 0.12]} s={[w + 0.4, 0.08, 0.22]} c="#4a3826" />
  </group>
);
const HangLamp: React.FC<{x: number; y?: number; z?: number; t: number}> = ({x, y = 4.35, z = -0.2, t}) => {
  const sway = Math.sin(t * 0.7) * 0.03;
  return (
    <group position={[x, y, z]} rotation={[0, 0, sway]}>
      <CY p={[0, 0.55, 0]} rt={0.015} rb={0.015} h={1.1} c="#2a2118" />
      <CY p={[0, -0.05, 0]} rt={0.10} rb={0.42} h={0.42} c="#7a4a22" e={0.15} />
      <SP p={[0, -0.28, 0]} r={0.13} c="#ffd98f" e={2.2} />
      <SP p={[0, -0.28, 0]} r={0.7} c="#ffca7a" e={0.6} o={0.08} />
      <mesh position={[0, -1.35, 0]}>
        <coneGeometry args={[1.55, 2.3, 24, 1, true]} />
        <meshBasicMaterial color="#ffbe6e" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <pointLight position={[0, -0.4, 0.3]} intensity={26} distance={11} decay={1.8} color="#ffb45e" />
    </group>
  );
};
const Books: React.FC<{x: number; y: number; z: number; n?: number}> = ({x, y, z, n = 7}) => {
  const cols = ['#8c3b2e', '#2e5a6e', '#c8a24a', '#4a6e3a', '#6e3a5a', '#a85a2e', '#3a4a7a', '#7a2e2e'];
  return <group>{Array.from({length: n}).map((_, i) => (
    <B key={i} p={[x + i * 0.17, y + 0.24 + (i % 3) * 0.02, z]} s={[0.13, 0.48 + (i % 3) * 0.05, 0.3]} c={cols[i % cols.length]} />
  ))}</group>;
};
const RoomShell: React.FC<{wall: string; wallLow: string; floor: string}> = ({wall, wallLow, floor}) => (
  <group>
    <B p={[0, 2.7, -1.75]} s={[12.5, 5.6, 0.2]} c={wall} />
    <B p={[0, 0.85, -1.62]} s={[12.5, 1.7, 0.08]} c={wallLow} />
    <B p={[0, 1.72, -1.60]} s={[12.5, 0.07, 0.08]} c="#000000" o={0.25} />
    <B p={[0, -0.06, 0.9]} s={[12.5, 0.12, 5.6]} c={floor} />
    {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((x) => <B key={x} p={[x, 0.005, 0.9]} s={[0.045, 0.02, 5.4]} c="#000000" o={0.28} />)}
    <B p={[0, 5.15, -1.2]} s={[12.5, 0.9, 1.4]} c="#000000" o={0.35} />
  </group>
);
const Chair: React.FC<{x: number; z?: number; c?: string; flip?: boolean}> = ({x, z = 0, c = '#5a3d24', flip}) => (
  <group position={[x, 0, z]} scale={[flip ? -1 : 1, 1, 1]}>
    <B p={[0, 1.06, 0]} s={[0.95, 0.09, 0.85]} c={c} />
    <B p={[-0.42, 1.75, 0]} s={[0.09, 1.45, 0.8]} c={c} />
    <B p={[-0.42, 2.02, 0]} s={[0.07, 0.5, 0.62]} c="#000000" o={0.22} />
    {[[-0.38, -0.34], [0.38, -0.34], [-0.38, 0.34], [0.38, 0.34]].map(([dx, dz], i) => <CY key={i} p={[dx, 0.52, dz]} rt={0.045} rb={0.04} h={1.04} c={c} />)}
  </group>
);

// ---------- scenes ----------
const Scene1: React.FC<{t: number}> = ({t}) => {
  const bow = easeIO(sm(3.2, 6.4, t)) * 0.85 + Math.sin(t * 0.9) * 0.03;
  const pose = mixPose(P.sit, P.sitBow, bow);
  const breathe = Math.sin(t * 1.5) * 0.018;
  pose.sho = [pose.sho[0], pose.sho[1] + breathe, pose.sho[2]];
  pose.head = [pose.head[0], pose.head[1] + breathe * 1.4, pose.head[2]];
  const famSway = Math.sin(t * 0.8 + 2) * 0.02;
  return (
    <group>
      <RoomShell wall="#4a3220" wallLow="#3a2818" floor="#2e2013" />
      <WindowNight x={-3.6} y={3.15} w={1.7} h={1.9} />
      {/* picture frames + shelf */}
      <B p={[-0.9, 3.55, -1.58]} s={[0.85, 1.05, 0.07]} c="#6e4a26" />
      <B p={[-0.9, 3.55, -1.53]} s={[0.68, 0.88, 0.05]} c="#c9b18a" e={0.12} />
      <SP p={[-1.05, 3.72, -1.49]} r={0.11} c="#7a5a3a" /><SP p={[-0.76, 3.72, -1.49]} r={0.10} c="#5a6e7a" /><SP p={[-0.9, 3.42, -1.49]} r={0.09} c="#8c5a4a" />
      <B p={[0.55, 3.9, -1.55]} s={[1.7, 0.08, 0.42]} c="#5a3d24" />
      <Books x={-0.15} y={3.94} z={-1.55} n={6} />
      <CY p={[1.15, 4.14, -1.55]} rt={0.09} rb={0.13} h={0.34} c="#7a4a3a" />
      <SP p={[1.15, 4.42, -1.55]} r={0.17} c="#3f6034" sc={[1, 0.8, 1]} />
      {/* wardrobe right */}
      <B p={[4.55, 2.1, -1.25]} s={[1.7, 4.2, 0.85]} c="#4e3520" />
      <B p={[4.14, 2.1, -0.80]} s={[0.72, 3.8, 0.06]} c="#5d4026" />
      <B p={[4.96, 2.1, -0.80]} s={[0.72, 3.8, 0.06]} c="#5d4026" />
      <SP p={[4.42, 2.1, -0.74]} r={0.045} c="#c8a24a" e={0.3} /><SP p={[4.68, 2.1, -0.74]} r={0.045} c="#c8a24a" e={0.3} />
      {/* doorway with family silhouettes far */}
      <B p={[2.75, 2.05, -1.60]} s={[1.25, 4.1, 0.1]} c="#241708" />
      <B p={[2.75, 2.05, -1.54]} s={[1.05, 3.9, 0.06]} c="#5a4020" e={0.35} />
      {/* bed left-center, main sits on edge */}
      <B p={[-2.15, 0.52, -0.25]} s={[3.6, 0.55, 1.7]} c="#4a3421" />
      <B p={[-2.15, 0.92, -0.25]} s={[3.55, 0.34, 1.62]} c="#d8c9ae" />
      <B p={[-1.55, 0.98, -0.25]} s={[2.3, 0.30, 1.66]} c="#7a4a3a" />
      <B p={[-1.55, 1.06, -0.25]} s={[2.3, 0.14, 1.66]} c="#8c5a44" />
      <B p={[-3.55, 1.18, -0.25]} s={[0.85, 0.28, 1.15]} c="#efe4cc" r={[0, 0, 0.06]} />
      <B p={[-3.95, 1.25, -0.25]} s={[0.16, 2.5, 1.7]} c="#4a3421" />
      <B p={[-0.32, 0.85, -0.25]} s={[0.14, 1.7, 1.7]} c="#4a3421" />
      {/* rug */}
      <CY p={[-0.6, 0.02, 0.75]} rt={1.9} rb={1.9} h={0.035} c="#5c322a" />
      <CY p={[-0.6, 0.04, 0.75]} rt={1.45} rb={1.45} h={0.035} c="#684036" />
      {/* desk + lamp right of main */}
      <B p={[1.05, 1.28, -0.85]} s={[1.7, 0.09, 0.95]} c="#5d4026" />
      {[[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]].map(([dx, dz], i) => <B key={i} p={[1.05 + dx, 0.63, -0.85 + dz]} s={[0.09, 1.26, 0.09]} c="#4a3421" />)}
      <B p={[1.55, 0.95, -0.85]} s={[0.62, 0.6, 0.8]} c="#503822" />
      <SP p={[1.55, 1.05, -0.42]} r={0.04} c="#c8a24a" />
      <CY p={[0.55, 1.42, -1.0]} rt={0.16} rb={0.19} h={0.07} c="#33302c" />
      <CY p={[0.62, 1.78, -1.0]} rt={0.03} rb={0.03} h={0.75} c="#33302c" r={[0, 0, -0.35]} />
      <CY p={[0.82, 2.08, -1.0]} rt={0.10} rb={0.24} h={0.34} c="#b4762e" e={0.5} r={[0, 0, 0.5]} />
      <SP p={[0.88, 1.98, -0.95]} r={0.30} c="#ffca7a" e={0.7} o={0.20} />
      <pointLight position={[0.9, 2.0, -0.5]} intensity={9} distance={6} decay={1.8} color="#ffb45e" />
      <Books x={1.18} y={1.33} z={-1.05} n={3} />
      <B p={[1.05, 1.36, -0.62]} s={[0.55, 0.04, 0.4]} c="#e8ddc4" r={[0, 0.3, 0]} />
      <CY p={[0.42, 1.45, -0.58]} rt={0.09} rb={0.075} h={0.2} c="#a85a3a" />
      <HangLamp x={-0.7} t={t} />
      <Hero x={-1.40} y={0.28} z={0.78} c={{sit: true, view: 'side', dir: 1, ...seq(FRAME, [[0,'tired','tired'],[96,'slump','sad'],[190,'cheek','sad']]), gaze: [0.4, 0.4, 2]}} />
      {/* dust motes */}
      {Array.from({length: 14}).map((_, i) => (
        <SP key={i} p={[-3 + ((i * 0.83 + t * 0.05) % 6), 1.2 + ((i * 0.37) % 2.6) + Math.sin(t * 0.6 + i) * 0.08, 0.4]} r={0.018} c="#ffe2ae" e={1} o={0.5} />
      ))}
    </group>
  );
};

const Scene2: React.FC<{t: number}> = ({t}) => {
  const lt = t - 8.92;
  const give = easeIO(sm(1.9, 3.1, lt)) * (1 - easeIO(sm(4.6, 5.5, lt)) * 0.55);
  const pose = mixPose(P.sitPhone, P.standGive, give);
  // keep feet planted-ish while rising: blend hip already in poses
  const breathe = Math.sin(t * 1.5) * 0.015;
  pose.head = [pose.head[0], pose.head[1] + breathe, pose.head[2]];
  const recv = easeIO(sm(2.2, 3.2, lt));
  const sibPose = mixPose(P.stand, P.standReceive, recv);
  const sibBow = easeIO(sm(3.4, 4.2, lt)) * (1 - easeIO(sm(5.0, 5.7, lt)));
  sibPose.head = [sibPose.head[0] - sibBow * 0.14, sibPose.head[1] - sibBow * 0.16, sibPose.head[2]];
  sibPose.sho = [sibPose.sho[0] - sibBow * 0.08, sibPose.sho[1] - sibBow * 0.06, sibPose.sho[2]];
  const envX = lerp(-0.35, 1.02, easeIO(sm(2.6, 3.6, lt)));
  const envY = 1.78 + Math.sin(easeIO(sm(2.6, 3.6, lt)) * Math.PI) * 0.12;
  const phoneGlow = 1 - give;
  return (
    <group>
      <RoomShell wall="#3f3a2a" wallLow="#322e20" floor="#2a2416" />
      <WindowNight x={3.9} y={3.2} w={1.6} h={1.85} curtain="#3a4a3a" />
      {/* shelf + books left */}
      <B p={[-3.9, 3.55, -1.5]} s={[2.0, 0.09, 0.45]} c="#4e3a22" />
      <Books x={-4.75} y={3.60} z={-1.5} n={8} />
      <B p={[-3.9, 2.75, -1.5]} s={[2.0, 0.09, 0.45]} c="#4e3a22" />
      <Books x={-4.6} y={2.80} z={-1.5} n={5} />
      <B p={[-3.15, 3.02, -1.5]} s={[0.5, 0.42, 0.35]} c="#8c6a3a" />
      {/* wall clock + calendar */}
      <CY p={[0.4, 4.05, -1.58]} rt={0.34} rb={0.34} h={0.07} c="#e8ddc4" r={[Math.PI / 2, 0, 0]} />
      <CY p={[0.4, 4.05, -1.60]} rt={0.38} rb={0.38} h={0.05} c="#5a4026" r={[Math.PI / 2, 0, 0]} />
      <B p={[0.4, 4.16, -1.53]} s={[0.035, 0.24, 0.03]} c="#2a2118" r={[0, 0, -0.7]} />
      <B p={[0.48, 4.02, -1.53]} s={[0.035, 0.18, 0.03]} c="#2a2118" r={[0, 0, 1.9]} />
      <B p={[1.45, 3.85, -1.58]} s={[0.62, 0.85, 0.05]} c="#e8ddc4" />
      <B p={[1.45, 4.14, -1.55]} s={[0.62, 0.24, 0.04]} c="#a83a2e" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <B key={`${r}-${c}`} p={[1.27 + c * 0.12, 3.88 - r * 0.16, -1.55]} s={[0.07, 0.07, 0.03]} c="#b8a888" />))}
      {/* desk center-left */}
      <B p={[-1.35, 1.30, -0.55]} s={[2.5, 0.10, 1.15]} c="#5d4026" />
      {[[-1.12, -0.45], [1.12, -0.45], [-1.12, 0.45], [1.12, 0.45]].map(([dx, dz], i) => <B key={i} p={[-1.35 + dx, 0.64, -0.55 + dz]} s={[0.10, 1.28, 0.10]} c="#4a3421" />)}
      <Chair x={-2.05} z={0.10} />
      {/* laptop */}
      <B p={[-1.95, 1.38, -0.72]} s={[0.85, 0.05, 0.58]} c="#3a3f46" r={[0, 0.25, 0]} />
      <B p={[-2.08, 1.72, -0.92]} s={[0.85, 0.62, 0.05]} c="#2c3138" r={[-0.18, 0.25, 0]} />
      <B p={[-2.06, 1.72, -0.88]} s={[0.74, 0.5, 0.03]} c="#7fb2c9" e={0.55} r={[-0.18, 0.25, 0]} />
      {/* thin wallet open + few coins + bills */}
      <group position={[-0.55, 1.37, -0.28]} rotation={[0, -0.4, 0]}>
        <B p={[-0.19, 0.02, 0]} s={[0.38, 0.045, 0.5]} c="#4a2e1e" r={[0, 0, 0.10]} />
        <B p={[0.19, 0.02, 0]} s={[0.38, 0.045, 0.5]} c="#5a3826" r={[0, 0, -0.10]} />
        <B p={[0.19, 0.06, 0]} s={[0.30, 0.02, 0.4]} c="#cfe0c8" />
      </group>
      {[[-0.05, -0.05], [0.10, 0.08], [0.0, 0.16]].map(([dx, dz], i) => <CY key={i} p={[-0.35 + dx, 1.37, -0.15 + dz]} rt={0.065} rb={0.065} h={0.025} c="#d8b45a" e={0.35} />)}
      <B p={[-1.05, 1.37, -0.15]} s={[0.5, 0.03, 0.34]} c="#e8ddc4" r={[0, 0.5, 0]} />
      <CY p={[-2.55, 1.47, -0.35]} rt={0.10} rb={0.08} h={0.22} c="#7a8a99" />
      {/* plant + floor lamp */}
      <CY p={[-4.45, 0.35, -0.6]} rt={0.34} rb={0.26} h={0.7} c="#7a4a3a" />
      <CY p={[-4.45, 1.05, -0.6]} rt={0.04} rb={0.05} h={0.8} c="#3f6034" />
      <SP p={[-4.45, 1.75, -0.6]} r={0.5} c="#3f6034" sc={[1, 1.15, 1]} />
      <SP p={[-4.75, 1.45, -0.55]} r={0.34} c="#4a6e3e" /><SP p={[-4.15, 1.5, -0.65]} r={0.36} c="#35552c" />
      <HangLamp x={-0.4} t={t} />
      {/* rug */}
      <B p={[0.6, 0.025, 0.8]} s={[5.6, 0.04, 2.2]} c="#54452e" />
      <B p={[0.6, 0.045, 0.8]} s={[5.1, 0.03, 1.8]} c="#635334" />
      {/* sibling with backpack + book */}
      <B p={[2.04, 2.02, -0.02]} s={[0.36, 0.78, 0.5]} c="#35506e" />
      <B p={[2.04, 2.25, -0.02]} s={[0.38, 0.22, 0.52]} c="#8c6a3a" />
      <Rig x={1.62} z={0.12} s={1.95} c={{who: 'youngwoman', view: 'side', dir: -1, seed: 11, ...seq(FRAME - 268, [[0,'idle','neutral'],[66,'holdOut','worried'],[102,'bow','sad'],[152,'idle','calm']]), gaze: [-0.85, 1.2, 0.4]}} />
      {/* main */}
      <Hero x={lerp(-1.20, -0.85, give)} y={0} z={0.28} c={{sit: false, view: 'side', dir: 1, ...seq(FRAME - 268, [[0,'think','worried'],[57,'present','calm'],[138,'handOut','calm']]), gaze: [1.62, 1.1, 0.4]}} />
      {/* phone in hands early */}
      {phoneGlow > 0.05 && (
        <group position={[-0.58, 1.92, 0.38]} rotation={[-0.3, 0.2, 0]}>
          <B p={[0, 0, 0]} s={[0.30, 0.52, 0.05]} c="#22262c" />
          <B p={[0, 0, 0.035]} s={[0.25, 0.44, 0.02]} c="#bfe3d8" e={1.1} />
          <SP p={[0, 0.08, 0.06]} r={0.07} c="#3f9e6e" e={0.8} />
          <B p={[0, -0.12, 0.06]} s={[0.16, 0.035, 0.02]} c="#5a7a6e" />
        </group>
      )}
      {/* envelope travelling to sibling */}
      {lt > 1.8 && (
        <group position={[envX, envY, 0.42]} rotation={[0, -0.15, Math.sin(lt * 2) * 0.05]}>
          <B p={[0, 0, 0]} s={[0.62, 0.40, 0.045]} c="#e8d9b0" e={0.25} />
          <B p={[0, 0.10, 0.03]} s={[0.62, 0.05, 0.02]} c="#c8a24a" r={[0, 0, 0.0]} />
          <SP p={[0, 0, 0.045]} r={0.07} c="#a83a2e" e={0.3} sc={[1, 1, 0.4]} />
        </group>
      )}
    </group>
  );
};

const Scene3: React.FC<{t: number}> = ({t}) => {
  const lt = t - 14.68;
  const calm = easeIO(sm(4.6, 5.8, lt));
  const pose = mixPose(P.sitHold, P.sitCalm, calm);
  const pat = Math.sin(Math.max(0, lt - 5.8) * 2.2) * 0.05 * calm;
  pose.haL = [pose.haL[0], pose.haL[1] + pat, pose.haL[2]];
  const breathe = Math.sin(t * 1.4) * 0.015;
  pose.sho = [pose.sho[0], pose.sho[1] + breathe, pose.sho[2]];
  pose.head = [pose.head[0], pose.head[1] + breathe, pose.head[2]];
  const parentBreathe = Math.sin(t * 1.1) * 0.02;
  const ecg = (t * 0.9) % 1;
  return (
    <group>
      <RoomShell wall="#274b4e" wallLow="#1e3c3f" floor="#22383a" />
      <WindowNight x={2.9} y={3.25} w={1.7} h={1.8} curtain="#2e5a5e" />
      {/* curtain rail + privacy curtain left */}
      <CY p={[-2.2, 4.55, -0.7]} rt={0.03} rb={0.03} h={5.2} c="#9ab8ba" r={[0, 0, Math.PI / 2]} />
      {[-4.55, -4.15, -3.75, -3.35].map((x, i) => <B key={x} p={[x, 3.15, -0.7 + (i % 2) * 0.07]} s={[0.42, 2.75, 0.08]} c={i % 2 ? '#3a6e72' : '#336468'} />)}
      {/* monitor */}
      <B p={[-2.5, 3.55, -1.45]} s={[1.15, 0.8, 0.12]} c="#1c2226" />
      <B p={[-2.5, 3.55, -1.37]} s={[1.0, 0.65, 0.05]} c="#0d2b26" e={0.5} />
      {Array.from({length: 22}).map((_, i) => {
        const ph = (i / 22 + ecg) % 1;
        const y = ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) * 0.20 : Math.sin(ph * 20) * 0.015;
        return <SP key={i} p={[-2.95 + i * 0.043, 3.55 + y, -1.33]} r={0.022} c="#4fe8a8" e={1.6} />;
      })}
      <CY p={[-2.5, 2.95, -1.5]} rt={0.04} rb={0.04} h={0.45} c="#5a6e72" />
      {/* wall clock, chart, cross sign */}
      <CY p={[0.6, 4.15, -1.58]} rt={0.32} rb={0.32} h={0.07} c="#e8f0ee" r={[Math.PI / 2, 0, 0]} />
      <B p={[0.6, 4.26, -1.53]} s={[0.035, 0.22, 0.03]} c="#22383a" r={[0, 0, 2.6]} />
      <B p={[0.52, 4.10, -1.53]} s={[0.035, 0.16, 0.03]} c="#22383a" r={[0, 0, -1.2]} />
      <B p={[-0.55, 3.75, -1.58]} s={[0.62, 0.85, 0.05]} c="#dfe9e6" />
      <B p={[-0.55, 4.05, -1.55]} s={[0.5, 0.09, 0.03]} c="#4a8a8e" />
      {[0, 1, 2, 3].map((i) => <B key={i} p={[-0.55, 3.82 - i * 0.15, -1.55]} s={[0.46, 0.045, 0.03]} c="#9ab8ba" />)}
      <B p={[4.55, 4.05, -1.58]} s={[0.55, 0.55, 0.06]} c="#dfe9e6" />
      <B p={[4.55, 4.05, -1.54]} s={[0.14, 0.42, 0.04]} c="#3f9e8c" e={0.3} />
      <B p={[4.55, 4.05, -1.54]} s={[0.42, 0.14, 0.04]} c="#3f9e8c" e={0.3} />
      {/* hospital bed */}
      <B p={[-1.7, 0.95, -0.35]} s={[3.9, 0.28, 1.55]} c="#7d9296" />
      <B p={[-1.7, 1.22, -0.35]} s={[3.85, 0.30, 1.48]} c="#dfe9e6" />
      <B p={[-1.15, 1.30, -0.35]} s={[2.7, 0.26, 1.52]} c="#4a7d84" />
      <B p={[-1.15, 1.40, -0.35]} s={[2.7, 0.12, 1.52]} c="#568a91" />
      <B p={[-3.35, 1.55, -0.35]} s={[0.75, 0.30, 1.05]} c="#f2f6f4" r={[0, 0, 0.35]} />
      <B p={[-3.72, 1.35, -0.35]} s={[0.14, 1.5, 1.55]} c="#5a7478" />
      <B p={[0.32, 1.15, -0.35]} s={[0.14, 1.1, 1.55]} c="#5a7478" />
      {[[-3.3, -0.95], [0.0, -0.95], [-3.3, 0.25], [0.0, 0.25]].map(([x, z], i) => (
        <group key={i}><CY p={[x, 0.45, z]} rt={0.05} rb={0.05} h={0.85} c="#5a7478" /><SP p={[x, 0.10, z]} r={0.11} c="#33484c" /></group>
      ))}
      <CY p={[-1.5, 1.62, 0.48]} rt={0.035} rb={0.035} h={1.9} c="#9ab8ba" r={[0, 0, Math.PI / 2]} />
      {[-2.3, -1.9, -1.5, -1.1, -0.7].map((x) => <CY key={x} p={[x, 1.42, 0.48]} rt={0.025} rb={0.025} h={0.42} c="#9ab8ba" />)}
      {/* parent lying, silhouette under blanket */}
      <group position={[0, parentBreathe, 0]}>
        <Rig x={-0.58} y={1.60} z={0.02} s={1.72} c={{who: 'grandma', view: 'side', dir: 1, seed: 5, lieSide: 1, act: 'idle', expr: 'tired', gaze: [0.85, 1.2, 0.4]}} />
        <B p={[-1.35, 1.44, 0.34]} s={[1.5, 0.17, 0.5]} c="#568a91" r={[0, 0, 0.03]} />
      </group>
      {/* IV stand */}
      <CY p={[-3.95, 1.9, 0.35]} rt={0.035} rb={0.035} h={3.8} c="#9ab8ba" />
      <CY p={[-3.80, 3.78, 0.35]} rt={0.03} rb={0.03} h={0.65} c="#9ab8ba" r={[0, 0, Math.PI / 2]} />
      <B p={[-3.52, 3.38, 0.35]} s={[0.30, 0.55, 0.12]} c="#cfe4e2" e={0.35} o={0.92} />
      <B p={[-3.52, 3.28, 0.35]} s={[0.26, 0.34, 0.13]} c="#8fc4c9" e={0.3} />
      <CY p={[-3.30, 2.55, 0.33]} rt={0.012} rb={0.012} h={1.15} c="#cfe4e2" r={[0, 0, 0.38]} />
      {[0, 1, 2].map((i) => <CY key={i} p={[-3.95 + Math.cos(i * 2.1) * 0.3, 0.08, 0.35 + Math.sin(i * 2.1) * 0.3]} rt={0.03} rb={0.03} h={0.5} c="#5a7478" r={[Math.sin(i * 2.1) * 1.2, 0, Math.cos(i * 2.1) * 1.2]} />)}
      {/* side table + medicine + water */}
      <B p={[0.95, 1.05, -1.05]} s={[0.85, 0.08, 0.7]} c="#5a7478" />
      <B p={[0.95, 0.52, -1.05]} s={[0.75, 1.0, 0.6]} c="#486468" />
      <CY p={[0.78, 1.22, -1.0]} rt={0.09} rb={0.07} h={0.26} c="#cfe4e2" e={0.3} />
      <CY p={[1.08, 1.20, -1.12]} rt={0.07} rb={0.07} h={0.22} c="#c86a3a" />
      <B p={[1.08, 1.34, -1.12]} s={[0.15, 0.05, 0.15]} c="#e8ddc4" />
      <B p={[0.95, 1.12, -0.82]} s={[0.42, 0.05, 0.3]} c="#e8ddc4" r={[0, 0.4, 0]} />
      {/* door right */}
      <B p={[4.55, 2.0, -1.58]} s={[1.15, 4.0, 0.1]} c="#2e565c" />
      <B p={[4.55, 3.05, -1.52]} s={[0.7, 1.1, 0.06]} c="#9fc4c9" e={0.35} />
      <SP p={[4.08, 2.0, -1.48]} r={0.055} c="#c8d8da" />
      <Chair x={0.92} z={0.30} c="#486468" flip />
      <HangLamp x={0.2} y={4.5} z={-0.1} t={t} />
      {/* main sitting, holding hand then calm gesture */}
      <Hero x={0.85} y={0.32} z={0.30} c={{sit: true, view: 'side', dir: -1, ...seq(FRAME - 440, [[0,'reachOut','worried'],[138,'handOut','calm']]), gaze: [-3, 0.8, 0.4]}} />
      {/* clipboard (tanda tangan) on lap */}
      <group position={[1.02, 1.10, 0.72]} rotation={[-0.5, -0.3, 0.1]}>
        <B p={[0, 0, 0]} s={[0.52, 0.72, 0.04]} c="#8a6a4a" />
        <B p={[0, -0.02, 0.035]} s={[0.44, 0.62, 0.02]} c="#f2f0e6" />
        {[0.18, 0.05, -0.08].map((y) => <B key={y} p={[0, y, 0.055]} s={[0.34, 0.035, 0.015]} c="#9ab0b2" />)}
        <B p={[0.05, -0.22, 0.055]} s={[0.26, 0.03, 0.015]} c="#33484c" r={[0, 0, 0.25]} />
      </group>
    </group>
  );
};

// ---------- scenes lanjutan full ----------
const Scene4: React.FC<{t: number}> = ({t}) => {
  const lt = t - 23.2;
  return (
    <group>
      <RoomShell wall="#4a3620" wallLow="#3a2a18" floor="#2e2013" />
      <WindowNight x={-3.9} y={3.2} w={1.6} h={1.85} />
      <B p={[2.9, 3.6, -1.58]} s={[1.5, 1.1, 0.07]} c="#6e4a26" />
      <B p={[2.9, 3.6, -1.53]} s={[1.3, 0.9, 0.05]} c="#c9b18a" e={0.12} />
      <SP p={[2.55, 3.75, -1.49]} r={0.13} c="#7a5a3a" /><SP p={[2.92, 3.78, -1.49]} r={0.12} c="#5a6e7a" /><SP p={[3.28, 3.72, -1.49]} r={0.11} c="#8c5a4a" /><SP p={[2.92, 3.42, -1.49]} r={0.10} c="#4a6e5a" />
      {/* sofa + rug + coffee table */}
      <B p={[0, 0.55, -1.05]} s={[5.4, 0.85, 1.15]} c="#6e3f2e" />
      <B p={[0, 1.35, -1.42]} s={[5.4, 1.15, 0.42]} c="#7d4a36" />
      <B p={[-2.85, 1.05, -1.0]} s={[0.5, 1.35, 1.15]} c="#6e3f2e" /><B p={[2.85, 1.05, -1.0]} s={[0.5, 1.35, 1.15]} c="#6e3f2e" />
      <CY p={[0, 0.03, 0.85]} rt={2.5} rb={2.5} h={0.04} c="#5c322a" />
      <CY p={[0, 0.05, 0.85]} rt={1.95} rb={1.95} h={0.04} c="#684036" />
      <B p={[0, 0.78, 0.55]} s={[2.4, 0.09, 1.0]} c="#5d4026" />
      {[[-1.05, -0.38], [1.05, -0.38], [-1.05, 0.38], [1.05, 0.38]].map(([dx, dz], i) => <B key={i} p={[dx, 0.38, 0.55 + dz]} s={[0.09, 0.76, 0.09]} c="#4a3421" />)}
      <CY p={[-0.55, 0.94, 0.45]} rt={0.10} rb={0.08} h={0.2} c="#a85a3a" />
      <CY p={[0.45, 0.94, 0.65]} rt={0.10} rb={0.08} h={0.2} c="#7a8a99" />
      <B p={[0.05, 0.86, 0.5]} s={[0.55, 0.05, 0.4]} c="#e8ddc4" r={[0, 0.3, 0]} />
      <HangLamp x={0} t={t} />
      {/* keluarga menoleh ke hero: semua keputusan nanya dia */}
      <Rig x={-2.05} y={0.42} z={-0.55} s={1.85} c={{who: 'grandma', sit: true, view: 'side', dir: 1, seed: 5, ...seq(FRAME - 696, [[0,'point','worried'],[150,'idle','worried']]), gaze: [0.2, 1.2, 0.6]}} />
      <Rig x={2.05} y={0.42} z={-0.55} s={1.9} c={{who: 'youngwoman', sit: true, view: 'side', dir: -1, seed: 11, ...seq(FRAME - 696, [[0,'holdOut','worried'],[170,'idle','sad']]), gaze: [-0.2, 1.2, 0.6]}} />
      <Hero x={0} z={0.15} c={{view: 'side', dir: 1, ...seq(FRAME - 696, [[0,'think','worried'],[115,'slump','tired'],[205,'cheek','sad']]), gaze: [2.05, 1.1, 0.2]}} />
      {/* tanda tanya melayang */}
      {lt > 0.8 && lt < 4.2 && <group position={[0.75, 3.55 + Math.sin(t * 2) * 0.06, 0.5]}>
        <SP p={[0, 0.16, 0]} r={0.17} c="#f5c518" e={0.8} sc={[1, 1.15, 0.5]} />
        <SP p={[0, -0.22, 0]} r={0.075} c="#f5c518" e={0.8} />
      </group>}
    </group>
  );
};

const Scene5: React.FC<{t: number}> = ({t}) => {
  const lt = t - 31.8;
  const bob = Math.abs(Math.sin(lt * 2.4)) * 0.05;
  return (
    <group>
      <RoomShell wall="#3f3a2a" wallLow="#322e20" floor="#2a2416" />
      <WindowNight x={3.9} y={3.2} w={1.6} h={1.85} curtain="#3a4a3a" />
      <B p={[-3.9, 3.55, -1.5]} s={[2.0, 0.09, 0.45]} c="#4e3a22" />
      <Books x={-4.75} y={3.60} z={-1.5} n={8} />
      {/* tangga naik ke kanan: adik jalan lebih ringan */}
      {[0, 1, 2, 3].map((i) => <B key={i} p={[0.95 + i * 0.8, 0.22 + i * 0.42, -0.9]} s={[0.98, 0.44 + i * 0.84, 1.5]} c={i % 2 ? '#54452e' : '#635334'} />)}
      <B p={[0.2, 0.03, 0.8]} s={[6.4, 0.05, 2.3]} c="#54452e" />
      <HangLamp x={-1.2} t={t} />
      {/* hero memikul karung besar di pundak */}
      <group position={[-1.05, bob, 0.25]}>
        <Hero x={0} z={0} c={{view: 'side', dir: 1, ...seq(FRAME - 954, [[0,'slump','tired'],[200,'tiredWalk','tired']]), gaze: [2.6, 1.4, 0.2]}} />
        <SP p={[-0.52, 2.72, -0.38]} r={0.58} c="#8a6a42" sc={[1.15, 0.9, 0.9]} />
        <SP p={[-0.78, 3.02, -0.38]} r={0.32} c="#9a7a4e" sc={[1.1, 0.85, 0.9]} />
        <CY p={[-0.05, 3.22, -0.38]} rt={0.09} rb={0.13} h={0.3} c="#6e5230" r={[0, 0, -0.5]} />
        <B p={[-0.52, 2.52, 0.12]} s={[0.9, 0.14, 0.06]} c="#6e5230" r={[0, 0, 0.15]} />
      </group>
      {/* adik naik tangga ringan sambil melambai */}
      <Rig x={2.05} y={1.28 + Math.abs(Math.sin(lt * 3)) * 0.06} z={-0.55} s={1.9} c={{who: 'youngwoman', view: 'side', dir: 1, seed: 11, ...seq(FRAME - 954, [[0,'walk','happy'],[230,'wave','happy']]), gaze: [4.5, 1.8, 0.2]}} />
      <B p={[1.68, 3.15, -0.95]} s={[0.34, 0.72, 0.46]} c="#35506e" />
    </group>
  );
};

const Scene6: React.FC<{t: number}> = ({t}) => {
  const lt = t - 44.9;
  const lift = easeIO(sm(8.5, 11.5, lt));
  return (
    <group>
      {/* teras malam */}
      <B p={[0, 2.7, -1.9]} s={[12.5, 5.6, 0.2]} c="#1c2a44" />
      <SP p={[2.15, 4.15, -1.7]} r={0.42} c="#f5ead0" e={0.9} />
      <SP p={[2.0, 4.28, -1.66]} r={0.36} c="#1c2a44" />
      {Array.from({length: 26}).map((_, i) => <SP key={i} p={[-5.5 + (i * 0.47) % 11, 3.1 + ((i * 0.61) % 2.2), -1.72]} r={0.025} c="#dfe8ff" e={1} o={0.8} />)}
      <B p={[0, -0.06, 0.9]} s={[12.5, 0.12, 5.6]} c="#2c2114" />
      {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((x) => <B key={x} p={[x, 0.005, 0.9]} s={[0.045, 0.02, 5.4]} c="#000000" o={0.3} />)}
      {/* tiang + atap teras + pagar */}
      <B p={[-3.6, 2.3, 0.9]} s={[0.24, 4.6, 0.24]} c="#4a3421" /><B p={[3.6, 2.3, 0.9]} s={[0.24, 4.6, 0.24]} c="#4a3421" />
      <B p={[0, 4.85, 0.2]} s={[8.6, 0.22, 3.2]} c="#3a2818" r={[0.10, 0, 0]} />
      <CY p={[0, 1.55, 1.55]} rt={0.04} rb={0.04} h={7.4} c="#5a4026" r={[0, 0, Math.PI / 2]} />
      {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2].map((x) => <B key={x} p={[x, 0.78, 1.55]} s={[0.09, 1.55, 0.09]} c="#4a3421" />)}
      {/* pot tanaman */}
      <CY p={[-2.9, 0.32, 0.5]} rt={0.36} rb={0.27} h={0.64} c="#7a4a3a" />
      <SP p={[-2.9, 1.15, 0.5]} r={0.52} c="#2f5230" sc={[1, 1.15, 1]} />
      <CY p={[3.0, 0.28, 0.6]} rt={0.3} rb={0.23} h={0.56} c="#6e4232" />
      <SP p={[3.0, 0.95, 0.6]} r={0.44} c="#35552c" sc={[1, 1.1, 1]} />
      <HangLamp x={-2.2} y={4.35} z={0.6} t={t} />
      {/* hero duduk di tangga teras, pundak berat lalu tegak */}
      <B p={[0.4, 0.30, 0.35]} s={[3.4, 0.6, 1.5]} c="#54452e" />
      <B p={[0.4, 0.66, 0.35]} s={[3.4, 0.14, 1.5]} c="#635334" />
      <Hero x={0.15} y={0.42} z={0.45} c={{sit: true, view: 'side', dir: 1, ...seq(FRAME - 1347, [[0,'slump','tired'],[255,'chinUp','proud']]), gaze: [2.15, 3.6, 0.2]}} />
      {/* beban di pundak memudar saat tegak */}
      {lift < 0.95 && <group position={[-0.05, 3.35 - lift * 0.4, 0.05]}>
        <SP p={[0, 0, 0]} r={0.5} c="#3a3f4a" o={0.38 * (1 - lift)} sc={[1.2, 0.85, 0.9]} />
      </group>}
      <CY p={[1.35, 0.86, 0.75]} rt={0.10} rb={0.08} h={0.2} c="#a85a3a" />
      {Array.from({length: 10}).map((_, i) => <SP key={i} p={[1.35 + Math.sin(t * 1.6 + i * 2) * 0.05, 1.05 + ((t * 0.25 + i * 0.11) % 0.55), 0.75]} r={0.03} c="#ffffff" o={0.35} />)}
    </group>
  );
};

const Scene7: React.FC<{t: number}> = ({t}) => {
  const lt = t - 58.7;
  return (
    <group>
      <RoomShell wall="#5a3d20" wallLow="#46301a" floor="#33240f" />
      {/* jendela fajar */}
      <B p={[3.6, 3.25, -1.6]} s={[1.85, 2.05, 0.1]} c="#3a2c20" />
      <B p={[3.6, 3.25, -1.54]} s={[1.65, 1.85, 0.06]} c="#f2b25c" e={0.75} />
      <SP p={[3.6, 2.95, -1.48]} r={0.34} c="#ffe9b0" e={1.4} />
      <B p={[3.6, 2.55, -1.47]} s={[1.65, 0.35, 0.04]} c="#7a4a2e" />
      <B p={[3.6, 3.25, -1.46]} s={[0.05, 1.85, 0.04]} c="#3a2c20" />
      <B p={[2.55, 3.3, -1.42]} s={[0.3, 2.2, 0.1]} c="#8c4a2e" /><B p={[4.65, 3.3, -1.42]} s={[0.3, 2.2, 0.1]} c="#8c4a2e" />
      <pointLight position={[3.4, 3.0, -0.6]} intensity={16} distance={10} decay={1.8} color="#ffb45e" />
      {/* rak dapur kiri */}
      <B p={[-3.9, 3.5, -1.5]} s={[2.0, 0.09, 0.45]} c="#4e3a22" />
      {[-4.6, -4.15, -3.7, -3.25].map((x, i) => <CY key={x} p={[x, 3.78, -1.5]} rt={0.13} rb={0.15} h={0.42} c={['#a85a3a', '#7a8a99', '#c8a24a', '#4a6e5a'][i]} />)}
      <B p={[-3.9, 2.7, -1.5]} s={[2.0, 0.09, 0.45]} c="#4e3a22" />
      <Books x={-4.6} y={2.75} z={-1.5} n={5} />
      {/* meja makan + dua kursi */}
      <B p={[0, 0.03, 0.8]} s={[6.2, 0.05, 2.6]} c="#5c322a" />
      <B p={[-0.2, 1.22, 0.35]} s={[3.3, 0.11, 1.5]} c="#6e4a26" />
      {[[-1.7, -0.28], [1.3, -0.28], [-1.7, 0.98], [1.3, 0.98]].map(([dx, dz], i) => <B key={i} p={[dx, 0.6, dz]} s={[0.11, 1.2, 0.11]} c="#503822" />)}
      <Chair x={-1.55} z={0.35} />
      <Chair x={1.25} z={0.35} flip />
      {/* piring nasi + lauk + uap, gelas teh */}
      <CY p={[-0.55, 1.31, 0.42]} rt={0.42} rb={0.30} h={0.09} c="#e8ddc4" />
      <SP p={[-0.62, 1.42, 0.42]} r={0.27} c="#fff6e0" sc={[1.1, 0.62, 1]} />
      <SP p={[-0.28, 1.38, 0.58]} r={0.13} c="#a85a2e" sc={[1, 0.7, 1]} />
      <SP p={[-0.82, 1.37, 0.62]} r={0.10} c="#4a6e3a" sc={[1, 0.7, 1]} />
      {Array.from({length: 9}).map((_, i) => <SP key={i} p={[-0.55 + Math.sin(t * 1.8 + i * 2.2) * 0.08, 1.62 + ((t * 0.3 + i * 0.13) % 0.7), 0.42]} r={0.035} c="#ffffff" o={0.4} />)}
      <CY p={[0.35, 1.40, 0.30]} rt={0.11} rb={0.09} h={0.24} c="#c87a3a" e={0.2} />
      <CY p={[0.85, 1.36, 0.62]} rt={0.30} rb={0.22} h={0.08} c="#d8c9ae" />
      <SP p={[0.85, 1.44, 0.62]} r={0.19} c="#fff6e0" sc={[1.1, 0.6, 1]} />
      <HangLamp x={-0.2} t={t} />
      {/* hero duduk makan, senyum ke kamera di callback */}
      <Hero x={-1.45} y={0.30} z={0.35} c={{sit: true, view: 'side', dir: 1, ...seq(FRAME - 1761, [[0,'idle','neutral'], [120,'wave','happy']]), gaze: [0.6, 1.3, 1.6]}} />
      {/* ibu duduk seberang tersenyum */}
      <Rig x={1.35} y={0.30} z={0.35} s={1.85} c={{who: 'grandma', sit: true, view: 'side', dir: -1, seed: 5, ...seq(FRAME - 1761, [[0,'idle','happy'],[120,'nod','happy']]), gaze: [-1.45, 1.2, 0.6]}} />
      {lt > 4.6 && <group position={[0, 3.35 + Math.sin(t * 1.6) * 0.05, 0.6]}>
        <SP p={[-0.13, 0.08, 0]} r={0.16} c="#e85a6e" e={0.7} /><SP p={[0.13, 0.08, 0]} r={0.16} c="#e85a6e" e={0.7} />
        <mesh position={[0, -0.10, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.24, 0.36, 4]} /><meshStandardMaterial color="#e85a6e" emissive="#e85a6e" emissiveIntensity={0.7} roughness={0.8} /></mesh>
      </group>}
    </group>
  );
};


// ---------- camera + scene root ----------
const Cam: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const BEATS=[0,8.92,14.68,23.2,31.8,44.9,58.7]; const beat = BEATS.reduce((a,b,i)=> t>=b?i:a,0);
  const start = BEATS[beat], end = beat<6?BEATS[beat+1]:DUR;
  const u = clamp01((t - start) / (end - start));
  const z = lerp([13.6,13.0,14.6,13.8,13.8,13.4,13.6][beat], [12.9,12.3,13.9,13.1,13.1,12.8,13.0][beat], easeIO(u));
  const cx = [-0.75,0.30,-0.85,0,0.1,0.2,0][beat];
  const x = cx + lerp(-0.18, 0.18, easeIO(u));
  camera.layers.enableAll();
  camera.position.set(x, 2.45, z);
  camera.lookAt(cx, 2.05, 0);
  return null;
};
const Scene: React.FC<{t: number}> = ({t}) => { FRAME = Math.round(t * FPS); return (
  <>
    <color attach="background" args={['#171008']} />
    <fog attach="fog" args={['#171008', 14, 26]} />
    <Cam t={t} />
    <ambientLight intensity={0.68} color="#ffe6c8" />
    <hemisphereLight args={['#ffe2b8', '#241708', 0.5]} />
    <directionalLight position={[3, 7, 6]} intensity={0.7} color="#ffd9a8" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-2} />
    {t < 8.92 ? <Scene1 t={t} /> : t < 14.68 ? <Scene2 t={t} /> : t < 23.2 ? <Scene3 t={t} /> : t < 31.8 ? <Scene4 t={t} /> : t < 44.9 ? <Scene5 t={t} /> : t < 58.7 ? <Scene6 t={t} /> : <Scene7 t={t} />}
  </>
); };

// ---------- subtitles ----------
type Phrase = {a: number; b: number; parts: [string, boolean][]};
const PHRASES: Phrase[] = [
  {a: 0.0, b: 1.46, parts: [['Kenapa ', false], ['anak pertama', true]]},
  {a: 1.49, b: 4.46, parts: [['selalu kelihatan ', false], ['paling kuat,', true]]},
  {a: 4.49, b: 5.74, parts: [['padahal ', false], ['dialah', true]]},
  {a: 5.77, b: 8.90, parts: [['yang paling ', false], ['jarang ditanya', true], [' kabarnya?', false]]},
  {a: 8.92, b: 10.74, parts: [['Adiknya butuh ', false], ['uang kuliah,', true]]},
  {a: 10.77, b: 12.03, parts: [['dia yang ', false], ['kirim,', true]]},
  {a: 12.06, b: 14.66, parts: [['padahal gajinya sendiri ', false], ['pas-pasan.', true]]},
  {a: 14.68, b: 16.01, parts: [['Orang tua ', false], ['sakit,', true]]},
  {a: 16.02, b: 17.88, parts: [['dia yang ', false], ['jaga', true], [' di rumah sakit,', false]]},
  {a: 17.90, b: 19.49, parts: [['dia yang ', false], ['tanda tangan,', true]]},
  {a: 19.51, b: 21.08, parts: [['dia yang bilang ke ', false], ['semua orang,', true]]},
  {a: 21.10, b: 23.20, parts: [['“Tenang, ', false], ['ada aku.”', true]]},
  {a: 23.54, b: 26.13, parts: [['Di rumah, semua ', false], ['keputusan', true]]},
  {a: 26.13, b: 27.05, parts: [['nanya ke ', false], ['dia dulu.', true]]},
  {a: 27.05, b: 28.84, parts: [['Tapi waktu dia ', false], ['capek,', true]]},
  {a: 28.84, b: 31.80, parts: [['dia nggak tahu harus ', false], ['cerita ke siapa,', true]]},
  {a: 31.80, b: 34.67, parts: [['karena dari kecil dia ', false], ['diajarin', true]]},
  {a: 34.67, b: 36.62, parts: [['jadi ', false], ['contoh,', true], [' bukan jadi beban.', false]]},
  {a: 37.83, b: 40.14, parts: [['Bukan karena dia ', false], ['nggak butuh dibantu.', true]]},
  {a: 41.27, b: 43.89, parts: [['Dia cuma sudah ', false], ['terbiasa menahan', true], [' semuanya,', false]]},
  {a: 44.86, b: 47.68, parts: [['supaya adik-adiknya bisa jalan ', false], ['lebih ringan', true], [' dari dia.', false]]},
  {a: 48.92, b: 51.36, parts: [['Jadi kalau kamu ', false], ['anak pertama,', true]]},
  {a: 52.09, b: 53.71, parts: [['dan malam ini ', false], ['pundakmu terasa berat,', true]]},
  {a: 54.66, b: 57.89, parts: [['itu bukan karena ', false], ['kamu lemah.', true]]},
  {a: 58.68, b: 60.45, parts: [['Itu karena ', false], ['selama ini,', true]]},
  {a: 61.46, b: 63.51, parts: [['kamu ', false], ['memikul lebih', true], [' dari yang orang lihat.', false]]},
  {a: 63.51, b: 64.70, parts: [['Sekarang giliran aku yang ', false], ['nanya.', true]]},
  {a: 64.70, b: 66.40, parts: [['Kamu sendiri, ', false], ['sudah makan belum?', true]]},
];

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const phrase = PHRASES.find((p) => t >= p.a && t < p.b);
  const pIn = phrase ? sm(phrase.a, phrase.a + 0.28, t) : 0;
  const dip = Math.max(...[8.92,14.68,23.2,31.8,44.9,58.7].map((c) => 1 - Math.abs(clamp01((t - (c - 0.3)) / 0.6) * 2 - 1)));
  const fadeIn = sm(0, 0.7, t), fadeOut = 1 - sm(65.7, 66.6, t);
  const bandY = 0, bandH = 1280;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontFamily: "'Noto Serif', Georgia, serif"}}>
      <div style={{position: 'absolute', top: bandY, left: 0, width: 720, height: bandH, overflow: 'hidden'}}>
        <ThreeCanvas width={720} height={bandH} shadows camera={{fov: 38, near: 0.1, far: 60}} gl={{antialias: true}}>
          <Scene t={t} />
        </ThreeCanvas>
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
        <div style={{position: 'absolute', inset: 0, backgroundColor: '#000', opacity: Math.max(dip * 0.92, 1 - fadeIn, 1 - fadeOut)}} />
      </div>
      {/* pill + subtitle in black area above band */}
      <div style={{position: 'absolute', top: 64, left: 0, width: 720, textAlign: 'center', opacity: fadeIn * fadeOut}}>
        <div style={{display: 'inline-block', backgroundColor: '#f5c518', color: '#141414', fontFamily: "'Noto Sans', Arial, sans-serif", fontWeight: 800, fontSize: 17, letterSpacing: 2.5, padding: '5px 16px 6px', borderRadius: 999}}>
          ANAK PERTAMA
        </div>
        <div style={{marginTop: 20, fontSize: 34, lineHeight: 1.28, color: '#f7f2e8', padding: '0 40px', opacity: pIn, transform: `translateY(${(1 - pIn) * 10}px)`, textShadow: '0 2px 14px rgba(0,0,0,0.9), 0 0 26px rgba(0,0,0,0.75)'}}>
          {phrase?.parts.map(([txt, gold], i) => (
            <span key={i} style={gold ? {color: '#f5c518', fontWeight: 700} : undefined}>{txt}</span>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 54, left: 0, width: 720, textAlign: 'center', color: 'rgba(247,242,232,0.5)', fontFamily: "'Noto Sans', Arial, sans-serif", fontSize: 19, letterSpacing: 4, opacity: fadeIn * fadeOut}}>
        ruang kertas
      </div>
    </AbsoluteFill>
  );
};
