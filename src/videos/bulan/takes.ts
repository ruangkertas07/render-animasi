// BULAN camera: tracking takes follow the moving bike prop (camera south-west
// of the rider looking north-east, so the fixed-direction moon stays in the
// upper frame while trees/houses stream past); diagram + "diam" beats are
// authored POV. Keys arrive on beat times from timeline.ts.
import {key, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {bikeAt, ss, HOME} from './geo';

/** authored camera: from -> look at, vertical lens */
const pv = (at: number, from: V3, look: V3, fov: number, o: Partial<Setup> = {}) =>
  key(at, `pos:${look.map((v) => v.toFixed(3)).join(',')},0.2`, 'MS',
    {shot: 'pov', from: `pos:${from.map((v) => v.toFixed(3)).join(',')}`, fov, creep: 0.8, ...o});
/** tracking camera on the bike: az/el/fov authored, framing solved per frame */
const trk = (at: number, az: number, el: number, fov: number, zoom: number, o: Partial<Setup> = {}) =>
  key(at, 'prop:bike', 'FS', {shot: 'follow', follow: 'track', az, el, fov, zoom, creep: 0, track: 2, sx: -0.1, sy: -0.05, ...o});

export const PROPS: Props = {
  bike: (f: number) => {
    const b = bikeAt(f / 30);
    return [[b.p[0], b.p[1] + 1.02 * b.scale, b.p[2]], [1.18 * b.scale, 1.04 * b.scale, 0.42 * b.scale]] as [V3, V3];
  },
  home: [HOME, [4.5, 3.2, 3.5]],
};

export const TAKES: Take[] = [
  {name: 'ride', fill: false, why: 'tracking side shot eastbound, moon big upper-right, village streaming past; push-in as he notices it', keys: [
    trk(R.ride, -27, 3, 56, 0.62),
    trk(4.3, -33, -2, 56, 0.54, {move: 'push', dur: 1.3}),
  ]},
  {name: 'belok', fill: false, why: 'track through the left turn at the intersection, arc to the stop sign; moon stays put', keys: [
    trk(R.belok, -30, 2, 56, 0.6),
    trk(ss(2) + 0.15, -38, 5, 54, 0.52, {move: 'arc', dur: 1.5, sx: 0.1}),
  ]},
  {name: 'ngintil', fill: false, why: 'closer low tracking, moon looming with sly eyes over his shoulder', keys: [
    trk(R.ngintil, -24, -3, 58, 0.5),
    trk(ss(3) + 1.2, -31, -1, 58, 0.46, {move: 'arc', dur: 1.2}),
  ]},
  {name: 'naksir', fill: false, why: 'hearts from the moon pop; pull back a little on the punchline', keys: [
    trk(R.naksir, -28, 0, 56, 0.55),
    trk(ss(5), -22, 2, 56, 0.64, {move: 'pull', dur: 1.0}),
  ]},
  {name: 'jarak', fill: false, why: 'diagram in the sky: Earth + rider left, moon right, dashed 384.000 km; push for the 9x row', keys: [
    pv(R.jarak, [0.4, 6.2, -15], [0.4, 8.0, -60], 42, {creep: 0}),
    pv(ss(7), [0.4, 5.4, -18], [0.4, 7.2, -60], 42, {move: 'push', dur: 1.4, creep: 0}),
  ]},
  {name: 'sudut', fill: false, why: 'wide static: ghost at the start, rider crosses, parallel sight-lines to the moon, 10 km segment', keys: [
    pv(R.sudut, [-6, 3.2, 15], [2, 5.2, -8], 58, {creep: 0.25}),
    pv(ss(8) + 2.8, [-7.5, 3.6, 16.5], [3, 5.4, -8], 58, {move: 'pan', dur: 1.6}),
  ]},
  {name: 'parallax', fill: false, why: 'the long tracking run: labelled pohon/rumah/gunung/bulan layers stream at their own speeds', keys: [
    trk(R.parallax, -27, 1, 57, 0.66, {sx: -0.08, sy: -0.12}),
    trk(ss(11), -32, 2, 57, 0.62, {move: 'arc', dur: 1.6, sx: -0.08, sy: -0.12}),
    trk(ss(13), -24, -2, 57, 0.58, {move: 'arc', dur: 1.6, sx: -0.08, sy: -0.12}),
  ]},
  {name: 'diam', fill: false, why: 'static tripod: rider crosses the whole frame, moon does not move a pixel', keys: [
    pv(R.diam, [-7, 2.6, 10.5], [3, 2.9, -9], 56, {creep: 0}),
  ]},
  {name: 'pulang', fill: false, why: 'track home, widen at the gate: house, parked bike, moon over the roof', keys: [
    trk(R.pulang, -26, 2, 56, 0.66),
    trk(ss(16), -26, 4, 56, 0.8, {move: 'pull', dur: 1.6, sx: 0.02, sy: -0.04}),
  ]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
