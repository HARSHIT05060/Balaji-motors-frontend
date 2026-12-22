import os, cv2, numpy as np
img = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/images/scooter-pearl.jpg'))
h, w = img.shape[:2]
mask = np.zeros((h, w), np.uint8)
rect = (170, 20, 1130, 975)
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, rect, bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
mask[0:330, 170:585] = cv2.GC_BGD          # wall patch left of the mirror
mask[985:, :] = cv2.GC_BGD                 # floor below the tyres
cv2.grabCut(img, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
keep = np.zeros_like(fg)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > 1500:
        keep[lab == i] = 255
keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
cv2.imwrite('fg.png', keep)
over = img.copy(); over[keep == 0] = (over[keep == 0] * 0.25).astype(np.uint8)
cv2.imwrite('fg-vis.png', cv2.resize(over, None, fx=0.5, fy=0.5))
ys, xs = np.where(keep > 0); print('bbox', xs.min(), ys.min(), xs.max(), ys.max())
