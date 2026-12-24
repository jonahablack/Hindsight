"""Check coding files against research/codebook.json.

Usage: python3 research/validate_coding.py [--case-dir DIR] CODING.json [CODING.json ...]
A coding file is {"id": ..., "codebookVersion": ..., "coder": "A"|"B"|"adjudicated",
"variables": {name: entry}, "candidates": [str, ...]}.
Source numbers are checked against DIR/<id>.json when --case-dir is given,
or against <id>.json beside the coding file.
Exit status 1 if any file has an error.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = json.load(open(os.path.join(HERE, "codebook.json")))
VARS = BOOK["variables"]
HISCO_UNITS = {l.split("\t")[0] for l in open(os.path.join(HERE, "hisco_occupations.tsv")) if not l.startswith("#")}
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
    if t == "code":
        return isinstance(v, str) and re.match(spec["pattern"], v) is not None
    if t == "codes":
        return isinstance(v, list) and len(set(v)) == len(v) and all(isinstance(x, str) and re.match(spec["pattern"], x) for x in v)
    if t == "multi":
        return isinstance(v, list) and all(x in spec["values"] for x in v) and len(set(v)) == len(v)
    return False


# Variables added in each version, so a coding made under an earlier one still validates.
ADDED_SINCE = {"0.2": [], "0.2.1": ["arrivalMode"], "0.2.2": ["caseStructure"], "0.2.3": [], "0.2.4": []}


def validate(path, n_sources=None):
    errs = []
    d = json.load(open(path))
    later = set()
    if d.get("codebookVersion") in ADDED_SINCE and d.get("codebookVersion") != BOOK["version"]:
        # An older coding still validates against its own version; it lacks only later variables.
        later = {v for ver, names in ADDED_SINCE.items() if ver > d["codebookVersion"] for v in names}
        print(f"WARN  {path}: codebookVersion {d['codebookVersion']} is older than {BOOK['version']}")
    elif d.get("codebookVersion") != BOOK["version"]:
        errs.append(f"codebookVersion {d.get('codebookVersion')!r} != {BOOK['version']!r}")
    if "coder" in d and d["coder"] not in ("A", "B", "adjudicated"):
        errs.append(f"coder {d['coder']!r} must be A, B or adjudicated")
    if BOOK["version"] >= "0.2":
        if d.get("coder") not in ("A", "B", "adjudicated"):
            errs.append("missing coder (A, B or adjudicated)")
        c = d.get("candidates")
        if not isinstance(c, list) or not all(isinstance(x, str) and x.strip() for x in c):
            errs.append("candidates must be a list of non-empty strings (may be empty)")
    got = d.get("variables", {})
    for name in VARS:
        if name not in got and name not in later:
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
    for k in ("hiscoDisplaced", "hiscoCreated"):
        for code in ((got.get(k) or {}).get("value") or []):
            if isinstance(code, str) and code.lstrip("-") not in HISCO_UNITS:
                errs.append(f"{k}: {code} is not a HISCO unit group in hisco_occupations.tsv")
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
    if g("oppositionPresent") == 0:
        for k in ("oppositionForms", "moralFoundations", "oppositionGrounds"):
            if g(k):
                errs.append(f"oppositionPresent is 0 but {k} listed")
    if g("oppositionPresent") == 1 and g("oppositionForms") == []:
        errs.append("oppositionPresent is 1 but oppositionForms is empty")
    if g("multipleDiscovery") == 1 and g("independentInventors") is not None and g("independentInventors") < 2:
        errs.append("multipleDiscovery is 1 but independentInventors < 2")
    if g("multipleDiscovery") == 0 and g("independentInventors") not in (None, 1):
        errs.append("multipleDiscovery is 0 but independentInventors > 1")
    if g("displacedTechnology") == 0 and g("isicDisplaced"):
        errs.append("displacedTechnology is 0 but isicDisplaced listed")
    if g("technologySpecificLaw") == 1 and g("stateInstruments") is not None and "authority" not in g("stateInstruments"):
        errs.append("technologySpecificLaw is 1 but stateInstruments lacks authority")
    if g("publicProvision") == 1 and g("stateInstruments") is not None and "organization" not in g("stateInstruments"):
        errs.append("publicProvision is 1 but stateInstruments lacks organization")
    years = [g(k) for k in ("takeOffYear", "accelerationYear", "stabilizationYear")]
    known = [y for y in years if y is not None]
    if known != sorted(known):
        errs.append(f"phase years out of order: {years}")
    if g("inventionYear") is not None and g("firstUseYear") is not None and g("firstUseYear") < g("inventionYear"):
        errs.append("firstUseYear before inventionYear")
    return errs


if __name__ == "__main__":
    bad = 0
    args = sys.argv[1:]
    case_dir = None
    if args[:1] == ["--case-dir"]:
        case_dir, args = args[1], args[2:]
    for p in args:
        n = None
        case = p.replace(".coding.json", ".json")
        if case_dir:
            case = os.path.join(case_dir, json.load(open(p)).get("id", "") + ".json")
        if case != p and os.path.exists(case):
            n = len(json.load(open(case)).get("sources", []))
        errs = validate(p, n)
        print(("ok    " if not errs else "FAIL  ") + p)
        for e in errs:
            print("   ", e)
        bad += bool(errs)
    sys.exit(1 if bad else 0)
