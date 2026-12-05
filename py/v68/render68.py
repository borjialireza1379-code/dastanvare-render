"""v68 · اگه جای ناصرالدین شاه به دنیا می‌اومدی؟ — RamonTale engine, pilot = the cold open + chapter card 1.

Usage (on the GitHub runner, see .github/workflows/ramontale.yml):
  python3 render68.py sheet out/sheet.png
  python3 render68.py frames <part> <parts> out/part-000.mp4
Shot times come from open.vo.json (videos/68/build-vo.mjs: phrase starts/ends in the sped-up voice).
"""
import json
import math
import os
import subprocess
import sys
from multiprocessing import Pool

import cairo

import fa_text  # noqa: F401  (patches the engine's text to Pango/Vazirmatn first)
from fa_text import draw_text_fa, draw_stamp_fa, draw_location_tag_fa, draw_callout_fa, fa_digits
from palette_and_utils import (
    W, H, FPS, INK, WHITE, GOLD_LIGHT, clamp, lerp, ease_out_cubic, ease_in_out_cubic,
    shake_offset, draw_sparkle, draw_vignette, surface_to_bgr,
)
from qajar import draw_qajar, draw_baby
from women68 import draw_woman
import sets68 as S
import shots68 as SH

HERE = os.path.dirname(os.path.abspath(__file__))
VO = json.load(open(os.path.join(HERE, "open.vo.json"), encoding="utf-8"))
PH = VO["phrases"]


def ps(n):
    return PH[n]["s"]


def pe(n):
    return PH[n]["e"]


T_CH1 = VO["total"] + 0.12          # chapter card after the last word
TL = json.load(open(os.path.join(HERE, "timeline68.json"), encoding="utf-8"))
OPEN_END = TL["openEnd"]            # the pilot's hand-made shots run until the end of chapter card 1
TOTAL = TL["total"]
TOTAL_FRAMES = int(round(TOTAL * FPS))
MAIN = TL["shots"]
CARDS = TL["cards"]

# word moments inside phrases (sped-up seconds), read off the phrase spans
T_BADAN = ps(4) + 0.38               # «بعداً»
T_LAGHV = pe(7) - 0.55               # end of «سلطنتت»
T_TAJ = ps(10) + 0.05                # «نه تاج»
T_SIBIL = ps(11) + 0.05              # «نه سبیل»
T_HAREM = ps(2) + (pe(2) - ps(2)) * 0.68   # «و تو حرمسرات»
STAMPS = [T_BADAN, T_LAGHV] + [s[key][3] for s in TL["shots"] for key in ("st", "st2")
                                if s.get(key) and not s.get("pi")]

BGS = {}


def init_worker():
    BGS["throne"] = S.build_throne_hall()
    BGS["andaruni"] = S.build_andaruni()
    BGS["tabriz"] = S.build_tabriz_room()
    BGS["shrine"] = S.build_shrine_dusk()


def k(t, a, d=0.45):
    """0..1 progress of an animation that starts at a and lasts d."""
    return clamp((t - a) / d)


# ------------------------------------------------------------------ shots

def shot_intro(ctx, t, u):
    S.blit(ctx, BGS["throne"], zoom=lerp(1.0, 1.07, u))
    draw_qajar(ctx, "naser", 1180, 905, scale=1.25, t_sec=t, pose="behind", expr="smug", glow_aura=0.25)
    draw_callout_fa(ctx, "ناصرالدین شاه", "(یعنی تو)", 560, 330, t_prog=k(t, 0.3), arrow_to=(1050, 430))
    draw_location_tag_fa(ctx, "تهران · کاخ گلستان")


def shot_reign(ctx, t, u):
    S.blit(ctx, BGS["throne"], zoom=1.1, pan_x=lerp(30, -30, u))
    draw_qajar(ctx, "naser", 420, 960, scale=1.1, t_sec=t, pose="behind", expr="smug")
    f = ease_in_out_cubic(k(t, ps(1) + 0.15, 2.0))
    draw_meter_val = fa_digits(int(round(48 * f))) + " سال"
    S.draw_meter_card(ctx, 1230, 520, "سلطنت", draw_meter_val, f, t_prog=k(t, ps(1) - 0.05, 0.4))


def shot_wives(ctx, t, u):
    S.blit(ctx, BGS["andaruni"], zoom=lerp(1.04, 1.09, u))
    draw_qajar(ctx, "naser", 430, 960, scale=1.1, t_sec=t, pose="twirl", expr="smug")
    n = int(round(80 * ease_out_cubic(k(t, ps(2) + 0.1, 1.5))))
    S.draw_counter_card(ctx, 1220, 540, "همسرها", n, t_prog=k(t, ps(2) - 0.05, 0.4))


def shot_slide(ctx, t, u, t0):
    z = lerp(1.0, 1.06, clamp((t - t0) / 4.5))
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(z, z)
    ctx.translate(-W / 2, -H / 2)
    S.blit(ctx, BGS["andaruni"], zoom=1.12, pan_x=-40)
    S.draw_slide(ctx, 1240, 930, s=1.15)
    # a few sparkles on the polished marble
    for i, (sx, sy) in enumerate(((820, 380), (1010, 610), (1180, 820))):
        ph = (t * 1.3 + i * 0.37) % 1.0
        if ph < 0.4:
            draw_sparkle(ctx, sx, sy, 26 * math.sin(ph / 0.4 * math.pi), WHITE, ph * 3)
    cur = ease_in_out_cubic(k(t, T_BADAN - 0.45, 0.4))
    S.draw_curtain(ctx, cur)
    ctx.restore()
    draw_location_tag_fa(ctx, "اندرونی کاخ")
    draw_stamp_fa(ctx, "بعداً", W / 2, H / 2, t_prog=k(t, T_BADAN, 0.2), angle_deg=-8, size=120)


def shot_petition(ctx, t, u):
    S.blit(ctx, BGS["shrine"], zoom=lerp(1.05, 1.12, u))
    # a hand holding the petition, very close (rack focus: the courtyard is soft)
    S.draw_paper(ctx, 960, 560, w=640, h=440, rot=-0.06, lines=7)
    draw_location_tag_fa(ctx, "۱۸۹۶")


def shot_pistol(ctx, t, u):
    S.blit(ctx, BGS["shrine"], zoom=1.12)
    slide = ease_in_out_cubic(k(t, ps(6) - 0.05, 0.45))
    S.draw_pistol(ctx, 900, 600, s=1.6, rot=-0.08)
    S.draw_paper(ctx, 960 + slide * 760, 560 + slide * 60, w=640, h=440, rot=-0.06 + slide * 0.2, lines=7)
    if k(t, ps(6) + 0.35, 0.3) > 0:
        g = k(t, ps(6) + 0.35, 0.5)
        draw_sparkle(ctx, 1150, 560, 40 * math.sin(g * math.pi), WHITE, g * 2)


def shot_jubilee(ctx, t, u):
    S.blit(ctx, BGS["throne"], zoom=lerp(1.12, 1.16, u))
    ctx.set_source_rgba(0.05, 0.03, 0.02, 0.25)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    S.draw_invitation(ctx, W / 2, H / 2 + 10, t_prog=k(t, ps(7) - 0.05, 0.45))
    draw_stamp_fa(ctx, "لغو شد", W / 2 + 170, H / 2 + 120, t_prog=k(t, T_LAGHV, 0.2), angle_deg=-12, size=110)


def shot_baby(ctx, t, u):
    S.blit(ctx, BGS["tabriz"], zoom=lerp(1.0, 1.08, u))
    S.draw_cradle(ctx, 960, 860, scale=1.25)
    draw_baby(ctx, 960, 690, scale=1.35, expr="grumpy")
    draw_location_tag_fa(ctx, "تبریز · ۱۸۳۱")
    draw_callout_fa(ctx, "تو", "(نوزاد، ولیعهدِ آینده)", 960, 250, t_prog=k(t, ps(9)), arrow_to=(960, 560))


def shot_nos(ctx, t, u):
    S.blit(ctx, BGS["tabriz"], zoom=1.12)
    S.draw_cradle(ctx, 960, 980, scale=1.0)
    draw_baby(ctx, 960, 840, scale=1.05, expr="sad")
    S.draw_icon_card_fa(ctx, 560, 420, "تاج", "crown", t_prog=k(t, T_TAJ, 0.4), tilt=-5)
    S.draw_icon_card_fa(ctx, 1360, 420, "سبیل", "moustache", t_prog=k(t, T_SIBIL, 0.4), tilt=4)
    draw_location_tag_fa(ctx, "تبریز · ۱۸۳۱")


def shot_father(ctx, t, u):
    S.blit(ctx, BGS["tabriz"], zoom=lerp(1.04, 1.0, u), pan_x=lerp(-20, 20, u))
    S.draw_cradle(ctx, 520, 930, scale=0.95)
    draw_baby(ctx, 520, 790, scale=1.0, expr="sad", look=1.0)
    draw_qajar(ctx, "mohammad_shah", 1380, 900, scale=1.15, t_sec=t, pose="crossed", expr="bored", look=1.0)
    draw_callout_fa(ctx, "محمدشاه", "(بابات · سرش شلوغه)", 1380, 200, t_prog=k(t, ps(12) + 0.15),
                    arrow_to=(1360, 400))


def shot_chapter(ctx, t, u):
    S.draw_chapter_card_fa(ctx, "فصل یکم", "ولیعهدِ بی‌پول", t, t - T_CH1)


SHOTS = [  # (start, end, fn) — cuts a beat before each phrase
    (0.0, ps(1) - 0.1, shot_intro),
    (ps(1) - 0.1, ps(2) - 0.1, shot_reign),
    (ps(2) - 0.1, T_HAREM - 0.05, shot_wives),
    (T_HAREM - 0.05, ps(5) - 0.1, None),          # slide + curtain + «بعداً» (shot_slide, needs t0)
    (ps(5) - 0.1, ps(6) - 0.1, shot_petition),
    (ps(6) - 0.1, ps(7) - 0.1, shot_pistol),
    (ps(7) - 0.1, ps(8) - 0.1, shot_jubilee),
    (ps(8) - 0.1, ps(10) - 0.12, shot_baby),
    (ps(10) - 0.12, ps(12) - 0.1, shot_nos),
    (ps(12) - 0.1, T_CH1, shot_father),
    (T_CH1, TOTAL + 1, shot_chapter),
]


def render_frame(fi):
    t = fi / float(FPS)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0)
    ctx.paint()
    sx = sy = 0.0
    for trig in STAMPS:
        ox, oy = shake_offset(fi, int(trig * FPS), duration=6, amp=13.0)
        sx += ox
        sy += oy
    ctx.save()
    ctx.translate(sx, sy)
    if t < OPEN_END:
        for a, b, fn in SHOTS:
            if a <= t < b:
                u = clamp((t - a) / max(0.01, b - a))
                if fn is None:
                    shot_slide(ctx, t, u, a)
                else:
                    fn(ctx, t, u)
                break
    else:
        card = next((c for c in CARDS if c["s"] <= t < c["e"]), None)
        if card is not None:
            S.draw_chapter_card_fa(ctx, card["label"], card["title"], t, t - card["s"])
        elif MAIN:
            sh = next((s for s in MAIN if s["a"] <= t < s["b"]), None)
            if sh is None:          # tiny gaps (card end -> first phrase): the next shot, else the last one
                sh = next((s for s in MAIN if s["a"] > t), MAIN[-1])
            SH.render_shot(ctx, sh, t)
    ctx.restore()
    draw_vignette(ctx, strength=0.16)
    return surface_to_bgr(surf)


def render_sheet(path):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0.92, 0.90, 0.86)
    ctx.paint()
    draw_text_fa(ctx, "ناصرالدین شاه · برگه‌ی شخصیت‌ها و سبک", W / 2, 80, size=54, color=INK,
                 outline=None, outline_w=0, weight="black")
    # the main cast with likeness (portraits / photos; Jeyran after the user's reference still)
    row = [("q", "naser_young", "ناصرالدین ۱۷ ساله", "idle", "stoic"),
           ("q", "naser", "ناصرالدین (میانسال)", "behind", "smug"),
           ("q", "naser_old", "ناصرالدین ۶۴ ساله", "behind", "stoic"),
           ("q", "amir", "امیرکبیر", "point", "angry"),
           ("w", "jeyran", "جیران", "idle", "smile"),
           ("w", "anis", "انیس‌الدوله", "crossed", "smug"),
           ("w", "victoria", "ملکه ویکتوریا", "idle", "stoic")]
    for i, (kind, cid, lbl, pose, ex) in enumerate(row):
        cx = 150 + i * 250
        if kind == "q":
            draw_qajar(ctx, cid, cx, 720, scale=0.66, t_sec=0.3, pose=pose, expr=ex)
        else:
            draw_woman(ctx, cid, cx, 720, scale=0.66, t_sec=0.3, pose=pose, expr=ex)
        draw_text_fa(ctx, lbl, cx, 940, size=30, color=INK, outline=None, outline_w=0)
    draw_baby(ctx, 1800, 800, scale=0.62, expr="grumpy")
    draw_text_fa(ctx, "نوزاد", 1800, 940, size=30, color=INK, outline=None, outline_w=0)
    # close-ups of the faces (likeness check)
    for i, (kind, cid) in enumerate((("q", "naser_young"), ("q", "naser"), ("q", "naser_old"), ("q", "amir"),
                                     ("w", "jeyran"), ("w", "anis"), ("w", "victoria"))):
        ctx.save()
        ctx.rectangle(150 + i * 250 - 110, 120, 220, 230)
        ctx.clip()
        cx, cy = 150 + i * 250, 255 + 238          # face centred in the box
        if kind == "q":
            draw_qajar(ctx, cid, cx, cy, scale=1.0, t_sec=0.3, pose="idle", expr="stoic")
        else:
            draw_woman(ctx, cid, cx, cy, scale=1.0, t_sec=0.3, pose="idle", expr="stoic")
        ctx.restore()
    surf.write_to_png(path)


def _anger_mark(ctx, x, y, s=1.0):
    """The red cross-vein «grr» mark next to an angry head."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for q in range(4):
        ctx.save()
        ctx.rotate(q * math.pi / 2)
        ctx.move_to(7, -24)
        ctx.curve_to(7, -9, 9, -7, 24, -7)
        ctx.restore()
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(13)
    ctx.stroke_preserve()
    ctx.set_source_rgb(0.90, 0.12, 0.14)
    ctx.set_line_width(7)
    ctx.stroke()
    ctx.restore()


def render_thumb(path):
    """YouTube thumbnail in the «Born in Lore» split style: AGE 0 baby | the grown-up on rays + title."""
    from environments import draw_sunburst_bg
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    top, bot = 1000, 900                      # slanted split
    # ---- left: the baby, cold Tabriz room
    ctx.save()
    ctx.move_to(0, 0)
    ctx.line_to(top, 0)
    ctx.line_to(bot, H)
    ctx.line_to(0, H)
    ctx.close_path()
    ctx.clip()
    S.blit(ctx, S.build_tabriz_room(), zoom=1.25, pan_x=-650)
    draw_baby(ctx, 470, 640, scale=2.5, expr="grumpy")
    S.draw_cradle(ctx, 470, 935, scale=2.0)
    _anger_mark(ctx, 700, 420, s=2.1)
    draw_text_fa(ctx, "سن ۰", 300, 200, size=160, color=WHITE, outline=INK, outline_w=18, weight="black")
    ctx.restore()
    # ---- right: the shah after the colour photo, crimson rays
    ctx.save()
    ctx.move_to(top, 0)
    ctx.line_to(W, 0)
    ctx.line_to(W, H)
    ctx.line_to(bot, H)
    ctx.close_path()
    ctx.clip()
    ctx.save()
    ctx.translate(1440 - W / 2, 60)
    ctx.set_source_rgb(0.58, 0.10, 0.10)              # the rays' base colour also above the shifted centre
    ctx.rectangle(-W, -200, 3 * W, 300)
    ctx.fill()
    draw_sunburst_bg(ctx, 0.35, palette="crimson")
    ctx.restore()
    pat = cairo.RadialGradient(1440, 600, 250, 1440, 600, 950)
    pat.add_color_stop_rgba(0, 0, 0, 0, 0.0)
    pat.add_color_stop_rgba(1, 0.05, 0.0, 0.0, 0.55)
    ctx.set_source(pat)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    draw_qajar(ctx, "naser_photo", 1440, 1075, scale=1.95, t_sec=0.6, pose="idle", expr="stoic")
    draw_text_fa(ctx, "قبله‌ی عالم", 1450, 118, size=72, color=WHITE, outline=INK, outline_w=14, weight="black")
    draw_text_fa(ctx, "ناصرالدین شاه", 1450, 252, size=138, color=(1.0, 0.60, 0.10), outline=INK,
                 outline_w=20, weight="black")
    ctx.restore()
    ctx.move_to(top, 0)
    ctx.line_to(bot, H)
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(14)
    ctx.stroke()
    draw_vignette(ctx, strength=0.16)
    surf.write_to_png(path)


def render_part(part, parts, out_mp4):
    f0, f1 = 0, TOTAL_FRAMES
    rng = os.path.join(HERE, "range.json")          # preview of a part of the video: {"t0": s, "t1": s}
    if os.path.exists(rng):
        R = json.load(open(rng, encoding="utf-8"))
        f0, f1 = int(R["t0"] * FPS), min(TOTAL_FRAMES, int(R["t1"] * FPS))
    a = f0 + part * (f1 - f0) // parts
    b = f0 + (part + 1) * (f1 - f0) // parts
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo",
           "-s", f"{W}x{H}", "-pix_fmt", "bgr24", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", out_mp4]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with Pool(processes=os.cpu_count() or 2, initializer=init_worker) as pool:
        for bgr in pool.imap(render_frame, range(a, b), chunksize=6):
            proc.stdin.write(bgr.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg failed")
    print(f"part {part}/{parts}: frames {a}-{b - 1} of {TOTAL_FRAMES} ({TOTAL:.2f} s)")


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "sheet":
        render_sheet(sys.argv[2])
        render_thumb(os.path.join(os.path.dirname(sys.argv[2]), "thumb.png"))
    elif mode == "thumb":
        render_thumb(sys.argv[2])
    elif mode == "frames":
        render_part(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif mode == "info":
        print(json.dumps({"total": TOTAL, "frames": TOTAL_FRAMES}))
