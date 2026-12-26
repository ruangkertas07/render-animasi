// RAMA film: shared geometry + timing. All beat times derive from timeline.ts
// (SENT / SHOT_REAL). World: each beat lives in its own zone along +x (40 m
// apart, camera south looking north), so sets never overlap and a dissolve
// between beats renders two clean zones.
import type {V3} from '../../engine/core/clock';
import {SENT, SHOT_REAL} from './timeline';

export const fr = (t: number) => Math.round(t * 30);
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** sentence start/end (real s) */
export const ss = (i: number) => SENT[i][0], se = (i: number) => SENT[i][1];
export const R = SHOT_REAL;

/** zone origins (x) per shot; bangun/nganggur share the kos, tekad/dewasa the doors */
export const Z = {
  kos: 0, hp: 40, lamaran: 80, ibu: 120, teman: 160, uang: 200,
  teras: 240, pagi: 280, pintu: 320, sunrise: 360,
} as const;

/** Rama walking east through a zone: x from x0 to x1 over [t0, t1], eased ends */
export const walkX = (t: number, t0: number, t1: number, x0: number, x1: number) =>
  lerp(x0, x1, sm(t0, t1, t));

/** pagi: Rama leaves the kos and walks east with his folder */
export const pagiX = (t: number) => walkX(t, 80.2, R.tekad - 0.2, Z.pagi - 0.55, Z.pagi + 2.6);
/** tekad: keeps walking past the closed doors */
export const tekadX = (t: number) => walkX(t, R.tekad, R.dewasa - 0.1, Z.pintu - 2.7, Z.pintu + 0.4);
/** dewasa: slows in front of the lit door, then walks on */
export const dewasaX = (t: number) =>
  t < ss(16) ? walkX(t, R.dewasa, ss(16), Z.pintu + 0.4, Z.pintu + 1.05)
             : walkX(t, ss(16) + 0.8, R.penutup - 0.1, Z.pintu + 1.05, Z.pintu + 2.9);
/** penutup: sunrise walk east */
export const sunriseX = (t: number) => walkX(t, R.penutup, 102.2, Z.sunrise - 1.9, Z.sunrise + 1.35);

export type {V3};
