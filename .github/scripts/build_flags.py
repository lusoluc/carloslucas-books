#!/usr/bin/env python3
"""
Builds 17 high-precision 96x96 Retina .webp flag icons (4x supersampled from
384x384) under assets/flags/ plus a visual QA contact sheet at both 96px and
30px circular pin scale.

Zero external CDNs, zero inline SVG, zero cookies.
"""
from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FLAGS_DIR = ROOT / "assets" / "flags"
CONTACT_SHEET = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/b64aa659-0481-4aa3-919d-9eb684a261e4/scratch/flags_contact_sheet.png"
)

S = 384  # 4x supersampled canvas
OUT = 96


def hex_rgb(h: str) -> tuple[int, int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


def new_canvas(bg: str = "#FFFFFF") -> tuple[Image.Image, ImageDraw.ImageDraw]:
    im = Image.new("RGBA", (S, S), hex_rgb(bg))
    return im, ImageDraw.Draw(im)


def star_poly(cx: float, cy: float, r_outer: float, r_inner: float, points: int = 5, start_deg: float = -90.0) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    step = math.pi / points
    ang0 = math.radians(start_deg)
    for k in range(points * 2):
        r = r_outer if k % 2 == 0 else r_inner
        a = ang0 + k * step
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def draw_union_jack(im: Image.Image, x0: int, y0: int, w: int, h: int) -> None:
    """Crisp clipped Union Jack inside box (x0, y0, w, h)."""
    uj = Image.new("RGBA", (w, h), hex_rgb("#012169"))
    d = ImageDraw.Draw(uj)
    # White saltire diagonals
    sw = max(8, round(min(w, h) * 0.20))
    d.line([(0, 0), (w, h)], fill=hex_rgb("#FFFFFF"), width=sw)
    d.line([(w, 0), (0, h)], fill=hex_rgb("#FFFFFF"), width=sw)

    # Red St. Patrick saltire (slightly thinner & pinwheeled cleanly)
    sr = max(4, round(min(w, h) * 0.115))
    d.line([(0, 0), (w, h)], fill=hex_rgb("#C8102E"), width=sr)
    d.line([(w, 0), (0, h)], fill=hex_rgb("#C8102E"), width=sr)

    # White St. George cross fimbriation
    cw = max(10, round(min(w, h) * 0.30))
    d.rectangle([0, h // 2 - cw // 2, w, h // 2 + cw // 2], fill=hex_rgb("#FFFFFF"))
    d.rectangle([w // 2 - cw // 2, 0, w // 2 + cw // 2, h], fill=hex_rgb("#FFFFFF"))

    # Red St. George cross
    cr = max(6, round(min(w, h) * 0.18))
    d.rectangle([0, h // 2 - cr // 2, w, h // 2 + cr // 2], fill=hex_rgb("#C8102E"))
    d.rectangle([w // 2 - cr // 2, 0, w // 2 + cr // 2, h], fill=hex_rgb("#C8102E"))

    im.paste(uj, (x0, y0), uj)


def flag_de() -> Image.Image:
    im, d = new_canvas()
    d.rectangle([0, 0, S, S // 3], fill=hex_rgb("#111111"))
    d.rectangle([0, S // 3, S, (2 * S) // 3], fill=hex_rgb("#DD0000"))
    d.rectangle([0, (2 * S) // 3, S, S], fill=hex_rgb("#FFCC00"))
    return im


def flag_at() -> Image.Image:
    im, d = new_canvas()
    d.rectangle([0, 0, S, S // 3], fill=hex_rgb("#ED2939"))
    d.rectangle([0, S // 3, S, (2 * S) // 3], fill=hex_rgb("#FFFFFF"))
    d.rectangle([0, (2 * S) // 3, S, S], fill=hex_rgb("#ED2939"))
    return im


def flag_ch() -> Image.Image:
    im, d = new_canvas("#D52B1E")
    arm_w = round(S * 0.18)
    arm_l = round(S * 0.56)
    cx = cy = S // 2
    d.rectangle([cx - arm_w // 2, cy - arm_l // 2, cx + arm_w // 2, cy + arm_l // 2], fill=hex_rgb("#FFFFFF"))
    d.rectangle([cx - arm_l // 2, cy - arm_w // 2, cx + arm_l // 2, cy + arm_w // 2], fill=hex_rgb("#FFFFFF"))
    return im


def flag_uk() -> Image.Image:
    im, _ = new_canvas("#012169")
    draw_union_jack(im, 0, 0, S, S)
    return im


def flag_ie() -> Image.Image:
    im, d = new_canvas()
    d.rectangle([0, 0, round(S * 0.36), S], fill=hex_rgb("#169B62"))
    d.rectangle([round(S * 0.36), 0, round(S * 0.64), S], fill=hex_rgb("#FFFFFF"))
    d.rectangle([round(S * 0.64), 0, S, S], fill=hex_rgb("#FF883E"))
    return im


def flag_us() -> Image.Image:
    im, d = new_canvas("#FFFFFF")
    # 13 crisp stripes framed cleanly inside the circle
    n_stripes = 13
    sh = S / n_stripes
    for i in range(n_stripes):
        if i % 2 == 0:
            d.rectangle([0, round(i * sh), S, round((i + 1) * sh)], fill=hex_rgb("#B22234"))
    # Navy canton placed comfortably inside the circular pin safe zone (7 stripes tall, ~54% width)
    cw = round(S * 0.54)
    ch = round(7 * sh)
    d.rectangle([0, 0, cw, ch], fill=hex_rgb("#3C3B6E"))
    # Clean star grid inside visible circular quadrant (rows x: 0.19..0.48, y: 0.17..0.48)
    for row in range(4):
        sy = round(S * (0.16 + row * 0.10))
        cols = 4 if row % 2 == 0 else 3
        x_start = 0.15 if row % 2 == 0 else 0.205
        for col in range(cols):
            sx = round(S * (x_start + col * 0.105))
            d.polygon(star_poly(sx, sy, 13, 5.2, 5), fill=hex_rgb("#FFFFFF"))
    return im


def flag_ca() -> Image.Image:
    im, d = new_canvas("#FFFFFF")
    # Wider red side bands inside square so crimson edges stay unmistakable inside circular clip
    side_w = round(S * 0.275)
    d.rectangle([0, 0, side_w, S], fill=hex_rgb("#D80621"))
    d.rectangle([S - side_w, 0, S, S], fill=hex_rgb("#D80621"))
    # Crisp 11-pointed Canadian Maple Leaf polygon centered at (cx, cy)
    cx, cy = S / 2, S / 2 + 3
    sc = S / 384.0 * 0.94
    raw_pts = [
        (0, -108), (19, -68), (44, -74), (33, -24),
        (78, -50), (74, -26), (108, -16), (92, 16),
        (102, 34), (48, 44), (56, 62), (7, 56),
        (9, 108), (-9, 108), (-7, 56), (-56, 62),
        (-48, 44), (-102, 34), (-92, 16), (-108, -16),
        (-74, -26), (-78, -50), (-33, -24), (-44, -74),
        (-19, -68),
    ]
    pts = [(cx + dx * sc, cy + dy * sc) for dx, dy in raw_pts]
    d.polygon(pts, fill=hex_rgb("#D80621"))
    return im


def flag_au() -> Image.Image:
    im, d = new_canvas("#012169")
    # Compact framed Union Jack clearly visible inside circle quadrant
    draw_union_jack(im, round(S * 0.06), round(S * 0.14), round(S * 0.44), round(S * 0.30))
    # Prominent 7-pointed Commonwealth Star below Union Jack
    d.polygon(star_poly(S * 0.30, S * 0.70, 36, 15, 7), fill=hex_rgb("#FFFFFF"))
    # Southern Cross (5 crisp white stars on right half)
    cross = [
        (0.72, 0.24, 22, 9, 7),   # Gamma
        (0.58, 0.46, 22, 9, 7),   # Beta
        (0.84, 0.42, 22, 9, 7),   # Delta
        (0.72, 0.74, 24, 10, 7),  # Alpha
        (0.77, 0.56, 14, 6, 5),   # Epsilon
    ]
    for fx, fy, r1, r2, p in cross:
        d.polygon(star_poly(S * fx, S * fy, r1, r2, p), fill=hex_rgb("#FFFFFF"))
    return im


def flag_nz() -> Image.Image:
    im, d = new_canvas("#012169")
    # Compact framed Union Jack clearly visible inside circle quadrant
    draw_union_jack(im, round(S * 0.06), round(S * 0.14), round(S * 0.44), round(S * 0.30))
    # Distinctive 4 crimson Southern Cross stars with thick bright white borders
    stars = [
        (0.68, 0.24, 28, 12),  # Top
        (0.54, 0.48, 26, 11),  # Left
        (0.82, 0.43, 26, 11),  # Right
        (0.68, 0.74, 32, 13.5),# Bottom
    ]
    for fx, fy, r1, r2 in stars:
        d.polygon(star_poly(S * fx, S * fy, r1 + 6.5, r2 + 3.2, 5), fill=hex_rgb("#FFFFFF"))
        d.polygon(star_poly(S * fx, S * fy, r1, r2, 5), fill=hex_rgb("#CC142B"))
    return im


def flag_in() -> Image.Image:
    im, d = new_canvas("#FFFFFF")
    d.rectangle([0, 0, S, S // 3], fill=hex_rgb("#FF9933"))
    d.rectangle([0, (2 * S) // 3, S, S], fill=hex_rgb("#138808"))
    # Navy Ashoka Chakra wheel with 16 visible clean spokes + rim
    cx = cy = S / 2
    r = S * 0.135
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=hex_rgb("#000080"), width=6)
    d.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=hex_rgb("#000080"))
    for k in range(16):
        a = math.radians(k * 22.5)
        d.line([(cx, cy), (cx + (r - 3) * math.cos(a), cy + (r - 3) * math.sin(a))], fill=hex_rgb("#000080"), width=3)
    return im


def flag_pk() -> Image.Image:
    im, d = new_canvas("#01411C")
    # Place white hoist strip cleanly inside circular safe zone (~31% from left edge)
    d.rectangle([0, 0, round(S * 0.31), S], fill=hex_rgb("#FFFFFF"))
    # Tilted white crescent & crisp 5-pointed star centered right
    cx, cy = S * 0.63, S * 0.50
    ro = S * 0.21
    d.ellipse([cx - ro, cy - ro, cx + ro, cy + ro], fill=hex_rgb("#FFFFFF"))
    ri = S * 0.18
    ox, oy = cx + S * 0.055, cy - S * 0.045
    d.ellipse([ox - ri, oy - ri, ox + ri, oy + ri], fill=hex_rgb("#01411C"))
    d.polygon(star_poly(S * 0.72, S * 0.41, 28, 11, 5, start_deg=-72), fill=hex_rgb("#FFFFFF"))
    return im


def flag_es() -> Image.Image:
    im, d = new_canvas("#F1BF00")
    d.rectangle([0, 0, S, round(S * 0.25)], fill=hex_rgb("#AA151B"))
    d.rectangle([0, round(S * 0.75), S, S], fill=hex_rgb("#AA151B"))
    # Crisp editorial Coat of Arms framed comfortably inside center band
    cx, cy = S * 0.45, S * 0.50
    # Crown
    d.rectangle([cx - 24, cy - 58, cx + 24, cy - 38], fill=hex_rgb("#AA151B"))
    d.rectangle([cx - 26, cy - 44, cx + 26, cy - 36], fill=hex_rgb("#D4AF37"))
    # Pillars of Hercules
    d.rectangle([cx - 46, cy - 30, cx - 34, cy + 44], fill=hex_rgb("#C9C9C9"), outline=hex_rgb("#8B6914"), width=2)
    d.rectangle([cx + 34, cy - 30, cx + 46, cy + 44], fill=hex_rgb("#C9C9C9"), outline=hex_rgb("#8B6914"), width=2)
    # Central escutcheon shield
    d.rounded_rectangle([cx - 28, cy - 32, cx + 28, cy + 40], radius=12, fill=hex_rgb("#AA151B"), outline=hex_rgb("#D4AF37"), width=4)
    d.rectangle([cx, cy - 30, cx + 26, cy + 2], fill=hex_rgb("#F7D774"))
    d.rectangle([cx - 26, cy + 2, cx, cy + 32], fill=hex_rgb("#F7D774"))
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=hex_rgb("#0039A6"))
    return im


def flag_pt() -> Image.Image:
    im, d = new_canvas("#FF0000")
    split = round(S * 0.45)
    d.rectangle([0, 0, split, S], fill=hex_rgb("#006600"))
    # Golden armillary sphere centered cleanly on seam
    cx, cy = split, S // 2
    r = round(S * 0.19)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=hex_rgb("#FFCC00"), width=9)
    d.ellipse([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], outline=hex_rgb("#FFCC00"), width=5)
    d.line([(cx - r, cy), (cx + r, cy)], fill=hex_rgb("#FFCC00"), width=6)
    d.line([(cx, cy - r), (cx, cy + r)], fill=hex_rgb("#FFCC00"), width=6)
    # Outer red shield + inner white shield + blue quinas cross
    sw, sh = 42, 52
    d.rounded_rectangle([cx - sw, cy - sh, cx + sw, cy + sh], radius=16, fill=hex_rgb("#D81E05"), outline=hex_rgb("#222222"), width=3)
    iw, ih = 24, 34
    d.rounded_rectangle([cx - iw, cy - ih, cx + iw, cy + ih], radius=8, fill=hex_rgb("#FFFFFF"))
    for qx, qy in [(cx, cy - 16), (cx, cy), (cx, cy + 16), (cx - 12, cy), (cx + 12, cy)]:
        d.rectangle([qx - 4, qy - 5, qx + 4, qy + 5], fill=hex_rgb("#003399"))
    return im


def flag_br() -> Image.Image:
    im, d = new_canvas("#009C3B")
    cx, cy = S // 2, S // 2
    dw, dh = round(S * 0.36), round(S * 0.27)
    d.polygon([(cx, cy - dh), (cx + dw, cy), (cx, cy + dh), (cx - dw, cy)], fill=hex_rgb("#FFDF00"))
    gr = round(S * 0.165)
    d.ellipse([cx - gr, cy - gr, cx + gr, cy + gr], fill=hex_rgb("#002776"))
    # White curved banner across globe
    d.arc([cx - gr - 30, cy - 18, cx + gr + 30, cy + 95], start=200, end=340, fill=hex_rgb("#FFFFFF"), width=13)
    return im


def flag_ao() -> Image.Image:
    im, d = new_canvas("#000000")
    d.rectangle([0, 0, S, S // 2], fill=hex_rgb("#CC092F"))
    cx, cy = S // 2, S // 2
    gold = hex_rgb("#FFCB00")
    # Half cogwheel arc on right side
    r_out = 72
    d.arc([cx - r_out, cy - r_out, cx + r_out, cy + r_out], start=-80, end=95, fill=gold, width=18)
    for deg in range(-75, 96, 28):
        a = math.radians(deg)
        tx, ty = cx + (r_out + 2) * math.cos(a), cy + (r_out + 2) * math.sin(a)
        d.rectangle([tx - 7, ty - 7, tx + 7, ty + 7], fill=gold)
    # Centered 5-pointed star slightly left-up
    d.polygon(star_poly(cx - 8, cy - 6, 30, 12, 5), fill=gold)
    # Diagonal machete blade & handle
    d.line([(cx - 46, cy + 48), (cx + 58, cy - 18)], fill=gold, width=14)
    return im


def flag_mz() -> Image.Image:
    im, d = new_canvas("#007168")
    # Horizontal bands: green top, white fimbriation, black middle, white fimbriation, gold bottom
    d.rectangle([0, round(S * 0.34), S, round(S * 0.66)], fill=hex_rgb("#FFFFFF"))
    d.rectangle([0, round(S * 0.37), S, round(S * 0.63)], fill=hex_rgb("#111111"))
    d.rectangle([0, round(S * 0.66), S, S], fill=hex_rgb("#FCE100"))
    # Red triangle reaching well into circular visible area
    d.polygon([(0, 0), (round(S * 0.52), S // 2), (0, S)], fill=hex_rgb("#D21034"))
    # Centered golden star + white open book motif inside triangle
    sx, sy = S * 0.24, S * 0.50
    d.polygon(star_poly(sx, sy, 44, 18, 5), fill=hex_rgb("#FCE100"))
    d.rectangle([sx - 18, sy - 6, sx + 18, sy + 14], fill=hex_rgb("#FFFFFF"))
    d.line([(sx, sy - 8), (sx, sy + 16)], fill=hex_rgb("#222222"), width=4)
    return im


def flag_lt() -> Image.Image:
    im, d = new_canvas()
    d.rectangle([0, 0, S, S // 3], fill=hex_rgb("#FDB913"))
    d.rectangle([0, S // 3, S, (2 * S) // 3], fill=hex_rgb("#006A44"))
    d.rectangle([0, (2 * S) // 3, S, S], fill=hex_rgb("#C1272D"))
    return im


GENERATORS = {
    "de": flag_de,
    "at": flag_at,
    "ch": flag_ch,
    "uk": flag_uk,
    "ie": flag_ie,
    "us": flag_us,
    "ca": flag_ca,
    "au": flag_au,
    "nz": flag_nz,
    "in": flag_in,
    "pk": flag_pk,
    "es": flag_es,
    "pt": flag_pt,
    "br": flag_br,
    "ao": flag_ao,
    "mz": flag_mz,
    "lt": flag_lt,
}


def make_circular_pin_preview(sq: Image.Image, size: int) -> Image.Image:
    """Renders a visual preview with subtle 3D gloss + circular mask matching CSS."""
    pad = 8
    total = size + pad * 2
    base = Image.new("RGBA", (total, total), (0, 0, 0, 0))
    # Soft shadow
    sh = Image.new("RGBA", (total, total), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.ellipse([pad, pad + 2, pad + size, pad + size + 2], fill=(27, 42, 74, 75))
    sh = sh.filter(ImageFilter.GaussianBlur(radius=2.5))
    base = Image.alpha_composite(base, sh)

    resized = sq.resize((size, size), Image.Resampling.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([1, 1, size - 2, size - 2], fill=255)
    ring = Image.new("RGBA", (total, total), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([pad - 1, pad - 1, pad + size + 1, pad + size + 1], fill=(255, 255, 255, 240))
    base = Image.alpha_composite(base, ring)
    base.paste(resized, (pad, pad), mask)
    return base


def main() -> None:
    FLAGS_DIR.mkdir(parents=True, exist_ok=True)
    rendered: dict[str, Image.Image] = {}
    for code, fn in GENERATORS.items():
        sq = fn()
        rendered[code] = sq
        out_img = sq.resize((OUT, OUT), Image.Resampling.LANCZOS).convert("RGB")
        out_path = FLAGS_DIR / f"{code}.webp"
        out_img.save(out_path, "WEBP", quality=92, method=6)
        print(f"Wrote assets/flags/{code}.webp ({out_path.stat().st_size} B)")

    # Build 4x5 labeled contact sheet at both 96px and 30px pin scale
    cols, rows = 5, 4
    cell_w, cell_h = 220, 175
    sheet = Image.new("RGBA", (cols * cell_w + 40, rows * cell_h + 70), hex_rgb("#FAF6F0"))
    sd = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    sd.text((24, 18), "3D Flag Pin QA Contact Sheet (Top: 96px macro, Bottom-Right: exact 30px Notizzettel pin)", fill=hex_rgb("#1B2A4A"), font=font)

    for idx, (code, sq) in enumerate(rendered.items()):
        r, c = divmod(idx, cols)
        x0 = 24 + c * cell_w
        y0 = 56 + r * cell_h
        # Card mockup
        sd.rounded_rectangle([x0, y0 + 18, x0 + 195, y0 + 150], radius=3, fill=hex_rgb("#FFFDF9"), outline=hex_rgb("#CFC5B4"), width=2)
        sd.line([(x0 + 1, y0 + 36), (x0 + 194, y0 + 36)], fill=(155, 27, 32, 75), width=2)
        big_pin = make_circular_pin_preview(sq, 92)
        small_pin = make_circular_pin_preview(sq, 30)
        sheet.paste(big_pin, (x0 + 16, y0 + 28), big_pin)
        sheet.paste(small_pin, (x0 + 132, y0 + 2), small_pin)
        sd.text((x0 + 134, y0 + 54), code.upper(), fill=hex_rgb("#1B2A4A"), font=font)
        sd.text((x0 + 134, y0 + 72), "30px pin", fill=hex_rgb("#5A5A5A"), font=font)

    CONTACT_SHEET.parent.mkdir(parents=True, exist_ok=True)
    sheet.convert("RGB").save(CONTACT_SHEET, "PNG")
    print(f"Wrote contact sheet: {CONTACT_SHEET}")


if __name__ == "__main__":
    main()
