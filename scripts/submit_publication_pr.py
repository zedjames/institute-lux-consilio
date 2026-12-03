#!/usr/bin/env python3
"""Submit a validated, staged publication candidate without writing to main."""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path

LANES = {
    "zenodo": "Sync latest published scholarly paper versions from Zenodo",
    "pdf-mirror": "Mirror author-verified scholarly PDFs",
}

def run(*args):
    return subprocess.check_output(args, text=True).strip()

def pending(repo, lane):
    pages = json.loads(run("gh", "api", "--paginate", "--slurp",
        f"repos/{repo}/pulls?state=open&base=main&per_page=100"))
    prefix = f"auto-publications/{lane}/"
    return [p["html_url"] for page in pages for p in page
            if p["head"]["repo"] and p["head"]["repo"]["full_name"] == repo
            and p["head"]["ref"].startswith(prefix)]

def submit(lane, repo, run_id, attempt, preview=False):
    if lane not in LANES or not re.fullmatch(r"[0-9]+", run_id) or not re.fullmatch(r"[0-9]+", attempt):
        raise ValueError("Invalid publication lane or run identifier")
    staged = subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode
    if staged not in (0, 1):
        raise RuntimeError("Cannot inspect staged changes")
    if subprocess.run(["git", "diff", "--quiet"]).returncode != 0:
        raise RuntimeError("Unstaged tracked changes: candidate is incomplete")
    unexpected = set(run("git", "ls-files", "--others", "--exclude-standard").splitlines()) - {".zenodo-sync-failures"}
    if unexpected:
        raise RuntimeError("Unstaged generated files: " + ", ".join(sorted(unexpected)))
    if staged == 0:
        print("No publication changes to submit.")
        return
    if preview:
        print("Preview only; no branch or pull request created.")
        subprocess.run(["git", "diff", "--cached", "--stat"], check=True)
        return
    existing = pending(repo, lane)
    if existing:
        print("Existing publication candidate awaits review: " + ", ".join(existing))
        return
    # Regenerate on a new base rather than rebasing generated metadata.
    run("git", "fetch", "origin", "main")
    if run("git", "rev-parse", "HEAD") != run("git", "rev-parse", "FETCH_HEAD"):
        raise RuntimeError("Main advanced during generation; rerun against current main")
    branch = f"auto-publications/{lane}/{run_id}-{attempt}"
    run("git", "-c", "user.name=ilc-publication-bot", "-c",
        "user.email=contact@instituteluxconsilio.org", "commit", "-m", LANES[lane])
    # A fresh, run-scoped ref; never force-push, overwrite a reviewed candidate,
    # or push directly to the production branch.
    run("git", "push", "origin", f"HEAD:refs/heads/{branch}")
    report = Path(".zenodo-sync-failures")
    partial = lane == "zenodo" and report.is_file() and report.stat().st_size > 0
    body = (
        "Automated scholarly publication candidate. Source bytes and generated "
        "site data were checked before submission. Merge only after the required "
        "archive checks pass and the publication diff is reviewed.\n\n"
        f"Source workflow: https://github.com/{repo}/actions/runs/{run_id}\n"
        "This workflow never merges or bypasses branch protection."
    )
    if partial:
        body += "\n\n**Partial source update:** one or more Zenodo families were quarantined. Review the source workflow failure report; skipped papers were not updated."
    print(run("gh", "pr", "create", "--repo", repo, "--base", "main", "--head", branch,
              "--title", LANES[lane], "--body", body))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lane", choices=LANES)
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()
    submit(args.lane, os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_RUN_ID"],
           os.environ["GITHUB_RUN_ATTEMPT"], args.preview)

if __name__ == "__main__":
    main()
