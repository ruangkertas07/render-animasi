// BULAN film: shared geometry + timing. All beat times derive from timeline.ts
// (SENT / SHOT_REAL), so regenerating the timeline for the relaxed VO retimes
// the whole film. World: road runs east-west along +x, houses/mountains north
// (-z), camera mostly south-west of the rider looking north-east, moon fixed
// in world direction MOON_DIR (infinitely far: it never moves in frame while
// the camera tracks -- that IS the explanation).
import type {V3} from '../../engine/core/clock';
import {SENT, SHOT_REAL} from './timeline';

export const fr = (t: number) => Math.round(t * 30);
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** sentence start/end (real s) */
export const ss = (i: number) => SENT[i][0], se = (i: number) => SENT[i][1];
export const R = SHOT_REAL;

/** moon direction in world space (unit-ish): east of north, ~20 deg up */
export const MOON_DIR: V3 = (() => { const v: V3 = [0.62, 0.42, -1]; const L = Math.hypot(...v); return [v[0] / L, v[1] / L, v[2] / L]; })();
/** diagram set-piece centre (in the sky north of the village) */
export const DIA: V3 = [0, 0, -60];
export const EARTH: V3 = [-7.5, 6.6, -60], EARTH_R = 3.2;
export const DIA_MOON: V3 = [9.5, 13.2, -60], DIA_MOON_R = 1.75;
/** rider's house (pulang) */
export const HOME: V3 = [26, 0, -13.5];
/** intersection centre x (cross road), stop sign */
export const INT_X = 18.2;
export const STOP_SIGN: V3 = [14.0, 0, -7.8];

export type Bike = {
  p: V3;        // ground point under the bike centre
  a: number;    // heading angle: 0 = east (+x), -PI/2 = north (-z); forward = (cos a, 0, sin a)
  speed: number;
  spin: number; // cumulative wheel angle (rad)
  lean: number; // roll into a turn (rad, + = lean left/north)
  brake: number;// 0..1 brake light
  scale: number;
  ghost?: boolean;
};
const WHEEL_R = 0.31;

/** piecewise-linear path helper: keys [t, x, z, aDeg], smoothstep between keys */
function path(keys: [number, number, number, number][], t: number): {p: V3; a: number; speed: number} {
  const K = keys;
  if (t <= K[0][0]) return {p: [K[0][1], 0, K[0][2]], a: K[0][3] * Math.PI / 180, speed: 0};
  for (let i = 1; i < K.length; i++) {
    if (t <= K[i][0]) {
      const [t0, x0, z0, a0] = K[i - 1], [t1, x1, z1, a1] = K[i];
      const u = (t - t0) / (t1 - t0), e = u * u * (3 - 2 * u);
      const de = 6 * u * (1 - u) / (t1 - t0);
      return {
        p: [lerp(x0, x1, e), 0, lerp(z0, z1, e)],
        a: lerp(a0, a1, e) * Math.PI / 180,
        speed: Math.hypot(x1 - x0, z1 - z0) * de,
      };
    }
  }
  const k = K[K.length - 1];
  return {p: [k[1], 0, k[2]], a: k[3] * Math.PI / 180, speed: 0};
}
/** constant-speed straight run (no ease): x from x0 at t0 with speed v */
const run = (t: number, t0: number, x0: number, v: number, z = -1.4) =>
  ({p: [x0 + v * (t - t0), 0, z] as V3, a: 0, speed: v});

/** the bike at real time t (pure function; spin integrated from the path keys) */
export function bikeAt(t: number): Bike {
  let q: {p: V3; a: number; speed: number}, brake = 0, lean = 0, scale = 1;
  if (t < R.belok) {                                    // ride: cruising east
    q = run(t, 0, -21, 4.6);
    q.p[2] += 0.25 * Math.sin(t * 0.9);
  } else if (t < R.ngintil) {                           // belok + berhenti at the stop sign
    const tB = ss(1), tS = ss(2);
    q = path([
      [tB, 8.0, -1.4, 0],
      [tB + 0.85, 13.2, -1.4, 0],                       // approach
      [tB + 1.25, 15.6, -2.6, -45],                     // turn arc (left, north)
      [tB + 1.65, 16.6, -4.9, -90],
      [tS + 0.55, 16.6, -7.4, -90],                     // roll to the sign
      [tS + 1.05, 16.6, -8.55, -90],                    // stopped
      [R.ngintil, 16.6, -8.55, -90],
    ], t);
    lean = 0.16 * sm(tB + 0.8, tB + 1.25, t) * (1 - sm(tB + 1.55, tB + 1.95, t));
    brake = sm(tS + 0.35, tS + 0.7, t);
  } else if (t < R.naksir) {                            // ngintil: slower, glancing up
    q = run(t, R.ngintil, -11, 4.4);
  } else if (t < R.jarak) {                             // naksir: hearts, relieved
    q = run(t, R.naksir, 3.6, 4.4);
  } else if (t < R.sudut) {                             // jarak: parked on top of the diagram Earth
    q = {p: [EARTH[0] + 1.55, EARTH[1] + EARTH_R - 0.42, EARTH[2] + 0.4], a: 0, speed: 0};
    scale = 0.82;
  } else if (t < R.parallax) {                          // sudut: long straight, ghost stays at the start
    q = run(t, R.sudut, -8.5, 2.2);
  } else if (t < R.diam) {                              // parallax: the long tracking run
    q = run(t, R.parallax, -31, 5.2);
  } else if (t < R.pulang) {                            // diam: rides through a static frame
    q = run(t, R.diam, -12, 4.2);
  } else {                                              // pulang: home, brake, stop at the gate
    const tP = R.pulang, tStop = ss(16) - 0.15;
    q = path([
      [tP, 1.5, -1.4, 0],
      [tStop - 1.1, 17.5, -1.5, 0],
      [tStop, 21.6, -2.6, -18],
      [tStop + 0.8, 22.9, -3.6, -32],
      [99, 22.9, -3.6, -32],
    ], t);
    brake = sm(tStop - 0.9, tStop - 0.2, t) * (1 - sm(tStop + 1.6, tStop + 2.2, t));
  }
  // wheel spin: integrate speed numerically from the shot start (deterministic)
  const t0 = Math.max(0, t - 14);
  let dist = 0; const N = 140;
  for (let i = 0; i < N; i++) {
    const ta = t0 + (t - t0) * i / N, tb = t0 + (t - t0) * (i + 1) / N;
    dist += bikeSpeedAt((ta + tb) / 2) * (tb - ta);
  }
  return {p: q.p, a: q.a, speed: q.speed, spin: dist / WHEEL_R, lean, brake, scale};
}
/** speed only (for spin integration; mirrors bikeAt without recursion) */
function bikeSpeedAt(t: number): number {
  if (t < R.belok) return 4.6;
  if (t < R.ngintil) return path([
    [ss(1), 8.0, -1.4, 0], [ss(1) + 0.85, 13.2, -1.4, 0], [ss(1) + 1.25, 15.6, -2.6, -45],
    [ss(1) + 1.65, 16.6, -4.9, -90], [ss(2) + 0.55, 16.6, -7.4, -90], [ss(2) + 1.05, 16.6, -8.55, -90],
    [R.ngintil, 16.6, -8.55, -90]], t).speed;
  if (t < R.jarak) return 4.4;
  if (t < R.sudut) return 0;
  if (t < R.parallax) return 2.2;
  if (t < R.diam) return 5.2;
  if (t < R.pulang) return 4.2;
  const tStop = ss(16) - 0.15;
  return path([[R.pulang, 1.5, -1.4, 0], [tStop - 1.1, 17.5, -1.5, 0], [tStop, 21.6, -2.6, -18],
    [tStop + 0.8, 22.9, -3.6, -32], [99, 22.9, -3.6, -32]], t).speed;
}
/** ghost bike left at the sudut start point (sight-line origin) */
export const GHOST: Bike = {p: [-5.2, 0, -1.4], a: 0, lean: 0, brake: 0, speed: 0, spin: 0.6, scale: 1, ghost: true};
/** rider seat point (person origin: hips land ~0.5 above this) */
export const riderP = (b: Bike): V3 => [
  // offset to the camera side of the bike so the seated leg reads against the bodywork
  b.p[0] - Math.cos(b.a) * 0.04 * b.scale - Math.sin(b.a) * 0.15 * b.scale,
  b.p[1] + 0.30 * b.scale,
  b.p[2] - Math.sin(b.a) * 0.04 * b.scale + Math.cos(b.a) * 0.15 * b.scale,
];
export const fwd = (a: number): V3 => [Math.cos(a), 0, Math.sin(a)];
