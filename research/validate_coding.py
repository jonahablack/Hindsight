"""Check coding files against research/codebook.json.

Usage: python3 research/validate_coding.py CODING.json [CODING.json ...]
A coding file is {"id": ..., "codebookVersion": ..., "variables": {name: entry}}.
Exit status 1 if any file has an error.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = json.load(open(os.path.join(HERE, "codebook.json")))
VARS = BOOK["variables"]
CONF = {"high", "medium", "low"}


def check_value(spec, v):
    t = spec["type"]
    if t in ("year", "integer"):
        return isinstance(v, int) and not isinstance(v, bool)
    if t == "binary":
        return v in (0, 1) and not isinstance(v, bool)
    if t == "ordinal":
        return isinstance(v, int) and not isinstance(v, bool) and spec["min"] <= v <= spec["max"]
    if t == "enum":
        return v in spec["values"]
    if t == "multi":
        return isinstance(v, list) and all(x in spec["values"] for x in v) and len(set(v)) == len(v)
    return False


def validate(path, n_sources=None):
    errs = []
    d = json.load(open(path))
    if d.get("codebookVersion") != BOOK["version"]:
        errs.append(f"codebookVersion {d.get('codebookVersion')!r} != {BOOK['version']!r}")
    got = d.get("variables", {})
    for name in VARS:
        if name not in got:
            errs.append(f"missing variable {name}")
    for name, e in got.items():
        if name not in VARS:
            errs.append(f"unknown variable {name}")
            continue
        if not isinstance(e, dict) or "value" not in e:
            errs.append(f"{name}: entry must be an object with 'value'")
            continue
        v = e["value"]
        if v is None:
            if not e.get("note"):
                errs.append(f"{name}: null value needs a note saying what was looked for")
            continue
        if not check_value(VARS[name], v):
            errs.append(f"{name}: value {v!r} not allowed for {VARS[name]}")
        if e.get("confidence") not in CONF:
            errs.append(f"{name}: confidence must be high, medium or low")
        srcs = e.get("sources")
        if not isinstance(srcs, list) or not srcs:
            errs.append(f"{name}: needs a non-empty sources list")
        elif n_sources is not None and any((not isinstance(s, int)) or s < 1 or s > n_sources for s in srcs):
            errs.append(f"{name}: source numbers {srcs} outside 1..{n_sources}")
        if VARS[name]["group"] != "timing" and not e.get("note"):
            errs.append(f"{name}: needs a note")
    # cross-variable consistency
    g = lambda k: (got.get(k) or {}).get("value")
    if g("oppositionPresent") == 0:
        if g("oppositionIntensity") not in (0, None):
            errs.append("oppositionPresent is 0 but oppositionIntensity > 0")
        if g("opponents"):
            errs.append("oppositionPresent is 0 but opponents listed")
        if g("oppositionOutcome") is not None:
            errs.append("oppositionPresent is 0 but oppositionOutcome set")
    if g("oppositionPresent") == 1 and g("oppositionIntensity") == 0:
        errs.append("oppositionPresent is 1 but oppositionIntensity is 0")
    if g("displacedTechnology") == 0 and g("incumbentPersisted") is not None:
        errs.append("displacedTechnology is 0 but incumbentPersisted set")
    years = [g(k) for k in ("takeOffYear", "accelerationYear", "stabilizationYear")]
    known = [y for y in years if y is not None]
    if known != sorted(known):
        errs.append(f"phase years out of order: {years}")
    if g("inventionYear") is not None and g("firstUseYear") is not None and g("firstUseYear") < g("inventionYear"):
        errs.append("firstUseYear before inventionYear")
    return errs


if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        n = None
        case = p.replace(".coding.json", ".json")
        if case != p and os.path.exists(case):
            n = len(json.load(open(case)).get("sources", []))
        errs = validate(p, n)
        print(("ok    " if not errs else "FAIL  ") + p)
        for e in errs:
            print("   ", e)
        bad += bool(errs)
    sys.exit(1 if bad else 0)
