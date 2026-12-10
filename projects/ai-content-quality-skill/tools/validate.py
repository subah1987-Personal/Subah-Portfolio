#!/usr/bin/env python3
"""Structural checks for the content-design-audit project. No dependencies.

Usage:
    python3 tools/validate.py            check everything
    python3 tools/validate.py --write    also regenerate references/rule-index.md

Checks: plugin.json and content-rules.json parse; SKILL.md frontmatter meets
the Agent Skills limits; rule fields, IDs and cross-references are valid; the
rule index matches the rule file; every rule or safeguard ID cited in Markdown
exists; and relative Markdown links resolve.

It does not check whether the Skill behaves well. See evaluation/ for that.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "content-design-audit"
SKILL = PLUGIN / "skills" / "content-design-audit"
RULES = SKILL / "references" / "content-rules.json"
INDEX = SKILL / "references" / "rule-index.md"
SAFEGUARDS = SKILL / "references" / "responsible-ai-guidelines.md"

REQUIRED = ["id", "name", "category", "origin", "strength", "default_severity", "description",
            "applies_to", "evaluation_criteria", "exceptions", "examples", "sources"]
ID_RE = re.compile(r"\b(?:MS-[A-Z]{2,3}-\d{2}|UX-[A-Z]{3}-\d{2}|HS-\d{2}|SG-\d{2})\b")
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
errors = []

def err(msg): errors.append(msg)

def build_index(data):
    lines = ["# Rule index", "",
             "Generated from content-rules.json by tools/validate.py --write. Don't edit by hand.", "",
             "Read the full entry in content-rules.json before citing a rule.", "",
             "Strength: G = guideline, C = context-dependent, P = preference. Severity: Cr = critical, Ma = major, Mi = minor.", ""]
    origin_titles = {"microsoft": "Microsoft-derived (MS)", "house-style": "House style (HS)", "ux-practice": "UX content practice (UX)"}
    for origin, title in origin_titles.items():
        lines += [f"## {title}", "", "| ID | Rule | Strength | Severity | Applies to |", "| --- | --- | --- | --- | --- |"]
        for r in data["rules"]:
            if r["origin"] != origin: continue
            applies = "all" if len(r["applies_to"]) == len(data["fields"]["applies_to"]) else ", ".join(r["applies_to"])
            lines.append(f"| {r['id']} | {r['name']} | {r['strength'][0].upper()} | "
                         f"{ {'critical':'Cr','major':'Ma','minor':'Mi'}[r['default_severity']] } | {applies} |")
        lines.append("")
    return "\n".join(lines)

def main():
    write = "--write" in sys.argv
    try:
        manifest = json.loads((PLUGIN / ".claude-plugin" / "plugin.json").read_text())
        if manifest.get("name") != "content-design-audit": err("plugin.json: name should be content-design-audit")
    except Exception as e:
        err(f"plugin.json: {e}")

    text = (SKILL / "SKILL.md").read_text()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        err("SKILL.md: missing YAML frontmatter")
    else:
        fm = dict(line.split(":", 1) for line in m.group(1).splitlines() if ":" in line)
        name, desc = fm.get("name", "").strip(), fm.get("description", "").strip()
        if not re.fullmatch(r"[a-z0-9-]{1,64}", name) or "claude" in name or "anthropic" in name:
            err(f"SKILL.md: invalid name {name!r}")
        if name != SKILL.name: err("SKILL.md: name doesn't match folder name")
        if not desc or len(desc) > 1024 or "<" in desc: err(f"SKILL.md: description invalid ({len(desc)} chars)")
    body_lines = len(text.splitlines())
    if body_lines > 500: err(f"SKILL.md: {body_lines} lines, over the recommended 500")

    data = json.loads(RULES.read_text())
    ids = [r.get("id") for r in data["rules"]]
    if len(ids) != len(set(ids)): err("content-rules.json: duplicate IDs")
    allowed = {k: set(v) for k, v in data["fields"].items() if isinstance(v, dict)}
    components = set(data["fields"]["applies_to"])
    for r in data["rules"]:
        rid = r.get("id", "?")
        for f in REQUIRED:
            if f not in r or r[f] in ("", [], None): err(f"{rid}: missing {f}")
        for f in ("origin", "strength", "default_severity"):
            if r.get(f) not in allowed[f]: err(f"{rid}: invalid {f} {r.get(f)!r}")
        if not ID_RE.fullmatch(rid): err(f"{rid}: ID doesn't match the naming pattern")
        prefix = {"microsoft": "MS-", "house-style": "HS-", "ux-practice": "UX-"}[r["origin"]]
        if not rid.startswith(prefix): err(f"{rid}: prefix doesn't match origin {r['origin']}")
        for c in r.get("applies_to", []):
            if c not in components: err(f"{rid}: unknown component {c}")
        for ex in ("positive", "negative"):
            if not r.get("examples", {}).get(ex): err(f"{rid}: missing {ex} example")
        for s in r.get("sources", []):
            url = s.get("url")
            if r["origin"] == "microsoft" and not (url or "").startswith("https://learn.microsoft.com/en-us/style-guide/"):
                err(f"{rid}: Microsoft rule needs a learn.microsoft.com style guide source")
        if r["origin"] == "microsoft" and not any((s.get("url") or "").startswith("https://learn.microsoft.com/") for s in r["sources"]):
            err(f"{rid}: no Microsoft source")
        for k in ("related_rules", "conflicts_with"):
            for x in r.get(k, []):
                if x not in ids: err(f"{rid}: {k} references unknown {x}")

    safeguard_ids = set(re.findall(r"\|\s*(SG-\d{2})\s*\|", SAFEGUARDS.read_text()))
    if safeguard_ids != {f"SG-{i:02d}" for i in range(1, 11)}: err(f"safeguards: expected SG-01 to SG-10, found {sorted(safeguard_ids)}")
    valid_ids = set(ids) | safeguard_ids

    index = build_index(data)
    if write:
        INDEX.write_text(index + "\n")
    elif not INDEX.exists() or INDEX.read_text().strip() != index.strip():
        err("rule-index.md is out of date. Run: python3 tools/validate.py --write")

    for md in sorted(ROOT.rglob("*.md")):
        if "history" in md.parts: continue
        content = md.read_text()
        for cited in sorted(set(ID_RE.findall(content))):
            if cited not in valid_ids: err(f"{md.relative_to(ROOT)}: cites unknown ID {cited}")
        for target in LINK_RE.findall(content):
            if re.match(r"^(https?:|mailto:|#)", target): continue
            path = (md.parent / target.split("#")[0]).resolve()
            if not path.exists(): err(f"{md.relative_to(ROOT)}: broken link {target}")

    counts = {}
    for r in data["rules"]: counts[r["origin"]] = counts.get(r["origin"], 0) + 1
    print(f"Rules: {len(ids)} ({', '.join(f'{k} {v}' for k, v in counts.items())}). Safeguards: {len(safeguard_ids)}.")
    if errors:
        print(f"{len(errors)} problem(s):")
        for e in errors: print(" -", e)
        sys.exit(1)
    print("All structural checks passed.")

if __name__ == "__main__":
    main()
