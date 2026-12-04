"""v68 sets (pre-rendered, ~55 % blurred like the RamonTale engine), props and Persian graphic cards."""
import math
import cairo
from palette_and_utils import (
    W, H, INK, WHITE, CREAM, CREAM_DARK, GOLD, GOLD_LIGHT, GOLD_DARK, CRIMSON, STAMP_RED, CHECK_GREEN,
    rounded_rect, fill_stroke, blur_surface, spring_pop, clamp, lerp, ease_out_cubic,
)
from fa_text import draw_text_fa, fa_digits

TURQ = (0.20, 0.62, 0.66)
TILE_BLUE = (0.18, 0.36, 0.62)
MARBLE = (0.95, 0.94, 0.90)
MARBLE_SHADE = (0.80, 0.80, 0.78)


def _surf():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    return s, cairo.Context(s)


def _arch(ctx, x, y, w, h):
    """Persian pointed arch opening (x,y = bottom-left)."""
    ctx.move_to(x, y)
    ctx.line_to(x, y - h * 0.62)
    ctx.curve_to(x, y - h * 0.86, x + w * 0.36, y - h * 0.92, x + w / 2, y - h)
    ctx.curve_to(x + w * 0.64, y - h * 0.92, x + w, y - h * 0.86, x + w, y - h * 0.62)
    ctx.line_to(x + w, y)
    ctx.close_path()


def _tile_band(ctx, x, y, w, h, c1=TILE_BLUE, c2=(0.96, 0.86, 0.50)):
    ctx.rectangle(x, y, w, h)
    fill_stroke(ctx, c1, INK, 2.5)
    step = h
    for k in range(int(w // step) + 1):
        cx = x + k * step + step / 2
        ctx.move_to(cx, y + 6)
        ctx.line_to(cx + step / 2 - 6, y + h / 2)
        ctx.line_to(cx, y + h - 6)
        ctx.line_to(cx - step / 2 + 6, y + h / 2)
        ctx.close_path()
        fill_stroke(ctx, c2, INK, 1.8)


def build_throne_hall():
    """Golestan palace, the marble-throne iwan: mirror-work, arches, red carpet (bright, warm)."""
    s, ctx = _surf()
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0, 0.86, 0.74, 0.56)
    pat.add_color_stop_rgb(1, 0.72, 0.56, 0.40)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    # mirror-work back wall (aineh-kari): silver diamonds
    for r in range(0, 9):
        for c in range(0, 26):
            x = c * 80 + (40 if r % 2 else 0)
            y = 40 + r * 56
            ctx.move_to(x, y)
            ctx.line_to(x + 40, y + 28)
            ctx.line_to(x, y + 56)
            ctx.line_to(x - 40, y + 28)
            ctx.close_path()
            v = 0.80 + 0.12 * math.sin(r * 1.7 + c * 0.9)
            fill_stroke(ctx, (v, v * 0.97, v * 0.92), (0.55, 0.48, 0.40), 1.6)
    # three big arches
    for ax in (180, 760, 1340):
        _arch(ctx, ax, 640, 400, 520)
        fill_stroke(ctx, (0.64, 0.80, 0.86), INK, 5)
    _tile_band(ctx, 0, 640, W, 44)
    # marble throne platform with columns
    ctx.rectangle(560, 520, 800, 170)
    fill_stroke(ctx, (0.88, 0.90, 0.78), INK, 4)
    for k in range(6):
        ctx.rectangle(600 + k * 140, 535, 40, 150)
        fill_stroke(ctx, (0.80, 0.84, 0.70), INK, 3)
    # floor + red carpet
    ctx.rectangle(0, 684, W, H - 684)
    fill_stroke(ctx, (0.80, 0.70, 0.56), INK, 3)
    ctx.move_to(760, 684)
    ctx.line_to(1160, 684)
    ctx.line_to(1420, H)
    ctx.line_to(500, H)
    ctx.close_path()
    fill_stroke(ctx, (0.66, 0.14, 0.14), INK, 3)
    # curtains
    for side in (0, 1):
        x0 = 0 if side == 0 else W - 170
        ctx.rectangle(x0, 0, 170, 760)
        fill_stroke(ctx, (0.62, 0.12, 0.16), INK, 4)
    return blur_surface(s, 21, 10.0)


def build_andaruni():
    """Inner courtyard of the harem: tiled walls, arched niches, long pool (bright day)."""
    s, ctx = _surf()
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0, 0.56, 0.78, 0.94)
    pat.add_color_stop_rgb(0.45, 0.86, 0.92, 0.96)
    pat.add_color_stop_rgb(1, 0.92, 0.84, 0.68)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    ctx.rectangle(0, 170, W, 520)
    fill_stroke(ctx, (0.93, 0.84, 0.66), INK, 3)
    for k in range(7):
        _arch(ctx, 40 + k * 270, 640, 200, 360)
        fill_stroke(ctx, (0.30, 0.52, 0.62), INK, 4)
        _arch(ctx, 62 + k * 270, 620, 156, 300)
        fill_stroke(ctx, (0.20, 0.36, 0.48), INK, 2.5)
    _tile_band(ctx, 0, 170, W, 40, TURQ)
    _tile_band(ctx, 0, 650, W, 40, TURQ)
    ctx.rectangle(0, 690, W, H - 690)
    fill_stroke(ctx, (0.86, 0.80, 0.70), INK, 3)
    # pool
    ctx.move_to(420, 760)
    ctx.line_to(1500, 760)
    ctx.line_to(1660, 1000)
    ctx.line_to(260, 1000)
    ctx.close_path()
    fill_stroke(ctx, (0.30, 0.68, 0.80), INK, 5)
    # potted cypress / pomegranate
    for px in (150, 1770):
        ctx.move_to(px, 720)
        ctx.curve_to(px - 60, 560, px - 10, 380, px, 340)
        ctx.curve_to(px + 10, 380, px + 60, 560, px, 720)
        fill_stroke(ctx, (0.18, 0.46, 0.30), INK, 3)
    return blur_surface(s, 21, 10.0)


def build_tabriz_room():
    """The crown prince's cold room in Tabriz: blue-grey wall, snowy window, cold brazier (dusk-bright)."""
    s, ctx = _surf()
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0, 0.62, 0.68, 0.78)
    pat.add_color_stop_rgb(1, 0.46, 0.50, 0.60)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    _tile_band(ctx, 0, 0, W, 44, (0.34, 0.40, 0.56), (0.80, 0.82, 0.88))
    # orosi (sash) window with coloured glass + snow outside
    rounded_rect(ctx, 1240, 150, 480, 420, 6)
    fill_stroke(ctx, (0.84, 0.90, 0.98), INK, 6)
    cols = [(0.86, 0.30, 0.30), (0.30, 0.56, 0.86), (0.96, 0.80, 0.30), (0.40, 0.70, 0.46)]
    for r in range(2):
        for c in range(4):
            ctx.rectangle(1258 + c * 114, 168 + r * 50, 100, 40)
            fill_stroke(ctx, cols[(r + c) % 4], INK, 2)
    for k in range(40):
        ctx.arc(1270 + (k * 53) % 440, 290 + (k * 37) % 260, 5, 0, math.pi * 2)
        ctx.set_source_rgba(1, 1, 1, 0.9)
        ctx.fill()
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(7)
    ctx.move_to(1480, 268)
    ctx.line_to(1480, 570)
    ctx.move_to(1240, 268)
    ctx.line_to(1720, 268)
    ctx.stroke()
    # niche shelf
    _arch(ctx, 200, 560, 260, 360)
    fill_stroke(ctx, (0.44, 0.48, 0.58), INK, 4)
    # floor + rug
    ctx.rectangle(0, 760, W, H - 760)
    fill_stroke(ctx, (0.52, 0.42, 0.34), INK, 4)
    ctx.save()
    ctx.translate(W / 2, 900)
    ctx.scale(1.0, 0.3)
    rounded_rect(ctx, -560, -260, 1120, 520, 30)
    fill_stroke(ctx, (0.60, 0.16, 0.18), INK, 6)
    rounded_rect(ctx, -470, -180, 940, 360, 24)
    fill_stroke(ctx, (0.18, 0.26, 0.46), INK, 4)
    ctx.restore()
    return blur_surface(s, 21, 10.0)


def build_shrine_dusk():
    """Blue-hour shrine courtyard: golden dome, arcade, pigeons' roosts (never pitch black)."""
    s, ctx = _surf()
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0, 0.30, 0.36, 0.62)
    pat.add_color_stop_rgb(0.6, 0.62, 0.52, 0.66)
    pat.add_color_stop_rgb(1, 0.50, 0.42, 0.48)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    ctx.arc(960, 430, 230, math.pi, 0)
    ctx.curve_to(1190, 300, 1010, 160, 960, 120)
    ctx.curve_to(910, 160, 730, 300, 730, 430)
    fill_stroke(ctx, (0.96, 0.76, 0.30), INK, 4)
    ctx.rectangle(700, 430, 520, 260)
    fill_stroke(ctx, (0.56, 0.58, 0.76), INK, 4)
    for k in range(9):
        _arch(ctx, 20 + k * 215, 760, 150, 230)
        fill_stroke(ctx, (0.26, 0.28, 0.44), INK, 3)
    ctx.rectangle(0, 760, W, H - 760)
    fill_stroke(ctx, (0.56, 0.52, 0.58), INK, 3)
    return blur_surface(s, 21, 10.0)


def blit(ctx, surf, zoom=1.0, pan_x=0.0, pan_y=0.0):
    ctx.save()
    ctx.translate(W / 2 + pan_x, H / 2 + pan_y)
    ctx.scale(zoom, zoom)
    ctx.translate(-W / 2, -H / 2)
    ctx.set_source_surface(surf, 0, 0)
    ctx.paint()
    ctx.restore()


# ---------------------------------------------------------------- props (always sharp)

def draw_slide(ctx, x, y, s=1.0):
    """The marble harem slide: a white ramp from a platform down into the pool (x,y = foot)."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    # platform on the left: white marble tower with turquoise tile bands, a pointed niche and veins
    # (pilot fix: it was a plain grey block)
    ctx.rectangle(-640, -520, 200, 520)
    fill_stroke(ctx, MARBLE, INK, 4.5)
    ctx.rectangle(-640, -520, 60, 520)                       # one-sided cel shadow
    ctx.set_source_rgba(0.0, 0.0, 0.0, 0.10)
    ctx.fill()
    for ty in (-520, -300, -60):
        _tile_band(ctx, -640, ty, 200, 34, TURQ)
    _arch(ctx, -595, -110, 110, 160)                          # niche
    fill_stroke(ctx, (0.30, 0.52, 0.62), INK, 3)
    ctx.set_source_rgba(0.55, 0.55, 0.60, 0.7)
    ctx.set_line_width(2)
    for k in range(4):
        vx = -620 + k * 48
        ctx.move_to(vx, -470 + k * 30)
        ctx.curve_to(vx + 30, -430 + k * 30, vx + 8, -390 + k * 30, vx + 36, -340 + k * 30)
    ctx.stroke()
    ctx.rectangle(-650, -540, 220, 24)                        # gold-trimmed top slab
    fill_stroke(ctx, GOLD, INK, 3.5)
    for k in range(7):
        ctx.rectangle(-440, -70 - k * 64, 70 - k * 8, 64)
        fill_stroke(ctx, MARBLE, INK, 3)
    # ramp
    ctx.move_to(-470, -540)
    ctx.curve_to(-250, -470, -120, -120, 40, -40)
    ctx.line_to(40, 30)
    ctx.curve_to(-140, -40, -280, -380, -470, -440)
    ctx.close_path()
    fill_stroke(ctx, MARBLE, INK, 5)
    # marble veins
    ctx.set_source_rgba(0.55, 0.55, 0.60, 0.7)
    ctx.set_line_width(2)
    for k in range(5):
        ctx.move_to(-440 + k * 70, -500 + k * 90)
        ctx.curve_to(-410 + k * 70, -470 + k * 90, -400 + k * 70, -430 + k * 90, -380 + k * 70, -420 + k * 90)
    ctx.stroke()
    # rail
    ctx.move_to(-470, -560)
    ctx.curve_to(-240, -490, -110, -140, 50, -60)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(14)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(8)
    ctx.stroke()
    # splash ring at the foot
    ctx.save()
    ctx.translate(90, 40)
    ctx.scale(1, 0.35)
    ctx.arc(0, 0, 90, 0, math.pi * 2)
    ctx.set_source_rgba(1, 1, 1, 0.65)
    ctx.set_line_width(8)
    ctx.stroke()
    ctx.restore()
    ctx.restore()


def draw_curtain(ctx, prog, x0=0, x1=W, color=(0.62, 0.12, 0.16)):
    """A heavy curtain drawn across from the left; prog 0..1."""
    if prog <= 0:
        return
    w = (x1 - x0) * prog
    ctx.save()
    ctx.rectangle(x0, 0, w, H)
    fill_stroke(ctx, color, INK, 5)
    ctx.set_source_rgba(0, 0, 0, 0.22)
    for k in range(int(w // 90) + 1):
        ctx.rectangle(x0 + k * 90 + 50, 0, 18, H)
        ctx.fill()
    ctx.rectangle(x0, 0, max(0, w), 50)
    fill_stroke(ctx, GOLD, INK, 3)
    ctx.restore()


def draw_cradle(ctx, cx, cy, scale=1.0):
    """Qajar wooden cradle (gahvareh) with painted panel."""
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale, scale)
    ctx.set_source_rgb(0.40, 0.24, 0.12)
    ctx.set_line_width(14)
    ctx.arc(0, -140, 265, math.pi * 0.26, math.pi * 0.74)
    ctx.stroke()
    ctx.move_to(-185, -35)
    ctx.line_to(185, -35)
    ctx.line_to(150, 95)
    ctx.line_to(-150, 95)
    ctx.close_path()
    fill_stroke(ctx, (0.62, 0.36, 0.20), INK, 4.5)
    rounded_rect(ctx, -110, -10, 220, 70, 10)
    fill_stroke(ctx, (0.18, 0.36, 0.56), INK, 3)
    for k in range(5):
        ctx.arc(-80 + k * 40, 25, 9, 0, math.pi * 2)
        fill_stroke(ctx, (0.96, 0.80, 0.30), INK, 2)
    for px in (-180, 160):
        rounded_rect(ctx, px, -70, 22, 160, 6)
        fill_stroke(ctx, (0.50, 0.30, 0.14), INK, 4.0)
    ctx.restore()


def draw_pistol(ctx, x, y, s=1.0, rot=0.0):
    """A small 1890s revolver."""
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.scale(s, s)
    rounded_rect(ctx, -10, -18, 190, 30, 6)       # barrel
    fill_stroke(ctx, (0.30, 0.32, 0.36), INK, 4)
    rounded_rect(ctx, -60, -34, 90, 62, 14)       # cylinder/frame
    fill_stroke(ctx, (0.38, 0.40, 0.44), INK, 4)
    for k in range(3):
        ctx.rectangle(-48 + k * 26, -26, 14, 46)
        fill_stroke(ctx, (0.26, 0.28, 0.32), INK, 2)
    ctx.move_to(-60, 0)                            # grip
    ctx.curve_to(-90, 20, -120, 90, -110, 120)
    ctx.line_to(-62, 122)
    ctx.curve_to(-60, 80, -40, 40, -30, 26)
    ctx.close_path()
    fill_stroke(ctx, (0.44, 0.26, 0.14), INK, 4)
    ctx.arc(-20, 50, 22, 0.2, math.pi * 0.95)    # trigger guard
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(5)
    ctx.stroke()
    ctx.restore()


def draw_paper(ctx, x, y, w=420, h=300, rot=0.0, lines=6):
    """A petition sheet (aridheh) with faint ink lines."""
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    rounded_rect(ctx, -w / 2, -h / 2, w, h, 6)
    fill_stroke(ctx, (0.96, 0.92, 0.80), INK, 4)
    ctx.set_source_rgba(0.25, 0.20, 0.18, 0.55)
    ctx.set_line_width(4)
    for k in range(lines):
        ly = -h / 2 + 50 + k * (h - 90) / max(1, lines - 1)
        ctx.move_to(w / 2 - 40, ly)
        ctx.line_to(-w / 2 + 60 + (k % 3) * 30, ly)
    ctx.stroke()
    ctx.restore()


# ---------------------------------------------------------------- graphic cards (Persian)

def draw_meter_card(ctx, cx, cy, label, value_text, fill, t_prog=1.0, tilt=-2.0, color=GOLD):
    """Live meter that fills with the narration (سلطنت ▮▮▮▮ ۴۸ سال)."""
    s = spring_pop(t_prog)
    if s <= 0.01:
        return
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(tilt))
    ctx.scale(s, s)
    w, h = 900, 230
    rounded_rect(ctx, -w / 2 + 12, -h / 2 + 14, w, h, 18)
    ctx.set_source_rgba(0, 0, 0, 0.3)
    ctx.fill()
    rounded_rect(ctx, -w / 2, -h / 2, w, h, 18)
    fill_stroke(ctx, CREAM, INK, 5)
    draw_text_fa(ctx, label, w / 2 - 40, -h / 2 + 76, size=52, color=(0.55, 0.14, 0.12),
                 outline=None, outline_w=0, align="right", weight="black")
    bx, by, bw, bh = -w / 2 + 40, 6, w - 80, 70
    rounded_rect(ctx, bx, by, bw, bh, 14)
    fill_stroke(ctx, (0.88, 0.84, 0.76), INK, 4)
    f = clamp(fill)
    if f > 0.01:
        # fills right-to-left (Persian reading direction)
        rounded_rect(ctx, bx + bw * (1 - f), by, bw * f, bh, 14)
        fill_stroke(ctx, color, INK, 4)
    draw_text_fa(ctx, value_text, -w / 2 + 40, -h / 2 + 76, size=52, color=INK,
                 outline=None, outline_w=0, align="left", weight="black")
    ctx.restore()


def draw_counter_card(ctx, cx, cy, label, n, t_prog=1.0, tilt=2.0):
    """Big ticking counter card (همسرها: ۸۰)."""
    s = spring_pop(t_prog)
    if s <= 0.01:
        return
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(tilt))
    ctx.scale(s, s)
    w, h = 620, 520
    rounded_rect(ctx, -w / 2 + 14, -h / 2 + 16, w, h, 20)
    ctx.set_source_rgba(0, 0, 0, 0.3)
    ctx.fill()
    rounded_rect(ctx, -w / 2, -h / 2, w, h, 20)
    fill_stroke(ctx, CREAM, INK, 5)
    draw_text_fa(ctx, label, 0, -h / 2 + 92, size=64, color=(0.55, 0.14, 0.12), outline=None,
                 outline_w=0, weight="black")
    ctx.move_to(-w / 2 + 50, -h / 2 + 124)
    ctx.line_to(w / 2 - 50, -h / 2 + 124)
    ctx.set_source_rgb(0.72, 0.22, 0.18)
    ctx.set_line_width(4)
    ctx.stroke()
    draw_text_fa(ctx, fa_digits(n), 0, 170, size=250, color=INK, outline=None, outline_w=0,
                 weight="black")
    ctx.restore()


def _icon_crown(ctx):
    ctx.move_to(-70, 40)
    ctx.line_to(-80, -50)
    ctx.line_to(-38, -10)
    ctx.line_to(0, -70)
    ctx.line_to(38, -10)
    ctx.line_to(80, -50)
    ctx.line_to(70, 40)
    ctx.close_path()
    fill_stroke(ctx, GOLD, INK, 4.5)
    for k, c in enumerate(((0.86, 0.16, 0.22), (0.16, 0.66, 0.42), (0.25, 0.55, 0.90))):
        ctx.arc(-40 + k * 40, 18, 10, 0, math.pi * 2)
        fill_stroke(ctx, c, INK, 2.5)


def _icon_moustache(ctx):
    for side in (-1, 1):
        ctx.move_to(side * 6, -6)
        ctx.curve_to(side * 40, -24, side * 80, -16, side * 104, -36)
        ctx.curve_to(side * 112, -40, side * 116, -26, side * 108, -18)
        ctx.curve_to(side * 80, 14, side * 40, 18, side * 6, 14)
        ctx.close_path()
        fill_stroke(ctx, (0.13, 0.11, 0.11), INK, 4)


def draw_icon_card_fa(ctx, cx, cy, label, icon, t_prog=1.0, tilt=-4.0):
    """Cream pop-in icon card with red X badge (تاج ❌ / سبیل ❌)."""
    s = spring_pop(t_prog)
    if s <= 0.01:
        return
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(tilt))
    ctx.scale(s, s)
    rounded_rect(ctx, -150 + 10, -175 + 12, 300, 350, 18)
    ctx.set_source_rgba(0, 0, 0, 0.28)
    ctx.fill()
    rounded_rect(ctx, -150, -175, 300, 350, 18)
    fill_stroke(ctx, CREAM, INK, 5)
    ctx.save()
    ctx.translate(0, -40)
    {"crown": _icon_crown, "moustache": _icon_moustache}[icon](ctx)
    ctx.restore()
    draw_text_fa(ctx, label, 0, 128, size=56, color=INK, outline=None, outline_w=0, weight="black")
    ctx.arc(126, -150, 40, 0, math.pi * 2)
    fill_stroke(ctx, STAMP_RED, INK, 4.5)
    ctx.set_source_rgb(*WHITE)
    ctx.set_line_width(10)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(111, -165)
    ctx.line_to(141, -135)
    ctx.move_to(141, -165)
    ctx.line_to(111, -135)
    ctx.stroke()
    ctx.restore()


def draw_invitation(ctx, cx, cy, t_prog=1.0, tilt=-2.5):
    """The jubilee invitation (جشن پنجاهمین سال سلطنت) on cream paper with gold border."""
    s = spring_pop(t_prog)
    if s <= 0.01:
        return
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(tilt))
    ctx.scale(s, s)
    w, h = 980, 600
    rounded_rect(ctx, -w / 2 + 14, -h / 2 + 16, w, h, 16)
    ctx.set_source_rgba(0, 0, 0, 0.32)
    ctx.fill()
    rounded_rect(ctx, -w / 2, -h / 2, w, h, 16)
    fill_stroke(ctx, CREAM, INK, 5)
    rounded_rect(ctx, -w / 2 + 26, -h / 2 + 26, w - 52, h - 52, 10)
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(8)
    ctx.stroke()
    # lion-and-sun emblem (simple sun disc with rays)
    ctx.save()
    ctx.translate(0, -140)
    for k in range(16):
        a = k * math.pi / 8
        ctx.move_to(math.cos(a) * 44, math.sin(a) * 44)
        ctx.line_to(math.cos(a + 0.12) * 74, math.sin(a + 0.12) * 74)
        ctx.line_to(math.cos(a + 0.24) * 44, math.sin(a + 0.24) * 44)
    ctx.close_path()
    fill_stroke(ctx, GOLD_LIGHT, INK, 2.5)
    ctx.arc(0, 0, 46, 0, math.pi * 2)
    fill_stroke(ctx, GOLD, INK, 3.5)
    ctx.restore()
    draw_text_fa(ctx, "دعوت‌نامه", 0, 0, size=48, color=(0.55, 0.14, 0.12), outline=None, outline_w=0)
    draw_text_fa(ctx, "جشن پنجاهمین سال سلطنت", 0, 110, size=74, color=INK, outline=None,
                 outline_w=0, weight="black")
    draw_text_fa(ctx, "تهران · ۱۸۹۶", 0, 200, size=42, color=(0.35, 0.28, 0.22), outline=None, outline_w=0)
    ctx.restore()


def draw_chapter_card_fa(ctx, label, title, t_sec, t_local):
    """Dark warm vignette framed by two Persepolis-style columns, drifting embers, gold label + title."""
    pat = cairo.RadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 980)
    pat.add_color_stop_rgb(0.0, 0.32, 0.21, 0.13)
    pat.add_color_stop_rgb(1.0, 0.12, 0.08, 0.06)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    for px in (250, W - 250):
        ctx.save()
        ctx.translate(px, 0)
        ctx.rectangle(-40, 180, 80, H - 230)              # fluted shaft
        fill_stroke(ctx, (0.36, 0.29, 0.24), INK, 4)
        ctx.set_source_rgba(0, 0, 0, 0.25)
        for k in (-22, 0, 22):
            ctx.rectangle(k - 4, 190, 8, H - 250)
            ctx.fill()
        ctx.rectangle(-70, H - 60, 140, 60)               # base
        fill_stroke(ctx, (0.40, 0.32, 0.26), INK, 4)
        # double-bull capital (simplified)
        ctx.move_to(-120, 180)
        ctx.curve_to(-130, 120, -80, 90, -40, 110)
        ctx.line_to(40, 110)
        ctx.curve_to(80, 90, 130, 120, 120, 180)
        ctx.close_path()
        fill_stroke(ctx, (0.44, 0.35, 0.28), INK, 4)
        for side in (-1, 1):
            ctx.arc(side * 100, 142, 18, 0, math.pi * 2)
            fill_stroke(ctx, (0.36, 0.29, 0.24), INK, 3)
        ctx.rectangle(-140, 70, 280, 40)
        fill_stroke(ctx, (0.40, 0.32, 0.26), INK, 4)
        ctx.restore()
    for i in range(30):
        ex = (i * 197 + t_sec * 42) % W
        ey = H - (i * 131 + t_sec * (55 + (i % 5) * 14)) % H
        ctx.arc(ex, ey, 3 + (i % 4), 0, math.pi * 2)
        ctx.set_source_rgba(1.0, 0.78, 0.35, 0.55)
        ctx.fill()
    a = clamp(t_local / 0.35)
    ctx.set_source_rgba(*GOLD, a)
    ctx.set_line_width(3)
    ctx.move_to(W / 2 - 300, H / 2 - 92)
    ctx.line_to(W / 2 - 130, H / 2 - 92)
    ctx.move_to(W / 2 + 130, H / 2 - 92)
    ctx.line_to(W / 2 + 300, H / 2 - 92)
    ctx.stroke()
    draw_text_fa(ctx, label, W / 2, H / 2 - 78, size=44, color=GOLD_LIGHT, outline=None, outline_w=0,
                 alpha=a)
    sc = lerp(1.08, 1.0, ease_out_cubic(clamp(t_local / 0.6)))
    ctx.save()
    ctx.translate(W / 2, H / 2 + 70)
    ctx.scale(sc, sc)
    draw_text_fa(ctx, title, 0, 0, size=120, color=WHITE, outline=INK, outline_w=12,
                 weight="black", alpha=clamp((t_local - 0.15) / 0.4))
    ctx.restore()
