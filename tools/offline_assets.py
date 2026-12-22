"""檢查 PWA 預快取清單、圖示與檔案容量，列出離線時可能缺少的資源。

Python 3.10+，執行 python tools/offline_assets.py --help 查看用法。
"""

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def inspect(root, urls):
    entries, missing, outside = {}, [], []
    for url in sorted(set(urls)):
        u = urlsplit(url)
        if u.scheme or u.netloc or ".." in u.path.split("/") or "\\" in u.path:
            outside.append(url)
            continue
        key = u.path.removeprefix("./").lstrip("/") or "index.html"
        f = (root if key == "index.html" else root / "public") / key
        if f.is_file() and f.resolve().is_relative_to(root.resolve()):
            entries[key] = f.stat().st_size
        else:
            missing.append(key)
    return {
        "檔案位元組": entries,
        "總位元組": sum(entries.values()),
        "缺少": missing,
        "非本地": outside,
    }


def report(path):
    public = path / "public"
    manifest = json.loads((public / "manifest.json").read_text(encoding="utf-8-sig"))
    sw = (public / "sw.js").read_text(encoding="utf-8-sig")
    match = re.search(r"STATIC_ASSETS\s*=\s*(\[.*?\])", sw, re.S)
    if not match:
        raise ValueError("STATIC_ASSETS")
    return inspect(path, json.loads(match[1]) + [icon["src"] for icon in manifest["icons"]])


def self_test():
    import tempfile

    with tempfile.TemporaryDirectory() as d:
        p = Path(d)
        (p / "index.html").write_bytes(b"x")
        out = inspect(p, ["./", "./index.html", "x", "../etc"])
        assert out["總位元組"] == 1 and out["缺少"] == ["x"] and out["非本地"] == ["../etc"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", type=Path, help="預設來源 .")
    parser.add_argument("--self-test", action="store_true", help="只使用內建測試資料")
    args = parser.parse_args()
    if args.self_test:
        if not __debug__:
            parser.error("測試時請勿啟用 -O")
        self_test()
        print("OK")
        sys.exit(0)
    source = args.source or ROOT / "."
    try:
        output = json.dumps(report(source), ensure_ascii=False, indent=2, allow_nan=False)
    except (
        OSError,
        ValueError,
        TypeError,
        LookupError,
        AttributeError,
        SyntaxError,
        ArithmeticError,
    ) as exc:
        parser.error(f"請檢查來源檔、編碼與資料欄位 ({type(exc).__name__})")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    print(output)
