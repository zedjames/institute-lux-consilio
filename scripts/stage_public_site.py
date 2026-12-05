#!/usr/bin/env python3
"""Inventory or stage the intentionally public ILC website.

Candidate mode is for disclosure review only. Production mode requires an
explicit reviewed list of exact relative paths. Neither mode deploys anything.
All bytes come from regular tracked files in the current source checkout.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://instituteluxconsilio.org/"
HOSTS = {"instituteluxconsilio.org", "www.instituteluxconsilio.org"}
PUBLIC_TOP = {"research", "concordia", "support", "exhibits", "papers"}
ROOT_FILES = {"CNAME", ".nojekyll", "robots.txt", "sitemap.xml", "favicon.ico",
              "BingSiteAuth.xml", "ads.txt", "llms.txt"}
ASSET_EXT = {".css", ".js", ".mjs", ".json", ".png", ".jpg", ".jpeg", ".webp",
             ".gif", ".svg", ".ico", ".avif", ".woff", ".woff2", ".ttf",
             ".otf", ".mp4", ".webm", ".ogg", ".mp3", ".pdf", ".txt", ".wasm"}
DATA_EXT = {".json", ".pdf", ".txt", ".csv", ".svg", ".png", ".webp", ".jpg",
            ".jpeg", ".gif", ".js", ".mjs", ".css", ".woff", ".woff2"}
NEVER_TOP = {".git", ".github", "scripts", "tests", "docs", "node_modules"}
CRITICAL = {
    "index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml",
    "research.html", "publications.html", "research-ch-scattering-observatory.html",
    "when-gravitational-interaction-becomes-scattering.html",
    "assets/js/ch-observatory-model.mjs", "assets/js/ch-observatory.mjs",
    "assets/js/ch-scattering.mjs", "assets/js/guided-encounter.mjs",
    "assets/js/site.js", "assets/data/research.js",
    "research-health-formally-defined.html", "research-health-formally-defined-zh.html",
    "support/stewardship/2026-baseline/index.html", "concordia/index.html",
    "exhibits/projection-and-governance/index.html",
}

def tracked(root: Path) -> dict[str, str]:
    raw = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=root)
    result = {}
    for line in raw.split(b"\0"):
        if not line:
            continue
        head, name = line.split(b"\t", 1)
        mode, _, stage = head.decode("ascii").split()
        path = name.decode("utf-8", "strict")
        if stage != "0" or path in result:
            raise ValueError("Unmerged or duplicate tracked path: " + path)
        result[path] = mode
    return result

def safe_path(name: str) -> bool:
    if not isinstance(name, str) or not name or "\\" in name or "\0" in name:
        return False
    p = PurePosixPath(name)
    return (not p.is_absolute() and p.as_posix() == name and
            all(part not in (".", "..") for part in p.parts) and
            p.parts[0] not in NEVER_TOP and
            (name == ".nojekyll" or not any(part.startswith(".") for part in p.parts)))

def eligible(name: str) -> bool:
    if not safe_path(name):
        return False
    p = PurePosixPath(name)
    if len(p.parts) == 1:
        return (name in ROOT_FILES or
                (p.suffix.lower() == ".html" and not name.startswith("preview-")) or
                bool(re.fullmatch(r"google[0-9A-Za-z]+\.html", name)))
    if p.parts[0] == "assets":
        return p.suffix.lower() in ASSET_EXT
    if p.parts[0] in PUBLIC_TOP:
        return (p.suffix.lower() == ".html" or p.suffix.lower() in DATA_EXT)
    return False

def checked_source(root: Path, name: str, modes: dict[str,str]) -> Path:
    if not eligible(name) or modes.get(name) not in {"100644", "100755"}:
        raise ValueError("Not an eligible regular tracked public file: " + name)
    f = root / name
    if f.is_symlink() or not f.is_file() or not f.resolve().is_relative_to(root.resolve()):
        raise ValueError("Unsafe/missing source file: " + name)
    if any(part.is_symlink() for part in f.parents if part != root and part.is_relative_to(root)):
        raise ValueError("Symlink in source path: " + name)
    return f

def digest(f: Path) -> str:
    with f.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.base = None
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "base":
            self.base = values.get("href")
            return
        for key in ("href", "src", "poster", "action"):
            if values.get(key):
                self.refs.append(values[key])
        if tag == "object" and values.get("data"):
            self.refs.append(values["data"])
        if values.get("srcset") and not values["srcset"].lstrip().startswith("data:"):
            self.refs.extend(x.strip().split()[0] for x in values["srcset"].split(",") if x.strip())
    handle_startendtag = handle_starttag

def target_for(url: str, base: str, files: set[str]) -> str | None:
    if not url or url.startswith("#"):
        return None
    try:
        u = urlsplit(urljoin(base, url))
    except ValueError:
        return None
    if u.scheme not in {"http", "https"} or u.hostname not in HOSTS:
        return None
    p = unquote(u.path).lstrip("/")
    if not p or p.endswith("/"):
        return p + "index.html"
    if p in files:
        return p
    if p + "/index.html" in files:
        return p + "/index.html"
    return p

def audit_links(root: Path, names: set[str]) -> list[dict]:
    issues = []
    for name in sorted(names):
        p = root / name
        suffix = p.suffix.lower()
        if suffix not in {".html", ".css", ".mjs", ".js"}:
            continue
        source = p.read_text(encoding="utf-8")
        url = BASE + name
        refs = []
        if suffix == ".html":
            parser = Links()
            parser.feed(source)
            refs = parser.refs
            if parser.base:
                url = urljoin(url, parser.base)
        elif suffix == ".css":
            refs = [m.group(2).strip() for m in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)", source, re.S)]
            refs += [m.group(1) for m in re.finditer(r"@import\s+['\"]([^'\"]+)['\"]", source)]
        else:
            refs = [m.group(1) for m in re.finditer(r"(?:from\s*|import\s*)['\"](\.{1,2}/[^'\"]+)['\"]", source)]
        for ref in refs:
            target = target_for(ref, url, names)
            if target and target not in names:
                issues.append({"source": name, "reference": ref, "missing": target})
    return sorted({(x["source"], x["reference"], x["missing"]) for x in issues})

def sitemap_paths(root: Path) -> set[str]:
    tree = ET.parse(root / "sitemap.xml")
    result = set()
    for loc in tree.findall(".//{*}loc"):
        u = urlsplit(loc.text or "")
        if u.scheme != "https" or u.hostname != "instituteluxconsilio.org":
            raise ValueError("Unexpected sitemap origin: " + str(loc.text))
        p = unquote(u.path).lstrip("/")
        result.add(p + "index.html" if not p or p.endswith("/") else p)
    return result

def main():
    p = argparse.ArgumentParser()
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument("--candidate", action="store_true")
    mode.add_argument("--approved", type=Path)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--report", type=Path, required=True)
    args = p.parse_args()
    root = ROOT.resolve()
    output = args.output.resolve()
    if output.is_relative_to(root) or output == root or output.exists():
        raise ValueError("Output must be a new directory outside the checkout")
    modes = tracked(root)
    candidates = {name for name, mode in modes.items() if eligible(name) and mode in {"100644", "100755"}}
    if args.candidate:
        names = candidates
    else:
        approved = json.loads(args.approved.read_text(encoding="utf-8"))
        if approved.get("schema") != "ilc-public-deployment-paths/v1":
            raise ValueError("Invalid approved file-list schema")
        entries = approved["paths"]
        if not isinstance(entries, list) or any(not isinstance(n, str) for n in entries):
            raise ValueError("Expected a list of exact approved paths")
        names = set(entries)
        if len(names) != len(entries) or names - candidates:
            raise ValueError("Duplicate or unapproved/missing tracked paths: " + repr(sorted(names-candidates)))
    required = sitemap_paths(root) | CRITICAL
    if required - names:
        raise ValueError("Missing required public files: " + repr(sorted(required-names)))
    inventory = []
    output.mkdir(parents=True)
    for name in sorted(names):
        f = checked_source(root, name, modes)
        dest = output / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, dest)
        inventory.append({"path": name, "bytes": dest.stat().st_size, "sha256": digest(dest)})
    # Always stage a no-Jekyll marker. It is deployment metadata, not source.
    if ".nojekyll" not in names:
        (output / ".nojekyll").touch()
    issues = audit_links(output, names)
    report = {
        "schema": "ilc-public-deployment-audit/v1",
        "mode": "candidate" if args.candidate else "approved",
        "sourceRevision": subprocess.check_output(["git","rev-parse","HEAD"], cwd=root, text=True).strip(),
        "included": inventory,
        "eligibleNotSelected": sorted(candidates-names),
        "excludedTrackedCount": len(modes)-len(names),
        "missingLocalReferences": [dict(zip(("source","reference","missing"),x)) for x in issues],
        "totalBytes": sum(x["bytes"] for x in inventory),
        "sitemapRoutes": len(sitemap_paths(root)),
    }
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    print("ILC public staging:", len(inventory), "files;", report["totalBytes"], "bytes;",
          report["sitemapRoutes"], "sitemap routes;", len(issues), "unresolved local references")
    for x in inventory:
        print("PUBLIC_CANDIDATE", x["path"])
    for x in issues:
        print("LOCAL_REFERENCE_REVIEW", *x, sep="\t")
    if not args.candidate and issues:
        raise ValueError("Approved deployment contains unresolved static local references")
    if not args.candidate and candidates-names:
        print("Eligible but unapproved paths remain excluded; review before adding to public manifest.")

if __name__ == "__main__":
    main()
