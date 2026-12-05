"""Offline checks of public staging eligibility and relative references."""
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from stage_public_site import eligible, safe_path, target_for, audit_links

class PublicSiteStagingTest(unittest.TestCase):
    def test_review_candidate_rules(self):
        for p in ("index.html", ".nojekyll", "CNAME", "robots.txt", "assets/js/ch-observatory-model.mjs",
                  "research/catalog.json", "support/stewardship/2026-baseline/index.html",
                  "exhibits/projection-and-governance/lesson-01/guided-context.txt",
                  "papers/health-formally-defined-paper-v.pdf"):
            self.assertTrue(eligible(p), p)
        for p in ("../secret.html", "/index.html", "assets/.env", "assets/private/key.pem",
                  ".github/workflows/deploy.yml", "docs/index.html", "scripts/model.js",
                  "tests/fixture.html", "preview-secret.html", "README.md", "assets/../docs/a.txt",
                  "research/internal-notes.md", "node_modules/a.js"):
            self.assertFalse(eligible(p), p)
    def test_same_origin_routes(self):
        names = {"index.html", "assets/js/a.mjs", "research/atlas/index.html"}
        self.assertEqual(target_for("/research/atlas/#data", "https://instituteluxconsilio.org/index.html", names), "research/atlas/index.html")
        self.assertEqual(target_for("/assets/js/a.mjs?v=2", "https://instituteluxconsilio.org/research/atlas/index.html", names), "assets/js/a.mjs")
        self.assertIsNone(target_for("https://zenodo.org/records/1", "https://instituteluxconsilio.org/", names))
        self.assertIsNone(target_for("#local", "https://instituteluxconsilio.org/", names))
    def test_missing_assets_and_base_href(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "support").mkdir()
            (root / "assets").mkdir()
            (root / "support/index.html").write_text('<base href="/"><a href="index.html">Home</a><script src="assets/a.mjs"></script>')
            (root / "index.html").write_text("<h1>Public</h1>")
            (root / "assets/a.mjs").write_text("import {b} from './b.mjs';")
            names = {"support/index.html","index.html","assets/a.mjs"}
            self.assertEqual(audit_links(root, names), [("assets/a.mjs", "./b.mjs", "assets/b.mjs")])
            (root / "assets/b.mjs").write_text("export const b=1;")
            self.assertEqual(audit_links(root,names | {"assets/b.mjs"}), [])

if __name__ == "__main__":
    unittest.main()
