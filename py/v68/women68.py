"""Women of v68 on the same RamonTale ball-jointed puppet rig (shield-ish head at y=-238, ball shoulders,
chunky box hands) — long dresses, scarves drawn BEHIND the torso (skill layering rule), always fully clothed.

  anis     Anis al-Dowleh (Naser's photos): broad round face, joined brows, white charqad pinned under the chin
           with a gold brooch, crimson jacket, teal skirt, heavy gold necklace
  jeyran   Jeyran / Forough al-Saltaneh, after the user's reference still: red headscarf with ends over the
           shoulder, dark bangs, straight strong brows, green dress, dark-red embroidered vest, bead bracelets
  victoria Queen Victoria (1873): plump round face + double chin, centre-parted grey-brown hair, white widow's
           cap and veil with the small diamond crown, black dress, blue Garter sash
"""
import math
from palette_and_utils import INK, WHITE, GOLD, GOLD_DARK, SKIN_LIGHT, SKIN_LIGHT_SHADE, rounded_rect, fill_stroke
from qajar import _arm, POSES

HAIR_BLACK = (0.13, 0.11, 0.11)

WOMEN = {
    "anis": dict(dress=(0.60, 0.14, 0.20), skirt=(0.16, 0.42, 0.48), trim=GOLD, vest=None,
                 scarf=(0.97, 0.96, 0.93), scarf_tail=False, hair=HAIR_BLACK, brows="joined",
                 fw=1.14, fl=0.98, sw=74, ww=62, necklace=True, brooch=True, cuff=GOLD),
    "jeyran": dict(dress=(0.20, 0.48, 0.34), skirt=(0.18, 0.42, 0.30), trim=(0.92, 0.80, 0.52),
                   vest=(0.44, 0.10, 0.14), scarf=(0.80, 0.14, 0.14), scarf_tail=True, hair=HAIR_BLACK,
                   brows="straight", fw=0.94, fl=1.02, sw=64, ww=46, necklace=False, brooch=False,
                   cuff=(0.80, 0.28, 0.22), bracelets=True),
    # Mahd-e Olia: no reliable photo — the script's description: jewelled dark scarf, hard brows, rich jacket
    "mahd_olia": dict(dress=(0.30, 0.16, 0.40), skirt=(0.22, 0.12, 0.30), trim=GOLD, vest=None,
                      scarf=(0.20, 0.12, 0.26), scarf_tail=False, hair=HAIR_BLACK, brows="straight",
                      fw=1.02, fl=1.04, sw=72, ww=58, necklace=True, brooch=True, cuff=GOLD),
    "ezzat": dict(dress=(0.24, 0.40, 0.66), skirt=(0.18, 0.30, 0.52), trim=(0.96, 0.90, 0.74), vest=None,
                  scarf=(0.90, 0.92, 0.96), scarf_tail=True, hair=HAIR_BLACK, brows="straight",
                  fw=0.96, fl=1.0, sw=64, ww=48, necklace=False, brooch=False, cuff=(0.96, 0.90, 0.74)),
    "wife_a": dict(dress=(0.80, 0.46, 0.18), skirt=(0.60, 0.20, 0.30), trim=GOLD, vest=None,
                   scarf=(0.98, 0.92, 0.70), scarf_tail=False, hair=HAIR_BLACK, brows="joined",
                   fw=1.06, fl=0.98, sw=66, ww=52, necklace=True, brooch=True, cuff=GOLD),
    "wife_b": dict(dress=(0.26, 0.56, 0.52), skirt=(0.40, 0.24, 0.50), trim=GOLD, vest=None,
                   scarf=(0.96, 0.80, 0.86), scarf_tail=False, hair=HAIR_BLACK, brows="joined",
                   fw=1.0, fl=1.0, sw=64, ww=50, necklace=True, brooch=False, cuff=GOLD),
    "victoria": dict(dress=(0.12, 0.11, 0.13), skirt=(0.10, 0.09, 0.11), trim=(0.40, 0.40, 0.44), vest=None,
                     scarf=None, hair=(0.46, 0.38, 0.32), brows="arched", fw=1.20, fl=0.96, sw=78, ww=72,
                     necklace=False, brooch=False, cuff=WHITE, garter=(0.25, 0.42, 0.80), widow=True,
                     double_chin=True),
}


def _head(ctx, fw, fl):
    ctx.move_to(-50 * fw, -52)
    ctx.curve_to(-50 * fw, -84, 50 * fw, -84, 50 * fw, -52)
    ctx.line_to(48 * fw, 20 * fl)
    ctx.curve_to(44 * fw, 58 * fl, 16 * fw, 74 * fl, 0, 75 * fl)
    ctx.curve_to(-16 * fw, 74 * fl, -44 * fw, 58 * fl, -48 * fw, 20 * fl)
    ctx.close_path()


def draw_woman(ctx, cid, cx, cy, scale=1.0, facing=1, expr="stoic", t_sec=0.0, pose="idle",
               silhouette=False, look=0.0):
    c = dict(WOMEN[cid])
    skin, shade = SKIN_LIGHT, SKIN_LIGHT_SHADE
    if silhouette:
        d = (0.06, 0.05, 0.05)
        for k in ("dress", "skirt", "trim", "hair", "cuff"):
            c[k] = d
        skin = shade = d
        c["scarf"] = d if c["scarf"] else None
        for k in ("vest", "garter"):
            if c.get(k):
                c[k] = d
        c["necklace"] = c["brooch"] = c["bracelets"] = False
    sw, ww, fw, fl = c["sw"], c["ww"], c["fw"], c["fl"]
    breath = 1.0 + 0.012 * math.sin(t_sec * 3.1)
    blink = 3.25 < (t_sec + (sum(map(ord, cid)) % 7) * 0.4) % 3.4 < 3.38 and expr != "shocked"
    ul, fl_, ur, fr = POSES.get(pose, POSES["idle"])
    ul += math.sin(t_sec * 2.3) * 0.03
    ur -= math.sin(t_sec * 2.3) * 0.03

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale * facing, scale * breath)

    # --- back layer: scarf / widow's veil behind head and shoulders
    back = c["scarf"] or ((0.97, 0.97, 0.97) if c.get("widow") else None)
    if back:
        ctx.save()
        ctx.translate(0, -238)
        ctx.move_to(-66 * fw, -20)
        ctx.curve_to(-78 * fw, -118, 78 * fw, -118, 66 * fw, -20)
        ctx.line_to(sw + 22, 130)
        ctx.curve_to(40, 150, -40, 150, -sw - 22, 130)
        ctx.close_path()
        fill_stroke(ctx, back, INK, 4.0)
        ctx.restore()

    # --- shoes + long bell skirt
    for side in (-1, 1):
        ctx.save()
        ctx.translate(side * 30, 214)
        ctx.scale(1.0, 0.5)
        ctx.arc(0, 0, 26, 0, math.pi * 2)
        fill_stroke(ctx, (0.10, 0.08, 0.08) if not silhouette else c["skirt"], INK, 4.0)
        ctx.restore()
    ctx.move_to(-ww, 8)
    ctx.line_to(ww, 8)
    ctx.curve_to(ww * 1.3, 80, ww * 1.8, 160, ww * 1.95, 210)
    ctx.line_to(-ww * 1.95, 210)
    ctx.curve_to(-ww * 1.8, 160, -ww * 1.3, 80, -ww, 8)
    ctx.close_path()
    fill_stroke(ctx, c["skirt"], INK, 4.2)
    if not silhouette:
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(2.2)
        for k in (-2, -1, 1, 2):
            ctx.move_to(k * ww * 0.34, 30)
            ctx.line_to(k * ww * 0.78, 204)
        ctx.stroke()
        rounded_rect(ctx, -ww * 1.95, 194, ww * 3.9, 16, 4)
        fill_stroke(ctx, c["trim"], INK, 2.6)
        if cid == "anis":  # small woven pattern on the skirt
            ctx.set_source_rgba(1, 0.86, 0.5, 0.7)
            for k in range(24):
                ctx.arc(-ww * 1.5 + (k * 37) % (ww * 3.0), 60 + (k * 53) % 120, 4, 0, math.pi * 2)
                ctx.fill()

    # --- V-chest (dress / jacket)
    ctx.move_to(-sw, -145)
    ctx.line_to(sw, -145)
    ctx.line_to(ww, 15)
    ctx.line_to(-ww, 15)
    ctx.close_path()
    fill_stroke(ctx, c["dress"], INK, 4.4)
    if not silhouette:
        ctx.save()
        ctx.move_to(0, -143)
        ctx.line_to(sw - 2, -143)
        ctx.line_to(ww - 2, 13)
        ctx.line_to(0, 13)
        ctx.close_path()
        ctx.set_source_rgba(0, 0, 0, 0.16)
        ctx.fill()
        ctx.restore()
    if c.get("vest"):
        # embroidered open vest, panels reach a little below the waist
        for side in (-1, 1):
            ctx.move_to(side * sw, -145)
            ctx.line_to(side * 16, -145)
            ctx.line_to(side * 12, 60)
            ctx.line_to(side * ww * 1.25, 60)
            ctx.close_path()
            fill_stroke(ctx, c["vest"], INK, 3.6)
            if not silhouette:
                for k in range(9):
                    y = -130 + k * 22
                    x = side * (16 + 4 + (k * 0.02) * 0)
                    ctx.move_to(x + side * 8, y - 7)
                    ctx.line_to(x + side * 15, y)
                    ctx.line_to(x + side * 8, y + 7)
                    ctx.line_to(x + side * 1, y)
                    ctx.close_path()
                    fill_stroke(ctx, c["trim"], INK, 1.4)
                ctx.set_source_rgba(0.95, 0.78, 0.40, 0.85)
                ctx.set_line_width(3)
                ctx.move_to(side * ww * 1.25, 52)
                ctx.line_to(side * 14, 52)
                ctx.stroke()
    if c.get("garter"):
        ctx.move_to(-sw * 0.92, -140)
        ctx.line_to(-sw * 0.62, -146)
        ctx.line_to(ww * 0.95, 6)
        ctx.line_to(ww * 0.62, 14)
        ctx.close_path()
        fill_stroke(ctx, c["garter"], INK, 3.0)
    # waist band
    rounded_rect(ctx, -ww - 4, 0, (ww + 4) * 2, 18, 6)
    fill_stroke(ctx, c["trim"], INK, 3.0)

    # --- arms (ball-joint shoulders, box hands)
    _arm(ctx, -sw - 8, -122, ul, fl_, c["dress"], skin, c["cuff"], silhouette=silhouette)
    _arm(ctx, sw + 8, -122, ur, fr, c["dress"], skin, c["cuff"], silhouette=silhouette)

    # --- neck, necklace
    rounded_rect(ctx, -20, -172, 40, 36, 10)
    fill_stroke(ctx, shade, INK, 4.0)
    if c.get("widow") and not silhouette:   # white lace collar
        rounded_rect(ctx, -34, -152, 68, 16, 8)
        fill_stroke(ctx, WHITE, INK, 2.6)
    if c.get("necklace"):
        for k in range(11):
            a = math.pi * (0.15 + 0.7 * k / 10)
            ctx.arc(math.cos(a) * 46, -150 + math.sin(a) * 26, 6.5, 0, math.pi * 2)
            fill_stroke(ctx, GOLD, INK, 1.8)
        ctx.arc(0, -118, 11, 0, math.pi * 2)
        fill_stroke(ctx, (0.86, 0.16, 0.22), INK, 2.2)

    # --- head
    ctx.save()
    ctx.translate(0, -238)
    _head(ctx, fw, fl)
    fill_stroke(ctx, skin, INK, 4.4)
    if not silhouette:
        ctx.save()
        _head(ctx, fw, fl)
        ctx.clip()
        ctx.rectangle(2, -100, 80, 220)
        ctx.set_source_rgba(0.22, 0.11, 0.05, 0.12)
        ctx.fill()
        ctx.restore()
        if c.get("double_chin"):
            ctx.move_to(-26, 70)
            ctx.curve_to(-12, 84, 12, 84, 26, 70)
            ctx.set_source_rgb(*INK)
            ctx.set_line_width(2.8)
            ctx.stroke()
        # bangs / hair framing the face (before eyes and brows, so the brows stay visible)
        if c.get("widow"):
            ctx.move_to(-52 * fw, 6)
            ctx.curve_to(-60 * fw, -96, 60 * fw, -96, 52 * fw, 6)
            ctx.line_to(40 * fw, -30)
            ctx.curve_to(28 * fw, -58, 6, -60, 0, -54)
            ctx.curve_to(-6, -60, -28 * fw, -58, -40 * fw, -30)
            ctx.close_path()
            fill_stroke(ctx, c["hair"], INK, 3.0)
        else:
            ctx.move_to(-48 * fw, -46)
            for k in range(7):
                x0 = -48 * fw + k * (96 * fw / 7)
                ctx.line_to(x0 + 96 * fw / 14, -36 + (k % 2) * 3)
                ctx.line_to(x0 + 96 * fw / 7, -46)
            ctx.line_to(48 * fw, -62)
            ctx.line_to(-48 * fw, -62)
            ctx.close_path()
            fill_stroke(ctx, c["hair"], INK, 2.6)
            for side in (-1, 1):
                ctx.move_to(side * 48 * fw, -50)
                ctx.curve_to(side * 54 * fw, -10, side * 52 * fw, 30, side * 44 * fw, 50)
                ctx.line_to(side * 40 * fw, 10)
                ctx.line_to(side * 42 * fw, -46)
                ctx.close_path()
                fill_stroke(ctx, c["hair"], INK, 2.4)
        # eyes with lashes
        for side in (-1, 1):
            ex, ey = side * 22, -4
            if blink:
                ctx.move_to(ex - 12, ey)
                ctx.line_to(ex + 12, ey)
                ctx.set_source_rgb(*INK)
                ctx.set_line_width(4.0)
                ctx.stroke()
            else:
                ctx.arc(ex, ey, 14 if expr == "shocked" else 11, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, INK, 3.0)
                px = ex + 2 + look * 5
                ctx.arc(px, ey, 5.8, 0, math.pi * 2)
                fill_stroke(ctx, INK, None, 0)
                ctx.arc(px + 2, ey - 3, 2.2, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, None, 0)
                ctx.set_source_rgb(*INK)
                ctx.set_line_width(3.0)
                ctx.move_to(ex + side * 9, ey - 8)
                ctx.line_to(ex + side * 16, ey - 13)
                ctx.move_to(ex + side * 11, ey - 4)
                ctx.line_to(ex + side * 18, ey - 7)
                ctx.stroke()
        # brows
        by = {"stoic": -24, "angry": -21, "smug": -25, "sad": -26, "nervous": -28, "shocked": -32}.get(expr, -24)
        tilt = {"angry": 0.30, "smug": 0.16, "sad": -0.28, "nervous": -0.26, "shocked": -0.2}.get(expr, 0.08)
        if c["brows"] == "joined":       # the Qajar ideal: one joined brow
            ctx.move_to(-40, by + 4)
            ctx.curve_to(-24, by - 8, -8, by - 4, 0, by + 1)
            ctx.curve_to(8, by - 4, 24, by - 8, 40, by + 4)
            ctx.set_source_rgb(*c["hair"])
            ctx.set_line_width(9)
            ctx.stroke()
        else:
            bh = 11 if c["brows"] == "straight" else 6
            for side in (-1, 1):
                ctx.save()
                ctx.translate(side * 22, by)
                ctx.rotate(side * tilt * (-1))
                if c["brows"] == "arched":
                    ctx.move_to(-16, 3)
                    ctx.curve_to(-8, -6, 8, -6, 16, 3)
                    ctx.set_source_rgb(*c["hair"])
                    ctx.set_line_width(bh)
                    ctx.stroke()
                else:
                    rounded_rect(ctx, -18, -bh / 2, 36, bh, 4)
                    fill_stroke(ctx, c["hair"], INK, 2.0)
                ctx.restore()
        # nose
        ctx.move_to(0, -6)
        ctx.line_to(7, 18)
        ctx.line_to(-6, 18)
        ctx.close_path()
        fill_stroke(ctx, shade, INK, 2.3)
        # lips
        ctx.save()
        ctx.translate(0, 42)
        if expr in ("smile", "smug"):
            ctx.move_to(-15, -2)
            ctx.curve_to(-6, 10, 6, 10, 15, -2)
            ctx.curve_to(6, 2, -6, 2, -15, -2)
        elif expr in ("sad", "nervous"):
            ctx.move_to(-12, 6)
            ctx.curve_to(-4, -4, 4, -4, 12, 6)
            ctx.curve_to(4, 2, -4, 2, -12, 6)
        elif expr == "shocked":
            ctx.arc(0, 4, 9, 0, math.pi * 2)
        else:
            ctx.scale(1.0, 0.45)
            ctx.arc(0, 0, 13, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, (0.78, 0.30, 0.32), INK, 2.4)
    # scarf front band framing the face / widow's cap + crown
    if c["scarf"]:
        ctx.move_to(-64 * fw, 30)
        ctx.curve_to(-70 * fw, -112, 70 * fw, -112, 64 * fw, 30)
        ctx.line_to(52 * fw, 20)
        ctx.curve_to(56 * fw, -80, -56 * fw, -80, -52 * fw, 20)
        ctx.close_path()
        fill_stroke(ctx, c["scarf"], INK, 4.0)
        if not silhouette and c is not None:
            ctx.set_source_rgba(0, 0, 0, 0.12)
            ctx.move_to(10, -88)
            ctx.curve_to(50, -80, 62, -40, 60, 26)
            ctx.line_to(52, 20)
            ctx.curve_to(52, -40, 40, -70, 10, -76)
            ctx.close_path()
            ctx.fill()
        if c.get("brooch"):
            ctx.move_to(-46 * fw, 50)
            ctx.curve_to(-30, 96, 30, 96, 46 * fw, 50)
            ctx.line_to(36 * fw, 40)
            ctx.curve_to(20, 80, -20, 80, -36 * fw, 40)
            ctx.close_path()
            fill_stroke(ctx, c["scarf"], INK, 3.2)
            ctx.arc(0, 86, 13, 0, math.pi * 2)
            fill_stroke(ctx, GOLD, INK, 2.8)
            ctx.arc(0, 86, 6, 0, math.pi * 2)
            fill_stroke(ctx, (0.16, 0.66, 0.42), INK, 1.8)
    elif c.get("widow") and not silhouette:
        ctx.save()
        ctx.translate(0, -66)
        ctx.scale(1.0, 0.42)
        ctx.arc(0, 0, 54 * fw, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, WHITE, INK, 3.4)
        # the small diamond crown
        ctx.move_to(-26, -78)
        for k in range(9):                      # zigzag points of the crown rim
            ctx.line_to(-26 + k * 6.5, -102 if k % 2 == 0 else -88)
        ctx.line_to(26, -78)
        ctx.close_path()
        fill_stroke(ctx, (0.90, 0.92, 0.97), INK, 2.6)
        ctx.arc(0, -90, 5, 0, math.pi * 2)
        fill_stroke(ctx, (0.25, 0.42, 0.80), INK, 1.6)
    ctx.restore()  # head

    # front scarf tail over the left shoulder (Jeyran)
    if c["scarf"] and c.get("scarf_tail"):
        ctx.move_to(-sw * 0.55, -170)
        ctx.curve_to(-sw * 0.85, -110, -sw * 0.95, -40, -sw * 0.70, 40)
        ctx.line_to(-sw * 0.30, 34)
        ctx.curve_to(-sw * 0.45, -40, -sw * 0.40, -110, -sw * 0.20, -160)
        ctx.close_path()
        fill_stroke(ctx, c["scarf"], INK, 3.6)
    if c.get("bracelets") and not silhouette:
        from qajar import hand_pos
        for sx, ua, fa in ((-sw - 8, ul, fl_), (sw + 8, ur, fr)):
            hx, hy = hand_pos(ua, fa, sx, -122)
            for k in range(3):
                ctx.arc(hx + (k - 1) * 9, hy - 14, 4.5, 0, math.pi * 2)
                fill_stroke(ctx, ((0.86, 0.20, 0.20), (0.96, 0.86, 0.50), (0.20, 0.50, 0.70))[k], INK, 1.4)
    ctx.restore()
