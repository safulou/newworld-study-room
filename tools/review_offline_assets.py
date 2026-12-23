"""newworld-study-room · 離線資源成本。唯讀執行原有離線工具，只輸出統計數值。"""
import argparse
import datetime as dt
import json
import math
from pathlib import Path
import subprocess
import sys

PROJECT = "newworld-study-room"
TITLE = "離線資源成本"
TIP = "檢查離線資源路徑，再處理占用空間最大的檔案。"
SOURCE = Path(__file__).with_name("offline_assets.py")


def measure(r):
    return {
        "預快取檔案": len(r['檔案位元組']),
        "總位元組": r['總位元組'],
        "最大單檔占比_pct": round(100*max(r['檔案位元組'].values(),default=0)/max(r['總位元組'],1),2),
        "離線不可用": len(r['缺少'])+len(r['非本地']),
    }


def read_source(arguments):
    result = subprocess.run([sys.executable, "-I", "-B", str(SOURCE), *arguments],
                            capture_output=True, timeout=90)
    if result.returncode:
        raise ValueError("資料檢查未通過，請先依原工具說明核對輸入")
    return json.loads(result.stdout)


def write_new(path, content):
    if path.is_symlink() or path.exists():
        raise ValueError("請選擇未使用的輸出檔名")
    with path.open("x", encoding="utf-8", newline="\n") as handle:
        handle.write(content)


def compare(path, metrics):
    if not path.is_file() or path.stat().st_size > 1024 * 1024:
        raise ValueError
    old = json.loads(path.read_text(encoding="utf-8-sig"))
    if old["project"] != PROJECT or old["schema"] != 1 or old["metrics"].keys() != metrics.keys():
        raise ValueError
    result = {}
    for name, value in metrics.items():
        before = old["metrics"][name]
        if type(before) not in (int, float) or not math.isfinite(before):
            raise ValueError
        diff = value - before
        result[name] = {"baseline": before, "difference": diff,
                        "change_pct": None if not before else round(diff / abs(before) * 100, 2)}
    return result


def quality(metrics, limits):
    rules = []
    for expression in limits:
        name, separator, limit = expression.rpartition("=")
        if not separator or name not in metrics or not math.isfinite(float(limit)):
            raise ValueError
        rules.append({"metric": name, "maximum": float(limit), "exceeded": metrics[name] > float(limit)})
    return rules


def page(report):
    from html import escape
    cells = []
    for key, value in report["metrics"].items():
        previous = report.get("comparison", {}).get(key)
        delta = "—" if previous is None else f'{previous["difference"]:+g}'
        cells.append(f"<tr><th>{escape(key)}</th><td>{value}</td><td>{delta}</td></tr>")
    checks = "".join(
        f"<li>{escape(c['metric'])} ≤ {c['maximum']:g} · {'超出上限' if c['exceeded'] else '通過'}</li>"
        for c in report["limits"]
    )
    return f"""<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'">
<title>{escape(PROJECT)} · {escape(TITLE)}</title>
<style>body{{margin:6vh auto;max-width:42rem;padding:1rem;color:#153444;font:1rem/1.6 system-ui}}
table{{width:100%;border-collapse:collapse}}th,td{{padding:.6rem;border-bottom:1px solid #cfdbdf}}
th{{text-align:left}}td{{text-align:right;font-variant-numeric:tabular-nums}}h1{{color:#075f56}}
small{{overflow-wrap:anywhere}}thead{{background:#e2f5ef}}</style>
<main><small>{escape(PROJECT)} · {escape(report['utc'])}</small><h1>{escape(TITLE)}</h1>
<table><thead><tr><th>指標</th><td>本次</td><td>與基準差額</td></tr></thead>
<tbody>{''.join(cells)}</tbody></table><h2>檢查條件</h2>
<ul>{checks or '<li>未設定上限</li>'}</ul><p>{escape(TIP)}</p></main></html>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog="用 -- 分隔下游參數。原工具為 offline_assets.py。")
    parser.add_argument("--save", type=Path, help="將本次統計另存成新 JSON，不含原始資料")
    parser.add_argument("--against", type=Path, help="與同專案上一份統計比較，請用相同篩選條件")
    parser.add_argument("--max", dest="limits", action="append", default=[], metavar="指標=上限", help="可重複，超出時結束碼 1。例如 離線不可用=0")
    parser.add_argument("--html", type=Path, help="輸出可離線開啟的 HTML 檢查報告")
    parser.add_argument("source_args", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    source = args.source_args
    if source[:1] == ["--"]:
        source = source[1:]
    if sys.stdout.encoding and hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        if args.save and args.save.suffix.lower() != '.json':
            raise ValueError
        metrics = measure(read_source(source))
        if not all(type(x) in (int, float) and math.isfinite(x) for x in metrics.values()):
            raise ValueError
        report = {"schema": 1, "project": PROJECT, "title": TITLE,
                  "utc": dt.datetime.now(dt.timezone.utc).isoformat(), "metrics": metrics, "tip": TIP}
        status = 0
        if args.against:
            report["comparison"] = compare(args.against, metrics)
        report["limits"] = quality(metrics, args.limits)
        status = int(any(c["exceeded"] for c in report["limits"]))
        if args.html:
            if args.html.suffix.lower() != ".html" or (args.save and args.save.exists()):
                raise ValueError
            write_new(args.html, page(report))
        output = json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False)
        if args.save:
            write_new(args.save, output + "\n")
        print(output)
        return status
    except (ValueError, TypeError, OSError, ArithmeticError, LookupError, AttributeError,
            RecursionError, subprocess.SubprocessError) as exc:
        parser.error(f"請檢查來源與輸出路徑、參數及檔案格式 ({type(exc).__name__})")


if __name__ == "__main__":
    raise SystemExit(main())
