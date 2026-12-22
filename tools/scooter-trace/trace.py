"""
Traces the intro / Technology scooter outline from the real Tunwal Lithino Pro side photo.

  python trace.py <cut-out.png> <out.json>

The photo is a cut-out (alpha), trimmed and mirrored so the scooter faces right (src.png from
export.js). What it produces:
  * wheels: true circles fitted to the tyres (Hough) — drawn as geometry, never traced, so
    they stay round and can rotate about their hubs;
  * body silhouette: the cut-out minus both wheel discs minus the folded centre stand under
    the floorboard (the scooter stands on its two tyres only);
  * panel lines: borders between paint, black plastic and lamps inside the body;
  * every line labelled with the build stage it belongs to.
"""
import json, sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
H, W = img.shape[:2]
alpha = img[:, :, 3]
bgr = img[:, :, :3]

# ---------------------------------------------------------------- wheels
gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
gray[alpha < 128] = 160
g = cv2.medianBlur(gray, 5)

def hough(x0, x1):
    roi = g[560:H, x0:x1]
    c = cv2.HoughCircles(roi, cv2.HOUGH_GRADIENT, dp=1, minDist=400, param1=80, param2=30, minRadius=115, maxRadius=170)[0][0]
    return float(c[0] + x0), float(c[1] + 560), float(c[2])

rx, ry, rr = hough(0, 520)
fx, fy, fr = hough(900, W)
# Same 10-inch wheel front and rear: one radius, both tyres on one ground line.
R = round((rr + fr) / 2, 1)
GROUND = round(max(ry + rr, fy + fr), 1)
REAR = {'cx': round(rx, 1), 'cy': round(GROUND - R, 1), 'r': R}
FRONT = {'cx': round(fx, 1), 'cy': round(GROUND - R, 1), 'r': R}

# ---------------------------------------------------------------- body mask
body = (alpha > 128).astype(np.uint8) * 255
for w in (REAR, FRONT):
    cv2.circle(body, (int(round(w['cx'])), int(round(w['cy']))), int(w['r'] + 3), 0, -1)

# Folded centre stand: everything under the floor panel's lower edge between the swing arm
# and the front apron goes (leg, pivot, foot plate, spring).
FLOOR_EDGE = [(405, 772), (440, 742), (500, 745), (650, 752), (750, 762), (850, 780), (900, 790), (962, 798)]
stand_cut = np.array(FLOOR_EDGE + [(962, H), (405, H)], np.int32)
cv2.fillPoly(body, [stand_cut], 0)

body = cv2.morphologyEx(body, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, lab, stats, _ = cv2.connectedComponentsWithStats(body)
keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
body = np.where(lab == keep, 255, 0).astype(np.uint8)
# soften the cut-out's pixel noise so the contour reads as a drawn line, not a jagged edge
body = (cv2.GaussianBlur(body, (0, 0), 3.2) > 127).astype(np.uint8) * 255

# ---------------------------------------------------------------- helpers
def chaikin(p, it=3, closed=False):
    for _ in range(it):
        q = np.vstack([p, p[:1]]) if closed else p
        a, b = q[:-1], q[1:]
        n = np.empty((len(a) * 2, 2))
        n[0::2] = 0.75 * a + 0.25 * b
        n[1::2] = 0.25 * a + 0.75 * b
        p = n if closed else np.vstack([p[:1], n, p[-1:]])
    return p

def smooth(p, k=7, closed=True):
    if len(p) < k * 2:
        return p
    pad = k // 2
    q = np.vstack([p[-pad:], p, p[:pad]]) if closed else np.vstack([np.repeat(p[:1], pad, 0), p, np.repeat(p[-1:], pad, 0)])
    ker = np.ones(k) / k
    return np.c_[np.convolve(q[:, 0], ker, 'valid'), np.convolve(q[:, 1], ker, 'valid')]

def to_d(p):
    p = np.asarray(p, dtype=np.float32)
    # drop points that sit within half a pixel of the line through their neighbours
    p = cv2.approxPolyDP(p.reshape(-1, 1, 2), 0.5, False).reshape(-1, 2)
    return 'M' + f'{p[0,0]:.1f},{p[0,1]:.1f}' + 'L' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in p[1:])

def runs(points, keep_mask, min_len):
    """split a closed point list into open runs where keep_mask is True"""
    if keep_mask.all():
        return [points]
    k = int(np.argmin(keep_mask))
    points = np.roll(points, -k, axis=0); keep_mask = np.roll(keep_mask, -k)
    res, cur = [], []
    for pt, ok in zip(points, keep_mask):
        if ok: cur.append(pt)
        elif cur:
            res.append(np.array(cur)); cur = []
    if cur: res.append(np.array(cur))
    return [r for r in res if len(r) >= 2 and np.linalg.norm(np.diff(r, axis=0), axis=1).sum() >= min_len]

def near_wheel(p, pad=7):
    out = np.zeros(len(p), bool)
    for w in (REAR, FRONT):
        d = np.hypot(p[:, 0] - w['cx'], p[:, 1] - w['cy'])
        out |= d < w['r'] + pad
    return out

# ---------------------------------------------------------------- silhouette
cs, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
sil = max(cs, key=cv2.contourArea).reshape(-1, 2).astype(float)
sil = smooth(sil, 9)
sil = cv2.approxPolyDP(sil.reshape(-1, 1, 2).astype(np.float32), 3.6, True).reshape(-1, 2).astype(float)
sil = chaikin(sil, 4, closed=True)
# handlebar / mirror / headlight-cowl zone: black parts against the background trace lumpy,
# so that zone is drawn from measured lines instead (extras.js → handlebar, headlight)
BAR_ZONE = (770, 0, 1045, 268)
TAIL_ZONE = (56, 372, 162, 462)  # tail-lamp cluster, also drawn from measured lines
def in_box(p, b):
    return (p[:, 0] >= b[0]) & (p[:, 0] <= b[2]) & (p[:, 1] >= b[1]) & (p[:, 1] <= b[3])
in_bar = (sil[:, 0] >= BAR_ZONE[0]) & (sil[:, 0] <= BAR_ZONE[2]) & (sil[:, 1] <= BAR_ZONE[3])
silhouette_runs = runs(sil, ~near_wheel(sil, 6) & ~in_bar & ~in_box(sil, TAIL_ZONE), 30)
# panel-line regions to leave out entirely: a light reflection on the rear side panel
DROP_BOXES = [(296, 398, 472, 472)]

# ---------------------------------------------------------------- panel lines
hsv = cv2.cvtColor(cv2.bilateralFilter(bgr, 9, 40, 9), cv2.COLOR_BGR2HSV)
hue, sat, val = hsv[:, :, 0].astype(int), hsv[:, :, 1].astype(int), hsv[:, :, 2].astype(int)
inside = body > 0
paint = inside & (hue >= 82) & (hue <= 108) & (sat > 110) & (val > 70)
light = inside & (val > 175) & (sat < 70)
lamp_red = inside & ((hue < 8) | (hue > 170)) & (sat > 120) & (val > 90)
amber = inside & (hue >= 8) & (hue <= 25) & (sat > 150) & (val > 150)

def clean(m, k):
    m = m.astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((k + 2, k + 2), np.uint8))
    return m

edge_band = cv2.dilate(255 - body, np.ones((13, 13), np.uint8)) > 0  # silhouette already drawn
lines = []
# lamps only where lamps are (head: front cowl + apron; tail: rear) — elsewhere "light" is chrome/decals
LAMP_ZONES = [(1070, 360, 1215, 500)]
def in_zone(c):
    x, y, w, h = cv2.boundingRect(c)
    cx, cy = x + w / 2, y + h / 2
    return any(a <= cx <= c2 and b <= cy <= d for a, b, c2, d in LAMP_ZONES)

for name, m, k, min_len, eps in (('paint', paint, 9, 110, 4.0), ('light', light, 3, 40, 2.2), ('red', lamp_red, 3, 30, 1.8)):
    mm = clean(m, k)
    cs, hier = cv2.findContours(mm, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    for i, c in enumerate(cs):
        area = cv2.contourArea(c)
        is_hole = hier is not None and hier[0][i][3] != -1
        if name == 'paint' and is_hole and area < 14000:
            continue  # lettering / decal / badge cut into the paint
        x_, y_, w_, h_ = cv2.boundingRect(c)
        if name == 'paint' and y_ + h_ <= BAR_ZONE[3] + 4 and x_ >= BAR_ZONE[0] - 4:
            continue
        # paint: drop decal / reflection islands; lamps: only inside the lamp zones
        if name == 'paint' and area < 5000:
            continue
        if name != 'paint' and (area < 120 or not in_zone(c)):
            continue
        p = c.reshape(-1, 2).astype(float)
        p = smooth(p, 7 if name == 'paint' else 5)
        p = cv2.approxPolyDP(p.reshape(-1, 1, 2).astype(np.float32), eps, True).reshape(-1, 2).astype(float)
        p = chaikin(p, 4, closed=True)
        xi = np.clip(p[:, 0].round().astype(int), 0, W - 1); yi = np.clip(p[:, 1].round().astype(int), 0, H - 1)
        keepm = ~edge_band[yi, xi] & ~near_wheel(p, 4) & ~((p[:, 0] >= BAR_ZONE[0]) & (p[:, 0] <= BAR_ZONE[2]) & (p[:, 1] <= BAR_ZONE[3])) & ~in_box(p, TAIL_ZONE)
        for b in DROP_BOXES:
            keepm &= ~in_box(p, b)
        for r in runs(p, keepm, min_len):
            lines.append({'kind': name, 'pts': r})

# ---------------------------------------------------------------- stages
def stage(p, kind):
    cx, cy = p[:, 0].mean(), p[:, 1].mean()
    if kind == 'red' or (kind == 'light' and cx < 260 and cy < 520):
        return 'tail'
    if kind in ('light', 'amber') and cx > 930 and cy < 560:
        return 'headlight'
    if cy < 300 and cx > 700:
        return 'handlebar'
    if cx > FRONT['cx'] - FRONT['r'] - 20 and cy > 560:
        return 'front'  # front mudguard: built with the apron
    if cx > 880:
        return 'front'
    if cy > 600 and 360 < cx < 900:
        return 'floor'
    if cy < 470 and 150 < cx < 760:
        return 'seat'
    return 'rearBody'

parts = {k: [] for k in ['rearBody', 'seat', 'floor', 'front', 'frontSuspension', 'handlebar', 'headlight', 'tail']}
for r in silhouette_runs:
    # cut the long silhouette into pieces per stage so each stage draws its own contour
    labels = np.array([stage(r[max(0, i - 2):i + 3], 'sil') for i in range(len(r))])
    start = 0
    for i in range(1, len(r) + 1):
        if i == len(r) or labels[i] != labels[start]:
            seg = r[max(0, start - 1):i]
            if len(seg) >= 2:
                parts[labels[start]].append({'d': to_d(seg), 'sil': True, 'len': float(np.linalg.norm(np.diff(seg, axis=0), axis=1).sum())})
            start = i
for l in lines:
    p = l['pts']
    parts[stage(p, l['kind'])].append({'d': to_d(p), 'kind': l['kind'], 'len': float(np.linalg.norm(np.diff(p, axis=0), axis=1).sum())})

ys, xs = np.nonzero(alpha > 128)
json.dump({
    'size': [W, H],
    'bbox': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
    'ground': GROUND,
    'rear': REAR, 'front': FRONT,
    'silhouette': [to_d(r) for r in silhouette_runs],
    'parts': parts
}, open(out, 'w'))
print('wheels', REAR, FRONT, 'ground', GROUND)
print({k: len(v) for k, v in parts.items()}, 'sil runs', len(silhouette_runs))
cv2.imwrite(out.replace('.json', '-body.png'), body)
