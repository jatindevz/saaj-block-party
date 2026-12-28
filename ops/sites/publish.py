"""Local release gate for one private GitHub repository. No stored credentials."""
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from io import BytesIO
import hashlib, json, os, re, shutil, stat, subprocess, sys, time, zipfile

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site" / ".sites-checkout"
LIVE = "https://saaj-block-party.shivam-3127.chatgpt.site"
REPO = "jatindevz/saaj-block-party"
WORKFLOW = 472027874
STATE = ROOT / "published.json"
CANDIDATE = ROOT / "candidate.json"
GH = shutil.which("gh") or str(Path.home() / ".local/bin/gh")
os.umask(0o077)


def require(test, message):
    if not test:
        raise SystemExit(message)


def save(file, value):
    tmp = file.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, indent=2) + "\n")
    tmp.replace(file)


def api(route, body=None, binary=False):
    args = [GH, "api", "--hostname", "github.com", f"repos/{REPO}/{route}"]
    if body is not None:
        args += ["--method", "POST", "--input", "-"]
    data = subprocess.run(args, input=None if body is None else json.dumps(body).encode(),
                          stdout=subprocess.PIPE, timeout=150, check=True).stdout
    return data if binary else json.loads(data)


def latest():
    sha = api("git/ref/heads/main")["object"]["sha"]
    require(re.fullmatch("[a-f0-9]{40}", sha), "Invalid revision")
    return sha


def find_run(sha):
    query = f"actions/workflows/{WORKFLOW}/runs?branch=main&head_sha={sha}&per_page=20"
    candidates = [r for r in api(query)["workflow_runs"]
                  if r["event"] in ("push", "workflow_dispatch") and r["head_sha"] == sha
                  and r["workflow_id"] == WORKFLOW and r["head_branch"] == "main"
                  and (r.get("head_repository") or {}).get("id") == 1515613330
                  and r["path"] == ".github/workflows/storefront.yml"]
    return max(candidates, key=lambda r:r["run_number"], default=None)


def approved(sha):
    require(latest() == sha, "Superseded by a newer main commit. Skip this release.")
    run = find_run(sha)
    require(run and run["status"] == "completed" and run["conclusion"] == "success",
            "Current main has not passed Storefront release.")
    return run


def check():
    sha = latest()
    if STATE.exists() and json.loads(STATE.read_text())["revision"] == sha:
        print("CURRENT", sha)
        return
    run = find_run(sha)
    if not run or run["status"] != "completed":
        print("WAITING", sha)
    elif run["conclusion"] != "success":
        print("BLOCKED", sha, run["html_url"], run["conclusion"])
    else:
        print("READY", sha, run["html_url"])


def unpack(blob, target, source=False):
    with zipfile.ZipFile(BytesIO(blob)) as archive:
        require(sum(i.file_size for i in archive.infolist()) < 250_000_000, "Oversized archive")
        for info in archive.infolist():
            path = PurePosixPath(info.filename)
            require(not path.is_absolute() and ".." not in path.parts and "\\" not in info.filename, "Unsafe path")
            if info.is_dir():
                continue
            parts = path.parts[1:] if source else path.parts
            require(parts and all(part.lower() != ".git" for part in parts), "Unexpected embedded Git data")
            mode = info.external_attr >> 16
            require(stat.S_IFMT(mode) in (0, stat.S_IFREG), "Non-regular archive member")
            if source:
                if parts[0] == ".openai":
                    continue
                require(parts[0] not in {"dist", "node_modules", ".sites-runtime", ".wrangler", ".next"}
                        and not parts[-1].startswith((".env", ".dev.vars")), "Unexpected local or secret file")
            else:
                require(parts[0] in ("client", "server"), "Unexpected build directory")
            output = target.joinpath(*parts)
            output.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(info) as stream, output.open("xb") as out:
                shutil.copyfileobj(stream, out)
            if source and mode & 0o111:
                output.chmod(0o700)


def fetch(sha, temp):
    run = approved(sha)
    name = f"saaj-{sha}-{run['run_attempt']}"
    artifacts = api(f"actions/runs/{run['id']}/artifacts")["artifacts"]
    artifacts = [a for a in artifacts if a["name"] == name and not a["expired"]]
    require(len(artifacts) == 1, "Missing or expired build. Rerun Storefront release on main.")
    item = artifacts[0]
    blob = api(f"actions/artifacts/{item['id']}/zip", binary=True)
    require("sha256:" + hashlib.sha256(blob).hexdigest() == item["digest"], "Build checksum mismatch")
    unpack(blob, temp / "dist")
    require(json.loads((temp/"dist/client/saaj-release.json").read_text()) == {"revision":sha},
            "Build does not identify the requested revision")
    unpack(api(f"zipball/{sha}", binary=True), temp, source=True)
    for filename in ["app/page.tsx", "package.json", "drizzle/0000_store.sql", "dist/server/index.js",
                     "dist/client/main.js", "dist/client/hotspots.js", "dist/server/wrangler.json"]:
        require((temp/filename).is_file(), f"Missing {filename}")
    for file in (temp / "public").rglob("*"):
        if file.is_file():
            require(file.read_bytes() == (temp/"dist/client"/file.relative_to(temp/"public")).read_bytes(),
                    "Public assets differ between code and build")
    return {"revision":sha, "run":run["id"], "attempt":run["run_attempt"], "artifact":item["id"]}


def stage(sha, dry=False):
    require(SITE.is_dir() and not SITE.is_symlink(), "Open the dedicated Sites checkout first")
    manifest = SITE / ".openai/hosting.json"
    project = (ROOT / "project-id").read_text().strip()
    require(project and json.loads(manifest.read_text()) == {"project_id":project,"d1":"DB"},
            "Site configuration has changed. Review the binding before publishing.")
    clean = subprocess.check_output(["git","-C",str(SITE),"status","--porcelain"])
    require(not clean, "Dedicated release checkout has uncommitted files. Preserve them and reopen a clean checkout.")
    with TemporaryDirectory(dir=ROOT) as tmp:
        tree = Path(tmp)
        record = fetch(sha,tree)
        for migration in (SITE/"drizzle").glob("*.sql"):
            require((tree/"drizzle"/migration.name).read_bytes()==migration.read_bytes(), "Existing migration changed")
        require(approved(sha)["id"] == record["run"], "Superseded workflow run")
        if not dry:
            # Only replace files in this dedicated checkout. Keep Sites identity and Git metadata.
            for entry in SITE.iterdir():
                if entry.name in {".git", ".openai", ".sites-runtime"}:
                    continue
                if entry.is_symlink() or entry.is_file():
                    entry.unlink()
                else:
                    shutil.rmtree(entry)
            for entry in tree.iterdir():
                entry.rename(SITE / entry.name)
            out = SITE/"dist/.openai"
            out.mkdir()
            shutil.copy2(manifest, out/"hosting.json")
            shutil.copytree(SITE/"drizzle", out/"drizzle")
            save(CANDIDATE, record)
        print("VERIFIED" if dry else "STAGED",json.dumps(record))


def gate(sha):
    candidate = json.loads(CANDIDATE.read_text())
    run = approved(sha)
    require((candidate["revision"],candidate["run"],candidate["attempt"]) == (sha,run["id"],run["run_attempt"]),
            "Newer workflow run detected. Do not publish the stale build.")
    require(json.loads((SITE/"dist/client/saaj-release.json").read_text())["revision"] == sha,
            "Mismatched staging directory")
    print("APPROVED",sha)


def done(sha, site_commit, deployment):
    candidate = json.loads(CANDIDATE.read_text())
    require(candidate["revision"] == sha and re.fullmatch("[a-f0-9]{40}",site_commit)
            and re.fullmatch("appgdep_[a-zA-Z0-9_]+",deployment), "Invalid deployment receipt")
    head = subprocess.check_output(["git","-C",str(SITE),"rev-parse","HEAD"],text=True).strip()
    require(site_commit == head, "Sites source does not match the deployed version")
    # Check a cache-busted release marker, not just the home page HTTP status.
    for attempt in range(12):
        response = subprocess.run(
            ["curl","-fsS","--max-time","12",f"{LIVE}/saaj-release.json?revision={sha}&attempt={attempt}"],
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        try:
            if response.returncode == 0 and json.loads(response.stdout) == {"revision":sha}:
                break
        except (ValueError,UnicodeError):
            pass
        time.sleep(5)
    else:
        raise SystemExit("Published version not yet visible at the live URL. Recheck the receipt before retrying.")
    save(STATE,dict(candidate, site_commit=site_commit, site_deployment=deployment))
    # GitHub's production history is independent of the upload credential and never receives it.
    history = api(f"deployments?environment=production&sha={sha}")
    if history:
        deployment_id = history[0]["id"]
    else:
        deployment_id = api("deployments",{"ref":sha,"auto_merge":False,"required_contexts":[],
            "environment":"production","production_environment":True,"description":"Saaj storefront on ChatGPT Sites"})["id"]
    api(f"deployments/{deployment_id}/statuses",{"state":"success","environment_url":LIVE,
        "description":"Published and verified by the local Sites publisher",
        "log_url":f"https://github.com/{REPO}/actions/runs/{candidate['run']}","auto_inactive":True})
    print("PUBLISHED",sha,LIVE)


if __name__=="__main__":
    action,*args=sys.argv[1:]
    if action=="check": check()
    elif action in ("stage","test"): stage(*args,dry=action=="test")
    elif action=="gate":gate(*args)
    elif action=="done":done(*args)
    else:raise SystemExit("Use check, test, stage, gate or done.")
