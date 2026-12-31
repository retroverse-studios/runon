"""Makes src/core/words.json from the cartridge's own runes and words, in ../runon-2600, and words/pairs.txt and words/verses.txt here: python3 tools/words.py"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, "..", "runon-2600", "tools"))
import runes, web_data

data = web_data.everything(); row, pairs = None, {}
for line in open(os.path.join(ROOT, "words/pairs.txt")):
    line = line.strip()
    if not line or line.startswith("#"): continue
    if line.startswith("["): row = line.strip("[]"); continue
    name, thing, sort = [t.strip() for t in line.split("|")]
    assert re.match(r"(that|with) ", sort) and thing[0].isupper() and " that " not in thing, line
    pairs[row, name] = (thing, sort)
assert len(pairs) == len(data["runes"]) == 69
for (row, _), bag in zip(runes.ROWS, data["bags"]):
    for r in data["runes"][bag["first"]:bag["first"] + bag["count"]]: r["thing"], r["sort"] = pairs.pop((row, r["name"]))
assert not pairs, pairs
verses, title = {}, None
for line in open(os.path.join(ROOT, "words/verses.txt")):
    line = line.strip()
    if not line or line.startswith("#"): continue
    if line.startswith("["): title = line.strip("[]").split(" ", 1); continue
    name, text = line.split(" | "); verses.setdefault((title[0], name), []).append({"tongue": title[1], "lines": text.split(" / ")})
for (row, _), bag in zip(runes.ROWS, data["bags"]):
    for r in data["runes"][bag["first"]:bag["first"] + bag["count"]]: r["verses"] = verses.pop((row, r["name"]), [])
assert not verses, verses
json.dump(data, open(os.path.join(ROOT, "src/core/words.json"), "w"), ensure_ascii=False, indent=0); print("69 runes")
