"""Proof-of-concept exploratory factor analysis of technology traits.

Question: do the twelve technology traits coded for every case reduce to a
few underlying dimensions, and do the technologies that met opposition sit
differently on them?

Method (numpy only, no external stats packages):
  - complete cases on the twelve traits
  - Spearman rank correlations (the traits are short ordinal scales)
  - number of factors from Horn's parallel analysis (1000 random permutations, 95th percentile)
  - principal-axis factoring with iterated communalities
  - varimax rotation
  - bootstrap (1000 resamples) for loading stability, with factors matched
    to the full-sample solution by Tucker congruence and sign
  - factor scores by the regression (Thurstone) method
  - comparison of mean factor scores between cases with and without
    recorded opposition, with a permutation test
  - example question: did opponents do better against cheap technologies or
    costly ones? Mean factor-1 score of cases where opposition achieved
    something (delay, modification, restriction or block) against cases where
    it had no effect, with a permutation test, and the same test on a score
    built without the cost item
  - earlier example use of the scores: Spearman correlation of factor 1 ("cost and
    difficulty": cost, complexity, infrastructure dependence, low trialability)
    with gainsDistribution (0 = gains mainly to a few owners, 2 = spread
    widely), with a permutation test

Usage: python3 research/analysis/fa_technology_traits.py [--out data/analysis/technology-traits.json]
"""
import json
import sys

import numpy as np

REPO = __file__.rsplit("/research/", 1)[0]
TRAITS = [
    "novelty",
    "infrastructureDependence",
    "trialability",
    "networkEffects",
    "standardRequired",
    "knowledgeBase",
    "relativeAdvantage",
    "compatibility",
    "complexity",
    "observability",
    "adoptionCost",
    "pervasiveness",
]
SEED = 20261228
N_PERM = 1000
N_BOOT = 1000


def rank(x):
    """Average ranks (ties share the mean rank)."""
    order = np.argsort(x, kind="mergesort")
    r = np.empty(len(x))
    r[order] = np.arange(len(x))
    xs = x[order]
    i = 0
    while i < len(x):
        j = i
        while j + 1 < len(x) and xs[j + 1] == xs[i]:
            j += 1
        r[order[i : j + 1]] = (i + j) / 2
        i = j + 1
    return r


def spearman(X):
    R = np.column_stack([rank(X[:, j]) for j in range(X.shape[1])])
    return np.corrcoef(R, rowvar=False)


def paf(R, k, iters=500, tol=1e-6):
    """Principal-axis factoring. Returns loadings (p x k) and communalities."""
    Rinv = np.linalg.pinv(R)
    h2 = np.clip(1 - 1 / np.diag(Rinv), 0.05, 0.995)  # squared multiple correlations
    for _ in range(iters):
        Rr = R.copy()
        np.fill_diagonal(Rr, h2)
        w, v = np.linalg.eigh(Rr)
        idx = np.argsort(w)[::-1][:k]
        L = v[:, idx] * np.sqrt(np.clip(w[idx], 0, None))
        new = np.clip((L**2).sum(1), 0.005, 0.995)
        if np.max(np.abs(new - h2)) < tol:
            h2 = new
            break
        h2 = new
    return L, h2


def varimax(L, gamma=1.0, iters=500, tol=1e-8):
    p, k = L.shape
    if k < 2:
        return L
    Rot = np.eye(k)
    d = 0
    for _ in range(iters):
        Lr = L @ Rot
        u, s, vt = np.linalg.svd(L.T @ (Lr**3 - (gamma / p) * Lr @ np.diag((Lr**2).sum(0))))
        Rot = u @ vt
        d_new = s.sum()
        if d_new < d * (1 + tol):
            break
        d = d_new
    return L @ Rot


def orient(L):
    """Order factors by variance explained and make each factor's largest loading positive."""
    order = np.argsort(-(L**2).sum(0))
    L = L[:, order]
    for j in range(L.shape[1]):
        if L[np.argmax(np.abs(L[:, j])), j] < 0:
            L[:, j] *= -1
    return L


def match(Lb, L):
    """Permute and flip bootstrap factors to best match the reference by Tucker congruence."""
    k = L.shape[1]
    import itertools

    best, best_c = None, -9
    for perm in itertools.permutations(range(k)):
        M = Lb[:, perm].copy()
        cs = []
        for j in range(k):
            c = (M[:, j] @ L[:, j]) / np.sqrt((M[:, j] @ M[:, j]) * (L[:, j] @ L[:, j]))
            if c < 0:
                M[:, j] *= -1
                c = -c
            cs.append(c)
        if np.mean(cs) > best_c:
            best, best_c = (M, cs), np.mean(cs)
    return best


def kmo(R):
    Rinv = np.linalg.pinv(R)
    d = np.sqrt(np.outer(np.diag(Rinv), np.diag(Rinv)))
    P = -Rinv / d
    np.fill_diagonal(P, 0)
    R0 = R.copy()
    np.fill_diagonal(R0, 0)
    r2, p2 = (R0**2).sum(), (P**2).sum()
    per = (R0**2).sum(0) / ((R0**2).sum(0) + (P**2).sum(0))
    return r2 / (r2 + p2), per


def main():
    out_path = f"{REPO}/data/analysis/technology-traits.json"
    if "--out" in sys.argv:
        out_path = sys.argv[sys.argv.index("--out") + 1]
    rng = np.random.default_rng(SEED)
    coding = json.load(open(f"{REPO}/data/coding.json"))

    ids, rows, opp, lags, gains, outcome = [], [], [], [], [], []
    for cid, d in sorted(coding.items()):
        v = d["variables"]
        vals = [v.get(t, {}).get("value") for t in TRAITS]
        if any(x is None for x in vals):
            continue
        ids.append(cid)
        rows.append(vals)
        opp.append(v.get("oppositionPresent", {}).get("value"))
        iy, ty = v.get("inventionYear", {}).get("value"), v.get("takeOffYear", {}).get("value")
        lags.append(ty - iy if iy is not None and ty is not None else None)
        gains.append(v.get("gainsDistribution", {}).get("value"))
        outcome.append(v.get("oppositionOutcome", {}).get("value"))
    X = np.array(rows, dtype=float)
    n, p = X.shape
    R = spearman(X)

    # Parallel analysis on eigenvalues of the reduced correlation matrix (PAF version).
    def reduced_eigs(Rm):
        h2 = np.clip(1 - 1 / np.diag(np.linalg.pinv(Rm)), 0, 1)
        Rr = Rm.copy()
        np.fill_diagonal(Rr, h2)
        return np.sort(np.linalg.eigvalsh(Rr))[::-1]

    obs = reduced_eigs(R)
    obs_full = np.sort(np.linalg.eigvalsh(R))[::-1]
    perm = np.empty((N_PERM, p))
    for b in range(N_PERM):
        Xp = np.column_stack([rng.permutation(X[:, j]) for j in range(p)])
        perm[b] = reduced_eigs(spearman(Xp))
    thresh_reduced = np.percentile(perm, 95, axis=0)
    # Horn's original rule on the full correlation matrix (the reduced-matrix
    # version above is known to over-extract; it is reported but not used).
    permf = np.empty((N_PERM, p))
    for b in range(N_PERM):
        Xp = np.column_stack([rng.permutation(X[:, j]) for j in range(p)])
        permf[b] = np.sort(np.linalg.eigvalsh(spearman(Xp)))[::-1]
    thresh = np.percentile(permf, 95, axis=0)
    k = int(np.argmax(obs_full <= thresh)) if np.any(obs_full <= thresh) else p
    k = max(k, 1)

    L, h2 = paf(R, k)
    L = orient(varimax(L))
    ss = (L**2).sum(0)

    # Bootstrap loadings.
    boots = np.empty((N_BOOT, p, k))
    congr = np.empty((N_BOOT, k))
    for b in range(N_BOOT):
        idx = rng.integers(0, n, n)
        Rb = spearman(X[idx])
        if not np.all(np.isfinite(Rb)):
            Rb = np.nan_to_num(Rb)
            np.fill_diagonal(Rb, 1)
        Lb, _ = paf(Rb, k)
        Lb = varimax(Lb)
        M, cs = match(Lb, L)
        boots[b], congr[b] = M, cs
    lo, hi = np.percentile(boots, [2.5, 97.5], axis=0)

    # Regression factor scores on standardized ranks.
    Z = np.column_stack([rank(X[:, j]) for j in range(p)])
    Z = (Z - Z.mean(0)) / Z.std(0)
    W = np.linalg.pinv(R) @ L
    S = Z @ W

    # Opposition comparison.
    opp_arr = np.array([o if o is not None else -1 for o in opp])
    grp1, grp0 = opp_arr == 1, opp_arr == 0
    comps = []
    for j in range(k):
        a, c = S[grp1, j], S[grp0, j]
        diff = a.mean() - c.mean()
        pooled = np.concatenate([a, c])
        cnt = 0
        for _ in range(N_PERM * 10):
            sh = rng.permutation(pooled)
            if abs(sh[: len(a)].mean() - sh[len(a) :].mean()) >= abs(diff):
                cnt += 1
        comps.append(
            {
                "factor": j + 1,
                "meanOpposed": round(float(a.mean()), 3),
                "meanUnopposed": round(float(c.mean()), 3),
                "difference": round(float(diff), 3),
                "permutationP": round((cnt + 1) / (N_PERM * 10 + 1), 4),
            }
        )

    # Lag from invention to take-off: Spearman correlation with each factor score.
    lag_mask = np.array([x is not None and x >= 0 for x in lags])
    lag_arr = np.array([x if x is not None else 0 for x in lags], dtype=float)
    lag_res = []
    for j in range(k):
        a, c = rank(S[lag_mask, j]), rank(lag_arr[lag_mask])
        rho = np.corrcoef(a, c)[0, 1]
        cnt = 0
        for _ in range(N_PERM * 10):
            if abs(np.corrcoef(a, rng.permutation(c))[0, 1]) >= abs(rho):
                cnt += 1
        lag_res.append({"factor": j + 1, "spearmanRho": round(float(rho), 3), "permutationP": round((cnt + 1) / (N_PERM * 10 + 1), 4)})

    # Example use: did technologies that were costly and difficult to take up mainly benefit their owners?
    g_mask = np.array([x is not None for x in gains])
    g_arr = np.array([x if x is not None else -1 for x in gains], dtype=float)
    ga, gc = rank(S[g_mask, 0]), rank(g_arr[g_mask])
    g_rho = np.corrcoef(ga, gc)[0, 1]
    cnt = 0
    for _ in range(N_PERM * 10):
        if abs(np.corrcoef(ga, rng.permutation(gc))[0, 1]) >= abs(g_rho):
            cnt += 1
    g_levels = []
    for lev in (0, 1, 2):
        m = g_mask & (g_arr == lev)
        g_levels.append({
            "value": lev,
            "n": int(m.sum()),
            "meanHeaviness": round(float(S[m, 0].mean()), 3) if m.any() else None,
            "ids": [ids[i] for i in np.where(m)[0]],
        })
    gains_res = {
        "question": "Did technologies that were costly and difficult to take up mainly benefit their owners?",
        "variable": "gainsDistribution",
        "n": int(g_mask.sum()),
        "spearmanRho": round(float(g_rho), 3),
        "permutationP": round((cnt + 1) / (N_PERM * 10 + 1), 4),
        "levels": g_levels,
    }

    # Example question: did opponents do better against cheap technologies or costly ones?
    # Outcome: whether opposition achieved anything (delayed, modified, restricted or blocked)
    # rather than no effect. Cases without recorded opposition have no outcome and drop out.
    o_mask = np.array([x is not None for x in outcome])
    o_hit = np.array([x not in (None, "no-effect") for x in outcome])

    def mean_gap_test(score):
        x, y = score[o_mask], o_hit[o_mask]
        gap = x[y].mean() - x[~y].mean()
        cnt = 0
        for _ in range(N_PERM * 10):
            yy = rng.permutation(y)
            if abs(x[yy].mean() - x[~yy].mean()) >= abs(gap):
                cnt += 1
        return float(gap), (cnt + 1) / (N_PERM * 10 + 1)

    o_gap, o_p = mean_gap_test(S[:, 0])
    # Robustness: the same test on a score built without the cost item
    # (standardized complexity + infrastructure dependence - trialability).
    zc = lambda t: (X[:, TRAITS.index(t)] - X[:, TRAITS.index(t)].mean()) / X[:, TRAITS.index(t)].std()
    alt = zc("complexity") + zc("infrastructureDependence") - zc("trialability")
    alt_gap, alt_p = mean_gap_test(alt)
    xs = S[o_mask, 0]
    cuts = np.quantile(xs, [1 / 3, 2 / 3])
    thirds = []
    for lo_c, hi_c, name in ((-np.inf, cuts[0], "lowest"), (cuts[0], cuts[1], "middle"), (cuts[1], np.inf, "highest")):
        m = o_mask & (S[:, 0] > lo_c) & (S[:, 0] <= hi_c)
        thirds.append({"third": name, "n": int(m.sum()), "achieved": int((m & o_hit).sum())})
    opp_outcome_res = {
        "question": "Did opponents do better against cheap technologies or costly ones?",
        "variable": "oppositionOutcome",
        "n": int(o_mask.sum()),
        "nAchieved": int((o_mask & o_hit).sum()),
        "meanScoreAchieved": round(float(S[o_mask & o_hit, 0].mean()), 3),
        "meanScoreNoEffect": round(float(S[o_mask & ~o_hit, 0].mean()), 3),
        "permutationP": round(o_p, 4),
        "thirds": thirds,
        "withoutCostItem": {"meanGap": round(alt_gap, 3), "permutationP": round(alt_p, 4)},
    }

    kmo_all, kmo_per = kmo(R)
    result = {
        "question": "Do the twelve technology traits coded for every case reduce to a few underlying dimensions, and do technologies that met opposition sit differently on them?",
        "codebookVersion": sorted({d["codebookVersion"] for d in coding.values()}),
        "nCasesCoded": len(coding),
        "nCasesUsed": n,
        "traits": TRAITS,
        "method": {
            "correlation": "Spearman",
            "extraction": "principal-axis factoring, iterated communalities",
            "rotation": "varimax",
            "factorsRetained": k,
            "retentionRule": "Horn's parallel analysis on the full correlation matrix, 95th percentile of 1000 column permutations",
            "bootstrapResamples": N_BOOT,
            "seed": SEED,
        },
        "kmo": round(float(kmo_all), 3),
        "kmoPerTrait": {t: round(float(x), 3) for t, x in zip(TRAITS, kmo_per)},
        "eigenvaluesReduced": [round(float(x), 3) for x in obs],
        "eigenvaluesFull": [round(float(x), 3) for x in obs_full],
        "parallelThreshold": [round(float(x), 3) for x in thresh],
        "parallelThresholdReduced": [round(float(x), 3) for x in thresh_reduced],
        "varianceExplained": [round(float(x / p), 3) for x in ss],
        "loadings": {
            t: [
                {"value": round(float(L[i, j]), 3), "ci": [round(float(lo[i, j]), 3), round(float(hi[i, j]), 3)]}
                for j in range(k)
            ]
            for i, t in enumerate(TRAITS)
        },
        "communalities": {t: round(float(x), 3) for t, x in zip(TRAITS, (L**2).sum(1))},
        "bootstrapCongruenceMedian": [round(float(x), 3) for x in np.median(congr, 0)],
        "correlations": [[round(float(x), 3) for x in row] for row in R],
        "opposition": {
            "nOpposed": int(grp1.sum()),
            "nUnopposed": int(grp0.sum()),
            "nUnknown": int((opp_arr == -1).sum()),
            "comparisons": comps,
        },
        "takeOffLag": {
            "n": int(lag_mask.sum()),
            "medianYears": float(np.median(lag_arr[lag_mask])),
            "note": "takeOffYear minus inventionYear, cases where both are coded and take-off is not earlier than invention",
            "correlations": lag_res,
        },
        "gains": gains_res,
        "oppositionOutcome": opp_outcome_res,
        "scores": [
            {"id": cid, "scores": [round(float(x), 3) for x in S[i]], "oppositionPresent": opp[i], "takeOffLag": lags[i], "gainsDistribution": gains[i], "oppositionOutcome": outcome[i]}
            for i, cid in enumerate(ids)
        ],
    }
    import os

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    json.dump(result, open(out_path, "w"), indent=1)

    # Console summary.
    print(f"n = {n} of {len(coding)}; KMO = {kmo_all:.2f}; factors retained = {k}")
    print("full eigenvalues:", np.round(obs_full[:5], 2), " PA threshold:", np.round(thresh[:5], 2))
    print("reduced eigenvalues:", np.round(obs[:5], 2), " reduced PA threshold:", np.round(thresh_reduced[:5], 2))
    print("variance explained:", np.round(ss / p, 3))
    for i, t in enumerate(TRAITS):
        cells = "  ".join(f"{L[i,j]:+.2f} [{lo[i,j]:+.2f},{hi[i,j]:+.2f}]" for j in range(k))
        print(f"{t:26s} {cells}  h2={(L[i]**2).sum():.2f}  kmo={kmo_per[i]:.2f}")
    print("bootstrap congruence (median):", np.round(np.median(congr, 0), 3))
    print("lag:", lag_res, "n", lag_mask.sum(), "median", np.median(lag_arr[lag_mask]))
    print("opposition outcome:", opp_outcome_res)
    print("opposition:", comps, "n opposed/unopposed/unknown", grp1.sum(), grp0.sum(), (opp_arr == -1).sum())


if __name__ == "__main__":
    main()
