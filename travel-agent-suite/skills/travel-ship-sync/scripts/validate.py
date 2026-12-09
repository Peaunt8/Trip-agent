#!/usr/bin/env python3
"""
Automated pre-handoff quality gate for Travel Agent Suite H5 builds.

Supports BOTH V3 decoupled (trip.json + data.js + engine.js) and legacy (app.js).

Checks:
1. trip.json schema essentials (if present): meta.tripId, places[].navKeyword, unique IDs
2. JS syntax via `node --check` on data.js / engine.js (or app.js) and sw.js
3. Design-system font-size redlines (no 12px / 14px / half-px) & no blocking Google Fonts
4. Zero emoji in HTML / JS / trip.json UI strings
5. No broken template-literal double-escapes or legacy parenthesis-stripping nav regex
6. Semantic fact hygiene (no per-person cost or seating tips stuffed into `dur`)
7. Referenced local images exist, MD5 byte-dedup, and size warnings (>300KB non-hero)

Usage:
    python validate.py [PROJECT_DIR]
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path


EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001F64F"
    "\U0001F680-\U0001F6FF"
    "\U0001F900-\U0001F9FF"
    "\U0001FA70-\U0001FAFF"
    "\u2600-\u26FF"
    "\u2700-\u27BF"
    "]+"
)


def check_unique_ids(items, label, errors):
    seen = set()
    for it in items:
        i = it.get("id")
        if not i:
            continue
        if i in seen:
            errors.append(f"Duplicate {label} id: {i}")
        seen.add(i)


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
    html_p = root / "index.html"
    errors = []
    warnings = []

    if not html_p.exists():
        sys.exit(f"[FAIL] Missing index.html in {root}")

    decoupled = (root / "engine.js").exists() and (root / "data.js").exists()
    legacy = (root / "app.js").exists()
    if not decoupled and not legacy:
        sys.exit(f"[FAIL] Missing data.js + engine.js (or legacy app.js) in {root}")

    html = html_p.read_text(encoding="utf-8")
    js_paths = [root / "data.js", root / "engine.js"] if decoupled else [root / "app.js"]
    if (root / "sw.js").exists():
        js_paths.append(root / "sw.js")

    texts = [("index.html", html)]
    for jp in js_paths:
        texts.append((jp.name, jp.read_text(encoding="utf-8")))

    # 1. trip.json contract checks (if present)
    trip_p = root / "trip.json"
    hero_rel = ""
    if trip_p.exists():
        raw_trip = trip_p.read_text(encoding="utf-8")
        texts.append(("trip.json", raw_trip))
        try:
            tdata = json.loads(raw_trip)
            meta = tdata.get("meta") or {}
            if not meta.get("tripId"):
                errors.append("trip.json missing `meta.tripId`.")
            region = meta.get("region", "cn")
            if region not in ("cn", "intl"):
                errors.append(f"trip.json invalid `meta.region`: {region} (must be 'cn' or 'intl').")
            hero_rel = ((tdata.get("media") or {}).get("heroImage") or "").lstrip("./")
            places = tdata.get("places") or []
            check_unique_ids(places, "places", errors)
            for p in places:
                if not p.get("navKeyword"):
                    errors.append(f"trip.json place `{p.get('id')}` missing `navKeyword`.")
                dur = str(p.get("dur") or "")
                if re.search(r"人均|订位|车厢", dur):
                    errors.append(f"Semantic pollution in place `{p.get('id')}.dur`: {dur}")
            tk_rows = [r for s in ((tdata.get("tickets") or {}).get("secs") or []) for r in (s.get("rows") or [])]
            check_unique_ids(tk_rows, "tickets", errors)
            gr_rows = [r for s in ((tdata.get("gear") or {}).get("secs") or []) for r in (s.get("rows") or [])]
            check_unique_ids(gr_rows, "gear", errors)
        except json.JSONDecodeError as e:
            errors.append(f"Invalid trip.json: {e}")

    # 2. JS syntax check via node --check (graceful degradation if Node.js is absent)
    if shutil.which("node"):
        for jp in js_paths:
            proc = subprocess.run(["node", "--check", str(jp)], capture_output=True, text=True)
            if proc.returncode != 0:
                errors.append(f"JS syntax error in {jp.name}: {proc.stderr.strip()}")
    else:
        warnings.append("Node.js not found; skipped `node --check` (all Python contract/design/image checks still ran).")

    # 3. Font-size redline & Google Fonts check
    bad_fs = re.findall(r"font-size\s*:\s*(?:12|14)(?:\.5)?px|\b(?:11\.5|12\.5|13\.5)px", html)
    if bad_fs:
        errors.append(f"Forbidden font-size tokens in index.html: {sorted(set(bad_fs))}")
    if "fonts.googleapis.com" in html:
        errors.append("Blocking Google Fonts <link> detected in index.html; use async Chinese webfont loader instead.")

    # 4. Emoji check across all UI/data files
    for name, txt in texts:
        found = EMOJI_RE.findall(txt)
        if found:
            errors.append(f"Emoji detected in {name}: {found[:5]} (use Lucide SVG icon() helper)")

    # 5. Template double-escape & fragile nav regex check
    combined_js = "\n".join(txt for name, txt in texts if name.endswith(".js"))
    if "${'${'}" in combined_js or "${'${'}" in html:
        errors.append("Double-escaped template literal `${'${'}` detected.")
    if "replace(/（[^）]*）/g" in combined_js:
        errors.append("Legacy parenthesis-stripping nav regex found; use explicit `navKeyword` + `buildNavUrl()`.")

    # 6. Semantic `dur` hygiene in JS
    bad_dur = re.findall(r"['\"]?dur['\"]?\s*:\s*['\"][^'\"]*(?:人均|订位|车厢)[^'\"]*['\"]", combined_js)
    if bad_dur:
        errors.append(f"Non-duration data stuffed into `dur` field: {bad_dur}")

    # 7. Referenced images existence, MD5 dedup & size warnings
    scan_blob = "\n".join(txt for _, txt in texts)
    refs = sorted(set(re.findall(
        r"images/[A-Za-z0-9_\-]+\.(?:jpg|jpeg|png|webp|gif|svg)",
        scan_blob,
    )))
    leaflet_defaults = {"images/layers.png", "images/layers-2x.png", "images/marker-icon.png"}
    hashes = {}
    for rel in refs:
        if rel in leaflet_defaults:
            continue
        p = root / rel
        if not p.exists():
            errors.append(f"Referenced image missing: {rel}")
            continue
        raw = p.read_bytes()
        kb = len(raw) / 1024
        is_hero = (rel == hero_rel) or ("hero" in p.name.lower())
        if not is_hero and kb > 300:
            warnings.append(f"Non-hero image exceeds 300KB ({kb:.1f}KB): {rel} (run optimize_images.py)")
        elif is_hero and kb > 1024:
            warnings.append(f"Hero image exceeds 1MB ({kb:.1f}KB): {rel} (run optimize_images.py)")
        h = hashlib.md5(raw).hexdigest()
        if h in hashes:
            warnings.append(f"Duplicate image bytes (MD5 match): {rel} == {hashes[h]}")
        else:
            hashes[h] = rel

    if warnings:
        print("[WARN] Quality warnings:")
        for w in warnings:
            print("  -", w)

    if errors:
        print("[FAIL] Validation failed with errors:")
        for e in errors:
            print("  -", e)
        sys.exit(1)

    mode = "decoupled" if decoupled else "legacy"
    print(f"[PASS] All checks passed for {root.name} (mode={mode}, {len(hashes)} unique images verified).")


if __name__ == "__main__":
    main()
