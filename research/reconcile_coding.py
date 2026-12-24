"""Compare two blind codings of the same cases, merge what agrees, list what does not.

Usage:
  python3 research/reconcile_coding.py compare A_DIR B_DIR OUT_DIR
      For each <id>.json present in both A_DIR and B_DIR, writes
      OUT_DIR/<id>.merged.json   (agreed values merged, disagreements left null)
      OUT_DIR/<id>.disputes.json (every disagreement with both entries)
  python3 research/reconcile_coding.py agreement A_DIR B_DIR
      Prints agreement per variable over all cases coded by both, and writes
      research/agreement.json.

Agreement rules. Two entries agree when both are null, or both have the same
value; for multi and code lists the sets must be equal. Statistics:
  binary, enum, code: Cohen's kappa
  ordinal: linearly weighted kappa
  year, integer: share exactly equal, share within 5
  multi, codes: mean Jaccard similarity of the two sets
Every variable also reports how often the coders split on whether it could be
coded at all (one null, one value).
"""
import json
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = json.load(open(os.path.join(HERE, "codebook.json")))
VARS = BOOK["variables"]
RANK = {"high": 2, "medium": 1, "low": 0}


def val(d, k):
    return ((d.get("variables") or {}).get(k) or {}).get("value")


def same(spec, a, b):
    if a is None or b is None:
        return a is None and b is None
    if spec["type"] in ("multi", "codes"):
        return set(a) == set(b)
    return a == b


def merge_entry(ea, eb):
    m = {"value": ea["value"]}
    if ea["value"] is not None:
        ca, cb = ea.get("confidence", "low"), eb.get("confidence", "low")
        m["confidence"] = ca if RANK.get(ca, 0) <= RANK.get(cb, 0) else cb
        m["sources"] = sorted(set(ea.get("sources") or []) | set(eb.get("sources") or []))
    na, nb = ea.get("note", ""), eb.get("note", "")
    m["note"] = na if not nb or nb == na else f"{na} [B: {nb}]"
    m["agreement"] = "A=B"
    return m


def compare(adir, bdir, out):
    os.makedirs(out, exist_ok=True)
    ids = sorted(f[:-5] for f in os.listdir(adir) if f.endswith(".json") and os.path.exists(os.path.join(bdir, f)))
    for i in ids:
        A = json.load(open(os.path.join(adir, i + ".json")))
        B = json.load(open(os.path.join(bdir, i + ".json")))
        merged, disputes = {}, {}
        for k, spec in VARS.items():
            ea = A["variables"].get(k, {"value": None, "note": "missing"})
            eb = B["variables"].get(k, {"value": None, "note": "missing"})
            if same(spec, ea.get("value"), eb.get("value")):
                merged[k] = merge_entry(ea, eb)
            else:
                disputes[k] = {"A": ea, "B": eb}
        json.dump({"id": i, "codebookVersion": BOOK["version"], "variables": merged,
                   "candidates": list(dict.fromkeys((A.get("candidates") or []) + (B.get("candidates") or [])))},
                  open(os.path.join(out, i + ".merged.json"), "w"), indent=2, ensure_ascii=False)
        json.dump({"id": i, "disputes": disputes}, open(os.path.join(out, i + ".disputes.json"), "w"), indent=2, ensure_ascii=False)
        print(f"{i}: {len(merged)} agreed, {len(disputes)} disputed")


def kappa(pairs, weights=None, lo=None, hi=None):
    pairs = [(a, b) for a, b in pairs if a is not None and b is not None]
    n = len(pairs)
    if n < 2:
        return None
    if weights == "linear":
        span = (hi - lo) or 1
        w = lambda a, b: 1 - abs(a - b) / span
    else:
        w = lambda a, b: 1.0 if a == b else 0.0
    po = sum(w(a, b) for a, b in pairs) / n
    ca, cb = Counter(a for a, _ in pairs), Counter(b for _, b in pairs)
    pe = sum(ca[x] * cb[y] * w(x, y) for x in ca for y in cb) / (n * n)
    if pe >= 1:
        return 1.0 if po >= 1 else None
    return round((po - pe) / (1 - pe), 3)


def agreement(adir, bdir):
    ids = sorted(f[:-5] for f in os.listdir(adir) if f.endswith(".json") and os.path.exists(os.path.join(bdir, f)))
    A = {i: json.load(open(os.path.join(adir, i + ".json"))) for i in ids}
    B = {i: json.load(open(os.path.join(bdir, i + ".json"))) for i in ids}
    res = {"cases": len(ids), "variables": {}}
    for k, spec in VARS.items():
        pairs = [(val(A[i], k), val(B[i], k)) for i in ids]
        split = sum((a is None) != (b is None) for a, b in pairs)
        both = [(a, b) for a, b in pairs if a is not None and b is not None]
        r = {"bothCoded": len(both), "codabilitySplit": split}
        t = spec["type"]
        if t in ("binary", "enum", "code"):
            r["kappa"] = kappa(both)
        elif t == "ordinal":
            r["weightedKappa"] = kappa(both, "linear", spec["min"], spec["max"])
        elif t in ("year", "integer"):
            if both:
                r["exact"] = round(sum(a == b for a, b in both) / len(both), 3)
                r["within5"] = round(sum(abs(a - b) <= 5 for a, b in both) / len(both), 3)
        elif t in ("multi", "codes"):
            if both:
                j = [len(set(a) & set(b)) / len(set(a) | set(b)) if (a or b) else 1.0 for a, b in both]
                r["meanJaccard"] = round(sum(j) / len(j), 3)
        res["variables"][k] = r
    json.dump(res, open(os.path.join(HERE, "agreement.json"), "w"), indent=2)
    for k, r in res["variables"].items():
        stat = {x: y for x, y in r.items() if x not in ("bothCoded", "codabilitySplit")}
        print(f"{k:32} n={r['bothCoded']:3} split={r['codabilitySplit']:3} {stat}")


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    if cmd == "compare":
        compare(*rest)
    elif cmd == "agreement":
        agreement(*rest)
    else:
        sys.exit(__doc__)
