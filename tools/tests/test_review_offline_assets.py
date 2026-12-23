"""Run this file with Python 3.10+ for an offline review CLI regression."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / 'review_offline_assets.py'
SAMPLE = None
OPTIONS = []


class ReviewTests(unittest.TestCase):
    def invoke(self, *args, code=0):
        run = subprocess.run(
            [sys.executable, "-I", "-B", str(SCRIPT), *map(str, args), "--", *self.source],
            cwd=self.folder, capture_output=True, timeout=120,
        )
        self.assertEqual(run.returncode, code, run.stderr[-300:])
        self.assertNotIn(b"Traceback", run.stderr)
        if code == 2:
            self.assertFalse(run.stdout)
            return
        return json.loads(run.stdout)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.source = OPTIONS
        if SAMPLE is not None:
            data = self.folder / "example.json"
            data.write_text(SAMPLE, encoding="utf-8")
            self.source = [str(data)]

    def test_snapshot_compare_and_limits(self):
        saved = self.folder / "stats.json"
        report = self.invoke("--save", saved)
        self.assertEqual(report["project"], 'newworld-study-room')
        self.assertEqual(report, json.loads(saved.read_bytes()))
        self.assertGreaterEqual(len(report["metrics"]), 3)
        self.assertTrue(all(type(v) in (int, float) for v in report["metrics"].values()))
        original = saved.read_bytes()
        self.invoke("--save", saved, code=2)
        self.assertEqual(original, saved.read_bytes())
        name, value = next(iter(report["metrics"].items()))
        report["metrics"][name] = value + 1
        saved.write_text(json.dumps(report), encoding="utf-8")
        page = self.folder / "report.html"
        result = self.invoke("--against", saved, "--html", page, "--max", f"{name}={value}")
        self.assertEqual(result["comparison"][name]["difference"], -1)
        self.assertFalse(result["limits"][0]["exceeded"])
        self.assertIn(report["title"], page.read_text(encoding="utf-8"))
        exceeded = self.invoke("--max", f"{name}={value-1}", code=1)
        self.assertTrue(exceeded["limits"][0]["exceeded"])
        report["project"] = "different"
        saved.write_text(json.dumps(report), encoding="utf-8")
        self.invoke("--against", saved, code=2)
        self.invoke("--max", f"{name}=nan", code=2)


if __name__ == "__main__":
    unittest.main()
