# Scooter outline tracing

Builds `frontend/components/intro/scooterOutline.js`, the line art drawn by the homepage intro
(`components/intro/IntroLoader.jsx`) and the Technology section (`components/intro/ScooterArt.jsx`).

The reference is the real Tunwal Lithino Pro side photo,
`public/assets/products/lithino-pro/lithino-pro-side.webp`, trimmed and mirrored so that the scooter faces right.

## Steps

```sh
# 0. source image: trimmed + mirrored (Node, sharp)
node -e "require('sharp')('public/assets/products/lithino-pro/lithino-pro-side.webp').trim().flop().png().toFile('WORK/src.png')"

# 1. trace: finds both wheels (Hough circles, one ground line), removes the stand,
#    smooths the silhouette and colour contours, and splits them into drawing stages
python tools/scooter-trace/trace.py WORK/src.png WORK/trace.json

# 2. check: overlay.png (lines over the photo) and wire.png (final look on dark)
node tools/scooter-trace/preview.js WORK/src.png WORK/trace.json WORK

# 3. write components/intro/scooterOutline.js
node tools/scooter-trace/export.js WORK/trace.json
```

`WORK` is any scratch folder outside the repo. Requirements: Python with `opencv-python-headless` and `numpy`;
Node with `sharp` (already a dependency of the frontend).

## Files

- `trace.py`: wheel fit, body mask, smoothing, colour contours, and stage assignment
  (rear body → seat → floor → front → front suspension → handlebar → headlight → tail).
  The zones and boxes at the top of the file are pixel coordinates in `src.png`.
- `wheels.js`: wheel geometry (tyre, tread, rim, hub, spokes, motor bolts), built as true circles
  around the fitted hub centres, so they rotate without deforming.
- `extras.js`: lines measured by hand on `src.png` where photo tracing is noisy
  (shock and swing arm, mirror and handlebar, fork, tail lamp, headlamp).
- `preview.js`: overlay and wireframe renders for checking the fit.
- `export.js`: writes `VIEWBOX`, `WHEELS`, `SPIN`, `PARTS` (stages in drawing order) and `PULSE`.

There is intentionally no centre stand: the stand area is cut out of the mask in `trace.py`
(`FLOOR_EDGE`), so the scooter stands on its two tyres.
