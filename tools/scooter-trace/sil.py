import cv2, numpy as np, json
X0, Y0, X1, Y1 = 170, 22, 1290, 1000
fg = cv2.imread('fg.png', 0)[Y0:Y1, X0:X1]
fg = cv2.GaussianBlur(fg, (11, 11), 0); fg = (fg > 127).astype(np.uint8) * 255
cs, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cs, key=cv2.contourArea).reshape(-1, 2).astype(float)
# drop the handlebar/mirror zone (hand-traced separately): keep the longest run below it
keep = c[:, 1] >= 240
k = int(np.argmin(keep))            # a point inside the dropped zone
c = np.roll(c, -k, axis=0); keep = np.roll(keep, -k)
runs, cur = [], []
for pt, ok in zip(c, keep):
    if ok: cur.append(pt)
    elif cur: runs.append(np.array(cur)); cur = []
if cur: runs.append(np.array(cur))
run = max(runs, key=len)
s = cv2.approxPolyDP(run.reshape(-1, 1, 2).astype(np.float32), 3.4, False).reshape(-1, 2).astype(float)
def chaikin(p, it):
    for _ in range(it):
        a, b = p[:-1], p[1:]
        n = np.empty((len(a) * 2, 2)); n[0::2] = .75 * a + .25 * b; n[1::2] = .25 * a + .75 * b
        p = np.vstack([p[:1], n, p[-1:]])
    return p
p = chaikin(s, 4)[::3][6:-6]
# rear mudguard: the cut-out edge is rough there, smooth it harder
zone = (p[:, 0] < 95) & (p[:, 1] > 500) & (p[:, 1] < 740)
for _ in range(6):
    q = p.copy()
    for i in np.nonzero(zone)[0]:
        a, b = max(0, i - 4), min(len(p), i + 5)
        q[i] = p[a:b].mean(axis=0)
    p = q
if p[0][0] < p[-1][0]:   # run from the front (apron top) round the bottom to the tail
    p = p[::-1]
d = 'M' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in p[:1]) + 'L' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in p[1:])
json.dump({'silhouette': d, 'groundY': int(np.nonzero(fg)[0].max())}, open('sil.json', 'w'))
print(len(p), 'start', p[0].round(), 'end', p[-1].round(), 'ground', int(np.nonzero(fg)[0].max()))
