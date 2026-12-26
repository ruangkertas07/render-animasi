// CAMERA STATS vs Rick (CAMERA-REPORT.md), measured on the engine's own camera exactly like study/tools/camera/motion.py:
// speed = (|tx| + |ty| + |ln zoom| x half-height) in % frame width / s, 5-frame median, edits masked (+-2 frames);
// moves = runs > 10 %/s of >= 6 frames, classified by the dominant integrated component; peak position measured on the
// drift envelope (> 2 %/s); jitter = high-frequency residual |tx - med5(tx)| + |ty - med5(ty)| (% width / frame).
//   VIDEO=<id> npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/camstats.ts [--json out.json] [--frames]
import {motion, MOVES, TK, WORDS_REAL, inWhip} from '../camera/camera';
import {TOTAL} from '../core/clock';
import * as fs from 'fs';

const med5 = (x: number[]) => x.map((_, i) => { const a = x.slice(Math.max(0, i - 2), i + 3).sort((p, q) => p - q); return a[Math.floor(a.length / 2)]; });
const median = (a: number[]) => { if (!a.length) return NaN; const b = [...a].sort((p, q) => p - q); return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
export function camStats() {
  const n = TOTAL - 1, raw: number[] = [], tx: number[] = [], ty: number[] = [], lz: number[] = [], mask: boolean[] = [];
  for (let f = 0; f < n; f++) { const m = motion(f); raw.push(m.speed); tx.push(m.tx); ty.push(m.ty); lz.push(m.lz); mask.push(!m.cut); }
  const edit = mask.map((m, f) => !m || inWhip(f / 30) || inWhip((f + 1) / 30));
  for (let f = 0; f < n; f++) if (edit[f]) for (let d = -2; d <= 2; d++) if (f + d >= 0 && f + d < n) mask[f + d] = false;   // edits + hidden-cut whips masked like Rick's edits
  const v = med5(raw), vm = v.filter((_, i) => mask[i]);
  const pct = (th: number) => vm.filter((x) => x > th).length / vm.length;
  // segment moves (same rule as motion.py)
  const mv = v.map((x, i) => x > 10 && mask[i]); const segs: [number, number][] = [];
  for (let i = 0; i < n;) { if (mv[i]) { let j = i; while (j + 1 < n && (mv[j + 1] || (j + 2 < n && mv[j + 2] && mask[j + 1]))) j++; if (j - i + 1 >= 6) segs.push([i, j]); i = j + 1; } else i++; }
  const moves = segs.map(([a, b]) => {
    let a2 = a, b2 = b;
    while (a2 > 1 && mask[a2 - 1] && v[a2 - 1] > 2 && v[a2 - 1] < v[a2] * 1.05 && a - a2 < 15) a2--;
    while (b2 < n - 1 && mask[b2 + 1] && v[b2 + 1] > 2 && v[b2 + 1] < v[b2] * 1.05 && b2 - b < 30) b2++;
    const prof = v.slice(a2, b2 + 1), L2 = prof.length, pk = prof.indexOf(Math.max(...prof)), q = Math.max(1, Math.floor(L2 / 5));
    let Z = 0, X = 0, Y = 0; for (let k = a; k <= b; k++) { Z += lz[k]; X += tx[k]; Y += ty[k]; }
    const comp: Record<string, number> = {[Z > 0 ? 'push' : 'pull']: Math.abs(Z) * 16 / 9 / 2 * 100, pan: Math.abs(X), tilt: Math.abs(Y)};
    const typ = Object.keys(comp).sort((p, r) => comp[r] - comp[p])[0], combo = Object.keys(comp).filter((k) => k !== typ && comp[k] > 0.35 * comp[typ]);
    const seg = v.slice(a, b + 1);
    return {t0: a2 / 30, t1: b2 / 30, dur: L2 / 30, type: typ, combo, zoom: Math.exp(Z), vmean: seg.reduce((s, x) => s + x, 0) / seg.length, vpeak: Math.max(...seg), peakpos: pk / Math.max(1, L2 - 1),
      easein: prof.slice(0, q).reduce((s, x) => s + x, 0) / q / Math.max(...prof), easeout: prof.slice(-q).reduce((s, x) => s + x, 0) / q / Math.max(...prof),
      coreIn: (() => { const c = Math.max(1, Math.floor(seg.length / 5)); return seg.slice(0, c).reduce((s, x) => s + x, 0) / c / Math.max(...seg); })(),
      coreOut: (() => { const c = Math.max(1, Math.floor(seg.length / 5)); return seg.slice(-c).reduce((s, x) => s + x, 0) / c / Math.max(...seg); })()};
  });
  const holds: number[] = []; for (let k = 1; k < segs.length; k++) { const g = (segs[k][0] - segs[k - 1][1] - 1) / 30; if (g > 0) holds.push(g); }
  const holdV = v.filter((x, i) => mask[i] && !mv[i]);
  const hf: number[] = [], hfAt: [number, number][] = [], mtx = med5(tx), mty = med5(ty); for (let i = 0; i < n; i++) if (mask[i]) { const h = Math.abs(tx[i] - mtx[i]) + Math.abs(ty[i] - mty[i]); hf.push(h); hfAt.push([i, h]); }
  const hfTop = hfAt.sort((p, q) => q[1] - p[1]).slice(0, 6);
  // acceleration spikes: second difference of the raw per-frame image velocity (% width / frame^2), outside edits
  const acc: number[] = []; for (let i = 1; i + 1 < n; i++) if (mask[i - 1] && mask[i] && mask[i + 1]) acc.push(Math.hypot(tx[i + 1] - 2 * tx[i] + tx[i - 1], ty[i + 1] - 2 * ty[i] + ty[i - 1], (lz[i + 1] - 2 * lz[i] + lz[i - 1]) * 88.9));
  const types: Record<string, number> = {}; for (const m of moves) types[m.type] = (types[m.type] ?? 0) + 1;
  const dur = n / 30, fast = moves.filter((m) => m.vpeak >= 200), stdm = moves.filter((m) => m.vpeak < 200);
  // arrival vs the stressed syllable: frame where the image travel of the key's move reaches 90 %
  const arrivals = MOVES.filter((m) => m.word).map((m) => {
    const a = Math.floor(m.ts * 30), b = Math.min(n - 1, Math.ceil(m.te * 30)); let tot = 0; const cum: number[] = [];
    for (let f = a; f <= b; f++) { tot += mask[f] ? raw[f] : 0; cum.push(tot); }
    const i90 = cum.findIndex((c) => c >= 0.9 * tot), t90 = (a + i90 + 1) / 30;
    return {take: m.take, j: m.j, word: m.word!.text, stress: m.word!.t, planned: m.arr, measured: t90, dFrames: Math.round((t90 - m.word!.t) * 30)};
  });
  return {dur, pctMoving5: pct(5), pctMoving10: pct(10), pctDrift2: pct(2), pctFast60: pct(60), nMoves: moves.length, movesPer10s: moves.length / dur * 10,
    medianMove: median(moves.map((m) => m.dur)), medianHold: median(holds), holdCreepMedian: median(holdV), peakPos: median(moves.map((m) => m.peakpos)),
    peakPosStd: median(stdm.map((m) => m.peakpos)), peakPosFast: median(fast.map((m) => m.peakpos)), easeIn: median(moves.map((m) => m.easein)), coreIn: median(moves.map((m) => m.coreIn)), coreOut: median(moves.map((m) => m.coreOut)), easeOut: median(moves.map((m) => m.easeout)),
    vmean: median(moves.map((m) => m.vmean)), vpeak: median(moves.map((m) => m.vpeak)), maxSpeed: Math.max(...vm), framesBlur: raw.filter((x) => x > 300).length,
    mix: Object.fromEntries(Object.entries(types).map(([k, c]) => [k, c / moves.length])), compound: moves.filter((m) => m.combo.length).length / Math.max(1, moves.length),
    pushZoom: median(moves.filter((m) => m.type === 'push').map((m) => m.zoom)), pullZoom: median(moves.filter((m) => m.type === 'pull').map((m) => m.zoom)),
    shakeHF: median(hf), shakeHFmax: Math.max(...hf), accP99: [...acc].sort((p, q) => p - q)[Math.floor(acc.length * 0.99)], accMax: Math.max(...acc),
    arrivals, moves, hfTop, speed: v, rawSpeed: raw, takes: TK.map((t) => ({name: t.name, t0: t.t0, keys: t.ks.length}))};
}
if (process.argv[1] && process.argv[1].includes('camstats')) {
  const r = camStats(), P = (x: number) => (x * 100).toFixed(0) + ' %', F = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
  const rows: [string, string, string][] = [
    ['moving > 5 %/s', P(r.pctMoving5), '77 %'], ['moving > 10 %/s', P(r.pctMoving10), '58 % (32-80)'], ['drift > 2 %/s', P(r.pctDrift2), '93 %'], ['fast > 60 %/s', P(r.pctFast60), '23 %'],
    ['moves / 10 s', F(r.movesPer10s, 1), '4.4 (top Shorts 5.7-6.0)'], ['median move', F(r.medianMove) + ' s', '1.17 s'], ['median hold', F(r.medianHold) + ' s', '0.6-0.8 s'],
    ['hold creep (median)', F(r.holdCreepMedian, 1) + ' %/s', '4 %/s (IQR 2-6)'], ['velocity peak (all)', F(r.peakPos), '0.42'], ['velocity peak (<200 %/s)', F(r.peakPosStd), '0.38'],
    ['velocity peak (snap >=200)', F(r.peakPosFast), '0.28'], ['ease-in / ease-out (envelope)', F(r.easeIn) + ' / ' + F(r.easeOut), '0.29 / 0.23'], ['ease-in / out (>10 %/s core)', F(r.coreIn) + ' / ' + F(r.coreOut), '-'], ['move mean / peak speed', F(r.vmean, 0) + ' / ' + F(r.vpeak, 0), '52 / 95 %/s'],
    ['max speed', F(r.maxSpeed, 0) + ' %/s', '~1000 (Jar snap)'], ['mix push/pull/pan/tilt', ['push', 'pull', 'pan', 'tilt'].map((k) => P(r.mix[k] ?? 0)).join(' / '), '48 / 20 / 16 / 15 %'],
    ['compound moves', P(r.compound), '~60 %'], ['push zoom / pull zoom', 'x' + F(r.pushZoom) + ' / x' + F(r.pullZoom), 'x1.41 / x0.56'],
    ['shake HF residual', F(r.shakeHF, 4) + ' %W/f (max ' + F(r.shakeHFmax, 3) + ')', '0.01 %W/f'], ['accel p99 / max', F(r.accP99, 3) + ' / ' + F(r.accMax, 3) + ' %W/f2', '-'],
    ['frames > 300 %/s (blur)', String(r.framesBlur), 'snaps / whips only'],
  ];
  console.log('metric'.padEnd(30) + 'ours'.padEnd(34) + 'Rick');
  for (const [a, b, c] of rows) console.log(a.padEnd(30) + b.padEnd(34) + c);
  console.log('\nworst high-frequency frames:', r.hfTop.map((x) => `${x[0]}(${(x[0] / 30).toFixed(2)}s)=${x[1].toFixed(3)}`).join(' '));
  console.log('\nmoves:'); for (const m of r.moves) console.log(`  ${F(m.t0)}-${F(m.t1)} ${m.type.padEnd(5)} ${(m.combo.join('+') || '').padEnd(10)} zoom x${F(m.zoom)} mean ${F(m.vmean, 0)} peak ${F(m.vpeak, 0)} at ${F(m.peakpos)}`);
  console.log('\narrival (90 % of travel) vs stressed syllable (target -2..+3 frames):');
  for (const a of r.arrivals) console.log(`  ${(a.take + ':' + a.j).padEnd(10)} "${a.word}" stress ${F(a.stress)} measured ${F(a.measured)}  ${a.dFrames >= 0 ? '+' : ''}${a.dFrames} f${a.dFrames < -2 || a.dFrames > 3 ? '   <-- OFF' : ''}`);
  const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(r));
  void WORDS_REAL;
}
