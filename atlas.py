#!/usr/bin/env python3
"""Eval Atlas. A submission is independent of the list of published revisions."""
import argparse
import hashlib
import base64
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "collection.json"
SCRIPTS = ["research.js", "projects.js", "chapters.js", "art.js", "experiments.js", "app.js"]
DEMO = {"mmmu", "vbench", "theval"}
PAIR = ("topic", "title", "summary", "finding")
FIELDS = {"name", "year", "author", "paperTitle", "tags", "cover", "video", "page", "assets",
          "links", "stats", "axes", "scenes", "paperUrl", "codeUrl", "projectUrl", *PAIR}
FORMATS = {".html", ".js", ".css", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg", ".mp4",
           ".gif", ".webm", ".woff", ".woff2", ".vtt", ".json", ".mp3", ".wav", ".pdf", ".ico"}

def require(test, message):
    if not test:
        raise ValueError(message)

def slug(value):
    require(isinstance(value, str) and re.fullmatch(r"[a-z][a-z0-9-]{0,63}", value)
            and value not in DEMO | {"home", "research", "papers", "constructor"},
            "Choose a unique lowercase paper ID, e.g. motion-bench. Reserved ID or invalid name: " + str(value))
    return value

def git(*args):
    p = subprocess.run(["git", *args], cwd=ROOT, capture_output=True)
    require(p.returncode == 0, p.stderr.decode(errors="replace").strip() or "Git command failed")
    return p.stdout

def read_json(raw):
    def pairs(items):
        out = {}
        for k, v in items:
            require(k not in out, "Duplicate JSON field: " + k)
            out[k] = v
        return out
    return json.loads(raw, object_pairs_hook=pairs)

def manifest():
    data = read_json(MANIFEST.read_bytes())
    require(isinstance(data, dict), "collection.json must be an object")
    for key, revision in data.items():
        slug(key)
        require(isinstance(revision, str) and re.fullmatch("[a-f0-9]{40}|[a-f0-9]{64}", revision),
                "Invalid commit for " + key)
    return data

def text(value):
    return isinstance(value, str) and bool(value.strip())

def paper(key, revision=None):
    prefix = "papers/" + slug(key) + "/"
    def obtain(name):
        path = prefix + name
        if revision:
            entry = git("ls-tree", revision, "--", path)
            require(entry.startswith((b"100644 blob ", b"100755 blob ")), "Missing or non-regular file at selected commit: " + path)
            return git("show", "--no-textconv", revision + ":" + path)
        file = ROOT / path
        require(file.is_file() and file.resolve() == file, "Missing file or symlink: " + path)
        return file.read_bytes()

    record = read_json(obtain("paper.json"))
    require(isinstance(record, dict), key + ": expected a JSON object")
    require(not (set(record) - FIELDS), key + ": unknown fields: " + ", ".join(sorted(set(record) - FIELDS)))
    for field in ("name", "topic", "title", "summary"):
        require(field in record, key + ": missing " + field)
    for field in ("name", "paperTitle", "author"):
        if field in record:
            require(text(record[field]), key + ": invalid " + field)
    for field in PAIR:
        if field not in record:
            continue
        x = record[field]
        require(text(x) or (isinstance(x, list) and len(x) == 2 and all(text(s) for s in x)),
                key + ": use text or [Chinese, English] for " + field)
    require(type(record.get("year")) is int and 1900 <= record["year"] <= 2100, key + ": year must be a number")
    tags = record.get("tags", [])
    require(isinstance(tags, list) and all(text(tag) for tag in tags), key + ": tags must be a list of strings")
    for field, width in (("links", 3), ("stats", 3), ("axes", 4), ("scenes", 5)):
        rows = record.get(field, [])
        require(isinstance(rows, list), key + ": expected list for " + field)
        prev = -1
        for item in rows:
            require(isinstance(item, list) and len(item) == width, key + ": wrong row length for " + field)
            labels = item
            if field == "scenes":
                start, *labels = item
                require("video" in record and type(start) in (float, int) and 0 <= start < 86400 and start > prev,
                        key + ": chapter times must increase and refer to a local video")
                prev = start
            require(all(text(v) for v in labels), key + ": invalid label for " + field)

    files = {}
    def asset(name, allowed=FORMATS):
        require(text(name) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_./-]*", name) and
                all(part and not part.startswith(".") for part in name.split("/")) and
                PurePosixPath(name).suffix.lower() in allowed and name.lower() != "paper.json",
                key + ": unsafe path or unsupported file: " + str(name))
        require(name.casefold() not in {s.casefold() for s in files if s != name}, "Case-insensitive name collision")
        if name not in files:
            files[name] = obtain(name)
        return prefix + name

    links = []
    for field, zh, en in (("paperUrl", "论文", "Paper"), ("projectUrl", "项目主页", "Project page"), ("codeUrl", "代码", "Code")):
        if field in record:
            links.append([zh, en, record.pop(field)])
    links += record.get("links", [])
    for row in links:
        url = row[2]
        require(text(url) and not re.search(r'[\s"<>\\]', url), key + ": invalid link")
        parsed = urlsplit(url)
        require(parsed.scheme == "https" and parsed.hostname and parsed.username is None, key + ": links must use https")
    if "cover" in record:
        record["cover"] = asset(record["cover"], {".png", ".jpeg", ".jpg", ".avif", ".webp"})
    if "video" in record:
        record["video"] = asset(record["video"], {".mp4", ".webm"})
    if "page" in record:
        require(record["page"] == "index.html", key + ": custom page must be index.html")
        links.insert(0, ["项目主页", "Project page", asset(record.pop("page"), {".html"})])
    extra = record.pop("assets", [])
    require(isinstance(extra, list), key + ": assets must be an explicit list")
    for name in extra:
        asset(name)
    record["links"] = links
    record["id"] = key
    record.setdefault("paperTitle", record["title"] if isinstance(record["title"], str) else record["title"][1])
    return record, {prefix + k: v for k, v in files.items()}

def collect(chosen, draft=None):
    rows, assets = [], {}
    for key in dict.fromkeys(([draft] if draft else []) + list(chosen)):
        record, files = paper(key, None if key == draft else chosen[key])
        if key == draft:
            record["private"] = True
        rows.append(record)
        assets.update(files)
    return rows, assets

def bundle(code, kind):
    exe = os.environ.get("ESBUILD") or shutil.which("esbuild")
    require(exe, "Release needs esbuild on PATH or ESBUILD pointing to its binary. Preview only needs Python.")
    cmd = [exe, "--minify", "--target=es2020", "--charset=utf8", "--legal-comments=none", "--loader=" + kind]
    if kind == "js":
        cmd.append("--format=iife")
    return subprocess.run(cmd, input=code, text=True, check=True, capture_output=True).stdout.strip()

def build(chosen, draft=None, release=False):
    rows, files = collect(chosen, draft)
    def read(name):
        return (ROOT / name).read_text(encoding="utf-8")
    html, css = read("index.html"), read("style.css")
    scripts = [read(name) for name in SCRIPTS]
    # Author data is plain JSON. It is not evaluated by the build tool.
    if rows:
        scripts[0] += "\nteamWorks.unshift(..." + json.dumps(rows, ensure_ascii=False).replace("<", r"\u003c") + ");"
    js = "\n;\n".join(scripts)
    if release:
        js, css = bundle(js, "js"), bundle(css, "css")
    js = re.sub(r"</script", lambda _: r"<\/script", js, flags=re.I)
    for name in SCRIPTS:
        tag = '<script defer src="./' + name + '"></script>'
        require(tag in html, "Update script list for " + name)
        html = html.replace(tag, "")
    mark = base64.b64encode((ROOT / "mark.svg").read_bytes()).decode()
    html = html.replace("./mark.svg", "data:image/svg+xml;base64," + mark)
    html = html.replace('<link rel="stylesheet" href="./style.css">', "<style>" + css + "</style>")
    html = html.replace("</body>", "<script>" + js + "</script></body>")
    files["index.html"] = html.encode()
    for name in DEMO:
        for ext in ("jpg", "mp4"):
            f = name + "." + ext
            files[f] = (ROOT / f).read_bytes()
    # Always use a fresh output directory. Old drafts cannot survive a new build.
    destination = ROOT / ("dist" if release else "_preview")
    require(not destination.is_symlink(), "Output directory cannot be a symlink")
    tracking = ROOT / (".atlas-" + destination.name + ".json")
    require(not tracking.is_symlink(), "Unsafe output metadata path")
    if destination.exists():
        require(tracking.is_file() and destination.is_dir(), "Move the existing " + destination.name + " aside before building")
        old = read_json(tracking.read_bytes())
        for f in destination.rglob("*"):
            require(not f.is_symlink(), "Symlink found in generated output")
            if not f.is_dir():
                require(f.is_file() and old.get(f.relative_to(destination).as_posix()) == hashlib.sha256(f.read_bytes()).hexdigest(),
                        "Output has manual changes. Move it aside before building: " + str(f))
    with tempfile.TemporaryDirectory(prefix=".atlas-", dir=ROOT) as scratch:
        new = Path(scratch) / "site"
        for path, data in sorted(files.items()):
            target = new / path
            target.parent.mkdir(exist_ok=True, parents=True)
            target.write_bytes(data)
        if destination.exists():
            destination.rename(Path(scratch) / "old")
        new.rename(destination)
        tracking.write_text(json.dumps({p: hashlib.sha256(data).hexdigest() for p, data in files.items()}), encoding="utf-8")
    print("Selected projects:", ", ".join(r["id"] for r in rows) or "(none)")
    print("Open", (destination / "index.html").as_uri() + ("#/" + draft if draft else ""))
    print("Generated", len(files), "files. Nothing was pushed to GitHub.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["check", "preview", "insert", "list", "release"])
    parser.add_argument("id", nargs="?", help="folder name under papers/")
    args = parser.parse_args()
    chosen = manifest()
    key = slug(args.id) if args.id else None
    if args.action in ("check", "insert"):
        require(key, "Enter one paper ID")
    if args.action == "check":
        record, assets = paper(key)
        print("OK:", record["name"], *sorted(assets), sep="\n")
    elif args.action == "preview":
        build(chosen, key)
    elif args.action == "insert":
        revision = git("rev-parse", "--verify", "HEAD").decode().strip()
        original = paper(key)
        require(original == paper(key, revision), "Commit the paper and its assets before inserting it.")
        chosen[key] = revision
        tmp = ROOT / "collection.json.tmp"
        require(not MANIFEST.is_symlink() and not tmp.exists() and not tmp.is_symlink(), "Unexpected manifest path")
        tmp.write_text(json.dumps(chosen, indent=2) + "\n", encoding="utf-8")
        tmp.replace(MANIFEST)
        print(key, "selected at", revision[:12], "in collection.json. No deployment was made.")
    elif args.action == "list":
        for name, ref in chosen.items():
            print(name, ref[:12])
        print("Selected:", len(chosen))
    else:
        require(not key, "release takes no paper ID")
        build(chosen, release=True)

if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit("Atlas: " + str(exc))
