#!/usr/bin/env python3
"""Trace the Guaman Poma quipu into grouped SVG paths. Local helper, not a runtime dep."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import potrace
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(
    "/Users/shiara/.cursor/projects/Users-shiara-Obsidian-Vault-04-Projects-quipu/assets/"
    "a_vintage_ink_drawing_in_the_same_rough_hand_etch-ff899072-abb3-4d7d-b327-e5bc5754f2c9.jpg"
)
REF_OUT = ROOT / "public" / "quipu-reference.png"
SVG_OUT = ROOT / "public" / "quipu.svg"
INK = "#111111"

# Inside the plate frame, below the inscription, above the bottom hatch.
CROP = (42, 258, 656, 948)
CORD_RANGES = [
    (18, 82),
    (80, 142),
    (144, 206),
    (210, 272),
    (286, 340),
    (360, 424),
    (430, 480),
    (482, 528),
    (534, 610),
]


def trace_mask(mask: np.ndarray, ox: float, oy: float) -> str:
    # potrace traces False as ink
    bitmap = potrace.Bitmap(~mask)
    paths = bitmap.trace(turdsize=8, alphamax=0.8, opticurve=True, opttolerance=0.28)
    chunks: list[str] = []
    for curve in paths:
        start = curve.start_point
        d = [f"M{start.x + ox:.2f},{start.y + oy:.2f}"]
        for seg in curve.segments:
            if seg.is_corner:
                d.append(
                    f"L{seg.c.x + ox:.2f},{seg.c.y + oy:.2f}"
                    f"L{seg.end_point.x + ox:.2f},{seg.end_point.y + oy:.2f}"
                )
            else:
                d.append(
                    f"C{seg.c1.x + ox:.2f},{seg.c1.y + oy:.2f} "
                    f"{seg.c2.x + ox:.2f},{seg.c2.y + oy:.2f} "
                    f"{seg.end_point.x + ox:.2f},{seg.end_point.y + oy:.2f}"
                )
        d.append("Z")
        chunks.append("".join(d))
    return "".join(chunks)


def skeleton(mask: np.ndarray, ox: int, oy: int, samples: int = 14) -> list[list[float]]:
    h, _w = mask.shape
    ys = np.where(mask.any(axis=1))[0]
    if len(ys) < 4:
        return []
    y0, y1 = int(ys[0]), int(ys[-1])
    points: list[list[float]] = []
    prev: float | None = None
    for i in range(samples):
        t = i / (samples - 1)
        y = int(round(y0 + t * (y1 - y0)))
        y = min(h - 1, max(0, y))
        window = mask[max(0, y - 3) : min(h, y + 4)]
        xs = np.where(window.any(axis=0))[0] if window.size else np.array([])
        if xs.size == 0:
            xs = np.where(mask[y])[0]
        if xs.size == 0:
            continue
        if prev is None:
            x = float(np.median(xs))
        else:
            near = xs[np.abs(xs.astype(float) - prev) < 38]
            pick = near if near.size else xs
            x = float(pick[np.argmin(np.abs(pick.astype(float) - prev))])
        prev = x
        points.append([round(x + ox, 2), round(y + oy, 2)])
    return points


def main() -> None:
    source = Image.open(SRC).convert("RGB")
    source.save(REF_OUT, "PNG")
    crop = source.crop(CROP)
    gray = np.array(crop.convert("L"))
    ink = gray < 132
    # Drop leftover plate hatch under the outer tassels.
    ink[600:, :55] = False
    ink[600:, 560:] = False
    width, height = crop.size

    # Main rope: top band of the crop, full width.
    bar_h = 68
    bar_mask = np.zeros_like(ink)
    bar_mask[:bar_h] = ink[:bar_h]
    bar_d = trace_mask(bar_mask, 0, 0)
    bar_skel = skeleton(bar_mask, 0, 0, samples=10)

    groups = [
        f'  <g id="main-rope" data-kind="bar" data-skeleton="{json.dumps(bar_skel)}">',
        f'    <path fill="{INK}" fill-rule="evenodd" d="{bar_d}"/>',
        "  </g>",
    ]

    for index, (x0, x1) in enumerate(CORD_RANGES, start=1):
        pad = 6
        left = max(0, x0 - pad)
        right = min(width, x1 + pad)
        # Include a few pixels of the bar so the wrap stays on the cord.
        top = 42
        cord_mask = np.zeros_like(ink)
        cord_mask[top:, left:right] = ink[top:, left:right]
        d = trace_mask(cord_mask, 0, 0)
        skel = skeleton(cord_mask, 0, 0, samples=16)
        pin = skel[0] if skel else [ (left + right) / 2, bar_h * 0.7 ]
        groups.append(
            f'  <g id="cord-{index:02d}" data-kind="cord" data-pin="{pin[0]},{pin[1]}" '
            f'data-skeleton="{json.dumps(skel)}">'
        )
        groups.append(f'    <path fill="{INK}" fill-rule="evenodd" d="{d}"/>')
        groups.append("  </g>")

    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" fill="none">\n'
        + "\n".join(groups)
        + "\n</svg>\n"
    )
    SVG_OUT.write_text(svg)
    print(f"wrote {REF_OUT}")
    print(f"wrote {SVG_OUT} ({SVG_OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
