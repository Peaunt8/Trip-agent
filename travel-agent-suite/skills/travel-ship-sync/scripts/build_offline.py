#!/usr/bin/env python3
"""
Build a single-file offline HTML from a Travel Agent Suite H5 project.

Supports BOTH architectures automatically:
  - V3 decoupled: index.html + vendor/leaflet.{css,js} + data.js + engine.js + images/
  - Legacy V2:    index.html + vendor/leaflet.{css,js} + app.js + images/

Usage:
    python build_offline.py [PROJECT_DIR] [OUTPUT_FILE]
"""
import base64
import re
import sys
from pathlib import Path


STORAGE_POLYFILL = """
/* file:// protocol polyfill: some browsers restrict Web Storage on file:// */
(function(){
  function memStore(){ var m={}; return {
    getItem:function(k){ return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null; },
    setItem:function(k,v){ m[k]=String(v); },
    removeItem:function(k){ delete m[k]; },
    clear:function(){ m={}; },
    key:function(i){ return Object.keys(m)[i]||null; },
    get length(){ return Object.keys(m).length; }
  }; }
  ['sessionStorage','localStorage'].forEach(function(name){
    try { window[name].setItem('__t__','1'); window[name].removeItem('__t__'); }
    catch(e){
      try { Object.defineProperty(window, name, { value: memStore(), configurable: true }); }
      catch(e2){ try { window[name] = memStore(); } catch(e3){} }
    }
  });
})();
"""


def escape_script(code: str) -> str:
    """Prevent embedded </script> sequences from breaking inline <script> tags."""
    return re.sub(r"</script", r"<\/script", code, flags=re.IGNORECASE)


def inline_local_css(html: str, root: Path) -> str:
    pattern = re.compile(
        r'<link\s+[^>]*rel=["\']stylesheet["\'][^>]*href=["\'](\./)?([^"\']+\.css)["\'][^>]*/?>',
        re.IGNORECASE,
    )

    def repl(m):
        rel = m.group(2)
        if rel.startswith(("http://", "https://", "//")):
            return m.group(0)
        p = (root / rel).resolve()
        if not p.exists():
            print(f"[!] Local stylesheet not found, keeping tag: {rel}")
            return m.group(0)
        css = p.read_text(encoding="utf-8")
        print(f"  inlined CSS: {rel} ({len(css)/1024:.1f}KB)")
        return f"<style>\n/* === {rel} (inlined by build_offline.py) === */\n{css}\n</style>"

    return pattern.sub(repl, html)


def replace_images(text: str, data_uri_map: dict[str, str]) -> str:
    for rel, uri in data_uri_map.items():
        for variant in (rel, f"./{rel}"):
            text = text.replace(f"'{variant}'", f"'{uri}'")
            text = text.replace(f'"{variant}"', f'"{uri}"')
            text = text.replace(f"({variant})", f"({uri})")
    return text


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
    out = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else root / f"{root.name}-offline.html"

    html_in = root / "index.html"
    if not html_in.exists():
        sys.exit(f"[!] Missing index.html in {root}")

    decoupled = (root / "data.js").exists() and (root / "engine.js").exists()
    legacy = (root / "app.js").exists()
    if not decoupled and not legacy:
        sys.exit(f"[!] Missing data.js + engine.js (or legacy app.js) in {root}")

    html = html_in.read_text(encoding="utf-8")
    # Strip PWA manifest link in offline single-file HTML to avoid file:// CORS warnings
    html = re.sub(r'<link\s+[^>]*rel=["\']manifest["\'][^>]*/?>\s*', "", html, flags=re.IGNORECASE)

    # 1. Inline local CSS (e.g. vendor/leaflet.css)
    html = inline_local_css(html, root)

    # 2. Gather JS sources to scan for referenced images
    js_files = ["data.js", "engine.js"] if decoupled else ["app.js"]
    js_texts = {name: (root / name).read_text(encoding="utf-8") for name in js_files}
    combined_scan = html + "\n" + "\n".join(js_texts.values())

    leaflet_defaults = {"images/layers.png", "images/layers-2x.png", "images/marker-icon.png"}
    img_paths = sorted(
        set(
            re.findall(
                r"(?:images|assets)/[A-Za-z0-9_\-./]+\.(?:jpg|jpeg|png|webp|gif|svg)",
                combined_scan,
            )
        )
        - leaflet_defaults
    )
    print(f"[*] Mode: {'decoupled (data.js + engine.js)' if decoupled else 'legacy (app.js)'}")
    print(f"[*] Referenced images: {len(img_paths)}")

    # 3. Encode each referenced local image as data URI
    data_uri_map = {}
    for rel in img_paths:
        p = (root / rel).resolve()
        if not p.exists():
            print(f"[!] Missing image: {rel} (skipping)")
            continue
        raw = p.read_bytes()
        b64 = base64.b64encode(raw).decode("ascii")
        ext = p.suffix.lower().lstrip(".")
        mime = "jpeg" if ext == "jpg" else ("svg+xml" if ext == "svg" else ext)
        data_uri_map[rel] = f"data:image/{mime};base64,{b64}"
        print(f"  {rel}: {len(raw)/1024:.1f}KB -> base64 {len(b64)/1024:.1f}KB")

    html = replace_images(html, data_uri_map)
    for name in list(js_texts.keys()):
        js_texts[name] = escape_script(replace_images(js_texts[name], data_uri_map))

    # 4. Inline all local <script src="..."> tags in order; inject storage polyfill once
    polyfill_injected = False
    script_re = re.compile(
        r'<script\s+[^>]*src=["\'](\./)?([^"\']+\.js)["\'][^>]*></script>',
        re.IGNORECASE,
    )

    def repl_script(m):
        nonlocal polyfill_injected
        rel = m.group(2)
        if rel.startswith(("http://", "https://", "//")):
            return m.group(0)
        if rel in js_texts:
            prefix = ""
            if not polyfill_injected:
                prefix = STORAGE_POLYFILL + "\n"
                polyfill_injected = True
            code = js_texts[rel]
            print(f"  inlined JS:  {rel} ({len(code)/1024:.1f}KB)")
            return f"<script>\n/* === {rel} (inlined by build_offline.py) === */\n{prefix}{code}\n</script>"
        p = (root / rel).resolve()
        if not p.exists():
            print(f"[!] Local script not found, keeping tag: {rel}")
            return m.group(0)
        code = escape_script(p.read_text(encoding="utf-8"))
        print(f"  inlined JS:  {rel} ({len(code)/1024:.1f}KB)")
        return f"<script>\n/* === {rel} (inlined by build_offline.py) === */\n{code}\n</script>"

    new_html = script_re.sub(repl_script, html)
    if not polyfill_injected:
        sys.exit("[!] No entry script (data.js / engine.js / app.js) was found in index.html")

    out.write_text(new_html, encoding="utf-8")
    size_mb = out.stat().st_size / 1024 / 1024
    print(f"[OK] Output: {out}")
    print(f"[OK] Size:   {size_mb:.2f} MB")
    if size_mb > 5.0:
        print("[WARN] File exceeds 5MB; run optimize_images.py for smooth WeChat sharing.")


if __name__ == "__main__":
    main()
