# Кадр магазина «настоящий телефон» (2026-11-29): снимок iPhone внутри корпуса телефона, подпись сверху.
# Строка состояния снимка (реальные часы, батарея, значки других приложений) стирается и рисуется чистая:
# 9:41, полный заряд — как на рекламных кадрах Apple.
#   python3 compose-phone-shot.py <снимок.png> "Строка 1\nСтрока 2" <out.png> [ios|android] ["подстрока"]
#   ios     → 1290×2796 (App Store 6.7"/6.9"), корпус с Dynamic Island
#   android → 1080×2160 (Google Play, предел 2:1), корпус с точкой камеры, без признаков iPhone
# Шрифты: SHOT_FONT (Playfair Display, переменный) и SHOT_SANS (Manrope) — github.com/google/fonts, ofl/.
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BG = (14, 16, 22); GOLD = [(246, 222, 150), (214, 165, 78), (240, 190, 100), (170, 122, 48)]
if os.environ.get('SHOT_COLOR', 'teal') == 'teal': GOLD = [(110, 224, 186), (78, 204, 163), (66, 178, 142)]   # бирюза приложения (--ok #4ECCA3), как в прежнем наборе
CREAM = (232, 222, 200)

def font(path_env, default, size, weight):
    f = ImageFont.truetype(os.environ.get(path_env, default), size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f

def gold_text(canvas, xy, text, f, anchor='ma'):
    d = ImageDraw.Draw(canvas); box = d.textbbox(xy, text, font=f, anchor=anchor)
    w, h = box[2] - box[0], box[3] - box[1]
    g = Image.new('RGB', (1, h)); n = len(GOLD) - 1
    for y in range(h):
        t = y / max(1, h - 1) * n; i = min(int(t), n - 1); k = t - i
        g.putpixel((0, y), tuple(round(GOLD[i][c] * (1 - k) + GOLD[i + 1][c] * k) for c in range(3)))
    g = g.resize((w, h)); m = Image.new('L', canvas.size, 0)
    ImageDraw.Draw(m).text(xy, text, font=f, fill=255, anchor=anchor)
    canvas.paste(g, (box[0], box[1]), m.crop(box))

def background(W, H):
    bg = Image.new('RGB', (W, H), BG); glow = Image.new('L', (W, H), 0); d = ImageDraw.Draw(glow)
    d.ellipse((-W * 0.3, H * 0.30, W * 1.3, H * 1.15), fill=120)
    glow = glow.filter(ImageFilter.GaussianBlur(W * 0.18))
    warm = Image.new('RGB', (W, H), (92, 64, 24))
    return Image.composite(warm, bg, glow)

def clean_status(im, sb):
    """Стереть строку состояния: размытое зеркало полосы под ней."""
    w = im.width; strip = im.crop((0, sb, w, sb * 2)).transpose(Image.FLIP_TOP_BOTTOM)
    strip = strip.filter(ImageFilter.GaussianBlur(22))
    dark = Image.blend(strip, Image.new('RGB', strip.size, (10, 10, 12)), 0.35)
    im.paste(dark, (0, 0)); return im

def draw_status(im, platform, sb):
    d = ImageDraw.Draw(im); w = im.width; s = w / 1179; c = (255, 255, 255)
    ft = font('SHOT_SANS', 'Manrope.ttf', round(50 * s), 700)
    cy = round(sb * 0.5)
    if platform == 'ios':
        d.text((round(150 * s), cy), '9:41', font=ft, fill=c, anchor='mm')
        # Dynamic Island
        iw, ih = round(370 * s), round(108 * s)
        d.rounded_rectangle(((w - iw) // 2, cy - ih // 2, (w + iw) // 2, cy + ih // 2), radius=ih // 2, fill=(0, 0, 0))
        x = w - round(95 * s)               # батарея
        bw, bh = round(80 * s), round(38 * s)
        d.rounded_rectangle((x - bw, cy - bh // 2, x, cy + bh // 2), radius=round(10 * s), outline=(200, 200, 200), width=max(2, round(3 * s)))
        d.rounded_rectangle((x - bw + round(6 * s), cy - bh // 2 + round(6 * s), x - round(6 * s), cy + bh // 2 - round(6 * s)), radius=round(5 * s), fill=c)
        d.rounded_rectangle((x + round(3 * s), cy - round(8 * s), x + round(8 * s), cy + round(8 * s)), radius=2, fill=(200, 200, 200))
        x -= bw + round(30 * s)             # Wi-Fi
        wx, wy = x - round(26 * s), cy + round(16 * s)
        for r in (40, 26):
            rr = round(r * s); d.arc((wx - rr, wy - rr, wx + rr, wy + rr), 225, 315, fill=c, width=round(8 * s))
        rr = round(12 * s); d.pieslice((wx - rr, wy - rr, wx + rr, wy + rr), 225, 315, fill=c)
        x -= round(125 * s)                 # сигнал
        for i in range(4):
            bh2 = round((14 + i * 9) * s); bx = x + i * round(15 * s)
            d.rounded_rectangle((bx, cy + round(18 * s) - bh2, bx + round(10 * s), cy + round(18 * s)), radius=2, fill=c)
    else:
        d.text((round(110 * s), cy), '12:00', font=ft, fill=c, anchor='mm')
        r = round(26 * s); d.ellipse((w // 2 - r, cy - r, w // 2 + r, cy + r), fill=(0, 0, 0))
        x = w - round(80 * s); bw, bh = round(34 * s), round(56 * s)   # батарея вертикальная
        d.rounded_rectangle((x - bw, cy - bh // 2, x, cy + bh // 2), radius=round(6 * s), fill=c)
        x -= bw + round(34 * s)
        d.polygon([(x, cy + round(24 * s)), (x - round(52 * s), cy + round(24 * s)), (x, cy - round(26 * s))], fill=c)  # сигнал
        x -= round(80 * s); rr = round(32 * s)
        d.pieslice((x - rr, cy - rr + round(10 * s), x + rr, cy + rr + round(10 * s)), 225, 315, fill=c)              # Wi-Fi
    return im

def compose(src, caption, out, platform='ios', sub=None):
    W, H = (1290, 2796) if platform == 'ios' else (1080, 2160)
    canvas = background(W, H)
    shot = Image.open(src).convert('RGB'); sb = round(shot.height * 0.054)   # 138 px у 2556
    shot = draw_status(clean_status(shot, sb), platform, sb)
    if platform == 'android':                    # Play: экран 9:19.5 → обрезаем низ под 2:1-холст не нужно, просто масштаб
        pass
    # корпус
    lines = caption.split('\n'); fs = round(W * 0.072)
    f = font('SHOT_FONT', 'Playfair.ttf', fs, 560)
    while max(ImageDraw.Draw(canvas).textlength(l, font=f) for l in lines) > W * 0.88: fs -= 4; f = font('SHOT_FONT', 'Playfair.ttf', fs, 560)
    lh = round(fs * 1.18); top = round(H * 0.055)
    for i, l in enumerate(lines): gold_text(canvas, (W // 2, top + i * lh), l, f)
    y = top + lh * len(lines)
    if sub:
        fsub = font('SHOT_SANS', 'Manrope.ttf', round(W * 0.034), 500)
        ImageDraw.Draw(canvas).text((W // 2, y + round(W * 0.02)), sub, font=fsub, fill=CREAM, anchor='ma'); y += round(W * 0.065)
    ptop = y + round(H * 0.035)
    bez = round(W * 0.022); ph = H - ptop + round(H * 0.06)          # телефон уходит за нижний край
    sw = round((ph - 2 * bez) * shot.width / shot.height); pw = sw + 2 * bez
    if pw > W * 0.80:
        pw = round(W * 0.80); sw = pw - 2 * bez; ph = round(sw * shot.height / shot.width) + 2 * bez
    px = (W - pw) // 2; R = round(pw * 0.13)
    sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rounded_rectangle((px - 10, ptop + 30, px + pw + 10, ptop + ph + 50), radius=R, fill=200)
    canvas.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(50)))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((px - 6, ptop - 6, px + pw + 6, ptop + ph + 6), radius=R + 6, fill=(120, 96, 58))   # кант
    d.rounded_rectangle((px - 2, ptop - 2, px + pw + 2, ptop + ph + 2), radius=R + 2, fill=(196, 160, 98))
    d.rounded_rectangle((px, ptop, px + pw, ptop + ph), radius=R, fill=(6, 6, 8))
    shot = shot.resize((sw, round(sw * shot.height / shot.width)), Image.LANCZOS)
    m = Image.new('L', shot.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), radius=R - bez, fill=255)
    canvas.paste(shot, (px + bez, ptop + bez), m)
    canvas.save(out)

if __name__ == '__main__':
    a = sys.argv[1:]
    compose(a[0], a[1].replace('\\n', '\n'), a[2], a[3] if len(a) > 3 else 'ios', a[4] if len(a) > 4 else None)
