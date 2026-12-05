"""Inline CSS, JS, and item photos into one portable HTML file."""
import base64
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).parent
html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")

for image in sorted((ROOT / "assets").glob("*.jpg")):
    mime = mimetypes.guess_type(image.name)[0] or "image/jpeg"
    data = base64.b64encode(image.read_bytes()).decode("ascii")
    js = js.replace(f"assets/{image.name}", f"data:{mime};base64,{data}")

html = html.replace('<link rel="stylesheet" href="./styles.css" />', f"<style>\n{css}\n</style>")
html = html.replace('<script src="./app.js"></script>', f"<script>\n{js}\n</script>")
html = html.replace(
    "<title>FoundIt — บอร์ดรายงานสิ่งของ</title>",
    "<title>FoundIt — Interactive Board Prototype</title>",
)

out = ROOT / "FoundIt Board.html"
out.write_text(html, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size / 1024:.0f} KB)")
