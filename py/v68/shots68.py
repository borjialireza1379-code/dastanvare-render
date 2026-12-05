"""v68 shot renderer for the main part: every shot is data (shots68.json -> timeline68.json, times resolved
by videos/68/build-timeline.mjs). Two modes:
  L = location: blurred set + characters + props, slow push/pan; pi=1 = punch-in half of a long shot
  C = graphic card: stamp / meter / counter / icons / check / map / board / burst / tree / contract / news /
      letter / score / word / black
Overlays on any shot: tag (location pill), co (two-line callout), st/st2 (slammed stamp), bub (speech bubbles).
Character spec: [cid, x, y, scale, pose, expr, facing, look, {mv:[dx,dy], sil:1, prop:'notebook'}]
  cid: a qajar.CHARS key, a women68.WOMEN key, 'baby', 'kid:<KIDS key>', 'cat'.
Prop spec: [name, x, y, scale, {params}].
"""
import math
import cairo

from palette_and_utils import (
    W, H, INK, WHITE, CREAM, GOLD, GOLD_LIGHT, GOLD_DARK, STAMP_RED, CHECK_GREEN,
    rounded_rect, fill_stroke, spring_pop, clamp, lerp, ease_out_cubic, ease_in_out_cubic, draw_sparkle,
)
from fa_text import draw_text_fa, draw_stamp_fa, draw_location_tag_fa, draw_callout_fa, fa_digits, text_size
from qajar import draw_qajar, draw_baby, draw_kid, draw_cat, draw_lion_sun, CHARS
from women68 import draw_woman, WOMEN
from environments import draw_sunburst_bg
import sets68 as S

BGS = {}
OLD = {"throne": S.build_throne_hall, "andaruni": S.build_andaruni, "tabriz": S.build_tabriz_room,
       "shrine": S.build_shrine_dusk}


def bg(name):
    if name not in BGS:
        BGS[name] = OLD[name]() if name in OLD else S.build_set(name)
    return BGS[name]


def k(t, a, d=0.45):
    if a is None:
        return 1.0
    return clamp((t - a) / d)


# ------------------------------------------------------------------ characters

def draw_char(ctx, spec, t, u, sil=False):
    cid, x, y, s = spec[0], spec[1], spec[2], spec[3]
    pose = spec[4] if len(spec) > 4 else "idle"
    expr = spec[5] if len(spec) > 5 else "stoic"
    facing = spec[6] if len(spec) > 6 else 1
    look = spec[7] if len(spec) > 7 else 0.0
    ex = spec[8] if len(spec) > 8 else {}
    if "mv" in ex:
        e = ease_in_out_cubic(u)
        x += ex["mv"][0] * e
        y += ex["mv"][1] * e
    sil = sil or ex.get("sil", 0)
    if cid == "baby":
        draw_baby(ctx, x, y, scale=s, expr=expr, look=look)
    elif cid.startswith("kid:"):
        draw_kid(ctx, cid[4:], x, y, scale=s, expr=expr, t_sec=t, look=look, prop=ex.get("prop"), silhouette=sil)
    elif cid == "cat":
        draw_cat(ctx, x, y, scale=s, t_sec=t)
    elif cid in WOMEN:
        draw_woman(ctx, cid, x, y, scale=s, facing=facing, expr=expr, t_sec=t, pose=pose, silhouette=sil, look=look)
    else:
        draw_qajar(ctx, cid, x, y, scale=s, facing=facing, expr=expr, t_sec=t, pose=pose, silhouette=sil,
                   look=look, glow_aura=ex.get("glow", 0.0))


# ------------------------------------------------------------------ props

def p_camera(ctx, x, y, s, t, u, P):
    """Wooden box camera with a brass lens on a tripod; cloth=1 drapes a black cloth (someone under it)."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(10)
    for dx in (-70, 0, 70):
        ctx.move_to(0, -150)
        ctx.line_to(dx * 1.4, 160)
    ctx.stroke()
    ctx.set_source_rgb(0.52, 0.34, 0.18)
    ctx.set_line_width(6)
    for dx in (-70, 0, 70):
        ctx.move_to(0, -150)
        ctx.line_to(dx * 1.4, 160)
    ctx.stroke()
    rounded_rect(ctx, -110, -280, 200, 140, 8)
    fill_stroke(ctx, (0.62, 0.40, 0.20), INK, 4.5)
    for j in range(3):                                       # bellows folds
        ctx.rectangle(-150 - j * 16, -262 + j * 6, 16, 104 - j * 12)
        fill_stroke(ctx, (0.20, 0.18, 0.18), INK, 3)
    ctx.arc(-196, -210, 26, 0, math.pi * 2)                  # lens (points left)
    fill_stroke(ctx, (0.80, 0.62, 0.26), INK, 4)
    ctx.arc(-196, -210, 14, 0, math.pi * 2)
    fill_stroke(ctx, (0.30, 0.50, 0.70), INK, 3)
    ctx.arc(-201, -215, 4, 0, math.pi * 2)
    fill_stroke(ctx, WHITE, None, 0)
    if P.get("cloth"):
        ctx.move_to(60, -300)
        ctx.curve_to(150, -310, 190, -200, 200, -60)
        ctx.line_to(60, -60)
        ctx.close_path()
        fill_stroke(ctx, (0.10, 0.09, 0.10), INK, 4)
    if P.get("glow"):
        g = 0.5 + 0.5 * math.sin(t * 5)
        draw_sparkle(ctx, -196, -210, 40 + 12 * g, WHITE, t)
    ctx.restore()


def p_box(ctx, x, y, s, t, u, P):
    """The strange wooden box from Europe (a camera in a crate) with a glass eye, glowing."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    pat = cairo.RadialGradient(0, -120, 20, 0, -120, 320)
    pat.add_color_stop_rgba(0, 1.0, 0.90, 0.55, 0.6)
    pat.add_color_stop_rgba(1, 1.0, 0.80, 0.30, 0.0)
    ctx.set_source(pat)
    ctx.arc(0, -120, 320, 0, math.pi * 2)
    ctx.fill()
    rounded_rect(ctx, -170, -250, 340, 250, 10)
    fill_stroke(ctx, (0.66, 0.44, 0.22), INK, 5)
    for j in range(4):
        ctx.move_to(-170, -200 + j * 50)
        ctx.line_to(170, -200 + j * 50)
    ctx.set_source_rgba(0, 0, 0, 0.3)
    ctx.set_line_width(3)
    ctx.stroke()
    ctx.arc(0, -125, 56, 0, math.pi * 2)
    fill_stroke(ctx, (0.80, 0.62, 0.26), INK, 5)
    ctx.arc(0, -125, 34, 0, math.pi * 2)
    fill_stroke(ctx, (0.30, 0.52, 0.74), INK, 4)
    ctx.arc(-10, -135, 9, 0, math.pi * 2)
    fill_stroke(ctx, WHITE, None, 0)
    for i, (sx, sy) in enumerate(((-210, -280), (200, -230), (150, -330), (-160, -40))):
        ph = (t * 1.2 + i * 0.3) % 1.0
        if ph < 0.5:
            draw_sparkle(ctx, sx, sy, 34 * math.sin(ph / 0.5 * math.pi), WHITE, ph * 3)
    ctx.restore()


def p_letters(ctx, x, y, s, t, u, P):
    """A pile of unopened letters with red seals."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    for j in range(6):
        ctx.save()
        ctx.translate((j * 37) % 90 - 45, -j * 18)
        ctx.rotate(((j * 53) % 30 - 15) / 100.0)
        rounded_rect(ctx, -110, -60, 220, 120, 6)
        fill_stroke(ctx, (0.96, 0.92, 0.82), INK, 3.5)
        ctx.move_to(-110, -60)
        ctx.line_to(0, 10)
        ctx.line_to(110, -60)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(2.5)
        ctx.stroke()
        ctx.arc(0, 8, 16, 0, math.pi * 2)
        fill_stroke(ctx, (0.70, 0.12, 0.14), INK, 2.5)
        ctx.restore()
    ctx.restore()


def p_coins(ctx, x, y, s, t, u, P):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.move_to(-70, 0)
    ctx.curve_to(-100, -90, -40, -130, -30, -150)
    ctx.line_to(30, -150)
    ctx.curve_to(40, -130, 100, -90, 70, 0)
    ctx.close_path()
    fill_stroke(ctx, (0.62, 0.48, 0.30), INK, 4)
    ctx.rectangle(-36, -158, 72, 16)
    fill_stroke(ctx, (0.40, 0.28, 0.16), INK, 3)
    for j in range(7):
        ctx.save()
        ctx.translate(-90 + j * 32, 8 - (j % 2) * 6)
        ctx.scale(1.0, 0.45)
        ctx.arc(0, 0, 22, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, GOLD, INK, 2.5)
    ctx.restore()


def p_crown(ctx, x, y, s, t, u, P):
    """The Kiani crown on a red cushion."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    rounded_rect(ctx, -150, -20, 300, 60, 26)
    fill_stroke(ctx, (0.70, 0.12, 0.16), INK, 4)
    ctx.move_to(-90, -20)
    ctx.line_to(-100, -150)
    ctx.curve_to(-50, -210, 50, -210, 100, -150)
    ctx.line_to(90, -20)
    ctx.close_path()
    fill_stroke(ctx, GOLD, INK, 4.5)
    ctx.move_to(-20, -205)
    ctx.line_to(0, -250)
    ctx.line_to(20, -205)
    ctx.close_path()
    fill_stroke(ctx, (0.86, 0.16, 0.22), INK, 3)
    for j in range(5):
        ctx.arc(-64 + j * 32, -80, 11, 0, math.pi * 2)
        fill_stroke(ctx, ((0.86, 0.16, 0.22), (0.16, 0.66, 0.42), WHITE)[j % 3], INK, 2.2)
    draw_sparkle(ctx, 60, -170, 30 + 8 * math.sin(t * 6), WHITE, t)
    ctx.restore()


def p_farman(ctx, x, y, s, t, u, P):
    """A royal decree: cream paper, ink lines, the shah's red seal."""
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(P.get("rot", -0.04))
    ctx.scale(s, s)
    rounded_rect(ctx, -260, -330, 520, 660, 8)
    fill_stroke(ctx, (0.96, 0.92, 0.80), INK, 4.5)
    rounded_rect(ctx, -236, -306, 472, 612, 6)
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(5)
    ctx.stroke()
    ctx.set_source_rgba(0.2, 0.15, 0.12, 0.6)
    ctx.set_line_width(5)
    for j in range(9):
        ctx.move_to(200, -220 + j * 44)
        ctx.line_to(-200 + (j % 3) * 40, -220 + j * 44)
    ctx.stroke()
    ctx.arc(0, 230, 54, 0, math.pi * 2)
    fill_stroke(ctx, (0.72, 0.10, 0.12), INK, 4)
    draw_lion_sun(ctx, 0, 236, s=0.95, col=(0.95, 0.70, 0.55))
    ctx.restore()


def p_hookah(ctx, x, y, s, t, u, P):
    """A qalyan; broken=1 lies in pieces; lit=1 shows smoke."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    if P.get("broken"):
        for j, (dx, dy, r) in enumerate(((-90, -20, -0.6), (60, -10, 0.5), (0, -40, 0.1), (-30, 10, 1.2))):
            ctx.save()
            ctx.translate(dx, dy)
            ctx.rotate(r)
            ctx.move_to(-40, 0)
            ctx.line_to(-10, -60)
            ctx.line_to(30, -20)
            ctx.line_to(40, 20)
            ctx.close_path()
            fill_stroke(ctx, (0.50, 0.74, 0.86), INK, 3.5)
            ctx.restore()
        ctx.move_to(100, 20)
        ctx.line_to(220, -10)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(12)
        ctx.stroke()
    else:
        ctx.move_to(-80, 0)                                   # glass base
        ctx.curve_to(-120, -110, -40, -160, 0, -160)
        ctx.curve_to(40, -160, 120, -110, 80, 0)
        ctx.close_path()
        fill_stroke(ctx, (0.50, 0.74, 0.86), INK, 4)
        ctx.rectangle(-14, -330, 28, 180)
        fill_stroke(ctx, (0.80, 0.62, 0.30), INK, 3.5)
        ctx.move_to(-60, -330)
        ctx.line_to(60, -330)
        ctx.line_to(36, -380)
        ctx.line_to(-36, -380)
        ctx.close_path()
        fill_stroke(ctx, (0.70, 0.40, 0.24), INK, 3.5)
        ctx.move_to(40, -200)
        ctx.curve_to(160, -220, 200, -60, 260, -40)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(12)
        ctx.stroke_preserve()
        ctx.set_source_rgb(0.62, 0.20, 0.20)
        ctx.set_line_width(7)
        ctx.stroke()
        if P.get("lit"):
            for j in range(4):
                ph = (t * 0.6 + j * 0.25) % 1.0
                ctx.arc(math.sin(ph * 6 + j) * 20, -400 - ph * 220, 20 + ph * 40, 0, math.pi * 2)
                ctx.set_source_rgba(0.9, 0.9, 0.92, 0.5 * (1 - ph))
                ctx.fill()
    ctx.restore()


def p_carriage(ctx, x, y, s, t, u, P):
    """Side view of a closed royal carriage; wheels turn while it moves (mv given in P)."""
    mv = P.get("mv", 0)
    ctx.save()
    ctx.translate(x + mv * ease_in_out_cubic(u), y)
    ctx.scale(s, s)
    rounded_rect(ctx, -230, -300, 460, 230, 30)
    fill_stroke(ctx, (0.22, 0.20, 0.30), INK, 5)
    rounded_rect(ctx, -170, -270, 140, 110, 10)
    fill_stroke(ctx, (0.90, 0.80, 0.56), INK, 4)
    rounded_rect(ctx, 30, -270, 140, 110, 10)
    fill_stroke(ctx, (0.90, 0.80, 0.56), INK, 4)
    draw_lion_sun(ctx, 0, -110, s=0.9)
    rot = t * (2.0 if mv else 0.0)
    for wx in (-160, 160):
        ctx.arc(wx, -40, 70, 0, math.pi * 2)
        fill_stroke(ctx, (0.60, 0.40, 0.20), INK, 5)
        for j in range(6):
            a = rot + j * math.pi / 3
            ctx.move_to(wx, -40)
            ctx.line_to(wx + math.cos(a) * 64, -40 + math.sin(a) * 64)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(4)
        ctx.stroke()
    ctx.restore()


def p_train(ctx, x, y, s, t, u, P):
    mv = P.get("mv", 0)
    ctx.save()
    ctx.translate(x + mv * u, y)
    ctx.scale(s, s)
    for c in range(3):                                        # wagons
        rounded_rect(ctx, 260 + c * 330, -230, 310, 190, 10)
        fill_stroke(ctx, (0.40, 0.18, 0.16), INK, 4)
        for j in range(3):
            rounded_rect(ctx, 290 + c * 330 + j * 92, -200, 64, 60, 6)
            fill_stroke(ctx, (1.0, 0.86, 0.50), INK, 3)
    rounded_rect(ctx, -200, -210, 420, 170, 20)                # engine
    fill_stroke(ctx, (0.16, 0.16, 0.20), INK, 5)
    ctx.rectangle(-160, -320, 60, 110)
    fill_stroke(ctx, (0.16, 0.16, 0.20), INK, 4)
    for j in range(4):
        ph = (t * 0.8 + j * 0.25) % 1.0
        ctx.arc(-130 - ph * 160, -340 - ph * 160, 30 + ph * 50, 0, math.pi * 2)
        ctx.set_source_rgba(0.92, 0.92, 0.94, 0.6 * (1 - ph))
        ctx.fill()
    for wx in (-120, 40, 160, 330, 500, 660, 830, 990, 1160):
        ctx.arc(wx, -30, 44, 0, math.pi * 2)
        fill_stroke(ctx, (0.30, 0.30, 0.34), INK, 4)
    ctx.restore()


def p_quill(ctx, x, y, s, t, u, P):
    """Paper with a quill signing: the signature line draws on with u."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    rounded_rect(ctx, -420, -260, 840, 520, 8)
    fill_stroke(ctx, (0.96, 0.92, 0.80), INK, 4.5)
    ctx.set_source_rgba(0.2, 0.15, 0.12, 0.5)
    ctx.set_line_width(5)
    for j in range(5):
        ctx.move_to(360, -190 + j * 50)
        ctx.line_to(-360 + (j % 2) * 60, -190 + j * 50)
    ctx.stroke()
    f = clamp(P.get("f0", 0.0) + u * P.get("speed", 1.4))
    n = int(40 * f)
    ctx.move_to(240, 140)
    px, py = 240, 140
    for j in range(n):
        px = 240 - j * 12
        py = 140 + math.sin(j * 0.9) * 22 - j * 0.6
        ctx.line_to(px, py)
    ctx.set_source_rgb(0.10, 0.10, 0.28)
    ctx.set_line_width(7)
    ctx.stroke()
    ctx.save()                                                 # the quill at the pen tip
    ctx.translate(px, py)
    ctx.rotate(-0.7)
    ctx.move_to(0, 0)
    ctx.curve_to(30, -120, 90, -240, 150, -330)
    ctx.curve_to(60, -260, 10, -140, 0, 0)
    fill_stroke(ctx, (0.96, 0.96, 0.98), INK, 3.5)
    ctx.restore()
    ctx.restore()


def p_bars(ctx, x, y, s, t, u, P):
    ctx.set_source_rgb(*INK)
    for bx in range(80, W, 180):
        ctx.rectangle(bx - 16, 0, 32, H)
    ctx.fill()
    ctx.set_source_rgb(0.30, 0.30, 0.34)
    for bx in range(80, W, 180):
        ctx.rectangle(bx - 10, 0, 20, H)
    ctx.fill()


def p_albums(ctx, x, y, s, t, u, P):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    cols = [(0.56, 0.16, 0.18), (0.18, 0.30, 0.50), (0.24, 0.42, 0.28), (0.50, 0.32, 0.18)]
    n = int(3 + 9 * ease_out_cubic(u)) if P.get("grow") else 12
    for j in range(n):
        rounded_rect(ctx, -180 + (j % 2) * 14, -j * 52, 360, 48, 6)
        fill_stroke(ctx, cols[j % 4], INK, 3.5)
        ctx.rectangle(-150 + (j % 2) * 14, -j * 52 + 16, 60, 16)
        fill_stroke(ctx, GOLD, INK, 2)
    ctx.restore()


def p_cushion(ctx, x, y, s, t, u, P):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    rounded_rect(ctx, -200, -80, 400, 90, 40)
    fill_stroke(ctx, P.get("col", (0.70, 0.14, 0.22)), INK, 4)
    for side in (-1, 1):
        ctx.arc(side * 190, -36, 16, 0, math.pi * 2)
        fill_stroke(ctx, GOLD, INK, 2.5)
    ctx.restore()


def p_fan(ctx, x, y, s, t, u, P):
    """A hand fan that waves (Amin al-Soltan / a servant fanning the cat)."""
    a = math.sin(t * 6) * 0.35
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.rotate(a)
    ctx.move_to(0, 0)
    ctx.line_to(0, -60)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(8)
    ctx.stroke()
    ctx.move_to(0, -50)
    ctx.arc(0, -50, 90, math.pi * 1.2, math.pi * 1.8)
    ctx.close_path()
    fill_stroke(ctx, (0.96, 0.80, 0.40), INK, 3.5)
    ctx.restore()


def p_keys(ctx, x, y, s, t, u, P):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.arc(0, 0, 30, 0, math.pi * 2)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(9)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(5)
    ctx.stroke()
    for j in range(4):
        a = 0.6 + j * 0.45
        ctx.save()
        ctx.translate(math.cos(a) * 30, math.sin(a) * 30)
        ctx.rotate(a - math.pi / 2)
        rounded_rect(ctx, -6, 0, 12, 60, 4)
        fill_stroke(ctx, GOLD, INK, 2.5)
        ctx.restore()
    ctx.restore()


def p_flowers(ctx, x, y, s, t, u, P):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    for j in range(5):
        a = -1.2 + j * 0.6
        ctx.move_to(0, 0)
        ctx.line_to(math.sin(a) * 90, -math.cos(a) * 140)
        ctx.set_source_rgb(0.18, 0.46, 0.26)
        ctx.set_line_width(6)
        ctx.stroke()
        ctx.arc(math.sin(a) * 90, -math.cos(a) * 140, 22, 0, math.pi * 2)
        fill_stroke(ctx, (0.90, 0.24, 0.36), INK, 3)
    ctx.restore()


def p_vignette_red(ctx, x, y, s, t, u, P):
    ctx.set_source_rgba(0.40, 0.02, 0.04, P.get("a", 0.45))
    ctx.rectangle(0, 0, W, H)
    ctx.fill()


def p_flash(ctx, x, y, s, t, u, P):
    """Camera flash: white frame that fades out in 0.3 s after P['at']."""
    a = P.get("at")
    if a is None or t < a:
        return
    al = max(0.0, 1.0 - (t - a) / 0.3) * 0.85
    if al > 0:
        ctx.set_source_rgba(1, 1, 1, al)
        ctx.paint()


PROPS = {
    "flash": p_flash,
    "cradle": lambda c, x, y, s, t, u, P: S.draw_cradle(c, x, y, s),
    "slide": lambda c, x, y, s, t, u, P: S.draw_slide(c, x, y, s),
    "pistol": lambda c, x, y, s, t, u, P: S.draw_pistol(c, x, y, s, P.get("rot", 0)),
    "paper": lambda c, x, y, s, t, u, P: S.draw_paper(c, x, y, 420 * s, 300 * s, P.get("rot", 0), 6),
    "curtain": lambda c, x, y, s, t, u, P: S.draw_curtain(
        c, ease_in_out_cubic(1 - k(t, P["open"], 0.5)) if "open" in P else ease_in_out_cubic(k(t, P.get("close"), 0.45))),
    "camera": p_camera, "box": p_box, "letters": p_letters, "coins": p_coins, "crown": p_crown,
    "farman": p_farman, "hookah": p_hookah, "carriage": p_carriage, "train": p_train, "quill": p_quill,
    "bars": p_bars, "albums": p_albums, "cushion": p_cushion, "fan": p_fan, "keys": p_keys,
    "flowers": p_flowers, "redtint": p_vignette_red,
}


def draw_props(ctx, specs, t, u, front=False):
    for sp in specs or []:
        P = sp[4] if len(sp) > 4 else {}
        if bool(P.get("front", False)) != front:
            continue
        PROPS[sp[0]](ctx, sp[1], sp[2], sp[3], t, u, P)


# ------------------------------------------------------------------ cards

def paper_card(ctx, cx, cy, w, h, tilt=-2.0, s=1.0, col=CREAM):
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(tilt))
    ctx.scale(s, s)
    rounded_rect(ctx, -w / 2 + 14, -h / 2 + 16, w, h, 18)
    ctx.set_source_rgba(0, 0, 0, 0.3)
    ctx.fill()
    rounded_rect(ctx, -w / 2, -h / 2, w, h, 18)
    fill_stroke(ctx, col, INK, 5)


def check_badge(ctx, x, y, r, prog, ok=True):
    sc = spring_pop(prog)
    if sc <= 0.01:
        return
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(sc, sc)
    ctx.arc(0, 0, r, 0, math.pi * 2)
    fill_stroke(ctx, CHECK_GREEN if ok else STAMP_RED, INK, 4)
    ctx.set_source_rgb(*WHITE)
    ctx.set_line_width(r * 0.24)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if ok:
        ctx.move_to(-r * 0.45, 0)
        ctx.line_to(-r * 0.12, r * 0.35)
        ctx.line_to(r * 0.5, -r * 0.35)
    else:
        ctx.move_to(-r * 0.38, -r * 0.38)
        ctx.line_to(r * 0.38, r * 0.38)
        ctx.move_to(r * 0.38, -r * 0.38)
        ctx.line_to(-r * 0.38, r * 0.38)
    ctx.stroke()
    ctx.restore()


def card_backdrop(ctx, sh, t, u):
    b = sh.get("bg")
    if b == "black":
        ctx.set_source_rgb(0.04, 0.03, 0.03)
        ctx.paint()
    elif b and b != "paper":
        S.blit(ctx, bg(b), zoom=lerp(1.12, 1.18, u))
        ctx.set_source_rgba(0.05, 0.03, 0.02, 0.35)
        ctx.paint()
    else:
        pat = cairo.RadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 1100)
        pat.add_color_stop_rgb(0, 0.42, 0.30, 0.22)
        pat.add_color_stop_rgb(1, 0.18, 0.12, 0.09)
        ctx.set_source(pat)
        ctx.paint()


ICONS = {}


def _ic(name):
    def deco(f):
        ICONS[name] = f
        return f
    return deco


@_ic("crown")
def _i_crown(ctx):
    S._icon_crown(ctx)


@_ic("moustache")
def _i_moustache(ctx):
    S._icon_moustache(ctx)


@_ic("news")
def _i_news(ctx):
    rounded_rect(ctx, -80, -70, 160, 130, 6)
    fill_stroke(ctx, (0.96, 0.94, 0.88), INK, 4)
    ctx.rectangle(-64, -54, 128, 26)
    fill_stroke(ctx, INK, INK, 1)
    ctx.set_source_rgba(0.2, 0.2, 0.2, 0.7)
    ctx.set_line_width(5)
    for j in range(4):
        ctx.move_to(-64, -10 + j * 16)
        ctx.line_to(64, -10 + j * 16)
    ctx.stroke()


@_ic("vaccine")
def _i_vaccine(ctx):
    ctx.save()
    ctx.rotate(-0.6)
    rounded_rect(ctx, -26, -80, 52, 120, 8)
    fill_stroke(ctx, (0.80, 0.92, 0.98), INK, 4)
    ctx.rectangle(-26, -10, 52, 50)
    fill_stroke(ctx, (0.40, 0.70, 0.90), INK, 3)
    ctx.rectangle(-6, 40, 12, 50)
    fill_stroke(ctx, (0.70, 0.72, 0.76), INK, 3)
    ctx.rectangle(-36, -96, 72, 16)
    fill_stroke(ctx, (0.30, 0.30, 0.34), INK, 3)
    ctx.restore()


@_ic("bribe")
def _i_bribe(ctx):
    for j in range(4):
        ctx.save()
        ctx.translate(-40 + j * 26, 30 - j * 22)
        ctx.scale(1.0, 0.4)
        ctx.arc(0, 0, 40, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, GOLD, INK, 3)


@_ic("army")
def _i_army(ctx):
    for j in range(3):
        x = -60 + j * 60
        ctx.arc(x, -40, 18, 0, math.pi * 2)
        fill_stroke(ctx, (0.94, 0.78, 0.62), INK, 3)
        ctx.rectangle(x - 12, -94, 24, 36)
        fill_stroke(ctx, (0.10, 0.10, 0.12), INK, 3)
        rounded_rect(ctx, x - 22, -20, 44, 70, 8)
        fill_stroke(ctx, (0.18, 0.26, 0.52), INK, 3)


@_ic("money")
def _i_money(ctx):
    ctx.arc(0, -10, 62, 0, math.pi * 2)
    fill_stroke(ctx, GOLD, INK, 5)
    ctx.arc(0, -10, 44, 0, math.pi * 2)
    ctx.set_source_rgb(*GOLD_DARK)
    ctx.set_line_width(4)
    ctx.stroke()
    draw_lion_sun(ctx, -2, -6, s=0.8, col=GOLD_LIGHT)


@_ic("rail")
def _i_rail(ctx):
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(8)
    ctx.move_to(-40, 60)
    ctx.line_to(-14, -70)
    ctx.move_to(40, 60)
    ctx.line_to(14, -70)
    ctx.stroke()
    for j in range(5):
        y = 50 - j * 28
        w = 52 - j * 7
        ctx.rectangle(-w, y, 2 * w, 9)
        fill_stroke(ctx, (0.56, 0.36, 0.20), INK, 2.5)


@_ic("mine")
def _i_mine(ctx):
    ctx.save()
    ctx.rotate(0.5)
    ctx.rectangle(-8, -70, 16, 140)
    fill_stroke(ctx, (0.56, 0.36, 0.20), INK, 3)
    ctx.move_to(-70, -60)
    ctx.curve_to(-20, -96, 20, -96, 70, -60)
    ctx.line_to(60, -48)
    ctx.curve_to(20, -76, -20, -76, -60, -48)
    ctx.close_path()
    fill_stroke(ctx, (0.60, 0.62, 0.66), INK, 3)
    ctx.restore()


@_ic("forest")
def _i_forest(ctx):
    for j, x in enumerate((-50, 10, 60)):
        ctx.move_to(x, -80 + j * 10)
        ctx.line_to(x + 40, 30)
        ctx.line_to(x - 40, 30)
        ctx.close_path()
        fill_stroke(ctx, (0.20, 0.52, 0.30), INK, 3)
        ctx.rectangle(x - 6, 30, 12, 26)
        fill_stroke(ctx, (0.50, 0.32, 0.18), INK, 2)


@_ic("bank")
def _i_bank(ctx):
    ctx.move_to(-80, -30)
    ctx.line_to(0, -80)
    ctx.line_to(80, -30)
    ctx.close_path()
    fill_stroke(ctx, (0.86, 0.84, 0.80), INK, 4)
    for x in (-56, -18, 18, 56):
        ctx.rectangle(x - 9, -26, 18, 70)
        fill_stroke(ctx, (0.86, 0.84, 0.80), INK, 3)
    ctx.rectangle(-86, 44, 172, 16)
    fill_stroke(ctx, (0.86, 0.84, 0.80), INK, 3)


@_ic("camera")
def _i_camera(ctx):
    rounded_rect(ctx, -70, -60, 140, 100, 8)
    fill_stroke(ctx, (0.62, 0.40, 0.20), INK, 4)
    ctx.arc(0, -10, 32, 0, math.pi * 2)
    fill_stroke(ctx, (0.80, 0.62, 0.26), INK, 4)
    ctx.arc(0, -10, 16, 0, math.pi * 2)
    fill_stroke(ctx, (0.30, 0.50, 0.70), INK, 3)


@_ic("hunt")
def _i_hunt(ctx):
    ctx.save()
    ctx.rotate(-0.4)
    rounded_rect(ctx, -90, -10, 180, 18, 6)
    fill_stroke(ctx, (0.30, 0.30, 0.34), INK, 3)
    ctx.move_to(-90, -10)
    ctx.line_to(-130, 30)
    ctx.line_to(-100, 40)
    ctx.line_to(-60, 8)
    ctx.close_path()
    fill_stroke(ctx, (0.50, 0.30, 0.16), INK, 3)
    ctx.restore()


@_ic("slide")
def _i_slide(ctx):
    ctx.move_to(-80, -70)
    ctx.curve_to(-20, -60, 10, 20, 80, 40)
    ctx.line_to(80, 60)
    ctx.curve_to(0, 40, -30, -30, -80, -46)
    ctx.close_path()
    fill_stroke(ctx, (0.95, 0.94, 0.90), INK, 4)
    ctx.rectangle(-96, -76, 22, 130)
    fill_stroke(ctx, (0.95, 0.94, 0.90), INK, 3)


@_ic("state")
def _i_state(ctx):
    ctx.move_to(-60, 50)
    ctx.line_to(-60, -60)
    ctx.line_to(60, -60)
    ctx.line_to(60, 50)
    ctx.close_path()
    fill_stroke(ctx, (0.96, 0.92, 0.80), INK, 4)
    ctx.arc(0, 20, 22, 0, math.pi * 2)
    fill_stroke(ctx, (0.72, 0.10, 0.12), INK, 3)


@_ic("school")
def _i_school(ctx):
    ctx.move_to(-90, -20)
    ctx.line_to(0, -80)
    ctx.line_to(90, -20)
    ctx.close_path()
    fill_stroke(ctx, (0.66, 0.30, 0.20), INK, 4)
    ctx.rectangle(-76, -20, 152, 90)
    fill_stroke(ctx, (0.92, 0.84, 0.66), INK, 4)
    _arch_small(ctx, -18, 70, 36, 60)


def _arch_small(ctx, x, y, w, h):
    S._arch(ctx, x, y, w, h)
    fill_stroke(ctx, (0.30, 0.52, 0.62), INK, 3)


def icon_card(ctx, cx, cy, label, icon, prog, ok=None, tilt=-4.0):
    s = spring_pop(prog)
    if s <= 0.01:
        return
    ctx.save()
    paper_card(ctx, cx, cy, 300, 350, tilt, s)
    ctx.save()
    ctx.translate(0, -40)
    ICONS[icon](ctx)
    ctx.restore()
    draw_text_fa(ctx, label, 0, 128, size=50 if len(label) < 9 else 40, color=INK, outline=None, outline_w=0,
                 weight="black")
    ctx.restore()
    if ok is not None:
        a = math.radians(tilt)
        bx, by = cx + 126 * math.cos(a) + 150 * math.sin(a), cy - 150 * math.cos(a) + 126 * math.sin(a)
        check_badge(ctx, bx, by, 40, clamp((prog - 0.3) / 0.7), ok)


def draw_map(ctx, sh, t, u):
    """Paper map. which='iran': Tabriz/Tehran/Kashan/Herat/Bushehr/Rey/Samarra; 'europe': the 1873 trip."""
    ctx.set_source_rgb(0.30, 0.22, 0.16)
    ctx.paint()
    ctx.save()
    paper_card(ctx, W / 2, H / 2 + 10, 1700, 940, -1.0, 1.0, col=(0.94, 0.88, 0.72))
    ctx.restore()
    which = sh.get("which", "iran")
    if which == "iran":
        sea = (0.52, 0.72, 0.82)
        ctx.move_to(560, 120)                                  # Caspian
        ctx.curve_to(520, 200, 600, 300, 700, 260)
        ctx.curve_to(760, 200, 700, 120, 640, 110)
        ctx.close_path()
        fill_stroke(ctx, sea, INK, 3)
        ctx.move_to(560, 860)                                  # Persian Gulf
        ctx.curve_to(760, 820, 980, 900, 1160, 980)
        ctx.line_to(1200, 1010)
        ctx.line_to(520, 1010)
        ctx.close_path()
        fill_stroke(ctx, sea, INK, 3)
        pts = [(330, 200), (470, 150), (560, 280), (740, 300), (900, 260), (1100, 240), (1260, 320), (1300, 480),
               (1320, 700), (1240, 860), (1100, 900), (880, 860), (720, 800), (580, 760), (480, 620),
               (400, 460), (300, 330)]
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        ctx.close_path()
        fill_stroke(ctx, (0.88, 0.78, 0.58), INK, 4)
        cities = {"تبریز": (380, 250), "تهران": (760, 380), "کاشان": (760, 520), "هرات": (1440, 420),
                  "بوشهر": (700, 830), "شهرری": (780, 420), "سامرا": (230, 520), "مسکو": (560, 60)}
    else:
        ctx.move_to(200, 140)
        ctx.curve_to(500, 100, 900, 160, 1700, 120)
        ctx.line_to(1700, 960)
        ctx.line_to(200, 960)
        ctx.close_path()
        fill_stroke(ctx, (0.88, 0.80, 0.60), INK, 3)
        cities = {"تهران": (1540, 820), "مسکو": (1360, 300), "برلین": (900, 400), "لندن": (420, 300),
                  "پاریس": (520, 520), "استانبول": (1180, 760)}
    route = sh.get("route", [])
    if len(route) > 1:
        f = clamp((t - sh.get("at", sh["a"] + 0.2)) / sh.get("dur", 1.6))
        segs = len(route) - 1
        done = f * segs
        ctx.set_source_rgb(0.72, 0.12, 0.12)
        ctx.set_line_width(8)
        ctx.set_dash([22, 14])
        for j in range(segs):
            if done <= j:
                break
            (x0, y0), (x1, y1) = cities[route[j]], cities[route[j + 1]]
            g = min(1.0, done - j)
            ctx.move_to(x0, y0)
            ctx.line_to(lerp(x0, x1, g), lerp(y0, y1, g))
            ctx.stroke()
        ctx.set_dash([])
        if f > 0:
            j = min(segs - 1, int(done))
            g = min(1.0, done - j)
            (x0, y0), (x1, y1) = cities[route[j]], cities[route[j + 1]]
            mx, my = lerp(x0, x1, g), lerp(y0, y1, g)
            ctx.arc(mx, my, 16, 0, math.pi * 2)
            fill_stroke(ctx, (0.96, 0.80, 0.30), INK, 3)
    show = sh.get("cities", list(cities.keys()))
    for name in show:
        x, y = cities[name]
        ctx.arc(x, y, 12, 0, math.pi * 2)
        fill_stroke(ctx, (0.72, 0.12, 0.12) if name in route or name == sh.get("hi") else INK, INK, 2.5)
        draw_text_fa(ctx, name, x, y - 26, size=40, color=INK, outline=(0.96, 0.92, 0.80), outline_w=8, weight="black")
    fl = sh.get("flag")
    if fl:
        name, t_in = fl[0], fl[1]
        t_out = fl[2] if len(fl) > 2 else None
        p = k(t, t_in, 0.35)
        if t_out is not None and t >= t_out:
            p = 1.0 - k(t, t_out, 0.35)
        if p > 0:
            x, y = cities[name]
            ctx.save()
            ctx.translate(x, y - 140 * (1 - ease_out_cubic(p)))
            ctx.rectangle(-4, -110, 8, 110)
            fill_stroke(ctx, INK, INK, 1)
            ctx.move_to(4, -110)
            ctx.line_to(110, -84)
            ctx.line_to(4, -56)
            ctx.close_path()
            fill_stroke(ctx, (0.20, 0.56, 0.34), INK, 3)
            draw_lion_sun(ctx, 42, -84, s=0.55)
            ctx.restore()
    lab = sh.get("lab")
    if lab:
        draw_text_fa(ctx, lab, W / 2, 120, size=56, color=(0.55, 0.14, 0.12), outline=None, outline_w=0, weight="black")


NOTES = [("دوربین", "اون جعبه‌ی فرنگی"), ("امیرکبیر", "تاج رو اون رسوند"), ("دارالفنون", "رؤیای امیر"),
         ("اون امضا", "تنباکو · ۵۰ سال"), ("حرم عبدالعظیم", "بست سید")]
NOTE_POS = [(560, 450, -4), (960, 420, 3), (1360, 450, -2), (760, 770, 2), (1160, 770, -3)]


def draw_board(ctx, sh, t, u):
    """«چیزهایی که یادت باشه»: dark wall, cork board with a girih border, two torches, pinned notes."""
    ctx.set_source_rgb(0.20, 0.14, 0.12)
    ctx.paint()
    for tx in (120, W - 120):                                  # torches
        ctx.rectangle(tx - 14, 420, 28, 220)
        fill_stroke(ctx, (0.40, 0.26, 0.14), INK, 3)
        fl = 1.0 + 0.12 * math.sin(t * 17 + tx) + 0.06 * math.sin(t * 29)
        pat = cairo.RadialGradient(tx, 380, 10, tx, 380, 260)
        pat.add_color_stop_rgba(0, 1.0, 0.80, 0.40, 0.55)
        pat.add_color_stop_rgba(1, 1.0, 0.60, 0.20, 0.0)
        ctx.set_source(pat)
        ctx.arc(tx, 380, 260, 0, math.pi * 2)
        ctx.fill()
        ctx.move_to(tx - 30 * fl, 420)
        ctx.curve_to(tx - 40 * fl, 360, tx - 6, 330 - 30 * fl, tx, 300 - 20 * fl)
        ctx.curve_to(tx + 8, 340, tx + 40 * fl, 360, tx + 30 * fl, 420)
        ctx.close_path()
        fill_stroke(ctx, (1.0, 0.66, 0.20), INK, 3)
    bx, by, bw, bh = 250, 150, W - 500, 820
    rounded_rect(ctx, bx, by, bw, bh, 12)                       # girih frame
    fill_stroke(ctx, (0.16, 0.34, 0.56), INK, 5)
    for j in range(int(bw // 60)):
        for (yy) in (by + 30, by + bh - 30):
            _star(ctx, bx + 30 + j * 60, yy, 18)
    for j in range(1, int(bh // 60)):
        for xx in (bx + 30, bx + bw - 30):
            _star(ctx, xx, by + 30 + j * 60, 18)
    rounded_rect(ctx, bx + 60, by + 60, bw - 120, bh - 120, 6)  # cork
    fill_stroke(ctx, (0.70, 0.52, 0.32), INK, 4)
    ctx.set_source_rgba(0.45, 0.30, 0.16, 0.5)
    for j in range(260):
        ctx.arc(bx + 70 + (j * 97) % (bw - 140), by + 70 + (j * 61) % (bh - 140), 2 + j % 3, 0, math.pi * 2)
        ctx.fill()
    rounded_rect(ctx, W / 2 - 360, by - 20, 720, 100, 14)        # title banner
    fill_stroke(ctx, (0.62, 0.12, 0.14), INK, 5)
    draw_text_fa(ctx, "چیزهایی که یادت باشه", W / 2, by + 52, size=56, color=WHITE, outline=INK, outline_w=8,
                 weight="black")
    n = sh.get("n", 1)
    new = sh.get("new")
    pin_t = sh.get("pin", sh["a"] + 0.3)
    checked = sh.get("checked", [])
    chk = sh.get("chk_i")
    chk_t = sh.get("chk", sh["a"] + 0.4)
    for i in range(n):
        x, y, rot = NOTE_POS[i]
        if i == new:
            p = k(t, pin_t - 0.25, 0.25)
            if p <= 0:
                continue
            y -= (1 - ease_out_cubic(p)) * 500
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(math.radians(rot))
        rounded_rect(ctx, -170 + 10, -110 + 12, 340, 220, 8)
        ctx.set_source_rgba(0, 0, 0, 0.3)
        ctx.fill()
        rounded_rect(ctx, -170, -110, 340, 220, 8)
        fill_stroke(ctx, (0.98, 0.95, 0.84), INK, 4)
        draw_text_fa(ctx, NOTES[i][0], 0, 10, size=60 if len(NOTES[i][0]) < 10 else 48, color=INK, outline=None,
                     outline_w=0, weight="black")
        draw_text_fa(ctx, NOTES[i][1], 0, 70, size=32, color=(0.45, 0.30, 0.22), outline=None, outline_w=0)
        ctx.arc(0, -92, 14, 0, math.pi * 2)
        fill_stroke(ctx, (0.80, 0.14, 0.14), INK, 3)
        ctx.restore()
        if i in checked:
            check_badge(ctx, x + 150, y - 100, 46, 1.0)
        if chk is not None and i == chk:
            check_badge(ctx, x + 150, y - 100, 46, k(t, chk_t, 0.35))


def _star(ctx, x, y, r):
    ctx.move_to(x + r, y)
    for j in range(1, 16):
        a = j * math.pi / 8
        rr = r if j % 2 == 0 else r * 0.5
        ctx.line_to(x + math.cos(a) * rr, y + math.sin(a) * rr)
    ctx.close_path()
    fill_stroke(ctx, GOLD, INK, 1.8)


def draw_check_card(ctx, sh, t, u):
    items = sh.get("items", [])
    w, h = 980, 170 + 96 * len(items)
    p = spring_pop(k(t, sh["a"], 0.4))
    ctx.save()
    paper_card(ctx, W / 2 + sh.get("dx", 0), H / 2, w, h, -2.0, p)
    draw_text_fa(ctx, sh.get("title", ""), w / 2 - 60, -h / 2 + 90, size=60, color=(0.55, 0.14, 0.12), outline=None,
                 outline_w=0, align="right", weight="black")
    ctx.move_to(-w / 2 + 50, -h / 2 + 118)
    ctx.line_to(w / 2 - 50, -h / 2 + 118)
    ctx.set_source_rgb(0.72, 0.22, 0.18)
    ctx.set_line_width(4)
    ctx.stroke()
    at, gap = sh.get("at", sh["a"] + 0.3), sh.get("gap", 0.5)
    for i, it in enumerate(items):
        y = -h / 2 + 190 + i * 96
        draw_text_fa(ctx, it[0], w / 2 - 150, y + 16, size=50, color=INK, outline=None, outline_w=0, align="right",
                     weight="bold")
        rounded_rect(ctx, w / 2 - 120, y - 30, 64, 64, 10)
        fill_stroke(ctx, WHITE, INK, 4)
        ti = it[2] if len(it) > 2 else at + i * gap
        if it[1] is not None:
            check_badge(ctx, w / 2 - 88, y + 2, 30, k(t, ti, 0.3), bool(it[1]))
    ctx.restore()


def draw_burst(ctx, sh, t, u):
    draw_sunburst_bg(ctx, t, palette=sh.get("pal", "orange"))
    for spec in sh.get("ch", []):
        draw_char(ctx, spec, t, u, sil=True)
    draw_props(ctx, sh.get("pr"), t, u)
    if sh.get("impact"):
        p = k(t, sh.get("impact"), 0.25)
        if p > 0:
            ctx.save()
            ctx.translate(*sh.get("ip", (W / 2, H / 2 - 100)))
            ctx.scale(0.4 + 0.8 * ease_out_cubic(p), 0.4 + 0.8 * ease_out_cubic(p))
            ctx.move_to(170, 0)
            for j in range(1, 24):
                a = j * math.pi / 12
                r = 170 if j % 2 == 0 else 80
                ctx.line_to(math.cos(a) * r, math.sin(a) * r)
            ctx.close_path()
            fill_stroke(ctx, (1.0, 0.92, 0.50), INK, 6)
            ctx.restore()


def draw_tree(ctx, sh, t, u):
    card_backdrop(ctx, {"bg": "paper"}, t, u)
    rows = [("عباس میرزا", 300, sh["a"] + 0.1), ("محمد میرزا", 540, sh["a"] + 0.9), ("تو", 800, sh["a"] + 1.7)]
    for i, (name, y, ti) in enumerate(rows):
        p = spring_pop(k(t, ti, 0.4))
        if p <= 0.01:
            continue
        ctx.save()
        paper_card(ctx, W / 2, y, 520, 160, (-2, 2, -1)[i], p, col=(0.96, 0.90, 0.74))
        draw_text_fa(ctx, name, 0, 22, size=64, color=INK, outline=None, outline_w=0, weight="black")
        ctx.restore()
        if i:
            ctx.move_to(W / 2, rows[i - 1][1] + 80)
            ctx.line_to(W / 2, y - 80)
            ctx.set_source_rgb(*INK)
            ctx.set_line_width(6)
            ctx.stroke()
    draw_text_fa(ctx, "خاندان قاجار", W / 2, 140, size=56, color=GOLD_LIGHT, outline=INK, outline_w=10, weight="black")


def draw_doc(ctx, sh, t, u):
    """contract / fatwa / letter / news: a paper with a title and lines."""
    kind = sh["c"]
    p = spring_pop(k(t, sh["a"], 0.45))
    ctx.save()
    if kind == "news":
        paper_card(ctx, W / 2, H / 2 + 20, 1100, 820, 3, p, col=(0.95, 0.94, 0.88))
        draw_text_fa(ctx, "THE ILLUSTRATED NEWS", 0, -300, size=70, color=INK, outline=None, outline_w=0,
                     weight="black")
        ctx.save()                                             # caricature: a giant moustache with a hat
        ctx.translate(-180, 40)
        ctx.scale(1.7, 1.7)
        draw_qajar(ctx, "naser", 0, 238 + 90, scale=0.9, expr="smug", t_sec=t, legs=False)
        ctx.restore()
        ctx.set_source_rgba(0.2, 0.2, 0.2, 0.6)
        ctx.set_line_width(6)
        for j in range(9):
            ctx.move_to(120, -180 + j * 50)
            ctx.line_to(470, -180 + j * 50)
        ctx.stroke()
    else:
        paper_card(ctx, W / 2, H / 2 + 10, 900, 860, -2, p, col=(0.96, 0.92, 0.80))
        draw_text_fa(ctx, sh.get("title", ""), 0, -300, size=64, color=(0.55, 0.14, 0.12), outline=None, outline_w=0,
                     weight="black")
        lines = sh.get("lines", [])
        for i, ln in enumerate(lines):
            ti = sh["a"] + 0.4 + i * sh.get("gap", 0.5)
            a = k(t, ti, 0.3)
            if a > 0:
                draw_text_fa(ctx, ln, 0, -170 + i * 92, size=54, color=INK, outline=None, outline_w=0, weight="bold",
                             alpha=a)
        if not lines:
            ctx.set_source_rgba(0.2, 0.15, 0.12, 0.55)
            ctx.set_line_width(6)
            for j in range(8):
                ctx.move_to(340, -180 + j * 60)
                ctx.line_to(-340 + (j % 3) * 50, -180 + j * 60)
            ctx.stroke()
        if sh.get("seal"):
            ctx.arc(250, 300, 58, 0, math.pi * 2)
            fill_stroke(ctx, (0.66, 0.10, 0.12), INK, 4)
            ctx.arc(250, 300, 40, 0, math.pi * 2)
            ctx.set_source_rgba(1, 0.8, 0.7, 0.5)
            ctx.set_line_width(4)
            ctx.stroke()
    ctx.restore()


def draw_score(ctx, sh, t, u):
    card_backdrop(ctx, {"bg": "paper"}, t, u)
    p = spring_pop(k(t, sh["a"], 0.4))
    ctx.save()
    paper_card(ctx, W / 2, H / 2, 1300, 560, -1.5, p, col=(0.16, 0.16, 0.18))
    draw_text_fa(ctx, "امتیاز", 0, -190, size=52, color=GOLD_LIGHT, outline=None, outline_w=0, weight="black")
    for side, (lab, n) in ((1, sh["l"]), (-1, sh["r"])):
        draw_text_fa(ctx, lab, side * 320, -60, size=60, color=WHITE, outline=None, outline_w=0, weight="black")
        draw_text_fa(ctx, fa_digits(n), side * 320, 170, size=200, color=(1.0, 0.78, 0.30), outline=None,
                     outline_w=0, weight="black")
    ctx.restore()


def draw_word(ctx, sh, t, u):
    card_backdrop(ctx, sh, t, u)
    q = sh.get("q")
    if q:
        a = k(t, sh["a"] + 0.1, 0.4)
        draw_text_fa(ctx, q, W / 2, H / 2 - 160, size=64, color=(0.97, 0.93, 0.80), outline=INK, outline_w=10,
                     alpha=a)
    wd = sh.get("word")
    if wd:
        p = k(t, sh.get("at", sh["a"] + 0.3), 0.3)
        if p > 0:
            sc = P_stamp(p)
            ctx.save()
            ctx.translate(W / 2, H / 2 + 120)
            ctx.scale(sc, sc)
            draw_text_fa(ctx, wd, 0, 0, size=220, color=(1.0, 0.78, 0.30), outline=INK, outline_w=20, weight="black")
            ctx.restore()


def P_stamp(p):
    from palette_and_utils import stamp_scale
    return stamp_scale(p)


def draw_card(ctx, sh, t, u):
    c = sh["c"]
    if c == "board":
        draw_board(ctx, sh, t, u)
    elif c == "map":
        draw_map(ctx, sh, t, u)
    elif c == "burst":
        draw_burst(ctx, sh, t, u)
    elif c == "tree":
        draw_tree(ctx, sh, t, u)
    elif c in ("contract", "fatwa", "letter", "news"):
        card_backdrop(ctx, sh, t, u)
        draw_doc(ctx, sh, t, u)
    elif c == "score":
        draw_score(ctx, sh, t, u)
    elif c == "word":
        draw_word(ctx, sh, t, u)
    else:
        card_backdrop(ctx, sh, t, u)
        if c == "meter":
            f0, f1 = sh.get("f", [0, 1])
            at = sh.get("at", sh["a"] + 0.25)
            f = lerp(f0, f1, ease_in_out_cubic(k(t, at, sh.get("dur", 1.2))))
            val = sh.get("val", "")
            if sh.get("valn"):
                n0, n1 = sh["valn"]
                val = fa_digits(int(round(lerp(n0, n1, ease_in_out_cubic(k(t, at, sh.get("dur", 1.2))))))) + sh.get("unit", "")
            S.draw_meter_card(ctx, W / 2, H / 2, sh.get("label", ""), val, f, t_prog=k(t, sh["a"], 0.4),
                              color=tuple(sh.get("col", GOLD)))
            if sh.get("label2"):                                # a second meter (e.g. ministers vs favourite)
                g0, g1 = sh.get("f2", [0.5, 0.5])
                S.draw_meter_card(ctx, W / 2, H / 2 + 280, sh["label2"], sh.get("val2", ""), lerp(g0, g1, u),
                                  t_prog=k(t, sh["a"] + 0.2, 0.4), tilt=1.5, color=(0.60, 0.62, 0.66))
        elif c == "counter":
            n = int(round(sh.get("n", 80) * ease_out_cubic(k(t, sh["a"] + 0.15, sh.get("dur", 1.5)))))
            S.draw_counter_card(ctx, W / 2, H / 2, sh.get("label", ""), n, t_prog=k(t, sh["a"], 0.4))
        elif c == "icons":
            items = sh.get("items", [])
            n = len(items)
            for i, it in enumerate(items):
                x = W / 2 + (i - (n - 1) / 2) * (1500 / max(n, 2)) * (1 if n > 1 else 0)
                ti = it[2] if len(it) > 2 and it[2] is not None else sh["a"] + 0.2 + i * 0.4
                icon_card(ctx, x, H / 2, it[0], it[1], k(t, ti, 0.4), it[3] if len(it) > 3 else None,
                          tilt=(-4, 3, -2, 4, -3)[i % 5])
        elif c == "check":
            draw_check_card(ctx, sh, t, u)
        elif c == "invite":
            S.draw_invitation(ctx, W / 2, H / 2 + 10, t_prog=k(t, sh["a"], 0.45))
        elif c in ("stamp", "black"):
            ttl = sh.get("title")
            if ttl:
                draw_text_fa(ctx, ttl, W / 2, H / 2 - 150, size=72, color=WHITE, outline=INK, outline_w=10,
                             weight="black", alpha=k(t, sh["a"] + 0.05, 0.3))


# ------------------------------------------------------------------ location shot

def draw_location(ctx, sh, t, u):
    z0, z1 = sh.get("z", [1.0, 1.07])
    p0, p1 = sh.get("p", [0, 0])
    z = lerp(z0, z1, u)
    px = lerp(p0, p1, u)
    S.blit(ctx, bg(sh.get("bg", "throne")), zoom=z, pan_x=px)
    tint = sh.get("tint")
    if tint:
        ctx.set_source_rgba(*tint)
        ctx.paint()
    # the foreground layer drifts a little more than the set (parallax)
    ctx.save()
    par = (z - 1.0) * 0.6
    ctx.translate(W / 2 + px * 1.3, H / 2)
    ctx.scale(1 + par, 1 + par)
    ctx.translate(-W / 2, -H / 2)
    draw_props(ctx, sh.get("pr"), t, u)
    for spec in sh.get("ch", []):
        draw_char(ctx, spec, t, u, sil=bool(sh.get("sil")))
    draw_props(ctx, sh.get("pr"), t, u, front=True)
    ctx.restore()


def draw_bubbles(ctx, sh, t):
    for b in sh.get("bub", []):
        text, x, y, ti = b[0], b[1], b[2], b[3]
        p = spring_pop(k(t, ti, 0.35))
        if p <= 0.01:
            continue
        tw, _ = text_size(ctx, text, 46, "bold")
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(p, p)
        rounded_rect(ctx, -tw / 2 - 40, -60, tw + 80, 110, 40)
        fill_stroke(ctx, WHITE, INK, 5)
        ctx.move_to(-20, 48)
        ctx.line_to(b[4] if len(b) > 4 else 30, 110)
        ctx.line_to(30, 48)
        ctx.close_path()
        fill_stroke(ctx, WHITE, INK, 5)
        ctx.rectangle(-22, 40, 50, 12)
        ctx.set_source_rgb(*WHITE)
        ctx.fill()
        draw_text_fa(ctx, text, 0, 12, size=46, color=INK, outline=None, outline_w=0, weight="bold")
        ctx.restore()


def render_shot(ctx, sh, t):
    a, b = sh["a"], sh["b"]
    u = clamp((t - a) / max(0.01, b - a))
    if sh.get("pi"):                                           # punch-in: the same scene, closer
        f = sh.get("f", [W / 2, H / 2 - 80])
        ctx.save()
        ctx.translate(f[0], f[1])
        ctx.scale(1.22, 1.22)
        ctx.translate(-f[0], -f[1])
    if sh.get("m") == "C":
        draw_card(ctx, sh, t, u)
    else:
        draw_location(ctx, sh, t, u)
    if sh.get("pi"):
        ctx.restore()
    if sh.get("tag"):
        draw_location_tag_fa(ctx, sh["tag"])
    co = sh.get("co")
    if co and not sh.get("pi"):
        at = co[6] if len(co) > 6 and co[6] is not None else a + 0.25
        draw_callout_fa(ctx, co[0], co[1], co[2], co[3], t_prog=k(t, at, 0.45),
                        arrow_to=(co[4], co[5]) if co[4] is not None else None)
    draw_bubbles(ctx, sh, t)
    for key in ("st", "st2"):
        st = sh.get(key)
        if st:
            draw_stamp_fa(ctx, st[0], st[1], st[2], t_prog=k(t, st[3], 0.2),
                          angle_deg=st[4] if len(st) > 4 else -9, size=st[5] if len(st) > 5 else 96)
