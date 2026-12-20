#!/usr/bin/env python3
"""
Compile trip.json (Single Source of Truth) into data.js for travel-h5-builder.

Also keeps index.html <title> and manifest.json name/short_name/theme_color
in sync with trip.json.meta so every generated site has accurate PWA metadata.

Usage:
    python build_site.py [PROJECT_DIR]
"""
import json
import re
import sys
from pathlib import Path

THEME_COLORS = {
    "snow": "#0A2830",
    "coast": "#073D4A",
    "forest": "#163830",
    "desert": "#5C2F1A",
    "slate": "#1D2E39",
    "glacier": "#0A131A",
}


def validate_contract(data: dict) -> list[str]:
    errs = []
    meta = data.get("meta")
    if not isinstance(meta, dict):
        errs.append("Missing top-level object `meta`.")
    else:
        for k in ("tripId", "title", "theme", "teamSize"):
            if not meta.get(k):
                errs.append(f"Missing required `meta.{k}`.")
        if meta.get("tripId") and not re.match(r"^[a-z0-9-]+$", str(meta["tripId"])):
            errs.append(f"`meta.tripId` must match ^[a-z0-9-]+$, got: {meta['tripId']}")

    places = data.get("places")
    place_ids = set()
    if not isinstance(places, list) or not places:
        errs.append("`places` must be a non-empty array.")
    else:
        for i, p in enumerate(places):
            pid = p.get("id")
            if not pid:
                errs.append(f"`places[{i}]` missing `id`.")
            elif pid in place_ids:
                errs.append(f"Duplicate `places` id: {pid}")
            else:
                place_ids.add(pid)
            if not p.get("navKeyword"):
                errs.append(f"`places[{i}]` ({pid or p.get('name')}) missing mandatory `navKeyword`.")

    days = data.get("days")
    if not isinstance(days, list) or not days:
        errs.append("`days` must be a non-empty array.")
    else:
        for di, d in enumerate(days):
            all_items = list(d.get("items") or [])
            if isinstance(d.get("altPlan"), dict):
                all_items.extend(d["altPlan"].get("items") or [])
            for ii, it in enumerate(all_items):
                pid = it.get("placeId")
                if pid and place_ids and pid not in place_ids:
                    errs.append(f"`days[{di}]` item `{it.get('title', ii)}` references unknown placeId `{pid}`.")
    return errs


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
    trip_path = root / "trip.json"
    if not trip_path.exists():
        sys.exit(f"[FAIL] Missing trip.json in {root}")

    try:
        data = json.loads(trip_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        sys.exit(f"[FAIL] Invalid JSON in {trip_path}: {e}")

    errs = validate_contract(data)
    if errs:
        print("[FAIL] trip.json contract validation failed:")
        for e in errs:
            print("  -", e)
        sys.exit(1)

    # 1. Emit data.js (escaped safely against </script>)
    payload = json.dumps(data, ensure_ascii=False, indent=2).replace("</script", "<\\/script")
    data_js = (
        "/* Generated from trip.json by build_site.py — do not hand-edit */\n"
        f"window.TRIP_DATA = {payload};\n"
    )
    (root / "data.js").write_text(data_js, encoding="utf-8")
    print(f"[OK] Wrote {root / 'data.js'} ({len(data_js)/1024:.1f} KB)")

    meta = data["meta"]
    title = meta["title"]
    theme_color = THEME_COLORS.get(meta.get("theme", "snow"), "#0A2830")

    # 2. Sync <title> & theme-color in index.html if present
    index_path = root / "index.html"
    if index_path.exists():
        html = index_path.read_text(encoding="utf-8")
        html = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", html, count=1, flags=re.S)
        html = re.sub(
            r'(<meta\s+name="theme-color"\s+content=")[^"]+(")',
            rf"\g<1>{theme_color}\g<2>",
            html,
            count=1,
        )
        index_path.write_text(html, encoding="utf-8")
        print(f"[OK] Synced <title> and theme-color in {index_path.name}")

    # 3. Sync manifest.json if present
    manifest_path = root / "manifest.json"
    if manifest_path.exists():
        try:
            mf = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            mf = {}
        mf["name"] = title
        mf["short_name"] = title[:12]
        mf["theme_color"] = theme_color
        mf["start_url"] = "./index.html"
        mf["display"] = "standalone"
        manifest_path.write_text(json.dumps(mf, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"[OK] Synced {manifest_path.name}")


if __name__ == "__main__":
    main()
