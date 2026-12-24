"""Hide the cut-off "sotto" lettering at the right edge of flat foot films 5b and 6b.

Only bright letter pixels on the empty background are replaced, using the
background above and below them. The untouched originals stay in docs/assets/flat_foot.
"""
import os
from pathlib import Path
import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parents[1]
BOXES = {"fig5": (599, 588, 649, 616), "fig6": (620, 614, 652, 638)}  # left, top, right, bottom

for name, (x0, y0, x1, y1) in BOXES.items():
    image = Image.open(SITE / f"docs/assets/flat_foot/{name}.jpg")
    before = np.asarray(image).astype(float)
    after = before.copy()
    top, bottom = before[y0 - 3:y0, x0:x1].mean(0), before[y1:y1 + 3, x0:x1].mean(0)
    f = np.linspace(0, 1, y1 - y0)[:, None, None]
    after[y0:y1, x0:x1] = top * (1 - f) + bottom * f
    target = SITE / f"assets/flat_{name}_film.jpg"
    temporary = target.with_suffix(".jpg.tmp")
    Image.fromarray(after.round().astype("uint8")).save(
        temporary, "JPEG", qtables=image.quantization, subsampling=0,
        icc_profile=image.info.get("icc_profile"), dpi=image.info["dpi"])
    os.replace(temporary, target)
    saved = np.asarray(Image.open(target)).astype(float)
    outside = np.abs(saved - before)
    outside[y0 - 8:y1 + 8, x0 - 8:x1 + 8] = 0
    assert outside.max() <= 8, outside.max()
    print(name, image.size, "largest change outside the lettering:", outside.max())
