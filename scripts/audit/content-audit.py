# -*- coding: utf-8 -*-
"""内容组织检查：分类归属、标签重复、系列顺序、描述完整度、空壳文章。

用法（在仓库根目录）：
    python scripts/audit/content-audit.py
"""
import re
from collections import Counter, defaultdict
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

from pathlib import Path

POSTS = Path("src/content/posts")
ALLOWED_CATEGORIES = {"机械", "嵌入式", "具身智能", "笔记"}


def parse(p: Path):
    text = p.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", text, re.S)
    if not m:
        return None
    head, body = m.group(1), m.group(2)
    data = {}
    for line in head.splitlines():
        mm = re.match(r"^([a-zA-Z_]+):\s*(.*)$", line.strip())
        if mm:
            data[mm.group(1)] = mm.group(2).strip()
    return data, body


rows = []
for p in sorted(POSTS.glob("*.md")):
    parsed = parse(p)
    if not parsed:
        print(f"!! 缺少 frontmatter: {p.name}")
        continue
    d, body = parsed
    tags = [t.strip().strip('"') for t in re.findall(r"[^,\[\]]+", d.get("tags", "").strip("[]")) if t.strip()]
    rows.append(
        {
            "file": p.name,
            "title": d.get("title", "").strip('"'),
            "desc": d.get("description", "").strip('"'),
            "cat": d.get("category", "").strip('"'),
            "series": d.get("series", "").strip('"'),
            "order": d.get("seriesOrder", ""),
            "tags": tags,
            "body": body.strip(),
        }
    )

print(f"文章数: {len(rows)}\n")

cats = Counter(r["cat"] for r in rows)
print("【分类】", dict(cats))
bad = [(r["file"], r["cat"]) for r in rows if r["cat"] not in ALLOWED_CATEGORIES]
print("  越界分类:", bad or "无")

all_tags = Counter(t for r in rows for t in r["tags"])
norm = defaultdict(set)
for t in all_tags:
    norm[re.sub(r"\s+", "", t).lower()].add(t)
dup = {k: v for k, v in norm.items() if len(v) > 1}
print(f"\n【标签】{len(all_tags)} 种 | 近似重复: {dup or '无'} | 无标签文章: {[r['file'] for r in rows if not r['tags']] or '无'}")

no_desc = [r["file"] for r in rows if not r["desc"]]
print(f"\n【描述】缺失: {no_desc or '无'}")

series = defaultdict(list)
for r in rows:
    if r["series"]:
        series[r["series"]].append(r)
print("\n【系列】")
for name, items in series.items():
    orders = sorted(int(i["order"]) if i["order"].isdigit() else -1 for i in items)
    dup_o = [o for o, n in Counter(orders).items() if n > 1]
    gaps = [i for i in range(1, len(orders) + 1) if i not in orders]
    print(f"  {name}: {len(items)} 篇 | orders={orders} | 重复={dup_o or '无'} | 缺口={gaps or '无'}")

stubs = [r["file"] for r in rows if "内容暂时先留空" in r["body"] or len(r["body"]) < 80]
print(f"\n【内容单薄】{len(stubs)} 篇: {stubs or '无'}")

titles = Counter(r["title"] for r in rows)
print("【重复标题】", [t for t, n in titles.items() if n > 1] or "无")