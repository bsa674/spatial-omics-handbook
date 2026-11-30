"""Turns research/software-census.md into the data behind the software atlas (chapter 40)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "examples" / "output"
lines = (ROOT / "research" / "software-census.md").read_text(encoding="utf-8").splitlines()
cells = lambda line: [c.strip() for c in line.strip().strip("|").split("|")]

tools, windows, task, in_census = [], {}, None, False
for line in lines:
    if line.startswith("## "):
        in_census = line.startswith("## Census tables")
        section = line
    elif line.startswith("### ") and in_census:
        task = re.sub(r"\s*\(\d+\)$", "", line[4:]).strip()
    elif line.startswith("|") and not line.startswith(("|---", "| Tool", "| #")):
        c = cells(line)
        if section.startswith("## Most widely used") and len(c) == 6:
            windows[c[1]] = c[5]
        elif in_census and len(c) == 8:
            name, language, purpose, url, licence, paper, usage, upkeep = c
            doi = re.search(r"10\.\d{4,9}/[^\s;,()\[\]]+", paper)
            status = next((s for s in ("dormant", "slowing", "active") if upkeep.endswith(s)), "not checked")
            url = re.search(r"https?://\S+", url)
            paper_status = "preprint" if "[preprint]" in paper else ("paper" if doi and "[verified]" in paper else "unconfirmed")
            tools.append({"n": name, "t": task, "l": language, "p": purpose, "u": url.group(0) if url else "",
                          "c": licence or "not found", "d": doi.group(0).rstrip(".") if doi else "",
                          "s": paper_status, "m": status})
for t in tools:
    t["w"] = next((v for k, v in windows.items() if k.split(" /")[0] == t["n"].split(" /")[0]), "")

OUT.mkdir(exist_ok=True)
(OUT / "software-data.js").write_text("window.SOFTWARE=" + json.dumps(tools, ensure_ascii=False) + ";", encoding="utf-8")
count = lambda key, value: sum(t[key] == value for t in tools)
print(f"{len(tools)} rows, {len({t['t'] for t in tools})} tasks, {sum(bool(t['w']) for t in tools)} with a Windows note")
print("papers:", {k: count("s", k) for k in ("paper", "preprint", "unconfirmed")})
print("upkeep:", {k: count("m", k) for k in ("active", "slowing", "dormant", "not checked")})
