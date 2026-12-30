# How values are assigned

This document describes how each case in `data/coding.json` receives its values: who codes it, what the coder works from, how a value is recorded, and how the codings are checked. The variables themselves and the rules for choosing among their values are in [CODEBOOK.md](CODEBOOK.md) and [codebook.json](codebook.json). How new variables are proposed and admitted is in [VARIABLES.md](VARIABLES.md).

## Who codes

The coders are language-model agents. Each agent receives one case, the codebook and a short list of standing instructions, and works alone. An agent does not see another agent's coding of the same case. A coordinator, also a language-model agent, assigns cases, settles disagreements between coders against the sources, and logs any question the codebook does not settle. No person has yet recoded a sample of cases. A human recode of a random sample is planned before any result is presented as a finding, because two agents may share blind spots that two people would not.

## What the coder works from

1. **The case.** The narrative, its numbered sources and its period and places, exported from `data/cases.ts` to one JSON file per case.
2. **The sources.** The coder opens the case's sources and codes from what they say (codebook rule 1). Background knowledge is not evidence. A standard reference may supply a few background facts, such as the region and form of government at the place of origin (rule 6), and the coder must name the reference consulted.
3. **The codebook.** `codebook.json` lists every variable, its type, its allowed values and the definition and threshold for each value; the same definitions are shown on the site's Variables page (`/methodology/variables`). `CODEBOOK.md` gives the rules for choosing among them, such as what counts as the invention (rule 8), which year marks each phase (rule 5) and what counts as opposition (rule 18).

If a website refuses an automated request, the coder does not retry it by another route and uses a different source instead.

## How a value is recorded

Every variable is recorded in the same form:

```json
"oppositionIntensity": {"value": 4, "confidence": "high", "sources": [2, 3], "note": "Luddites broke frames in Nottinghamshire, 1811–12."}
```

- **value**: one of the allowed values, or `null`.
- **confidence**: `high` if a source states it directly, `medium` if it follows from what the sources state, `low` if it is the coder's best reading of thin evidence.
- **sources**: the case's source numbers the value rests on.
- **note**: one sentence giving the fact the value rests on.

A value the sources do not settle is `null`, and its note says what the coder looked for. A 0 is a claim. A case records "no opposition" only when its sources describe how the technology was received in enough detail that opposition would have been mentioned (rule 2, rule 9).

## How codings are checked

1. **Validation.** Before a coding is accepted, `research/validate_coding.py` checks every entry against `codebook.json`: the value is allowed for its type, the confidence is one of the three levels, the source numbers exist in the case, every value apart from timing years has a note, and every blank has a note. It also checks that related variables agree: a case coded as unopposed cannot list opponents.
2. **Double coding.** Before coding begins, a random quarter of cases is drawn for a second coding. A second agent codes each of these cases blind.
3. **Comparison.** `research/reconcile_coding.py compare` merges the values the two coders agree on and lists every disagreement with both entries.
4. **Adjudication.** The coordinator settles each disagreement by reading the sources, records the decision in the note, and marks the file `coder: "adjudicated"`.
5. **Agreement.** `research/reconcile_coding.py agreement` writes `research/agreement.json`, with one statistic per variable: Cohen's kappa for categories, linearly weighted kappa for ordered scales, the share of years that match exactly or fall within five years, and the mean Jaccard similarity for lists.
6. **Revision.** When disagreements show that a rule is ambiguous, the codebook is revised and the version number raised. The version history at the top of `CODEBOOK.md` records what each version settled. A coding revised under a new version marks each changed entry and says which rule changed it (rule 21).

## Where the results are

- `data/coding.json`: the final coding of every coded case, one record per case.
- `research/agreement.json`: agreement between coders on the double-coded cases. The current file covers the first 30 such cases and will be recomputed.
- `research/analysis/`: analysis scripts and their outputs, such as the factor analysis shown on the Methodology page.

## Limits

The limits of the data, including how cases were selected and how sources are spread across regions, are listed at the end of `CODEBOOK.md`.
