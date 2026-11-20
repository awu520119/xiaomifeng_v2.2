#!/usr/bin/env python3
"""导出可双击打开的单文件原型查看器。

用法：python3 scripts/export_single_file.py . [--output share/prototype-viewer.html] [--force]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import os
import tempfile
from collections import Counter
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from offline_html import inline_page_assets
from page_ops import iter_leaf_nodes, load_nav  # type: ignore
from sync_project import sync


def read(path: Path) -> str:
    if not path.is_file():
        raise FileNotFoundError(f"缺少必需文件：{path}")
    return path.read_text(encoding="utf-8")


def inline_tag(html: str, tag: str, source: str, content: str) -> str:
    if tag == "style":
        pattern = rf'<link rel="stylesheet" href="{re.escape(source)}"\s*/?>'
        replacement = f"<style>\n{content}\n</style>"
    else:
        pattern = rf'<script src="{re.escape(source)}"></script>'
        replacement = f"<script>\n{content}\n</script>"
    html, count = re.subn(pattern, lambda _: replacement, html, count=1)
    if count != 1:
        raise ValueError(f"入口页未找到资源引用：{source}")
    return html


def safe_json(value: object) -> str:
    # 防止内嵌 HTML 中的 </script> 提前结束承载数据的 script 标签。
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


INLINE_BLOCK = re.compile(r'<(?P<tag>script|style)\b(?![^>]*\bsrc\s*=)[^>]*>(?P<body>.*?)</(?P=tag)\s*>', re.I | re.S)
SHARED_BLOCK_MIN_BYTES = 16 * 1024


def pack_pages(pages: dict[str, dict[str, str]]) -> tuple[dict, list[str], dict[str, int]]:
    """去重所有页面中重复的大型内联脚本和样式，并逐页无损还原 srcdoc。"""
    blocks_by_page: dict[str, list[tuple[re.Match[str], tuple[str, str]]]] = {}
    counts: Counter[tuple[str, str]] = Counter()
    bodies: dict[tuple[str, str], str] = {}
    for path, page in pages.items():
        blocks = []
        for match in INLINE_BLOCK.finditer(page['srcdoc']):
            body = match.group('body')
            if len(body.encode('utf-8')) < SHARED_BLOCK_MIN_BYTES:
                continue
            key = (match.group('tag').lower(), hashlib.sha256(body.encode('utf-8')).hexdigest())
            blocks.append((match, key))
            counts[key] += 1
            bodies[key] = body
        blocks_by_page[path] = blocks

    shared: list[str] = []
    indices: dict[tuple[str, str], int] = {}
    packed: dict[str, dict] = {}
    deduplicated_bytes = 0
    for path, page in pages.items():
        html = page['srcdoc']
        parts: list[str] = []
        references: list[int] = []
        cursor = 0
        for match, key in blocks_by_page[path]:
            if counts[key] < 2:
                continue
            body = bodies[key]
            if key not in indices:
                indices[key] = len(shared)
                shared.append(body)
            else:
                deduplicated_bytes += len(body.encode('utf-8'))
            parts.append(html[cursor:match.start('body')])
            references.append(indices[key])
            cursor = match.end('body')
        if not references:
            packed[path] = page
            continue
        parts.append(html[cursor:])
        restored = ''.join(part + (shared[references[index]] if index < len(references) else '') for index, part in enumerate(parts))
        assert restored == html
        packed[path] = {'parts': parts, 'shared': references}
    return packed, shared, {'blocks': len(shared), 'deduplicated_bytes': deduplicated_bytes}


from project_lock import locked_cli


@locked_cli
def main() -> int:
    parser = argparse.ArgumentParser(description="导出单个、可 file:// 离线打开的原型查看器 HTML")
    parser.add_argument("project_dir")
    parser.add_argument("--output", default="share/prototype-viewer.html")
    parser.add_argument("--force", action="store_true", help="允许覆盖已有输出文件")
    args = parser.parse_args()

    project = Path(args.project_dir).resolve()
    output = (project / args.output).resolve()
    if project not in output.parents:
        parser.error("--output 必须位于项目目录内")
    if output.exists() and not args.force:
        parser.error(f"输出已存在：{output}；确认覆盖请加 --force")

    sync(project)
    data = load_nav(project)
    pages: dict[str, dict[str, str]] = {}
    descs: dict[str, str] = {}

    for node in iter_leaf_nodes(data["tree"]):
        html_path = node.get("htmlPath")
        if html_path:
            page_html = read(project / html_path)
            pages[html_path] = {"srcdoc": inline_page_assets(page_html, project / html_path, project)}
        if node.get("mdPath"):
            descs[node["id"]] = read(project / "desc" / f"{node['id']}.html")

    packed_pages, shared_blocks, packing = pack_pages(pages)
    html = read(project / "index.html")
    html = inline_tag(html, "style", "assets/viewer.css", read(project / "assets/viewer.css"))
    html = inline_tag(html, "script", "nav.js", f"window.NAV_DATA = {safe_json(data)};")
    embedded = (
        "window.PROTOTYPE_EMBEDDED_PAGES = (() => { const shared = " + safe_json(shared_blocks) + ";\n"
        "const pages = " + safe_json(packed_pages) + ";\n"
        "for (const page of Object.values(pages)) if (page.parts) page.srcdoc = page.parts.map((part, index) => "
        "part + (index < page.shared.length ? shared[page.shared[index]] : '')).join('');\n"
        "return pages; })();\n"
        "window.PROTOTYPE_EMBEDDED_DESCS = " + safe_json(descs) + ";"
    )
    html = inline_tag(html, "script", "assets/viewer.js", f"{embedded}\n{read(project / 'assets/viewer.js')}")

    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as handle:
            temporary = Path(handle.name)
            handle.write(html)
        os.replace(temporary, output)
    finally:
        if temporary and temporary.exists():
            temporary.unlink()
    saved_mb = packing['deduplicated_bytes'] / 1024 / 1024
    print(f"✅ 已导出 {output.relative_to(project)}（{output.stat().st_size / 1024 / 1024:.2f} MB）")
    print(f"   共享 {packing['blocks']} 个大型内联块，去重 {saved_mb:.2f} MB；所有页面 srcdoc 已逐页校验无损还原。")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError) as error:
        print(f"❌ 导出失败：{error}", file=sys.stderr)
        raise SystemExit(1)
