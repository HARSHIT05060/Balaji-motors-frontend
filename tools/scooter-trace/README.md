# Scooter outline tracing

Builds `frontend/components/intro/scooterOutline.js` (the intro / Technology line art)
from the product photo `frontend/public/images/scooter-pearl.jpg`.

1. `python mask.py`  – cuts the scooter out of the photo (OpenCV GrabCut) → `fg.png`
2. `python sil.py`   – extracts and smooths the outer silhouette → `sil.json`
3. `parts.js`        – panel lines, wheels, controls, traced by hand against the photo
                       (crop x170 y22, 1120×978; coordinates are crop pixels)
4. `node overlay.js` – draws `parts.js` over the photo (`ov.png`) to check the fit
5. `node wire.js`    – renders the final wireframe on dark (`wire.png`)
6. `node export.js`  – writes `scooterOutline.js`

Needs Python with `opencv-python-headless` + `numpy`, and Node with `sharp`.
To trace a different scooter photo, change the source path and crop in each script,
re-run 1–2, re-trace `parts.js` using the overlay, then export.
