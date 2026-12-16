"""Build a sky backdrop (top 52.5% of the tonemapped panorama, desktop + mobile webp) and a 512x256 HDR
for image-based light from a Poly Haven pure-sky HDRI (CC0)."""
import sys, json, urllib.request, io, os
import numpy as np
opener = urllib.request.build_opener(); opener.addheaders = [("User-Agent", "aset-site-build/1.0")]; urllib.request.install_opener(opener)
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
name, out, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
files = json.load(urllib.request.urlopen(f"https://api.polyhaven.com/files/{name}"))
cache = os.path.join(os.path.dirname(__file__), "sky")
def get(url):
    p = os.path.join(cache, url.split("/")[-1])
    if not os.path.exists(p): urllib.request.urlretrieve(url, p)
    return p
# Backdrop
jpg = Image.open(get(files["tonemapped"]["url"])).convert("RGB")
W, H = jpg.size
crop = jpg.crop((0, 0, W, round(H * 0.525)))
for w, suffix, q in [(6144, "", 72), (3072, "-m", 72)]:
    im = crop.resize((w, round(crop.height * w / W)), Image.LANCZOS)
    im.save(f"{out}/{prefix}sky{suffix}.webp", quality=q, method=6)
# HDR: read RLE RGBE, 2x2 box-downsample to 512x256, write RLE RGBE.
def read_hdr(path):
    data = open(path, "rb").read()
    i = data.index(b"\n\n") + 2
    j = data.index(b"\n", i)
    dims = data[i:j].split(); h, w = int(dims[1]), int(dims[3]); pos = j + 1
    img = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        assert data[pos] == 2 and data[pos + 1] == 2; pos += 4
        for c in range(4):
            x = 0
            while x < w:
                n = data[pos]; pos += 1
                if n > 128:
                    n -= 128; img[y, x:x + n, c] = data[pos]; pos += 1
                else:
                    img[y, x:x + n, c] = np.frombuffer(data[pos:pos + n], np.uint8); pos += n
                x += n
    e = img[..., 3].astype(np.float64)
    f = np.where(e > 0, np.ldexp(1.0, (e - 136).astype(int)), 0)
    return img[..., :3] * f[..., None]
def write_hdr(path, rgb):
    h, w, _ = rgb.shape
    m = rgb.max(axis=2)
    mant, ex = np.frexp(m)
    scale = np.where(m > 1e-32, mant * 256.0 / np.maximum(m, 1e-32), 0)
    rgbe = np.zeros((h, w, 4), np.uint8)
    rgbe[..., :3] = np.clip(rgb * scale[..., None], 0, 255).astype(np.uint8)
    rgbe[..., 3] = np.where(m > 1e-32, ex + 128, 0).astype(np.uint8)
    out = bytearray(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n" + f"-Y {h} +X {w}\n".encode())
    for y in range(h):
        out += bytes([2, 2, w >> 8, w & 255])
        for c in range(4):
            row = rgbe[y, :, c]; x = 0
            while x < w:
                run = 1
                while x + run < w and run < 127 and row[x + run] == row[x]: run += 1
                if run >= 4:
                    out += bytes([128 + run, row[x]]); x += run
                else:
                    start = x; x += 1
                    while x < w and x - start < 128:
                        if x + 3 < w and row[x] == row[x + 1] == row[x + 2] == row[x + 3]: break
                        x += 1
                    out += bytes([x - start]) + row[start:x].tobytes()
    open(path, "wb").write(out)
hdr = read_hdr(get(files["hdri"]["1k"]["hdr"]["url"]))
h, w, _ = hdr.shape
small = hdr.reshape(h // 2, 2, w // 2, 2, 3).mean(axis=(1, 3))
write_hdr(f"{out}/{prefix}sky-env.hdr", small)
print(name, {f: os.path.getsize(f"{out}/{f}") // 1024 for f in os.listdir(out) if f.startswith(prefix + "sky")})
