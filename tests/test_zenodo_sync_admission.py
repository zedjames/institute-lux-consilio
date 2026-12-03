"""Regression tests for publication admission; all network operations mocked."""
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch, call
import os

spec = importlib.util.spec_from_file_location("admission", Path(__file__).resolve().parents[1] / "scripts" / "submit_publication_pr.py")
admission = importlib.util.module_from_spec(spec)
spec.loader.exec_module(admission)
REPO = "zedjames/institute-lux-consilio"

class AdmissionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(self.tmp.name)

    def test_pending_is_lane_and_repository_specific(self):
        def pr(ref, repo=REPO):
            return {"head":{"ref":ref,"repo":{"full_name":repo}},"html_url":ref}
        pages = [[pr("auto-publications/pdf-mirror/1-1"),
                  pr("auto-publications/zenodo/2-1", "other/repo")],
                 [pr("auto-publications/zenodo/3-1"),pr("manual")]]
        with patch.object(admission, "run", return_value=json.dumps(pages)):
            self.assertEqual(admission.pending(REPO, "zenodo"), ["auto-publications/zenodo/3-1"])

    def exercise(self, staged=1, tracked=0, pending=None, preview=False,
                 base="base", head="base", untracked="", partial=False, lane="zenodo"):
        if partial:
            Path(".zenodo-sync-failures").write_text("quarantined family\n")
        def command(*args):
            if args[:2] == ("git", "ls-files"): return untracked
            if args[:2] == ("git", "rev-parse"): return head if args[2]=="HEAD" else base
            if args[:3] == ("gh","pr","create"): return "https://github.com/example/pull/1"
            return ""
        def process(args, **kwargs):
            code = staged if "--cached" in args and "--quiet" in args else tracked if "--quiet" in args else 0
            return subprocess.CompletedProcess(args, code)
        with patch.object(admission, "run", side_effect=command) as cmd, \
             patch.object(admission.subprocess, "run", side_effect=process), \
             patch.object(admission, "pending", return_value=pending or []) as lookup:
            admission.submit(lane, REPO, "123", "2", preview)
        return cmd.call_args_list, lookup.call_count

    def test_no_change_no_network(self):
        calls, lookups = self.exercise(staged=0)
        self.assertEqual(lookups, 0)
        self.assertEqual(calls,[call("git","ls-files","--others","--exclude-standard")])

    def test_preview_does_not_create_or_push(self):
        calls, lookups = self.exercise(preview=True)
        self.assertEqual(lookups,0)
        self.assertEqual(calls,[call("git","ls-files","--others","--exclude-standard")])

    def test_pending_candidate_is_not_overwritten(self):
        calls, lookups = self.exercise(pending=["existing"])
        self.assertEqual(lookups,1)
        self.assertEqual(calls,[call("git","ls-files","--others","--exclude-standard")])

    def test_new_candidate_never_pushes_main_or_force(self):
        for lane in admission.LANES:
            calls, _ = self.exercise(lane=lane)
            pushes = [c.args for c in calls if c.args[:2]==("git","push")]
            self.assertEqual(pushes,[("git","push","origin",f"HEAD:refs/heads/auto-publications/{lane}/123-2")])
            pr = next(c.args for c in calls if c.args[:3]==("gh","pr","create"))
            self.assertEqual(pr[pr.index("--base")+1],"main")
            self.assertEqual(pr[pr.index("--head")+1],f"auto-publications/{lane}/123-2")
            self.assertFalse(any("merge" in c.args[:3] for c in calls))

    def test_main_advance_rejects_candidate(self):
        with self.assertRaisesRegex(RuntimeError,"Main advanced"):
            self.exercise(base="new-main")

    def test_unstaged_tracked_or_generated_files_reject(self):
        with self.assertRaisesRegex(RuntimeError,"Unstaged tracked"):
            self.exercise(tracked=1)
        with self.assertRaisesRegex(RuntimeError,"Unstaged generated"):
            self.exercise(untracked="publication-new.html")

    def test_quarantine_is_visible_in_pr(self):
        calls,_=self.exercise(partial=True,untracked=".zenodo-sync-failures")
        pr=next(c.args for c in calls if c.args[:3]==("gh","pr","create"))
        self.assertIn("Partial source update",pr[pr.index("--body")+1])

    def test_real_git_candidate_keeps_main_unchanged(self):
        git = admission.run
        git("git", "init", "--bare", "remote.git")
        git("git", "init", "-b", "main", "work")
        os.chdir("work")
        git("git", "config", "user.name", "Test")
        git("git", "config", "user.email", "test@example.invalid")
        git("git", "remote", "add", "origin", "../remote.git")
        Path("catalog.json").write_text("old")
        git("git", "add", "catalog.json")
        git("git", "commit", "-m", "Initial")
        original = git("git", "rev-parse", "HEAD")
        git("git", "push", "origin", "main")
        Path("catalog.json").write_text("new")
        git("git", "add", "catalog.json")
        def command(*args):
            if args[0] == "gh":
                return "[]" if args[1] == "api" else "https://example.invalid/pull/1"
            return git(*args)
        with patch.object(admission, "run", side_effect=command):
            admission.submit("zenodo", REPO, "123", "1")
        self.assertEqual(git("git", "ls-remote", "origin", "refs/heads/main").split()[0], original)
        candidate = git("git", "ls-remote", "origin", "refs/heads/auto-publications/zenodo/123-1").split()[0]
        self.assertNotEqual(candidate, original)
        self.assertEqual(git("git", "show", f"{candidate}:catalog.json"), "new")

    def test_invalid_run_identifier_rejected(self):
        with self.assertRaises(ValueError):
            admission.submit("zenodo",REPO,"../main","1")

if __name__ == "__main__":
    unittest.main()
