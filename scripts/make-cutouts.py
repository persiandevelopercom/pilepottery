#!/usr/bin/env python3
"""Regenerate catalogue alpha cutouts.

Not an app dependency. From the repo root, with Pillow and opencv-python-headless:

    python3 scripts/make-cutouts.py

Writes public/images/products/cutouts/<slug>.png. The gallery prefers these
files. Photos without one are masked in the browser.
"""
import os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'public', 'images', 'products')
OUT = os.path.join(SRC, 'cutouts')
SLUGS = [
    'cup-coaster-blush', 'wall-sunflower', 'wall-blue-bloom', 'clock-butterfly',
    'wall-bird', 'wall-rose', 'wall-crow', 'shot-trio-ridged', 'shot-pair-clay-green',
    'shot-pair-sage-blue', 'mug-marble', 'mug-sage-cream', 'shot-petroglyph',
    'ashtray-bloom', 'shot-tray-set', 'gift-floral-set'
]


def grab_mask(im):
    h, w = im.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
    b = max(4, int(min(h, w) * 0.04))
    mask[:b, :] = cv2.GC_BGD
    mask[-b:, :] = cv2.GC_BGD
    mask[:, :b] = cv2.GC_BGD
    mask[:, -b:] = cv2.GC_BGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(im, mask, None, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)), iterations=1)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    if count > 1:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = np.where(labels == keep, 255, 0).astype(np.uint8)
    return fg


def main():
    os.makedirs(OUT, exist_ok=True)
    for slug in SLUGS:
        im = cv2.imread(os.path.join(SRC, slug + '.webp'), cv2.IMREAD_COLOR)
        if im is None:
            print('missing', slug)
            continue
        h, w = im.shape[:2]
        scale = 900 / max(h, w)
        if scale < 1:
            im = cv2.resize(im, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
            h, w = im.shape[:2]
        if slug == 'clock-butterfly':
            # The source is a tight crop of the plate face, so a disc reads cleaner than a jagged mask.
            fg = np.zeros((h, w), np.uint8)
            cv2.circle(fg, (w // 2, int(h * 0.48)), int(min(h, w) * 0.42), 255, -1)
        else:
            small_scale = 500 / max(h, w)
            small = cv2.resize(im, (max(8, int(w * small_scale)), max(8, int(h * small_scale))), interpolation=cv2.INTER_AREA)
            fg = cv2.resize(grab_mask(small), (w, h), interpolation=cv2.INTER_LINEAR)
            fg = np.where(fg > 140, 255, 0).astype(np.uint8)
            count, labels, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
            if count > 1:
                keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
                fg = np.where(labels == keep, 255, 0).astype(np.uint8)
        ys, xs = np.where(fg > 0)
        if len(xs) == 0:
            print('empty', slug)
            continue
        y0, y1, x0, x1 = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
        crop = im[y0:y1 + 1, x0:x1 + 1]
        alpha = fg[y0:y1 + 1, x0:x1 + 1]
        rgba = cv2.cvtColor(crop, cv2.COLOR_BGR2BGRA)
        rgba[:, :, 3] = alpha
        dest = os.path.join(OUT, slug + '.png')
        cv2.imwrite(dest, rgba)
        print(f'{slug:24} {rgba.shape[1]}x{rgba.shape[0]}')


if __name__ == '__main__':
    main()
