#!/usr/bin/env python3
"""
Deterministic mobile image optimizer & MD5 deduplication checker for Travel Agent Suite.

Resizes images wider than --max-width (default 1200px) and re-encodes JPEGs at --quality
(default 84) so offline HTML bundles stay lightweight for WeChat sharing.
Uses Pillow when available, falling back to Windows .NET System.Drawing (zero pip deps).

Usage:
    python optimize_images.py [IMAGES_DIR] [--max-width 1200] [--quality 84] [--dry-run]
"""
import argparse
import hashlib
import os
import platform
import subprocess
import sys
from pathlib import Path


def optimize_with_pillow(path: Path, max_width: int, quality: int, dry_run: bool) -> tuple[str, int, int]:
    from PIL import Image

    orig_size = path.stat().st_size
    with Image.open(path) as im:
        w, h = im.size
        dims = f"{w}x{h}"
        resized = False
        if w > max_width:
            new_h = max(1, int(round(h * max_width / w)))
            im = im.resize((max_width, new_h), Image.Resampling.LANCZOS)
            dims = f"{w}x{h}->{max_width}x{new_h}"
            resized = True
        if dry_run:
            return dims, orig_size, orig_size

        tmp = path.with_suffix(path.suffix + ".opt.tmp")
        ext = path.suffix.lower()
        if ext in (".jpg", ".jpeg"):
            if im.mode not in ("RGB", "L"):
                im = im.convert("RGB")
            im.save(tmp, format="JPEG", quality=quality, optimize=True, progressive=True)
        else:
            im.save(tmp, optimize=True)

        new_size = tmp.stat().st_size
        if resized or new_size < orig_size:
            tmp.replace(path)
            return dims, orig_size, new_size
        tmp.unlink(missing_ok=True)
        return dims, orig_size, orig_size


def optimize_with_powershell(path: Path, max_width: int, quality: int, dry_run: bool) -> tuple[str, int, int]:
    orig_size = path.stat().st_size
    ps = r"""
param([string]$FilePath, [int]$MaxW, [int]$Qual, [int]$DryRun)
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($FilePath)
$w = $img.Width; $h = $img.Height
$newW = $w; $newH = $h; $resized = $false
if ($w -gt $MaxW) {
  $newW = $MaxW
  $newH = [int][Math]::Max(1, [Math]::Round($h * $MaxW / $w))
  $resized = $true
}
if ($DryRun -eq 1) {
  Write-Output "$w`x$h"
  $img.Dispose()
  exit 0
}
$bmp = New-Object System.Drawing.Bitmap($newW, $newH)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$g.DrawImage($img, 0, 0, $newW, $newH)
$g.Dispose()
$img.Dispose()

$tmp = "$FilePath.opt.tmp"
$ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
if ($ext -eq '.jpg' -or $ext -eq '.jpeg') {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  $enc = [System.Drawing.Imaging.Encoder]::Quality
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter($enc, [long]$Qual)
  $bmp.Save($tmp, $codec, $ep)
} else {
  $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
}
$bmp.Dispose()
$origLen = (Get-Item $FilePath).Length
$newLen = (Get-Item $tmp).Length
if ($resized -or $newLen -lt $origLen) {
  Move-Item -Force $tmp $FilePath
} else {
  Remove-Item -Force $tmp
}
if ($resized) { Write-Output "${w}x${h}->${newW}x${newH}" } else { Write-Output "${w}x${h}" }
"""
    cmd = [
        "powershell", "-NoProfile", "-Command",
        f"& {{ {ps} }} -FilePath '{str(path).replace(chr(39), chr(39)*2)}' -MaxW {max_width} -Qual {quality} -DryRun {1 if dry_run else 0}"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.strip() or "PowerShell System.Drawing failed")
    dims = (res.stdout.strip().splitlines() or ["unknown"])[-1]
    return dims, orig_size, path.stat().st_size


def main():
    parser = argparse.ArgumentParser(description="Optimize mobile travel images and check MD5 duplicates.")
    parser.add_argument("images_dir", nargs="?", default="images", help="Directory containing images (default: ./images)")
    parser.add_argument("--max-width", type=int, default=1200, help="Maximum pixel width (default: 1200)")
    parser.add_argument("--quality", type=int, default=84, help="JPEG quality 1-95 (default: 84)")
    parser.add_argument("--dry-run", action="store_true", help="Inspect sizes & MD5 without modifying files")
    args = parser.parse_args()

    img_dir = Path(args.images_dir).resolve()
    if not img_dir.exists() or not img_dir.is_dir():
        sys.exit(f"[FAIL] Images directory not found: {img_dir}")

    try:
        import PIL  # noqa: F401
        backend = "pillow"
    except ImportError:
        if platform.system() == "Windows":
            backend = "powershell"
        else:
            backend = "noop"
            print("[WARN] Pillow not installed; skipping resize/re-encode (still running MD5 deduplication check). Install with: pip install pillow")

    exts = {".jpg", ".jpeg", ".png"}
    files = sorted(p for p in img_dir.iterdir() if p.is_file() and p.suffix.lower() in exts)
    if not files:
        print(f"[OK] No JPG/PNG images found in {img_dir}")
        return

    print(f"[*] Optimizing {len(files)} images in {img_dir} (backend={backend}, max_width={args.max_width}, quality={args.quality}, dry_run={args.dry_run})")
    total_before = 0
    total_after = 0
    hashes = {}
    dups = []

    for f in files:
        if backend == "pillow":
            dims, before, after = optimize_with_pillow(f, args.max_width, args.quality, args.dry_run)
        elif backend == "powershell":
            dims, before, after = optimize_with_powershell(f, args.max_width, args.quality, args.dry_run)
        else:
            sz = f.stat().st_size
            dims, before, after = "unmodified", sz, sz
        total_before += before
        total_after += after
        h = hashlib.md5(f.read_bytes()).hexdigest()
        if h in hashes:
            dups.append((f.name, hashes[h]))
        else:
            hashes[h] = f.name
        delta = ((after - before) / before * 100) if before else 0.0
        print(f"  {f.name:28s} {dims:18s} {before/1024:7.1f} KB -> {after/1024:7.1f} KB ({delta:+.1f}%)")

    saved = (total_before - total_after) / 1024
    print(f"[OK] Total: {total_before/1024:.1f} KB -> {total_after/1024:.1f} KB (saved {saved:.1f} KB)")
    if dups:
        print("[WARN] Duplicate image bytes detected (MD5 match):")
        for a, b in dups:
            print(f"  - {a} == {b}")
        sys.exit(2)


if __name__ == "__main__":
    main()
