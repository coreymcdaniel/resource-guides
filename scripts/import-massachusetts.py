#!/usr/bin/env python3
"""One-time helper that turns the Massachusetts guide page into a data file.

Reads massachusetts-resources-guide/index.html (or another copy of that page)
and writes the listings exactly as the page states them. Category and need
tags are added from the mapping below, which follows the section each listing
is in and the words the listing itself uses.

Run: python3 scripts/import-massachusetts.py massachusetts-resources-guide/index.html out.json
Needs Python 3 and beautifulsoup4 (pip install beautifulsoup4).
"""
import json
import re
import sys
from bs4 import BeautifulSoup

SECTIONS = {
    "shelter": "Shelter & Outreach",
    "food": "Food & Day Services",
    "housing": "Housing & Utilities",
    "legal": "Legal Help",
    "health": "Health & Older Adults",
    "veterans": "Veterans & Families",
    "work": "Jobs, Computers & Travel",
}

# Needs follow the section, plus words in the listing itself.
SECTION_NEEDS = {
    "shelter": ["sleep"],
    "food": ["food"],
    "housing": ["bills"],
    "legal": [],
    "health": ["health"],
    "veterans": [],
    "work": ["job"],
}


def slug(text):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower().replace("’", "").replace("'", "")).strip("-")
    return s


def phones_of(p):
    out = []
    if p is None:
        return out
    label = ""
    for node in p.children:
        if getattr(node, "name", None) == "a":
            item = {"number": node.get_text(strip=True), "tel": node["href"][4:]}
            if label.strip():
                item["label"] = label.strip()
            out.append(item)
            label = ""
        elif getattr(node, "name", None) == "span":
            continue
        else:
            label += str(node)
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    soup = BeautifulSoup(open(src, encoding="utf-8").read(), "html.parser")
    listings = []
    for sec in soup.select("main section"):
        sid = sec.get("id")
        if sid not in SECTIONS:
            continue
        for a in sec.select("article"):
            ps = [c for c in a.find_all("p", recursive=False)]
            desc = [p for p in ps if not set(p.get("class", [])) & {"area", "hours", "location", "calls", "source"}]
            area = a.select_one(".area").get_text(" ", strip=True)
            name = a.find("h3").get_text(" ", strip=True)
            item = {
                "id": slug(name),
                "tab": "help",
                "name": name,
                "category": SECTIONS[sid],
                "area": area,
                "cities": a.get("data-area", "state").split(),
                "description": " ".join(p.get_text(" ", strip=True) for p in desc),
            }
            needs = list(SECTION_NEEDS[sid])
            text = (name + " " + item["description"] + " " + (a.get("data-keywords") or "")).lower()
            if sid == "shelter" and ("domestic" in text or "violence" in text):
                needs.append("safe")
            if sid == "veterans" and ("shelter" in text or "housing" in text or "homeless" in text):
                needs.append("sleep")
            if needs:
                item["needs"] = needs
            if a.select_one(".hours"):
                item["hours"] = a.select_one(".hours").get_text(" ", strip=True)
            if a.select_one(".location"):
                item["address"] = a.select_one(".location").get_text(" ", strip=True)
            ph = phones_of(a.select_one(".calls"))
            if ph:
                item["phones"] = ph
            srcs = [{"label": x.get_text(" ", strip=True), "url": x["href"]} for x in a.select(".source a")]
            if srcs:
                item["sources"] = srcs
            if a.get("data-keywords"):
                item["keywords"] = a["data-keywords"]
            listings.append(item)
    json.dump({"listings": listings}, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"Wrote {len(listings)} listings to {dst}")


if __name__ == "__main__":
    main()
