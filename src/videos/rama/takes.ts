// RAMA camera: authored POV takes, one per beat zone (camera south looking
// north, vertical lens). Keys arrive on sentence/phrase times from timeline.ts.
import {key, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {Z, ss} from './geo';

/** authored camera: from -> look at, vertical lens */
const pv = (at: number, from: V3, look: V3, fov: number, o: Partial<Setup> = {}) =>
  key(at, `pos:${look.map((v) => v.toFixed(3)).join(',')},0.2`, 'MS',
    {shot: 'pov', from: `pos:${from.map((v) => v.toFixed(3)).join(',')}`, fov, creep: 0.7, ...o});

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {name: 'bangun', fill: false, why: 'steep top-down on the floor mattress so the lying body reads full-length (not squashed), crane down as he rises and stretches', keys: [
    pv(R.bangun, [Z.kos - 0.2, 2.9, 5.9], [Z.kos - 0.35, 0.72, 0], 55),
    pv(3.1, [Z.kos + 0.15, 2.0, 5.0], [Z.kos - 0.45, 1.0, -0.2], 54, {move: 'push', dur: 1.4}),
  ]},
  {name: 'nganggur', fill: false, why: 'kos interior: Rama + phone right, 8-month calendar left; pan to calendar, back for the question', keys: [
    pv(R.nganggur, [Z.kos + 0.35, 1.95, 5.7], [Z.kos + 0.05, 1.28, -0.6], 55),
    pv(9.2, [Z.kos - 0.35, 2.05, 5.3], [Z.kos - 0.62, 1.62, -1.3], 54, {move: 'pan', dur: 1.8}),
    pv(12.3, [Z.kos + 0.55, 1.85, 5.1], [Z.kos + 0.42, 1.18, -0.3], 54, {move: 'pan', dur: 1.6}),
  ]},
  {name: 'hp', fill: false, why: 'Rama left, giant floating phone right; push toward the phone on each requirement', keys: [
    pv(R.hp, [Z.hp + 0.1, 2.0, 6.3], [Z.hp - 0.05, 1.55, -0.5], 54),
    pv(ss(3) + 0.9, [Z.hp + 0.22, 2.05, 6.35], [Z.hp + 0.05, 1.62, -0.7], 53, {move: 'push', dur: 1.6}),
    pv(ss(4) + 1.0, [Z.hp + 0.18, 2.0, 6.2], [Z.hp + 0.02, 1.58, -0.6], 54, {move: 'pull', dur: 1.4}),
  ]},
  {name: 'lamaran', fill: false, why: 'desk left, envelopes fly to the mailbox; push in for the automatic reply', keys: [
    pv(R.lamaran, [Z.lamaran + 0.05, 2.0, 6.3], [Z.lamaran - 0.05, 1.5, -0.5], 54),
    pv(34.9, [Z.lamaran + 0.28, 2.05, 5.9], [Z.lamaran + 0.22, 1.66, -0.7], 53, {move: 'push', dur: 1.8}),
  ]},
  {name: 'ibu', fill: false, why: 'split frame: Rama left, mother bubble right; push to Rama for "menunggu yang nggak pasti"', keys: [
    pv(R.ibu, [Z.ibu, 2.0, 6.5], [Z.ibu - 0.05, 1.52, -0.5], 54),
    pv(ss(8) + 1.2, [Z.ibu - 0.55, 1.9, 5.4], [Z.ibu - 0.85, 1.32, -0.2], 53, {move: 'push', dur: 1.8}),
  ]},
  {name: 'teman', fill: false, why: 'wide: glass office + friends centre, warung right, Rama small foreground left', keys: [
    pv(R.teman, [Z.teman + 0.2, 2.05, 7.3], [Z.teman + 0.1, 1.62, -0.8], 56),
    pv(54.2, [Z.teman + 0.5, 2.0, 6.9], [Z.teman + 0.45, 1.52, -0.5], 55, {move: 'pan', dur: 1.8}),
  ]},
  {name: 'uang', fill: false, why: 'low table centre: plate left, motorbike right; push down to the coins', keys: [
    pv(R.uang, [Z.uang + 0.1, 2.15, 5.9], [Z.uang + 0.05, 1.08, -0.4], 55),
    pv(60.4, [Z.uang + 0.2, 1.95, 5.65], [Z.uang + 0.05, 0.98, -0.2], 54, {move: 'push', dur: 1.8}),
  ]},
  {name: 'teras', fill: false, why: 'porch low, sky and stars fill the upper frame, slow creep up', keys: [
    pv(R.teras, [Z.teras - 0.1, 1.6, 7.4], [Z.teras + 0.15, 2.3, -1.0], 56, {creep: 0.5}),
    pv(70.9, [Z.teras + 0.2, 1.55, 6.9], [Z.teras + 0.25, 2.35, -1.0], 55, {move: 'pan', dur: 2.0}),
  ]},
  {name: 'pagi', fill: false, why: 'kos front morning: stretch, shower, shirt; pan east as he walks out', keys: [
    pv(R.pagi, [Z.pagi + 0.1, 1.95, 7.1], [Z.pagi - 0.1, 1.55, -0.4], 54),
    pv(82.3, [Z.pagi + 1.95, 1.95, 7.0], [Z.pagi + 1.8, 1.5, -0.2], 54, {move: 'pan', dur: 2.2}),
  ]},
  {name: 'tekad', fill: false, why: 'long pan east following Rama past the closed doors', keys: [
    pv(R.tekad, [Z.pintu - 1.55, 1.95, 6.3], [Z.pintu - 1.35, 1.52, -0.6], 54, {creep: 0}),
    pv(R.dewasa - 0.3, [Z.pintu + 0.75, 1.95, 6.3], [Z.pintu + 0.85, 1.52, -0.6], 54, {move: 'pan', dur: 5.4, creep: 0}),
  ]},
  {name: 'dewasa', fill: false, why: 'the lit door centre-right; push in as he stops, then he walks on', keys: [
    pv(R.dewasa, [Z.pintu + 0.85, 2.0, 6.3], [Z.pintu + 0.85, 1.55, -0.7], 54),
    pv(ss(16) + 0.5, [Z.pintu + 1.0, 1.95, 5.5], [Z.pintu + 1.0, 1.5, -0.6], 53, {move: 'push', dur: 1.8}),
  ]},
  {name: 'penutup', fill: false, why: 'sunrise street, pull back wide for the final wave', keys: [
    pv(R.penutup, [Z.sunrise - 0.35, 1.85, 6.6], [Z.sunrise - 0.1, 1.72, -0.8], 55),
    pv(101.2, [Z.sunrise + 0.55, 2.1, 7.6], [Z.sunrise + 0.75, 1.85, -0.9], 56, {move: 'pull', dur: 2.2}),
  ]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
