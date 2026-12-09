#!/usr/bin/env python3
"""
Travel Agent Suite — Safe Incremental Trip Patcher (patch_trip.py)

Applies targeted updates to trip.json WITHOUT rewriting the whole file or
accidentally mutating existing places/tickets/gear IDs (preserving travelers'
localStorage checklist/ticket progress).

Always creates `trip.backup.json` before writing, prints a human-readable diff
summary, and automatically runs build_site.py + validate.py.

Supported op types in patch JSON (`{"ops": [...]}`):
  - {"op": "set_meta", "fields": {...}}
  - {"op": "set_media", "fields": {...}}
  - {"op": "upsert_place", "place": {"id": "...", "name": "...", "cat": "...", "navKeyword": "..."}}
  - {"op": "replace_day_item", "dayIndex": 1, "itemIndex": 0, "item": {...}, "plan": "main"|"alt"}
  - {"op": "add_day_item", "dayIndex": 1, "item": {...}, "index": null, "plan": "main"|"alt"}
  - {"op": "remove_day_item", "dayIndex": 1, "itemIndex": 0, "plan": "main"|"alt"}
  - {"op": "upsert_ticket", "sectionIndex": 0, "row": {"id": "...", ...}}
  - {"op": "upsert_gear", "sectionIndex": 0, "row": {"id": "...", "cat": "personal"|"shared", ...}}

Usage:
    python scripts/patch_trip.py <PROJECT_DIR> --patch <patch.json>
    python scripts/patch_trip.py <PROJECT_DIR> --restore
"""
import argparse
import copy
import json
import shutil
import subprocess
import sys
from pathlib import Path

SUITE_ROOT = Path(__file__).resolve().parent.parent
BUILD_SITE = SUITE_ROOT / "skills" / "travel-h5-builder" / "scripts" / "build_site.py"
VALIDATE = SUITE_ROOT / "skills" / "travel-ship-sync" / "scripts" / "validate.py"


def collect_ids(data: dict) -> dict[str, set]:
    return {
        "places": {p.get("id") for p in (data.get("places") or []) if p.get("id")},
        "tickets": {
            r.get("id")
            for s in ((data.get("tickets") or {}).get("secs") or [])
            for r in (s.get("rows") or [])
            if r.get("id")
        },
        "gear": {
            r.get("id")
            for s in ((data.get("gear") or {}).get("secs") or [])
            for r in (s.get("rows") or [])
            if r.get("id")
        },
    }


def get_day_items(data: dict, day_index: int, plan: str) -> list:
    days = data.setdefault("days", [])
    if not (0 <= day_index < len(days)):
        raise ValueError(f"dayIndex {day_index} out of range (0..{len(days)-1})")
    day = days[day_index]
    if plan == "alt":
        alt = day.get("altPlan")
        if not isinstance(alt, dict):
            raise ValueError(f"Day {day_index} has no altPlan")
        return alt.setdefault("items", [])
    return day.setdefault("items", [])


def apply_ops(data: dict, ops: list[dict]) -> list[str]:
    changelog = []
    for idx, spec in enumerate(ops):
        op = spec.get("op")
        if op == "set_meta":
            fields = spec.get("fields") or {}
            if "tripId" in fields and fields["tripId"] != (data.get("meta") or {}).get("tripId"):
                raise ValueError("Refusing to mutate `meta.tripId` during incremental patch (would orphan localStorage).")
            data.setdefault("meta", {}).update(fields)
            changelog.append(f"[meta] updated keys: {', '.join(fields.keys())}")

        elif op == "set_media":
            fields = spec.get("fields") or {}
            data.setdefault("media", {}).update(fields)
            changelog.append(f"[media] updated keys: {', '.join(fields.keys())}")

        elif op == "upsert_place":
            place = spec.get("place") or {}
            pid = place.get("id")
            if not pid or not place.get("navKeyword"):
                raise ValueError(f"op[{idx}] upsert_place requires non-empty `id` and `navKeyword`.")
            places = data.setdefault("places", [])
            for i, existing in enumerate(places):
                if existing.get("id") == pid:
                    places[i] = {**existing, **place}
                    changelog.append(f"[place] updated `{pid}` ({places[i].get('name')})")
                    break
            else:
                places.append(place)
                changelog.append(f"[place] added `{pid}` ({place.get('name')})")

        elif op == "replace_day_item":
            di = int(spec["dayIndex"])
            ii = int(spec["itemIndex"])
            plan = spec.get("plan", "main")
            items = get_day_items(data, di, plan)
            if not (0 <= ii < len(items)):
                raise ValueError(f"op[{idx}] itemIndex {ii} out of range for day {di} ({plan})")
            old_t = items[ii].get("title")
            items[ii] = {**items[ii], **(spec.get("item") or {})}
            changelog.append(f"[day {di} {plan}] replaced #{ii}: `{old_t}` -> `{items[ii].get('title')}`")

        elif op == "add_day_item":
            di = int(spec["dayIndex"])
            plan = spec.get("plan", "main")
            items = get_day_items(data, di, plan)
            item = spec.get("item") or {}
            pos = spec.get("index")
            if pos is None:
                items.append(item)
            else:
                items.insert(int(pos), item)
            changelog.append(f"[day {di} {plan}] added `{item.get('time','')} {item.get('title','')}`")

        elif op == "remove_day_item":
            di = int(spec["dayIndex"])
            ii = int(spec["itemIndex"])
            plan = spec.get("plan", "main")
            items = get_day_items(data, di, plan)
            if not (0 <= ii < len(items)):
                raise ValueError(f"op[{idx}] itemIndex {ii} out of range for day {di} ({plan})")
            removed = items.pop(ii)
            changelog.append(f"[day {di} {plan}] removed #{ii}: `{removed.get('title')}`")

        elif op == "upsert_ticket":
            row = spec.get("row") or {}
            rid = row.get("id")
            if not rid:
                raise ValueError(f"op[{idx}] upsert_ticket requires `row.id`.")
            secs = data.setdefault("tickets", {}).setdefault("secs", [])
            updated = False
            for s in secs:
                rows = s.setdefault("rows", [])
                for i, ex in enumerate(rows):
                    if ex.get("id") == rid:
                        rows[i] = {**ex, **row}
                        changelog.append(f"[ticket] updated `{rid}` ({rows[i].get('title')})")
                        updated = True
                        break
                if updated:
                    break
            if not updated:
                si = int(spec.get("sectionIndex", 0))
                if not (0 <= si < len(secs)):
                    raise ValueError(f"op[{idx}] sectionIndex {si} out of range for tickets.secs")
                secs[si].setdefault("rows", []).append(row)
                changelog.append(f"[ticket] added `{rid}` to section {si}")

        elif op == "upsert_gear":
            row = spec.get("row") or {}
            rid = row.get("id")
            if not rid:
                raise ValueError(f"op[{idx}] upsert_gear requires `row.id`.")
            secs = data.setdefault("gear", {}).setdefault("secs", [])
            updated = False
            for s in secs:
                rows = s.setdefault("rows", [])
                for i, ex in enumerate(rows):
                    if ex.get("id") == rid:
                        rows[i] = {**ex, **row}
                        changelog.append(f"[gear] updated `{rid}` ({rows[i].get('t')})")
                        updated = True
                        break
                if updated:
                    break
            if not updated:
                si = int(spec.get("sectionIndex", 0))
                if not (0 <= si < len(secs)):
                    raise ValueError(f"op[{idx}] sectionIndex {si} out of range for gear.secs")
                secs[si].setdefault("rows", []).append(row)
                changelog.append(f"[gear] added `{rid}` to section {si}")

        else:
            raise ValueError(f"Unknown patch op: {op}")
    return changelog


def main():
    ap = argparse.ArgumentParser(description="Safely patch trip.json with backup, ID protection, and auto rebuild.")
    ap.add_argument("project_dir", help="Project directory containing trip.json")
    ap.add_argument("--patch", help="Path to JSON file containing {'ops': [...]}")
    ap.add_argument("--restore", action="store_true", help="Restore trip.json from trip.backup.json")
    ap.add_argument("--no-validate", action="store_true", help="Skip validate.py after build_site.py")
    args = ap.parse_args()

    root = Path(args.project_dir).resolve()
    trip_p = root / "trip.json"
    backup_p = root / "trip.backup.json"

    if args.restore:
        if not backup_p.exists():
            sys.exit(f"[FAIL] No backup found at {backup_p}")
        shutil.copy2(backup_p, trip_p)
        print(f"[OK] Restored {trip_p} from {backup_p}")
        subprocess.run([sys.executable, str(BUILD_SITE), str(root)], check=True)
        return

    if not args.patch:
        sys.exit("[FAIL] Provide --patch <patch.json> or --restore")
    if not trip_p.exists():
        sys.exit(f"[FAIL] Missing {trip_p}")

    orig = json.loads(trip_p.read_text(encoding="utf-8"))
    patch_doc = json.loads(Path(args.patch).read_text(encoding="utf-8"))
    ops = patch_doc.get("ops") if isinstance(patch_doc, dict) else patch_doc
    if not isinstance(ops, list) or not ops:
        sys.exit("[FAIL] Patch file must contain a non-empty `ops` array.")

    before_ids = collect_ids(orig)
    updated = copy.deepcopy(orig)
    changelog = apply_ops(updated, ops)
    after_ids = collect_ids(updated)

    # Guard: ensure no existing IDs were silently dropped
    for group in ("places", "tickets", "gear"):
        lost = before_ids[group] - after_ids[group]
        if lost:
            sys.exit(f"[FAIL] Patch dropped existing `{group}` IDs ({sorted(lost)}), aborting to protect localStorage state.")

    shutil.copy2(trip_p, backup_p)
    trip_p.write_text(json.dumps(updated, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] Backed up previous version to {backup_p.name}")
    print("[OK] Applied incremental patch:")
    for line in changelog:
        print("  -", line)

    # Auto rebuild data.js + run validate.py
    b_res = subprocess.run([sys.executable, str(BUILD_SITE), str(root)], capture_output=True, text=True)
    if b_res.stdout:
        print(b_res.stdout.strip())
    if b_res.returncode != 0:
        shutil.copy2(backup_p, trip_p)
        sys.exit(f"[FAIL] build_site.py failed; rolled back trip.json.\n{b_res.stderr}")

    if not args.no_validate:
        v_res = subprocess.run([sys.executable, str(VALIDATE), str(root)], capture_output=True, text=True)
        if v_res.stdout:
            print(v_res.stdout.strip())
        if v_res.returncode != 0:
            shutil.copy2(backup_p, trip_p)
            subprocess.run([sys.executable, str(BUILD_SITE), str(root)], capture_output=True)
            sys.exit(f"[FAIL] validate.py failed; rolled back trip.json.\n{v_res.stderr}")


if __name__ == "__main__":
    main()
