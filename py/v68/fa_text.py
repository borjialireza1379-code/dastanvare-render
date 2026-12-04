"""Persian (RTL, shaped) text for the RamonTale engine via Pango.

cairo's toy text API cannot join Persian letters, so every text call goes through PangoCairo
(Vazirmatn). draw_text_fa has the same signature as palette_and_utils.draw_text_outlined and is
patched in for it, so the engine's own cards/labels render Persian correctly.
y is the BASELINE, like the original.
"""
import math
import cairo
import gi

gi.require_version("Pango", "1.0")
gi.require_version("PangoCairo", "1.0")
gi.require_foreign("cairo")
from gi.repository import Pango, PangoCairo  # noqa: E402

import palette_and_utils as P  # noqa: E402

FAMILY = "Vazirmatn"


def _layout(ctx, text, size, weight="bold"):
    layout = PangoCairo.create_layout(ctx)
    fd = Pango.FontDescription()
    fd.set_family(FAMILY)
    fd.set_weight({"black": Pango.Weight.HEAVY, "bold": Pango.Weight.BOLD,
                   "semibold": Pango.Weight.SEMIBOLD, "regular": Pango.Weight.NORMAL}[weight])
    fd.set_absolute_size(size * Pango.SCALE)
    layout.set_font_description(fd)
    layout.set_auto_dir(True)
    layout.set_text(text, -1)
    return layout


def text_size(ctx, text, size=48, weight="bold"):
    lay = _layout(ctx, text, size, weight)
    _, logical = lay.get_pixel_extents()
    return logical.width, logical.height


def draw_text_fa(ctx, text, x, y, size=48, color=P.WHITE, outline=P.INK, outline_w=7.0,
                 family=None, bold=True, italic=False, align="center", alpha=1.0, weight=None):
    w8 = weight or ("bold" if bold else "regular")
    ctx.save()
    lay = _layout(ctx, text, size, w8)
    _, logical = lay.get_pixel_extents()
    base = lay.get_baseline() / Pango.SCALE
    if align == "center":
        tx = x - logical.width / 2.0 - logical.x
    elif align == "right":
        tx = x - logical.width - logical.x
    else:
        tx = x - logical.x
    ctx.move_to(tx, y - base)
    PangoCairo.layout_path(ctx, lay)
    if outline is not None and outline_w > 0:
        ctx.set_source_rgba(*outline, alpha)
        ctx.set_line_width(outline_w)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve()
    ctx.set_source_rgba(*color, alpha)
    ctx.fill()
    ctx.restore()
    return logical.width, logical.height


def fa_digits(s):
    return str(s).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))


def draw_stamp_fa(ctx, text, cx, cy, t_prog=1.0, angle_deg=-9.0, color=P.STAMP_RED, size=64):
    """Slammed rubber ink stamp (1.65 -> 1.0) with Persian text."""
    if t_prog <= 0:
        return
    sc = P.stamp_scale(t_prog)
    alpha = P.clamp(t_prog * 4.0)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(math.radians(angle_deg))
    ctx.scale(sc, sc)
    tw, th = text_size(ctx, text, size, "black")
    bw, bh = tw + 76, size * 1.55 + 30
    P.rounded_rect(ctx, -bw / 2, -bh / 2, bw, bh, 10)
    ctx.set_source_rgba(0.98, 0.95, 0.90, 0.72 * alpha)
    ctx.fill()
    P.rounded_rect(ctx, -bw / 2, -bh / 2, bw, bh, 10)
    ctx.set_source_rgba(*color, 0.92 * alpha)
    ctx.set_line_width(8.0)
    ctx.stroke()
    P.rounded_rect(ctx, -bw / 2 + 10, -bh / 2 + 10, bw - 20, bh - 20, 5)
    ctx.set_source_rgba(*color, 0.65 * alpha)
    ctx.set_line_width(3.0)
    ctx.stroke()
    draw_text_fa(ctx, text, 0, size * 0.36, size=size, color=color, outline=None,
                 outline_w=0, alpha=0.95 * alpha, weight="black")
    ctx.restore()


def draw_location_tag_fa(ctx, text, alpha=1.0):
    """Top-right dark bordered pill (تبریز · ۱۸۳۱)."""
    ctx.save()
    tw, _ = text_size(ctx, text, 30, "bold")
    pw, ph = tw + 56, 58
    x, y = P.W - pw - 36, 28
    P.rounded_rect(ctx, x, y, pw, ph, 8)
    P.fill_stroke(ctx, (0.10, 0.09, 0.11, 0.85 * alpha), (0.85, 0.78, 0.62), 2.5, alpha)
    draw_text_fa(ctx, text, x + pw / 2, y + 40, size=30, color=(0.96, 0.92, 0.80),
                 outline=None, outline_w=0, alpha=alpha)
    ctx.restore()


def draw_callout_fa(ctx, main_text, sub_text, x, y, t_prog=1.0, tilt_deg=-3.0, arrow_to=None,
                    main_size=72, sub_size=40):
    """Two-line callout: bold label + tilted parenthetical joke, curved draw-on arrow."""
    s = P.spring_pop(t_prog)
    if s <= 0.01:
        return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(math.radians(tilt_deg))
    ctx.scale(s, s)
    draw_text_fa(ctx, main_text, 0, 0, size=main_size, color=P.WHITE, outline=P.INK,
                 outline_w=10.0, weight="black")
    if sub_text:
        ctx.save()
        ctx.rotate(math.radians(-3))
        draw_text_fa(ctx, sub_text, 0, sub_size * 1.45, size=sub_size, color=(0.97, 0.93, 0.80),
                     outline=P.INK, outline_w=7.0, weight="semibold")
        ctx.restore()
    ctx.restore()
    if arrow_to is not None and t_prog > 0.15:
        # reuse the engine's draw-on arrow (no text drawn by it when both strings are empty)
        P.draw_callout_label(ctx, "", "", x, y + (sub_size * 1.2 if sub_text else 0),
                             t_prog=t_prog, arrow_to=arrow_to)


# The engine's own cards and labels call draw_text_outlined: route them to Pango.
P.draw_text_outlined = draw_text_fa
