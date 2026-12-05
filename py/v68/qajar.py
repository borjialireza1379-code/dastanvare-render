"""Qajar-court characters on the RamonTale ball-jointed puppet rig (v68, Naser al-Din Shah).

Same geometry as characters.draw_adult_character (shield head at y=-238, V-chest -145..15, ball-joint
shoulders, chunky box hands) but with Qajar costume: long frock coat (sardari) with pleated skirt,
black astrakhan hat (kolah) with jeweled aigrette (jeqqe), long moustaches, legs and boots.
Minor characters share the rig and differ only by colours / hat / beard (cheap to make).
"""
import math
import cairo
from palette_and_utils import (
    INK, WHITE, GOLD, GOLD_LIGHT, GOLD_DARK, CRIMSON, CRIMSON_DARK,
    SKIN_HERO, SKIN_HERO_SHADE, SKIN_LIGHT, SKIN_LIGHT_SHADE, SKIN_TAN, SKIN_TAN_SHADE,
    rounded_rect, fill_stroke,
)
from characters import _draw_box_hand

BLACK_COAT = (0.16, 0.15, 0.19)
BLACK_COAT_DARK = (0.10, 0.09, 0.12)
HAIR_BLACK = (0.13, 0.11, 0.11)
GEM_RED = (0.86, 0.16, 0.22)
GEM_GREEN = (0.16, 0.66, 0.42)
GEM_BLUE = (0.25, 0.55, 0.90)

CHARS = {
    # likeness keys (from the portraits/photos): fw/fl = face width/length, nose "hook", glasses, brows "thick",
    # waist_sash = Kashmir termeh shawl round the waist instead of the belt
    # the shah, middle-aged: black coat, jeweled chest, famous very wide moustache, big hooked nose,
    # heavy black brows, broad face, kolah + jeqqe
    "naser": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=BLACK_COAT, coat_dark=BLACK_COAT_DARK,
                  trim=GOLD, sash=None, jewels=True, epaulette=True, hair=HAIR_BLACK,
                  hat="kolah_jeqqe", moustache="naser", beard=None, shoulder_w=80, waist_w=58,
                  fw=1.08, fl=1.0, nose="hook", brows="thick"),
    # the shah at 17 (coronation portrait 1848): slim long face, big eyes, thin moustache, same hat
    "naser_young": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=(0.18, 0.22, 0.38),
                        coat_dark=(0.12, 0.15, 0.27), trim=GOLD, sash=None, jewels=True, epaulette=True,
                        hair=HAIR_BLACK, hat="kolah_jeqqe", moustache="thin", beard=None,
                        shoulder_w=70, waist_w=52, fw=0.92, fl=1.06, nose="hook_small", eyes_big=True),
    # thumbnail portrait after the user's colour photo: lion-and-sun badge on a plain kolah (no plume),
    # thick moustache curling up at the ends, heavy brows, tired lids, gold aiguillettes, gold collar
    "naser_photo": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=BLACK_COAT, coat_dark=BLACK_COAT_DARK,
                        trim=GOLD, sash=None, jewels=False, epaulette=True, hair=HAIR_BLACK,
                        hat="kolah_lion", moustache="naser_curl", beard=None, shoulder_w=84, waist_w=62,
                        fw=1.10, fl=1.04, nose="hook", brows="thick", eye_bags=True, aiguillette=True,
                        collar_gold=True),
    # the shah at 64 (1896 photos): grey moustache and brows, round spectacles, fuller face, sash
    "naser_old": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=BLACK_COAT, coat_dark=BLACK_COAT_DARK,
                      trim=GOLD, sash=(0.20, 0.42, 0.70), jewels=True, epaulette=True, hair=(0.78, 0.77, 0.75),
                      hat="kolah_jeqqe", moustache="naser", beard=None, shoulder_w=84, waist_w=66,
                      fw=1.12, fl=1.0, nose="hook", brows="thick", glasses=True),
    # Mohammad Shah, the father: full black beard, dark green coat, red sash
    "mohammad_shah": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.18, 0.30, 0.24),
                          coat_dark=(0.11, 0.20, 0.16), trim=GOLD, sash=CRIMSON, jewels=False,
                          epaulette=True, hair=HAIR_BLACK, hat="kolah", moustache="full",
                          beard="full", shoulder_w=84, waist_w=64),
    # Amir Kabir (his portrait): long oval face, full rounded black beard, thick brows, straight nose,
    # plain dark qaba with a termeh shawl round the waist, no jewels
    "amir": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.30, 0.22, 0.17), coat_dark=(0.20, 0.14, 0.10),
                 trim=(0.62, 0.50, 0.32), sash=None, jewels=False, epaulette=False, hair=HAIR_BLACK,
                 hat="kolah", moustache="full", beard="full", shoulder_w=82, waist_w=62, brows="thick",
                 fw=0.94, fl=1.10, waist_sash=(0.82, 0.66, 0.36)),
    # ---- minor men on the shared rig (colour / hat / beard swaps)
    "aqasi": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.46, 0.36, 0.24), coat_dark=(0.34, 0.26, 0.16),
                  trim=(0.62, 0.50, 0.32), sash=None, jewels=False, epaulette=False, hair=(0.80, 0.79, 0.76),
                  hat="turban", turban=(0.95, 0.94, 0.90), moustache="full", beard="full", shoulder_w=70,
                  waist_w=54, fw=0.90, fl=1.12, nose="hook_small"),
    "seyyed": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.26, 0.26, 0.30), coat_dark=(0.18, 0.18, 0.22),
                   trim=(0.50, 0.46, 0.40), sash=None, jewels=False, epaulette=False, hair=HAIR_BLACK,
                   hat="turban", turban=(0.96, 0.95, 0.92), moustache="full", beard="full", shoulder_w=78,
                   waist_w=60, fl=1.04, eyes_big=True, brows="thick"),
    "mirza_reza": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.44, 0.40, 0.34), coat_dark=(0.32, 0.29, 0.24),
                       trim=(0.40, 0.36, 0.30), sash=None, jewels=False, epaulette=False, hair=(0.20, 0.17, 0.15),
                       hat="cap", moustache="full", beard="messy", shoulder_w=74, waist_w=56, fw=0.94, fl=1.06),
    "amin": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=(0.18, 0.32, 0.26), coat_dark=(0.12, 0.22, 0.18),
                 trim=GOLD, sash=None, jewels=False, epaulette=True, hair=HAIR_BLACK, hat="kolah",
                 moustache="full", beard=None, shoulder_w=96, waist_w=92, fw=1.22, fl=0.96),
    "sepahsalar": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=(0.12, 0.12, 0.16), coat_dark=(0.08, 0.08, 0.11),
                       trim=(0.70, 0.70, 0.74), sash=None, jewels=False, epaulette=False, hair=HAIR_BLACK,
                       hat="kolah", moustache="full", beard=None, shoulder_w=78, waist_w=58, glasses=True),
    "talbot": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=(0.34, 0.26, 0.20), coat_dark=(0.24, 0.18, 0.14),
                   trim=(0.60, 0.56, 0.50), sash=None, jewels=False, epaulette=False, hair=(0.52, 0.38, 0.24),
                   hat="tophat", moustache="full", beard=None, shoulder_w=76, waist_w=56),
    "reuter": dict(skin=SKIN_LIGHT, shade=SKIN_LIGHT_SHADE, coat=(0.30, 0.31, 0.34), coat_dark=(0.21, 0.22, 0.25),
                   trim=(0.60, 0.60, 0.62), sash=None, jewels=False, epaulette=False, hair=(0.62, 0.60, 0.58),
                   hat="tophat", moustache="full", beard="full", shoulder_w=76, waist_w=60),
    "eunuch": dict(skin=SKIN_HERO, shade=SKIN_HERO_SHADE, coat=(0.40, 0.22, 0.44), coat_dark=(0.28, 0.14, 0.32),
                   trim=GOLD_DARK, sash=None, jewels=False, epaulette=False, hair=HAIR_BLACK, hat="kolah",
                   moustache=None, beard=None, shoulder_w=94, waist_w=94, fw=1.20, fl=0.94),
    "courier": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.48, 0.34, 0.20), coat_dark=(0.36, 0.24, 0.14),
                    trim=(0.20, 0.20, 0.22), sash=CRIMSON_DARK, jewels=False, epaulette=False, hair=HAIR_BLACK,
                    hat="kolah", moustache="full", beard="short", shoulder_w=78, waist_w=58),
    "soldier": dict(skin=SKIN_TAN, shade=SKIN_TAN_SHADE, coat=(0.18, 0.26, 0.52), coat_dark=(0.12, 0.18, 0.38),
                    trim=CRIMSON, sash=None, jewels=False, epaulette=True, hair=HAIR_BLACK, hat="kolah",
                    moustache="full", beard=None, shoulder_w=78, waist_w=58),
    # shared rig for the many minor courtiers: colour/hat swaps
    "courtier": dict(skin=SKIN_HERO, shade=SKIN_HERO_SHADE, coat=(0.42, 0.18, 0.16), coat_dark=(0.30, 0.12, 0.10),
                     trim=GOLD_DARK, sash=None, jewels=False, epaulette=False, hair=HAIR_BLACK,
                     hat="kolah", moustache="full", beard="short", shoulder_w=86, waist_w=70),
}

POSES = {  # upper/fore angles for left & right arm (0 = straight down)
    "idle": (0.18, -0.25, -0.18, 0.25),
    "point": (0.15, -0.15, -1.45, -0.10),
    "crossed": (-0.62, -1.30, 0.62, 1.30),
    # hands clasped behind the back: arms angle inward and are drawn BEHIND the torso (pilot fix:
    # the old outward angles left the arms sticking out sideways)
    "behind": (-0.12, -1.0, 0.12, 1.0),
    "hold_paper": (0.18, -0.25, -0.55, -1.20),
    "twirl": (0.18, -0.25, -0.75, -2.05),        # right hand up at the moustache
    "wave_off": (0.18, -0.25, -1.20, -0.60),
    "nervous": (0.35, -1.65, -0.35, 1.65),
}


def _arm(ctx, sx, sy, ua, fa, sleeve, skin, cuff, hand_mode="fist", arm_len=74, silhouette=False):
    ctx.save()
    ctx.translate(sx, sy)
    ctx.save()
    ctx.rotate(ua)
    rounded_rect(ctx, -19, 0, 38, arm_len, 14)
    fill_stroke(ctx, sleeve, INK, 4.0)
    ctx.translate(0, arm_len - 6)
    ctx.rotate(fa)
    rounded_rect(ctx, -17, 0, 34, arm_len * 0.92, 12)
    fill_stroke(ctx, sleeve, INK, 4.0)
    if cuff is not None and not silhouette:
        rounded_rect(ctx, -19, arm_len * 0.66, 38, arm_len * 0.22, 5)
        fill_stroke(ctx, cuff, INK, 3.0)
    _draw_box_hand(ctx, 0, arm_len * 0.92, rot=0.0, skin=skin, mode=hand_mode)
    ctx.restore()
    # ball-joint shoulder
    ctx.arc(0, 0, 32, 0, math.pi * 2)
    fill_stroke(ctx, sleeve, INK, 4.2)
    if not silhouette:
        ctx.save()
        ctx.arc(0, 0, 29, 0, math.pi * 2)
        ctx.clip()
        ctx.arc(10, 8, 28, 0, math.pi * 2)
        ctx.set_source_rgba(0.0, 0.0, 0.0, 0.20)
        ctx.fill()
        ctx.restore()
    ctx.restore()


def hand_pos(ua, fa, sx, sy, arm_len=74):
    """Where the hand of an arm ends (character space) — for props held in the hand."""
    ex = sx - math.sin(ua) * (arm_len - 6)
    ey = sy + math.cos(ua) * (arm_len - 6)
    a2 = ua + fa
    return ex - math.sin(a2) * arm_len * 0.92, ey + math.cos(a2) * arm_len * 0.92


def _moustache(ctx, style, col, t_sec):
    if style is None:
        return
    if style == "naser":
        # the famous long horizontal moustache, ends curling up a little
        lift = math.sin(t_sec * 2.0) * 1.5
        for side in (-1, 1):
            ctx.move_to(side * 4, 22)
            ctx.curve_to(side * 30, 14, side * 62, 18, side * 92, 4 + lift)
            ctx.curve_to(side * 98, 0 + lift, side * 100, 10 + lift, side * 94, 16 + lift)
            ctx.curve_to(side * 66, 36, side * 30, 38, side * 4, 34)
            ctx.close_path()
            fill_stroke(ctx, col, INK, 3.6)
    elif style == "naser_curl":
        # as in the colour photo: very thick, droops past the mouth corners, then the ends curl UP
        lift = math.sin(t_sec * 2.0) * 1.0
        for side in (-1, 1):
            ctx.move_to(side * 3, 18)
            ctx.curve_to(side * 30, 10, side * 58, 22, side * 74, 34)
            ctx.curve_to(side * 86, 40, side * 98, 30, side * 100, 14 + lift)
            ctx.curve_to(side * 108, 22 + lift, side * 104, 46, side * 84, 52)
            ctx.curve_to(side * 64, 56, side * 40, 46, side * 3, 40)
            ctx.close_path()
            fill_stroke(ctx, col, INK, 3.8)
            ctx.set_source_rgba(1, 1, 1, 0.12)          # a little sheen on the hair
            ctx.move_to(side * 20, 24)
            ctx.curve_to(side * 44, 22, side * 62, 30, side * 74, 40)
            ctx.set_line_width(3)
            ctx.stroke()
    elif style == "thin":
        for side in (-1, 1):
            ctx.move_to(side * 4, 24)
            ctx.curve_to(side * 22, 20, side * 38, 24, side * 46, 30)
            ctx.curve_to(side * 34, 32, side * 18, 32, side * 4, 31)
            ctx.close_path()
            fill_stroke(ctx, col, INK, 2.8)
    else:  # full
        for side in (-1, 1):
            ctx.move_to(side * 3, 22)
            ctx.curve_to(side * 26, 16, side * 44, 24, side * 48, 40)
            ctx.curve_to(side * 34, 38, side * 18, 36, side * 3, 36)
            ctx.close_path()
            fill_stroke(ctx, col, INK, 3.2)


def _beard(ctx, style, col):
    if style == "full":
        ctx.move_to(-50, 14)
        ctx.curve_to(-52, 70, -30, 112, 0, 118)
        ctx.curve_to(30, 112, 52, 70, 50, 14)
        ctx.line_to(40, 30)
        ctx.curve_to(26, 62, -26, 62, -40, 30)
        ctx.close_path()
        fill_stroke(ctx, col, INK, 3.8)
    elif style == "messy":       # untrimmed, jagged (Mirza Reza after prison)
        ctx.move_to(-50, 14)
        pts = [(-56, 50), (-44, 70), (-48, 96), (-28, 100), (-20, 122), (0, 108), (16, 126), (24, 100),
               (46, 104), (42, 74), (56, 54), (50, 14)]
        for px, py in pts:
            ctx.line_to(px, py)
        ctx.line_to(40, 30)
        ctx.curve_to(26, 62, -26, 62, -40, 30)
        ctx.close_path()
        fill_stroke(ctx, col, INK, 3.6)
    elif style == "short":
        ctx.move_to(-48, 20)
        ctx.curve_to(-46, 62, -24, 88, 0, 92)
        ctx.curve_to(24, 88, 46, 62, 48, 20)
        ctx.line_to(36, 34)
        ctx.curve_to(22, 60, -22, 60, -36, 34)
        ctx.close_path()
        fill_stroke(ctx, col, INK, 3.6)


def _thick(ctx, w_in, col, w_out=None):
    """Stroke the current path as a gold line with an ink edge."""
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(w_out or w_in + 2.6)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*col)
    ctx.set_line_width(w_in)
    ctx.stroke()


def draw_lion_sun(ctx, x, y, s=1.0, col=GOLD):
    """The lion-and-sun emblem after the user's reference (single gold colour): lion walking to the left with
    its head turned to the viewer and a big mane, right forepaw raised holding a curved shamshir upright beside
    the head, a half-sun with straight rays rising behind its back, S-shaped tail with tuft, long base bar.
    Bounds about x -43..52, y -52..27."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    lw = 1.6
    # half-sun with straight rays behind the back
    sx, sy, sr = 16, -6, 14
    for k in range(11):
        a = math.pi + (k + 0.5) * math.pi / 11
        ca, sa = math.cos(a), math.sin(a)
        px, py = -sa * 1.8, ca * 1.8
        ctx.move_to(sx + ca * (sr + 3) + px, sy + sa * (sr + 3) + py)
        ctx.line_to(sx + ca * (sr + 17) + px, sy + sa * (sr + 17) + py)
        ctx.line_to(sx + ca * (sr + 17) - px, sy + sa * (sr + 17) - py)
        ctx.line_to(sx + ca * (sr + 3) - px, sy + sa * (sr + 3) - py)
        ctx.close_path()
    fill_stroke(ctx, col, INK, lw * 0.8)
    ctx.arc(sx, sy, sr, math.pi, 2 * math.pi)
    ctx.close_path()
    fill_stroke(ctx, col, INK, lw)
    # base bar
    rounded_rect(ctx, -40, 22, 88, 5, 1.5)
    fill_stroke(ctx, col, INK, lw)
    # S-shaped tail with a tuft
    ctx.move_to(33, 2)
    ctx.curve_to(46, 0, 38, -16, 46, -22)
    ctx.curve_to(50, -25, 52, -30, 49, -34)
    _thick(ctx, 2.8, col)
    ctx.move_to(49, -34)
    ctx.curve_to(44, -40, 52, -44, 54, -38)
    ctx.curve_to(55, -35, 52, -33, 49, -34)
    fill_stroke(ctx, col, INK, lw)
    # legs: far pair a touch darker, near pair gold; paws on the bar
    for lx, c in ((27, GOLD_DARK), (-3, GOLD_DARK), (21, col), (-12, col)):
        rounded_rect(ctx, lx, 2, 7.5, 20, 3)
        fill_stroke(ctx, c, INK, lw)
        rounded_rect(ctx, lx - 1.5, 18.5, 10.5, 4, 2)
        fill_stroke(ctx, c, INK, lw * 0.8)
    # body
    ctx.move_to(-20, -6)
    ctx.curve_to(-4, -10, 22, -10, 34, -4)
    ctx.curve_to(38, 2, 36, 10, 30, 11)
    ctx.curve_to(12, 13, -10, 13, -18, 10)
    ctx.curve_to(-24, 6, -24, -2, -20, -6)
    ctx.close_path()
    fill_stroke(ctx, col, INK, lw)
    ctx.move_to(4, 9)                          # belly line
    ctx.curve_to(12, 11, 20, 11, 27, 8)
    ctx.set_source_rgb(*GOLD_DARK)
    ctx.set_line_width(1.2)
    ctx.stroke()
    # big mane (head turned to the viewer)
    hx, hy = -16, -14
    ctx.move_to(hx + 17, hy)
    for k in range(1, 25):
        a = k * math.pi / 12
        r = 17.5 if k % 2 == 0 else 13.0
        ctx.line_to(hx + math.cos(a) * r, hy + math.sin(a) * r * 1.05)
    ctx.close_path()
    fill_stroke(ctx, col, INK, lw)
    ctx.set_source_rgb(*GOLD_DARK)
    ctx.set_line_width(1.1)
    for k in range(12):
        a = k * math.pi / 6 + 0.26
        ctx.move_to(hx + math.cos(a) * 10.5, hy + math.sin(a) * 10.5)
        ctx.line_to(hx + math.cos(a) * 15.0, hy + math.sin(a) * 15.0)
    ctx.stroke()
    for ex in (-7.5, 7.5):                     # ears
        ctx.arc(hx + ex, hy - 9, 3, 0, math.pi * 2)
        fill_stroke(ctx, col, INK, lw * 0.8)
    ctx.arc(hx, hy + 1, 9, 0, math.pi * 2)      # face
    fill_stroke(ctx, col, INK, lw)
    ctx.set_source_rgb(*INK)
    for ex in (-3.6, 3.6):
        ctx.arc(hx + ex, hy - 1.5, 1.3, 0, math.pi * 2)
        ctx.fill()
    ctx.move_to(hx - 2.4, hy + 2.5)            # nose
    ctx.line_to(hx + 2.4, hy + 2.5)
    ctx.line_to(hx, hy + 5)
    ctx.close_path()
    ctx.fill()
    ctx.set_line_width(1.2)
    ctx.move_to(hx - 4, hy + 7)
    ctx.curve_to(hx - 1.5, hy + 8.5, hx + 1.5, hy + 8.5, hx + 4, hy + 7)
    ctx.stroke()
    # shamshir held upright beside the head, blade curving to the right at the top
    ctx.move_to(-40, -13)
    ctx.curve_to(-44, -30, -40, -45, -27, -53)
    ctx.curve_to(-34, -44, -37, -30, -35, -13)
    ctx.close_path()
    fill_stroke(ctx, GOLD_LIGHT, INK, lw * 1.1)
    rounded_rect(ctx, -44, -15, 13, 3.5, 1.2)   # crossguard
    fill_stroke(ctx, col, INK, lw * 0.9)
    rounded_rect(ctx, -39.5, -11, 4, 11, 1.5)  # grip
    fill_stroke(ctx, col, INK, lw * 0.9)
    ctx.arc(-37.5, 2, 2.6, 0, math.pi * 2)      # pommel
    fill_stroke(ctx, col, INK, lw * 0.9)
    # the raised foreleg reaching the grip
    ctx.move_to(-20, -1)
    ctx.curve_to(-27, -2, -32, -4, -36, -6)
    _thick(ctx, 5.0, col)
    ctx.arc(-37, -6, 4.2, 0, math.pi * 2)
    fill_stroke(ctx, col, INK, lw)
    ctx.restore()


def _lion_sun_v1(ctx, x, y, s=1.0, col=GOLD, sun_face=True):
    """(first try, replaced) The Qajar lion-and-sun emblem: a lion walking to the
    left on a ground bar, right forepaw raised holding a curved shamshir over its head, tail curled up,
    and the rising sun (rays + face) behind its back."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    lw = 1.7
    # sun behind the back
    sx, sy, sr = 6, -16, 14
    for k in range(16):
        a = k * math.pi / 8
        ctx.move_to(sx + math.cos(a - 0.12) * sr, sy + math.sin(a - 0.12) * sr)
        ctx.line_to(sx + math.cos(a) * (sr + 9), sy + math.sin(a) * (sr + 9))
        ctx.line_to(sx + math.cos(a + 0.12) * sr, sy + math.sin(a + 0.12) * sr)
        ctx.close_path()
    fill_stroke(ctx, GOLD_LIGHT, INK, lw * 0.8)
    ctx.arc(sx, sy, sr, 0, math.pi * 2)
    fill_stroke(ctx, GOLD_LIGHT, INK, lw)
    if sun_face:
        ctx.set_source_rgb(*INK)
        for ex in (-4.5, 4.5):
            ctx.arc(sx + ex, sy - 3, 1.5, 0, math.pi * 2)
            ctx.fill()
        ctx.set_line_width(1.3)
        ctx.move_to(sx - 4, sy + 5)
        ctx.curve_to(sx - 1, sy + 7, sx + 1, sy + 7, sx + 4, sy + 5)
        ctx.stroke()
    # ground bar
    rounded_rect(ctx, -34, 22, 70, 5, 2)
    fill_stroke(ctx, col, INK, lw)
    # tail: from the rump up into a curl with a tuft
    ctx.move_to(24, 2)
    ctx.curve_to(36, -2, 38, -16, 32, -24)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(5.2)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*col)
    ctx.set_line_width(2.6)
    ctx.stroke()
    ctx.arc(31, -26, 4, 0, math.pi * 2)
    fill_stroke(ctx, col, INK, lw)
    # legs (far pair darker, near pair gold)
    for lx, dark in ((-14, True), (16, True), (-20, False), (10, False)):
        rounded_rect(ctx, lx, 4, 7, 19, 2.5)
        fill_stroke(ctx, GOLD_DARK if dark else col, INK, lw)
    # body
    ctx.move_to(-24, -6)
    ctx.curve_to(-10, -11, 14, -10, 26, -4)
    ctx.curve_to(30, 2, 28, 10, 22, 11)
    ctx.curve_to(6, 13, -12, 13, -22, 10)
    ctx.curve_to(-28, 6, -28, -2, -24, -6)
    ctx.close_path()
    fill_stroke(ctx, col, INK, lw)
    # raised right forepaw holding the shamshir over the head
    ctx.move_to(-18, -2)
    ctx.curve_to(-24, -10, -26, -18, -24, -26)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(7.4)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*col)
    ctx.set_line_width(4.6)
    ctx.stroke()
    ctx.move_to(-26, -28)                       # curved blade sweeping back over the head
    ctx.curve_to(-24, -42, -12, -50, 4, -48)
    ctx.curve_to(-8, -42, -15, -36, -18, -27)
    ctx.close_path()
    fill_stroke(ctx, (0.95, 0.95, 0.97), INK, lw * 1.2)
    rounded_rect(ctx, -29, -30, 10, 4, 1.5)   # hilt guard
    fill_stroke(ctx, col, INK, lw * 0.8)
    # mane + head (facing left)
    hx, hy = -27, -11
    ctx.move_to(hx + 12, hy)
    for k in range(1, 17):
        a = k * math.pi / 8
        r = 12.5 if k % 2 == 0 else 9.0
        ctx.line_to(hx + math.cos(a) * r, hy + math.sin(a) * r)
    ctx.close_path()
    fill_stroke(ctx, GOLD_DARK, INK, lw)
    ctx.arc(hx - 1, hy + 1, 7, 0, math.pi * 2)
    fill_stroke(ctx, col, INK, lw)
    ctx.move_to(hx - 8, hy + 2)                 # muzzle
    ctx.line_to(hx - 12, hy + 4)
    ctx.line_to(hx - 7, hy + 6)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(1.3)
    ctx.stroke()
    ctx.arc(hx - 4, hy - 1, 1.3, 0, math.pi * 2)
    ctx.fill()
    ctx.restore()


def _aiguillette(ctx, sw, ww):
    """Gold braided cords looping from the right shoulder across the chest (the shah's photos)."""
    for k in range(4):
        ctx.move_to(sw * 0.86, -136 + k * 4)
        ctx.curve_to(sw * 0.4, -110 + k * 16, -sw * 0.10, -86 + k * 18, -sw * 0.34, -112 + k * 9)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(7.5)
        ctx.stroke_preserve()
        ctx.set_source_rgb(*GOLD)
        ctx.set_line_width(4.2)
        ctx.stroke()
    for k in range(2):  # gold tips
        rounded_rect(ctx, -sw * 0.42 + k * 12, -112 + k * 12, 9, 20, 3)
        fill_stroke(ctx, GOLD_LIGHT, INK, 2.0)


def _head_path(ctx, fw=1.0, fl=1.0):
    """Shield head; fw widens (broad face), fl lengthens the jaw (long face)."""
    ctx.move_to(-54 * fw, -56)
    ctx.curve_to(-54 * fw, -84, 54 * fw, -84, 54 * fw, -56)
    ctx.line_to(52 * fw, 24 * fl)
    ctx.curve_to(48 * fw, 60 * fl, 18 * fw, 76 * fl, 0, 78 * fl)
    ctx.curve_to(-18 * fw, 76 * fl, -48 * fw, 60 * fl, -52 * fw, 24 * fl)
    ctx.close_path()


def _nose(ctx, style, shade):
    if style == "hook":          # Naser's big hooked nose (kept clear of the eyes)
        ctx.move_to(-3, -8)
        ctx.curve_to(6, 0, 14, 14, 10, 23)
        ctx.curve_to(6, 28, -4, 27, -9, 20)
        ctx.curve_to(-4, 14, -2, 2, -3, -8)
    elif style == "hook_small":
        ctx.move_to(-2, -14)
        ctx.curve_to(8, -4, 15, 12, 10, 19)
        ctx.curve_to(5, 23, -3, 22, -7, 18)
        ctx.curve_to(-3, 12, -1, 0, -2, -14)
    else:                        # engine wedge
        ctx.move_to(0, -10)
        ctx.line_to(9, 18)
        ctx.line_to(-7, 18)
    ctx.close_path()
    fill_stroke(ctx, shade, INK, 2.5)


def _kolah(ctx, jeqqe, col, silhouette, t_sec):
    # tall black astrakhan cylinder, slightly tapered, with curl texture
    ctx.move_to(-56, -40)
    ctx.line_to(-50, -150)
    ctx.curve_to(-30, -160, 30, -160, 50, -150)
    ctx.line_to(56, -40)
    ctx.curve_to(30, -50, -30, -50, -56, -40)
    ctx.close_path()
    fill_stroke(ctx, col, INK, 4.2)
    if not silhouette:
        ctx.set_source_rgba(1, 1, 1, 0.10)
        for i in range(26):
            px = -44 + (i * 37) % 88
            py = -58 - (i * 23) % 88
            ctx.arc(px, py, 5, 0, math.pi * 2)
            ctx.fill()
    if jeqqe == "lion" and not silhouette:
        draw_lion_sun(ctx, -5, -88, s=1.05)
    elif jeqqe and not silhouette:
        # jeweled aigrette on the front + a little plume
        sway = math.sin(t_sec * 2.6) * 3
        ctx.move_to(0, -112)
        ctx.curve_to(-14 + sway, -170, 18 + sway, -196, 10 + sway, -214)
        ctx.curve_to(26 + sway, -190, 16, -150, 6, -112)
        ctx.close_path()
        fill_stroke(ctx, (0.95, 0.93, 0.88), INK, 3.0)
        ctx.arc(0, -98, 19, 0, math.pi * 2)
        fill_stroke(ctx, GOLD, INK, 3.4)
        ctx.arc(0, -98, 10, 0, math.pi * 2)
        fill_stroke(ctx, GEM_GREEN, INK, 2.6)
        for k in range(6):
            a = k * math.pi / 3
            ctx.arc(math.cos(a) * 15, -98 + math.sin(a) * 15, 3.2, 0, math.pi * 2)
            fill_stroke(ctx, WHITE, None, 0)


def draw_qajar(ctx, cid, cx, cy, scale=1.0, facing=1, expr="stoic", t_sec=0.0, pose="idle",
               silhouette=False, look=0.0, glow_aura=0.0, legs=True, cfg_over=None):
    """look: -1..1 shifts the pupils (e.g. to look away from something)."""
    cfg = dict(CHARS[cid])
    if cfg_over:
        cfg.update(cfg_over)
    breath = 1.0 + 0.012 * math.sin(t_sec * 3.1)
    blink_cycle = (t_sec + (sum(map(ord, cid)) % 7) * 0.4) % 3.4
    is_blink = 3.25 < blink_cycle < 3.38 and expr not in ("shocked",)
    if silhouette:
        sil = (0.06, 0.05, 0.05)
        for k in ("skin", "shade", "coat", "coat_dark", "trim", "hair"):
            cfg[k] = sil
        cfg["sash"] = None
        cfg["jewels"] = False
        cfg["epaulette"] = False

    ul, fl, ur, fr = POSES.get(pose, POSES["idle"])
    ul += math.sin(t_sec * 2.3) * 0.03
    ur -= math.sin(t_sec * 2.3) * 0.03
    sw, ww = cfg["shoulder_w"], cfg["waist_w"]

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale * facing, scale * breath)

    if glow_aura > 0.01 and not silhouette:
        pat = cairo.RadialGradient(0, -100, 30, 0, -100, 280)
        pat.add_color_stop_rgba(0, 1.0, 0.88, 0.35, 0.45 * glow_aura)
        pat.add_color_stop_rgba(1, 1.0, 0.72, 0.12, 0.0)
        ctx.set_source(pat)
        ctx.arc(0, -100, 280, 0, math.pi * 2)
        ctx.fill()

    # legs + boots under the long coat
    if legs:
        for side in (-1, 1):
            rounded_rect(ctx, side * 30 - 17, 120, 34, 92, 8)
            fill_stroke(ctx, (0.12, 0.11, 0.13) if not silhouette else cfg["coat"], INK, 4.0)
            rounded_rect(ctx, side * 30 - 22 + side * 6, 196, 48, 26, 10)
            fill_stroke(ctx, (0.08, 0.07, 0.08) if not silhouette else cfg["coat"], INK, 4.0)

    cuff = cfg["trim"] if not silhouette else None
    arms_behind = pose == "behind"
    if arms_behind:  # hands meet behind the waist, hidden by the coat; only the shoulder balls show
        _arm(ctx, -sw - 8, -122, ul, fl, cfg["coat"], cfg["skin"], cuff, silhouette=silhouette)
        _arm(ctx, sw + 8, -122, ur, fr, cfg["coat"], cfg["skin"], cuff, silhouette=silhouette)

    # long pleated skirt of the frock coat (sardari)
    ctx.move_to(-ww, 8)
    ctx.line_to(ww, 8)
    ctx.line_to(ww * 1.55, 168)
    ctx.line_to(-ww * 1.55, 168)
    ctx.close_path()
    fill_stroke(ctx, cfg["coat_dark"], INK, 4.2)
    if not silhouette:
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(2.4)
        for k in (-2, -1, 1, 2):
            ctx.move_to(k * ww * 0.36, 30)
            ctx.line_to(k * ww * 0.62, 162)
        ctx.stroke()
        ctx.rectangle(-ww * 1.55, 156, ww * 3.1, 12)
        fill_stroke(ctx, cfg["trim"], INK, 2.6)

    # V-chest
    ctx.move_to(-sw, -145)
    ctx.line_to(sw, -145)
    ctx.line_to(ww, 15)
    ctx.line_to(-ww, 15)
    ctx.close_path()
    fill_stroke(ctx, cfg["coat"], INK, 4.4)
    if not silhouette:
        ctx.save()
        ctx.move_to(0, -143)
        ctx.line_to(sw - 2, -143)
        ctx.line_to(ww - 2, 13)
        ctx.line_to(0, 13)
        ctx.close_path()
        ctx.set_source_rgba(0.0, 0.0, 0.0, 0.18)
        ctx.fill()
        ctx.restore()
        # front placket with buttons
        ctx.move_to(0, -140)
        ctx.line_to(0, 10)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(2.6)
        ctx.stroke()
        for k in range(5):
            ctx.arc(-10, -120 + k * 28, 5.5, 0, math.pi * 2)
            fill_stroke(ctx, cfg["trim"], INK, 2.0)
        if cfg["jewels"]:
            # jeweled chest plate (the royal portraits' diamonds)
            ctx.move_to(-sw * 0.62, -138)
            ctx.line_to(sw * 0.62, -138)
            ctx.line_to(sw * 0.36, -62)
            ctx.line_to(-sw * 0.36, -62)
            ctx.close_path()
            fill_stroke(ctx, GOLD, INK, 3.2)
            gems = [GEM_RED, GEM_GREEN, WHITE, GEM_BLUE]
            for r in range(3):
                n = 5 - r
                for k in range(n):
                    gx = (k - (n - 1) / 2) * 17
                    gy = -122 + r * 22
                    ctx.arc(gx, gy, 6.2, 0, math.pi * 2)
                    fill_stroke(ctx, gems[(r + k) % 4], INK, 1.8)
        if cfg["sash"] is not None:
            ctx.move_to(-sw * 0.92, -140)
            ctx.line_to(-sw * 0.62, -146)
            ctx.line_to(ww * 0.95, 6)
            ctx.line_to(ww * 0.62, 14)
            ctx.close_path()
            fill_stroke(ctx, cfg["sash"], INK, 3.0)

    if cfg.get("aiguillette") and not silhouette:
        _aiguillette(ctx, sw, ww)
    if cfg.get("waist_sash") and not silhouette:
        # Kashmir termeh shawl wound round the waist (Amir Kabir's portrait), ends hanging on one side
        rounded_rect(ctx, -ww - 8, -10, (ww + 8) * 2, 40, 12)
        fill_stroke(ctx, cfg["waist_sash"], INK, 3.6)
        ctx.set_source_rgba(0.55, 0.20, 0.14, 0.8)
        ctx.set_line_width(3)
        for k in range(-3, 4):
            ctx.move_to(k * ww * 0.3 - 8, -4)
            ctx.line_to(k * ww * 0.3 + 8, 24)
        ctx.stroke()
        rounded_rect(ctx, ww * 0.35, 20, 30, 70, 8)
        fill_stroke(ctx, cfg["waist_sash"], INK, 3.0)
    else:
        # belt + buckle
        rounded_rect(ctx, -ww - 4, 0, (ww + 4) * 2, 24, 6)
        fill_stroke(ctx, cfg["trim"], INK, 3.6)
        ctx.arc(0, 12, 15, 0, math.pi * 2)
        fill_stroke(ctx, GEM_GREEN if cfg["jewels"] else cfg["trim"], INK, 3.0)

    # arms
    if not arms_behind:
        _arm(ctx, -sw - 8, -122, ul, fl, cfg["coat"], cfg["skin"], cuff, silhouette=silhouette)
        _arm(ctx, sw + 8, -122, ur, fr, cfg["coat"], cfg["skin"], cuff, silhouette=silhouette)
    if cfg["epaulette"]:
        for side in (-1, 1):
            ctx.save()
            ctx.translate(side * (sw + 6), -138)
            rounded_rect(ctx, -34, -16, 68, 26, 10)
            fill_stroke(ctx, GOLD, INK, 3.2)
            ctx.set_source_rgb(*GOLD_DARK)
            ctx.set_line_width(3.0)
            for k in range(7):
                ctx.move_to(-27 + k * 9, 10)
                ctx.line_to(-27 + k * 9, 24)
            ctx.stroke()
            ctx.restore()

    # neck + stand-up collar
    rounded_rect(ctx, -22, -172, 44, 38, 10)
    fill_stroke(ctx, cfg["shade"], INK, 4.0)
    rounded_rect(ctx, -30, -156, 60, 20, 6)
    fill_stroke(ctx, cfg["coat"], INK, 3.4)
    if cfg.get("collar_gold") and not silhouette:   # gold-embroidered stand-up collar
        ctx.set_source_rgb(*GOLD)
        ctx.set_line_width(3)
        for k in range(5):
            ctx.arc(-22 + k * 11, -146, 3.4, 0, math.pi * 2)
            ctx.fill()

    # head
    ctx.save()
    ctx.translate(0, -238)
    fw, fl = cfg.get("fw", 1.0), cfg.get("fl", 1.0)
    for ex in (-56, 56):
        ctx.arc(ex * fw, 6, 14, 0, math.pi * 2)
        fill_stroke(ctx, cfg["skin"], INK, 3.8)
    _head_path(ctx, fw, fl)
    fill_stroke(ctx, cfg["skin"], INK, 4.4)
    if not silhouette:
        ctx.save()
        _head_path(ctx, fw, fl)
        ctx.clip()
        ctx.rectangle(2, -100, 80, 220)
        ctx.set_source_rgba(0.22, 0.11, 0.05, 0.16)
        ctx.fill()
        ctx.restore()
        # side hair under the hat
        for side in (-1, 1):
            ctx.move_to(side * 54 * fw, -44)
            ctx.line_to(side * 58 * fw, 4)
            ctx.line_to(side * 46 * fw, -6)
            ctx.line_to(side * 44 * fw, -40)
            ctx.close_path()
            fill_stroke(ctx, cfg["hair"], INK, 3.0)
        # eyes
        for side in (-1, 1):
            ex, ey = side * 22, -6
            if is_blink:
                ctx.move_to(ex - 12, ey)
                ctx.line_to(ex + 12, ey)
                ctx.set_source_rgb(*INK)
                ctx.set_line_width(4.0)
                ctx.stroke()
            else:
                er = 14 if expr == "shocked" else (13 if cfg.get("eyes_big") else 11)
                ctx.arc(ex, ey, er, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, INK, 3.0)
                px = ex + 2 + look * 5
                ctx.arc(px, ey, 5.5, 0, math.pi * 2)
                fill_stroke(ctx, INK, None, 0)
                ctx.arc(px + 2, ey - 3, 2.2, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, None, 0)
        brow_angles = {
            "stoic": (0.14, -0.14, -24), "angry": (0.36, -0.36, -21), "smug": (0.18, -0.28, -26),
            "nervous": (-0.28, 0.28, -28), "shocked": (-0.22, 0.22, -32), "sad": (-0.30, 0.30, -26),
            "bored": (0.05, -0.05, -20),
        }
        bl, br, by = brow_angles.get(expr, brow_angles["stoic"])
        bh = 15 if cfg.get("brows") == "thick" else 11
        for side, ang in ((-1, bl), (1, br)):
            ctx.save()
            ctx.translate(side * 22, by)
            ctx.rotate(ang)
            rounded_rect(ctx, -17, -bh / 2, 34, bh, 4)
            fill_stroke(ctx, cfg["hair"], INK, 2.8)
            ctx.restore()
        if expr == "bored":  # heavy lids
            for side in (-1, 1):
                ctx.save()
                ctx.arc(side * 22, -6, 11, math.pi, 2 * math.pi)
                ctx.close_path()
                fill_stroke(ctx, cfg["shade"], INK, 2.4)
                ctx.restore()
        if cfg.get("eye_bags") and not is_blink:     # heavy-lidded, tired eyes of the later photos
            ctx.set_source_rgba(0.35, 0.18, 0.10, 0.55)
            ctx.set_line_width(2.6)
            for side in (-1, 1):
                ctx.arc(side * 22, -4, 15, math.pi * 0.2, math.pi * 0.8)
                ctx.stroke()
            for side in (-1, 1):                     # upper lid half closed
                ctx.save()
                ctx.arc(side * 22, -6, 11.5, math.pi * 1.05, math.pi * 1.95)
                ctx.close_path()
                fill_stroke(ctx, cfg["shade"], INK, 2.4)
                ctx.restore()
        _nose(ctx, cfg.get("nose"), cfg["shade"])
        if cfg.get("glasses"):  # round wire spectacles (late photos)
            for side in (-1, 1):
                ctx.arc(side * 22, -6, 17, 0, math.pi * 2)
                ctx.set_source_rgba(0.85, 0.92, 1.0, 0.22)
                ctx.fill_preserve()
                ctx.set_source_rgb(*INK)
                ctx.set_line_width(3.2)
                ctx.stroke()
            ctx.move_to(-6, -9)
            ctx.curve_to(-2, -14, 2, -14, 6, -9)
            ctx.move_to(-39, -8)
            ctx.line_to(-50 * fw, -12)
            ctx.move_to(39, -8)
            ctx.line_to(50 * fw, -12)
            ctx.stroke()
        if cfg["beard"]:
            _beard(ctx, cfg["beard"], cfg["hair"])
        # mouth (under the moustache)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(4.0)
        if expr == "shocked":
            ctx.arc(0, 50, 11, 0, math.pi * 2)
            fill_stroke(ctx, (0.35, 0.12, 0.12), INK, 3.0)
        elif expr == "smug":
            ctx.move_to(-14, 48)
            ctx.curve_to(-2, 52, 10, 48, 18, 40)
            ctx.stroke()
        elif expr in ("sad", "nervous"):
            ctx.move_to(-14, 52)
            ctx.curve_to(-5, 44, 5, 44, 14, 52)
            ctx.stroke()
        else:
            ctx.move_to(-14, 48)
            ctx.line_to(14, 48)
            ctx.stroke()
        _moustache(ctx, cfg["moustache"], cfg["hair"], t_sec)

    # hat
    if cfg["hat"] in ("kolah", "kolah_jeqqe", "kolah_lion"):
        jq = {"kolah": False, "kolah_jeqqe": True, "kolah_lion": "lion"}[cfg["hat"]]
        _kolah(ctx, jq, (0.09, 0.08, 0.09) if not silhouette else cfg["hair"], silhouette, t_sec)
    elif cfg["hat"] == "turban":
        col = cfg.get("turban", WHITE) if not silhouette else cfg["hair"]
        ctx.save()
        ctx.translate(0, -66)
        ctx.scale(1.0, 0.62)
        ctx.arc(0, 0, 70 * fw, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, col, INK, 4.0)
        if not silhouette:
            ctx.set_source_rgba(0, 0, 0, 0.18)
            ctx.set_line_width(3)
            for k in range(3):
                ctx.move_to(-62 * fw, -76 + k * 14)
                ctx.curve_to(-20, -96 + k * 16, 30, -70 + k * 10, 64 * fw, -86 + k * 14)
            ctx.stroke()
    elif cfg["hat"] == "tophat":
        col = (0.10, 0.10, 0.12)
        rounded_rect(ctx, -76 * fw, -70, 152 * fw, 16, 6)
        fill_stroke(ctx, col, INK, 3.6)
        rounded_rect(ctx, -48, -200, 96, 136, 6)
        fill_stroke(ctx, col, INK, 4.0)
        if not silhouette:
            ctx.rectangle(-48, -98, 96, 14)
            fill_stroke(ctx, (0.40, 0.30, 0.26), INK, 2.4)
    elif cfg["hat"] == "cap":
        col = (0.30, 0.24, 0.20) if not silhouette else cfg["hair"]
        ctx.move_to(-56 * fw, -44)
        ctx.curve_to(-58 * fw, -110, 58 * fw, -110, 56 * fw, -44)
        ctx.curve_to(20, -54, -20, -54, -56 * fw, -44)
        ctx.close_path()
        fill_stroke(ctx, col, INK, 4.0)
    ctx.restore()  # head
    ctx.restore()  # character


def draw_baby(ctx, cx, cy, scale=1.0, expr="grumpy", hair=HAIR_BLACK, look=0.0):
    """Chibi baby (RamonTale rig) with dark Persian curl and a gold-trimmed swaddle."""
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale, scale)
    ctx.move_to(-66, 12)
    ctx.curve_to(-82, 84, -42, 128, 0, 134)
    ctx.curve_to(42, 128, 82, 84, 66, 12)
    ctx.curve_to(40, -10, -40, -10, -66, 12)
    ctx.close_path()
    fill_stroke(ctx, WHITE, INK, 4.5)
    ctx.move_to(-56, 26)
    ctx.line_to(14, 78)
    ctx.move_to(56, 26)
    ctx.line_to(-18, 92)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(3.2)
    ctx.stroke()
    ctx.move_to(14, 78)
    ctx.line_to(-18, 92)
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(5)
    ctx.stroke()
    for ex in (-56, 56):
        ctx.arc(ex, -22, 13, 0, math.pi * 2)
        fill_stroke(ctx, SKIN_LIGHT, INK, 3.8)
    ctx.arc(0, -26, 56, 0, math.pi * 2)
    fill_stroke(ctx, SKIN_LIGHT, INK, 4.5)
    ctx.move_to(0, -82)
    ctx.curve_to(-18, -104, 22, -112, 14, -92)
    ctx.curve_to(10, -84, -2, -88, 2, -96)
    ctx.set_source_rgb(*hair)
    ctx.set_line_width(7.5)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(2.5)
    ctx.stroke()
    for bx in (-34, 34):
        ctx.save()
        ctx.translate(bx, -10)
        ctx.scale(1.0, 0.65)
        ctx.arc(0, 0, 11, 0, math.pi * 2)
        ctx.set_source_rgba(0.92, 0.45, 0.45, 0.45)
        ctx.fill()
        ctx.restore()
    for side in (-1, 1):
        ex, ey = side * 20, -26
        if expr == "shocked":
            ctx.arc(ex, ey, 13, 0, math.pi * 2)
            fill_stroke(ctx, WHITE, INK, 3.2)
            ctx.arc(ex + look * 4, ey, 4.5, 0, math.pi * 2)
            fill_stroke(ctx, INK, None, 0)
        else:
            ctx.arc(ex + look * 3, ey, 7.5, 0, math.pi * 2)
            fill_stroke(ctx, INK, None, 0)
            ctx.arc(ex + look * 3 + 2.5, ey - 2.5, 2.5, 0, math.pi * 2)
            fill_stroke(ctx, WHITE, None, 0)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(4.5)
    if expr == "grumpy":
        ctx.move_to(-32, -42)
        ctx.line_to(-10, -34)
        ctx.move_to(32, -42)
        ctx.line_to(10, -34)
        ctx.stroke()
        ctx.move_to(-10, -6)
        ctx.curve_to(-3, -12, 3, -12, 10, -6)
        ctx.stroke()
    elif expr == "sad":
        ctx.move_to(-32, -36)
        ctx.line_to(-10, -44)
        ctx.move_to(32, -36)
        ctx.line_to(10, -44)
        ctx.stroke()
        ctx.move_to(-10, -4)
        ctx.curve_to(-4, -12, 4, -12, 10, -4)
        ctx.stroke()
    elif expr == "shocked":
        ctx.arc(0, -6, 10, 0, math.pi * 2)
        fill_stroke(ctx, (0.35, 0.12, 0.12), INK, 3.2)
    ctx.restore()


KIDS = {  # chibi children (RamonTale chibi rig: big round head, curl, dot eyes, blush) on a little body
    "naser": dict(coat=(0.18, 0.22, 0.38), hat="kolah", crown=False, scarf=None, big_coat=False),
    "naser_crown": dict(coat=(0.18, 0.22, 0.38), hat=None, crown=True, scarf=None, big_coat=False),
    "prince": dict(coat=(0.52, 0.20, 0.20), hat="kolah", crown=False, scarf=None, big_coat=False),
    "taj": dict(coat=(0.56, 0.30, 0.50), hat=None, crown=False, scarf=(0.98, 0.96, 0.92), big_coat=False),
    "malijak": dict(coat=(0.30, 0.46, 0.30), hat="kolah", crown=False, scarf=None, big_coat=True),
}


def draw_kid(ctx, kid, cx, cy, scale=1.0, expr="grumpy", t_sec=0.0, look=0.0, prop=None, silhouette=False):
    """Chibi child standing; (cx, cy) = feet. prop: 'notebook' (Taj) or None."""
    k = KIDS[kid]
    dark = (0.06, 0.05, 0.05)
    coat = dark if silhouette else k["coat"]
    skin = dark if silhouette else SKIN_LIGHT
    bob = math.sin(t_sec * 3.0) * 2
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale, scale)
    for side in (-1, 1):                                    # legs
        rounded_rect(ctx, side * 18 - 11, -60, 22, 60, 8)
        fill_stroke(ctx, dark if silhouette else (0.14, 0.12, 0.14), INK, 3.5)
    bw = 58 if k["big_coat"] else 44                        # body (Malijak's clothes are too big)
    ctx.move_to(-bw, -150 + bob)
    ctx.line_to(bw, -150 + bob)
    ctx.line_to(bw * 1.25, -40)
    ctx.line_to(-bw * 1.25, -40)
    ctx.close_path()
    fill_stroke(ctx, coat, INK, 4)
    if not silhouette:
        rounded_rect(ctx, -bw - 2, -84, (bw + 2) * 2, 12, 4)
        fill_stroke(ctx, GOLD, INK, 2.5)
    for side in (-1, 1):                                    # stubby arms
        ctx.save()
        ctx.translate(side * bw, -138 + bob)
        ctx.rotate(-side * 0.25)
        rounded_rect(ctx, -12, 0, 24, 62 if not k["big_coat"] else 78, 10)
        fill_stroke(ctx, coat, INK, 3.5)
        ctx.arc(0, 66 if not k["big_coat"] else 70, 12, 0, math.pi * 2)
        fill_stroke(ctx, skin, INK, 3)
        ctx.restore()
    if prop == "notebook" and not silhouette:
        ctx.save()
        ctx.translate(0, -96)
        ctx.rotate(-0.12)
        rounded_rect(ctx, -46, -30, 92, 62, 4)
        fill_stroke(ctx, (0.96, 0.92, 0.80), INK, 3)
        ctx.set_source_rgba(0.3, 0.25, 0.2, 0.6)
        ctx.set_line_width(2.5)
        for j in range(4):
            ctx.move_to(-34, -16 + j * 12)
            ctx.line_to(34, -16 + j * 12)
        ctx.stroke()
        ctx.restore()
    # head
    ctx.save()
    ctx.translate(0, -214 + bob)
    if k["scarf"] is not None:                              # girl's scarf behind the head
        ctx.arc(0, 4, 74, 0, math.pi * 2)
        fill_stroke(ctx, dark if silhouette else k["scarf"], INK, 4)
    for ex in (-58, 58):
        ctx.arc(ex, 4, 13, 0, math.pi * 2)
        fill_stroke(ctx, skin, INK, 3.6)
    ctx.arc(0, 0, 62, 0, math.pi * 2)
    fill_stroke(ctx, skin, INK, 4.5)
    if not silhouette:
        if k["hat"] is None and not k["crown"] and k["scarf"] is None:
            ctx.move_to(0, -60)
            ctx.curve_to(-18, -84, 22, -92, 14, -72)
            ctx.set_source_rgb(*HAIR_BLACK)
            ctx.set_line_width(7)
            ctx.stroke()
        if k["scarf"] is not None:                          # fringe under the scarf
            ctx.move_to(-44, -30)
            ctx.curve_to(-30, -62, 30, -62, 44, -30)
            ctx.curve_to(20, -44, -20, -44, -44, -30)
            fill_stroke(ctx, HAIR_BLACK, INK, 2.5)
        for bx in (-36, 36):
            ctx.save()
            ctx.translate(bx, 16)
            ctx.scale(1.0, 0.65)
            ctx.arc(0, 0, 12, 0, math.pi * 2)
            ctx.set_source_rgba(0.92, 0.45, 0.45, 0.45)
            ctx.fill()
            ctx.restore()
        crown_low = k["crown"]
        for side in (-1, 1):
            ex, ey = side * 22, 0
            if crown_low:
                continue
            if expr == "shocked":
                ctx.arc(ex, ey, 14, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, INK, 3.2)
                ctx.arc(ex + look * 4, ey, 5, 0, math.pi * 2)
                fill_stroke(ctx, INK, None, 0)
            else:
                ctx.arc(ex + look * 3, ey, 8, 0, math.pi * 2)
                fill_stroke(ctx, INK, None, 0)
                ctx.arc(ex + look * 3 + 2.5, ey - 2.5, 2.6, 0, math.pi * 2)
                fill_stroke(ctx, WHITE, None, 0)
        ctx.set_source_rgb(*INK)
        ctx.set_line_width(4.5)
        if expr == "grumpy" and not crown_low:
            ctx.move_to(-34, -18)
            ctx.line_to(-12, -10)
            ctx.move_to(34, -18)
            ctx.line_to(12, -10)
            ctx.stroke()
        elif expr == "sad" and not crown_low:
            ctx.move_to(-34, -12)
            ctx.line_to(-12, -20)
            ctx.move_to(34, -12)
            ctx.line_to(12, -20)
            ctx.stroke()
        if expr == "happy":
            ctx.move_to(-14, 24)
            ctx.curve_to(-6, 34, 6, 34, 14, 24)
        elif expr == "shocked":
            ctx.arc(0, 30, 10, 0, math.pi * 2)
        else:
            ctx.move_to(-12, 30)
            ctx.curve_to(-4, 22, 4, 22, 12, 30)
        ctx.stroke()
        if k["hat"] == "kolah":
            ctx.move_to(-46, -44)
            ctx.line_to(-40, -116)
            ctx.curve_to(-20, -124, 20, -124, 40, -116)
            ctx.line_to(46, -44)
            ctx.curve_to(20, -54, -20, -54, -46, -44)
            ctx.close_path()
            fill_stroke(ctx, (0.09, 0.08, 0.09), INK, 4)
        if k["crown"]:                                      # a crown far too big, slipped over the eyes
            ctx.move_to(-82, 22)
            ctx.line_to(-92, -70)
            ctx.line_to(-46, -24)
            ctx.line_to(0, -96)
            ctx.line_to(46, -24)
            ctx.line_to(92, -70)
            ctx.line_to(82, 22)
            ctx.close_path()
            fill_stroke(ctx, GOLD, INK, 4.5)
            for j, c in enumerate((GEM_RED, GEM_GREEN, GEM_BLUE)):
                ctx.arc(-44 + j * 44, -2, 11, 0, math.pi * 2)
                fill_stroke(ctx, c, INK, 2.5)
    ctx.restore()
    ctx.restore()


def draw_cat(ctx, cx, cy, scale=1.0, t_sec=0.0):
    """Babri Khan: striped orange cat sitting, jewelled collar (cx, cy = bottom)."""
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(scale, scale)
    orange, dark = (0.94, 0.58, 0.22), (0.62, 0.32, 0.10)
    sway = math.sin(t_sec * 2.4) * 8
    ctx.move_to(60, -20)                                   # tail
    ctx.curve_to(130, -20, 120 + sway, -120, 90 + sway, -140)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(26)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*orange)
    ctx.set_line_width(18)
    ctx.stroke()
    ctx.move_to(-70, 0)                                    # body
    ctx.curve_to(-90, -120, -40, -170, 0, -170)
    ctx.curve_to(40, -170, 90, -120, 70, 0)
    ctx.close_path()
    fill_stroke(ctx, orange, INK, 4.5)
    ctx.set_source_rgb(*dark)
    ctx.set_line_width(7)
    for j in range(4):
        ctx.move_to(-60 + j * 8, -40 - j * 30)
        ctx.line_to(-30 + j * 6, -46 - j * 30)
        ctx.move_to(60 - j * 8, -40 - j * 30)
        ctx.line_to(30 - j * 6, -46 - j * 30)
    ctx.stroke()
    ctx.translate(0, -200)                                 # head
    for side in (-1, 1):
        ctx.move_to(side * 30, -40)
        ctx.line_to(side * 58, -84)
        ctx.line_to(side * 62, -26)
        ctx.close_path()
        fill_stroke(ctx, orange, INK, 4)
    ctx.arc(0, 0, 62, 0, math.pi * 2)
    fill_stroke(ctx, orange, INK, 4.5)
    for side in (-1, 1):
        ctx.save()
        ctx.translate(side * 24, -6)
        ctx.scale(1.0, 1.2)
        ctx.arc(0, 0, 10, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, (0.60, 0.80, 0.30), INK, 3)
        ctx.save()
        ctx.translate(side * 24, -6)
        ctx.scale(0.35, 1.0)
        ctx.arc(0, 0, 9, 0, math.pi * 2)
        ctx.restore()
        fill_stroke(ctx, INK, None, 0)
    ctx.move_to(-7, 16)
    ctx.line_to(7, 16)
    ctx.line_to(0, 24)
    ctx.close_path()
    fill_stroke(ctx, (0.90, 0.50, 0.50), INK, 2)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(2.5)
    for side in (-1, 1):
        for j in range(3):
            ctx.move_to(side * 18, 24 + j * 6)
            ctx.line_to(side * 70, 14 + j * 12)
    ctx.stroke()
    rounded_rect(ctx, -46, 50, 92, 18, 8)                  # jewelled collar
    fill_stroke(ctx, GOLD, INK, 3)
    for j, c in enumerate((GEM_RED, GEM_GREEN, GEM_BLUE, GEM_RED)):
        ctx.arc(-30 + j * 20, 59, 6, 0, math.pi * 2)
        fill_stroke(ctx, c, INK, 1.6)
    ctx.restore()
