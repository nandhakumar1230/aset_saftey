"""Texture edits for the port scene: ASET lettering on the ship's hull; a clean container texture."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
R = "raw/"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

def blot(a, box):
    """Fill box with the median colour of its 4px border."""
    x0, y0, x1, y1 = box
    ring = np.concatenate([a[y0-4:y0, x0:x1].reshape(-1, 3), a[y1:y1+4, x0:x1].reshape(-1, 3), a[y0:y1, x0-4:x0].reshape(-1, 3), a[y0:y1, x1:x1+4].reshape(-1, 3)])
    a[y0:y1, x0:x1] = np.median(ring, axis=0)

# Hull: replace both "MRC" titles (stored upside down) with "ASET"; blot the small "MRC LINDA" names.
im = Image.open(R + "container_ship/textures/Hull_baseColor.png").convert("RGB")
a = np.asarray(im).copy()
bright = a.min(axis=2) > 150
titles = []
for y0, y1 in [(3600, 3830), (3850, 4096)]:
    ys, xs = np.where(bright[y0:y1])
    titles.append((xs.min(), ys.min() + y0, xs.max() + 1, ys.max() + y0 + 1))
    a[ys.min() + y0 - 6: ys.max() + y0 + 7, xs.min() - 6: xs.max() + 7] = 0
# small names: bright pixels in the top 300 rows and in the black band around the bridge front
for (x0, y0, x1, y1) in [(0, 0, 4096, 330), (2300, 2250, 2900, 2450)]:
    m = bright[y0:y1, x0:x1]
    ys, xs = np.where(m)
    for (cx, cy) in set(zip(xs // 40, ys // 40)):
        bx, by = x0 + cx * 40, y0 + cy * 40
        sub = a[by:by + 40, bx:bx + 40]
        msk = sub.min(axis=2) > 150
        if msk.mean() < 0.5:  # thin text on a dark field
            sub[msk] = np.median(sub[~msk], axis=0)
img = Image.fromarray(a)
for (x0, y0, x1, y1) in titles:
    h = y1 - y0
    font = ImageFont.truetype(BOLD, int(h * 1.32))
    txt = Image.new("L", (int((x1 - x0) * 1.6), h + 40), 0)
    d = ImageDraw.Draw(txt)
    d.text((txt.width // 2, txt.height // 2), "A S E T", font=font, fill=255, anchor="mm")
    txt = ImageOps.flip(txt.crop(txt.getbbox()))
    txt = txt.resize((int(txt.width * h / txt.height), h))
    cx = (x0 + x1) // 2
    img.paste(Image.new("RGB", txt.size, (190, 190, 190)), (cx - txt.width // 2, y0), txt)
img.save("edit/hull.png")

# Container: remove the "COBARK LOGISTICS" lettering and arrow (one long side). Corrugation runs along the
# rows of that panel, so each row's median across the panel restores the plain wall.
im = Image.open(R + "classic_shipping_container_freegameready/textures/BODY_baseColor.jpeg").convert("RGB")
a = np.asarray(im).copy()
W = a.shape[1]; k = W / 1400
x0, x1, y0, y1 = int(548 * k), int(788 * k), int(640 * k), int(1228 * k)
# The other long side (same size, plain) replaces the lettered one.
sx = int(2 * k)
a[y0:y1, x0:x1] = a[y0:y1, sx:sx + (x1 - x0)]
body = a[: int(600 * k), : int(500 * k)].reshape(-1, 3)
gain = 175 / np.median(body.mean(axis=1))
a = np.clip(a.astype(float) * gain, 0, 255).astype(np.uint8)
Image.fromarray(a).save("edit/container.png")
print("titles", titles)

# Ship's deck containers: paint out every line's logo and lettering (MSC, CMA CGM, "MRC"…). The texture is
# flat panels in four colours; any pixel far from all four takes the panel colour around it.
im = Image.open(R + "container_ship/textures/Containers_baseColor.png").convert("RGB").resize((1024, 1024), Image.LANCZOS)
a = np.asarray(im).astype(float)
flat = a.reshape(-1, 3)
q = (flat // 12).astype(int)
keys, counts = np.unique(q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2], return_counts=True)
palette = []
for k in keys[np.argsort(-counts)]:
    c = np.array([k // 10000, (k // 100) % 100, k % 100]) * 12 + 6
    if all(np.abs(c - p).max() > 40 for p in palette):
        palette.append(c)
    if len(palette) == 4:
        break
palette = np.array(palette, float)
d = np.linalg.norm(a[:, :, None, :] - palette[None, None], axis=3)
label = d.argmin(axis=2)
off = d.min(axis=2) > 38
from PIL import ImageFilter
grow = np.asarray(Image.fromarray(off.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0
def blur(x, r=28):
    """Box average over a (2r+1)² window, via an integral image."""
    p = np.pad(x, r + 1, mode="edge").cumsum(0).cumsum(1)
    k = 2 * r + 1
    return (p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k])[: x.shape[0], : x.shape[1]] / (k * k)
votes, means = [], []
for i in range(4):
    m = ((label == i) & ~grow).astype(float)
    den = blur(m)
    votes.append(den)
    means.append(np.dstack([blur(a[:, :, c] * m) for c in range(3)]) / np.maximum(den, 1e-6)[..., None])
best = np.argmax(np.stack(votes), axis=0)
fill = np.take_along_axis(np.stack(means), best[None, ..., None].repeat(3, axis=3), axis=0)[0]
a[grow] = fill[grow]
Image.fromarray(a.astype(np.uint8)).save("edit/ship-containers.png")
print("ship containers palette", palette.astype(int).tolist(), "painted", int(grow.sum()))
