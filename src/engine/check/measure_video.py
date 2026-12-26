# Measure a RENDERED video with the reference study's method (study/tools/camera/analyze.py + motion.py, condensed):
# Farneback dense flow at 216x384 -> RANSAC similarity per frame pair -> speed (% frame width / s) = (|tx|+|ty|+|ln s| x H/2) / W,
# 5-frame median; cut frames (flow can't explain the change) masked; moves = runs > 10 %/s >= 6 frames.
# Fast moves (where dense flow collapses) use the study's robust.py fallback: scale search + phase correlation at 108x192.
# Edits come from the engine (camstats --json -> takes[].t0), like the study's eye-verified edits.json.
#   uv run --with opencv-python-headless --with numpy python src/engine/check/measure_video.py out/camera/x.mp4 [out.json] [camstats.json]
# Compare with the engine's analytic numbers (camstats.ts) and with Rick (CAMERA-REPORT.md section 2).
import sys, json, subprocess, numpy as np, cv2
src = sys.argv[1]; W, H = 216, 384
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=30,scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
fr = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    fr.append(np.frombuffer(b, np.uint8).reshape(H, W))
n = len(fr); tx = np.zeros(n); ty = np.zeros(n); lz = np.zeros(n); res = np.zeros(n)
gy, gx = np.mgrid[8:H - 8:8, 8:W - 8:8]; srcp = np.stack([gx.ravel(), gy.ravel()], 1).astype(np.float32)
# the caption band (58-80 % height) is static text: keep it out of the fit
keep = (srcp[:, 1] < 0.58 * H) | (srcp[:, 1] > 0.80 * H)
for t in range(1, n):
    a, b = fr[t - 1], fr[t]
    flow = cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 4, 21, 3, 5, 1.1, 0)
    d = flow[gy.ravel(), gx.ravel()]; s0 = srcp[keep]; dst = s0 + d[keep]
    A, inl = cv2.estimateAffinePartial2D(s0, dst, method=cv2.RANSAC, ransacReprojThreshold=1.5, maxIters=2000, confidence=0.99)
    if A is None: res[t] = 99; continue
    s = np.hypot(A[0, 0], A[1, 0]); c = np.array([W / 2, H / 2]); cc = A[:, :2] @ c + A[:, 2] - c
    tx[t], ty[t], lz[t] = cc[0], cc[1], np.log(s)
    xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    wa = cv2.remap(a, xx - flow[..., 0], yy - flow[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    res[t] = float(np.mean(cv2.absdiff(wa, b)[16:-16, 16:-16]))
# ---- robust fallback (study robust.py) ----
w2, h2 = 108, 192; small = [cv2.resize(f, (w2, h2), interpolation=cv2.INTER_AREA).astype(np.float32) for f in fr]
win = cv2.createHanningWindow((w2, h2), cv2.CV_32F); SC = np.exp(np.linspace(-0.3, 0.3, 61))
def warp(img, s, x, y): M = np.array([[s, 0, (1 - s) * w2 / 2 + x], [0, s, (1 - s) * h2 / 2 + y]], np.float32); return cv2.warpAffine(img, M, (w2, h2), borderMode=cv2.BORDER_REFLECT)
def rs(a, b, s, x, y): return float(np.mean(np.abs(warp(a, s, x, y) - b)[12:-12, 12:-12]))
for t in range(1, n):
    a, b = small[t - 1], small[t]; s0 = np.exp(lz[t]); x0 = tx[t] / 2; y0 = ty[t] / 2; r0 = rs(a, b, s0, x0, y0)
    if r0 <= 2.0: continue
    best = (r0, s0, x0, y0); co = []
    for sc in SC[::3]:
        (dx, dy), _ = cv2.phaseCorrelate(warp(a, sc, 0, 0), b, win); co.append((rs(a, b, sc, dx, dy), sc))
    co.sort(); sb = co[0][1]
    for sc in SC[(SC > sb * 0.97) & (SC < sb * 1.03)]:
        (dx, dy), _ = cv2.phaseCorrelate(warp(a, sc, 0, 0), b, win); r = rs(a, b, sc, dx, dy)
        if r < best[0]: best = (r, sc, dx, dy)
    if best[0] < 0.8 * r0: lz[t] = np.log(best[1]); tx[t] = best[2] * 2; ty[t] = best[3] * 2
def med5(x): return np.array([np.median(x[max(0, i - 2):i + 3]) for i in range(len(x))])
v = med5((np.abs(tx) + np.abs(ty) + np.abs(lz) * H / 2) / W * 30 * 100)
if len(sys.argv) > 3:
    cs = json.load(open(sys.argv[3])); cut = np.zeros(n, bool)
    for tk in cs["takes"][1:]:
        f = int(round(tk["t0"] * 30)); cut[max(0, f - 4):f + 5] = True   # edit + hidden-cut whip window
else: cut = res > max(12.0, 4 * np.median(res))
mask = np.ones(n, bool); mask[0] = False
for i in np.where(cut)[0]: mask[max(0, i - 2):i + 3] = False
mv = (v > 10) & mask; segs = []; i = 0
while i < n:
    if mv[i]:
        j = i
        while j + 1 < n and (mv[j + 1] or (j + 2 < n and mv[j + 2] and mask[j + 1])): j += 1
        if j - i + 1 >= 6: segs.append((i, j))
        i = j + 1
    else: i += 1
moves = []
for a, b in segs:
    a2, b2 = a, b
    while a2 > 1 and mask[a2 - 1] and v[a2 - 1] > 2 and v[a2 - 1] < v[a2] * 1.05 and a - a2 < 15: a2 -= 1
    while b2 < n - 1 and mask[b2 + 1] and v[b2 + 1] > 2 and v[b2 + 1] < v[b2] * 1.05 and b2 - b < 30: b2 += 1
    prof = v[a2:b2 + 1]; pk = int(np.argmax(prof)); Z = lz[a:b + 1].sum(); X = tx[a:b + 1].sum(); Y = ty[a:b + 1].sum()
    comp = {"push" if Z > 0 else "pull": abs(Z) * H / 2, "pan": abs(X), "tilt": abs(Y)}; typ = max(comp, key=comp.get)
    moves.append(dict(t0=a2 / 30, t1=b2 / 30, type=typ, combo=[k for k in comp if k != typ and comp[k] > 0.35 * comp[typ]], vmean=float(v[a:b + 1].mean()), vpeak=float(v[a:b + 1].max()), peakpos=pk / max(1, len(prof) - 1), zoom=float(np.exp(Z))))
vm = v[mask]; hf = (np.abs(tx - med5(tx)) + np.abs(ty - med5(ty)))[mask] / W * 100
holds = [(segs[k][0] - segs[k - 1][1] - 1) / 30 for k in range(1, len(segs))]
types = {}
for m in moves: types[m["type"]] = types.get(m["type"], 0) + 1
out = dict(frames=n, cuts=int(cut.sum()), pct_moving10=float((vm > 10).mean()), pct_moving5=float((vm > 5).mean()), pct_drift=float((vm > 2).mean()), pct_fast=float((vm > 60).mean()),
           moves=len(moves), moves_per_10s=len(moves) / (n / 30) * 10, median_move=float(np.median([m["t1"] - m["t0"] for m in moves])), median_hold=float(np.median(holds)) if holds else None,
           hold_creep=float(np.median(v[mask & ~mv])), peak=float(np.median([m["peakpos"] for m in moves])),
           peak_std=float(np.median([m["peakpos"] for m in moves if m["vpeak"] < 200] or [np.nan])), peak_fast=float(np.median([m["peakpos"] for m in moves if m["vpeak"] >= 200] or [np.nan])),
           vmean=float(np.median([m["vmean"] for m in moves])), vpeak=float(np.median([m["vpeak"] for m in moves])), mix={k: c / len(moves) for k, c in types.items()},
           compound=sum(1 for m in moves if m["combo"]) / len(moves), shake_hf=float(np.median(hf)), list=moves)
for k, x in out.items():
    if k != "list": print(f"{k:16s} {x}")
if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], "w"))
