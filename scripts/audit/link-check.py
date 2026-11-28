# -*- coding: utf-8 -*-
"""内部链接检查：扫描 dist 下所有页面的站内链接，验证目标是否存在。

用法（在仓库根目录）：
    pnpm build
    python scripts/audit/link-check.py
"""
import re
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
from collections import defaultdict
from pathlib import Path

DIST = Path("dist")
if not DIST.exists():
    sys.exit("找不到 dist/，请先运行 pnpm build")

html_files = list(DIST.rglob("*.html"))
link_re = re.compile(r'href="(/[^"#?]*)(#[^"]*)?"')
refs: dict[str, set[str]] = defaultdict(set)

for f in html_files:
    text = f.read_text(encoding="utf-8", errors="ignore")
    for m in link_re.finditer(text):
        refs[m.group(1)].add(str(f.relative_to(DIST)))


def exists(path: str) -> bool:
    if path in ("", "/"):
        return (DIST / "index.html").exists()
    p = DIST / path.lstrip("/")
    return p.exists() or (p / "index.html").exists() or p.with_suffix(".html").exists()


broken = [(p, sorted(pages)[:2]) for p, pages in sorted(refs.items()) if not exists(p)]

print(f"页面数: {len(html_files)}")
print(f"被引用的内部路径: {len(refs)}")
print(f"失效链接: {len(broken)}")
for path, pages in broken[:20]:
    print(f"  {path}  ← {pages}")

sys.exit(1 if broken else 0)