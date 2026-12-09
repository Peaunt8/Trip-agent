#!/usr/bin/env python3
"""
Travel Agent Suite — 1-Second Environment Doctor (doctor.py)

Checks local runtime dependencies, cross-platform fallbacks, plugin file integrity,
and available publishing channels so ANY user can get started without hidden failures.

Usage:
    python scripts/doctor.py
"""
import platform
import shutil
import subprocess
import sys
from pathlib import Path

SUITE_ROOT = Path(__file__).resolve().parent.parent


def cmd_version(cmd: list[str]) -> str | None:
    exe = shutil.which(cmd[0])
    if not exe:
        return None
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=6)
        out = (res.stdout or res.stderr or "").strip().splitlines()
        return out[0] if out else "available"
    except Exception:
        return "available"


def main():
    print("=" * 62)
    print("Travel Agent Suite · Environment Doctor")
    print("=" * 62)
    print(f"OS / Arch : {platform.system()} {platform.release()} ({platform.machine()})")
    print(f"Python    : {sys.version.split()[0]}  [OK]")

    issues = []
    tips = []

    # 1. Node.js (optional — validate.py gracefully degrades without it)
    node_ver = cmd_version(["node", "--version"])
    if node_ver:
        print(f"Node.js   : {node_ver}  [OK] (full JS syntax gate enabled)")
    else:
        print("Node.js   : NOT FOUND  [WARN] (validate.py will fall back to Python static checks)")
        tips.append("Optional: install Node.js LTS to enable `node --check` JS syntax verification.")

    # 2. Image optimizer backend (Pillow -> Windows System.Drawing -> macOS sips)
    try:
        import PIL
        print(f"Image Opt : Pillow {PIL.__version__}  [OK] (mobile compression + MD5 dedup ready)")
    except ImportError:
        sys_name = platform.system()
        if sys_name == "Windows":
            print("Image Opt : Windows .NET System.Drawing fallback  [OK] (zero pip deps)")
        elif sys_name == "Darwin" and shutil.which("sips"):
            print("Image Opt : macOS sips available  [OK] (install Pillow for quality tuning)")
        else:
            print("Image Opt : No Pillow installed  [WARN] (images can still be used uncompressed)")
            tips.append("Optional: run `pip install pillow` to enable automatic mobile image compression.")

    # 3. Deploy CLIs (all optional because single-file offline HTML requires ZERO accounts)
    print("\nPublishing Channels:")
    print("  - Offline Single-File HTML (WeChat direct share) : READY [DEFAULT · 0 account]")
    for label, binary in [("Netlify CLI", "netlify"), ("Cloudflare Wrangler", "wrangler"), ("GitHub CLI", "gh")]:
        found = shutil.which(binary)
        status = f"INSTALLED ({found})" if found else "not installed (optional)"
        print(f"  - {label:24s} : {status}")
    if shutil.which("npx"):
        print("  - npx (on-demand netlify-cli) : READY")

    # 4. Plugin integrity check
    required_files = [
        "plugin.json",
        "rules/AGENTS.md",
        "schemas/trip.schema.json",
        "scripts/init_trip.py",
        "scripts/patch_trip.py",
        "skills/travel-h5-builder/scripts/build_site.py",
        "skills/travel-h5-builder/templates/starter/index.html",
        "skills/travel-h5-builder/templates/starter/engine.js",
        "skills/travel-h5-builder/templates/starter/sw.js",
        "skills/travel-h5-builder/templates/starter/manifest.json",
        "skills/travel-h5-builder/templates/starter/vendor/leaflet.js",
        "skills/travel-h5-builder/templates/starter/vendor/leaflet.css",
        "skills/travel-visual-assets/scripts/optimize_images.py",
        "skills/travel-ship-sync/scripts/validate.py",
        "skills/travel-ship-sync/scripts/build_offline.py",
    ]
    print("\nPlugin Integrity:")
    for rel in required_files:
        if not (SUITE_ROOT / rel).exists():
            issues.append(f"Missing core file: {rel}")
    if issues:
        for i in issues:
            print(f"  [FAIL] {i}")
    else:
        print(f"  [OK] All {len(required_files)} core plugin files verified.")

    if tips:
        print("\nOptional Suggestions:")
        for t in tips:
            print(f"  - {t}")

    print("=" * 62)
    if issues:
        sys.exit(1)
    print("[PASS] Ready! Even with zero accounts or image generators, you can build & ship offline/online H5s.")


if __name__ == "__main__":
    main()
