# Finding variables

The dataset serves two questions: how breakthroughs happen, and what
economic, political, social and cultural effects they had. The first
codebook (v0.1) held 44 variables chosen by one person reading the
literature. That is a weak basis for a dataset meant to support factor
analysis: the analysis can only find structure in what was measured, and
what was measured reflects one coder's idea of what matters. This document
sets out how the dataset gains variables in a way another researcher could
repeat, and how a candidate variable is admitted or rejected.

Variables come from six sources. Each source has a different claim to
objectivity, and the dataset records which source every variable came from.

| Layer | Source | Who produces it | Claim to objectivity |
| --- | --- | --- | --- |
| A | Published frameworks | coder, from case sources | the construct is defined by others |
| B | Standard classifications | coder, from case sources | the categories are defined by others |
| C | External datasets joined by place and year | script | measured by others, not by us |
| D | Text representations (embeddings, dictionaries) | script | computed, repeatable bit for bit |
| E | Relations between cases | coder and script | each link is checkable |
| F | Evidence metadata | script | counted from the case record |

## A. Constructs from published frameworks

A construct used in published work has a definition, a literature that
argues over it, and results to compare against. The coder still makes the
call, but against a definition someone else wrote.

| Framework | Construct | Status |
| --- | --- | --- |
| Rogers, *Diffusion of Innovations* (1962; 5th ed. 2003) | relative advantage, compatibility, complexity, trialability, observability | trialability coded; add the other four |
| Mokyr, *The Lever of Riches* (1990) | macro- versus micro-invention | `novelty` approximates it; redefine on Mokyr's terms |
| Bresnahan and Trajtenberg (1995); Lipsey, Carlaw and Bekar, *Economic Transformations* (2005) | general purpose technology: pervasive use, continued improvement, spawns further innovation | add the three criteria; flag membership of the Lipsey list of 24 |
| Geels and Schot (2007) | transition pathway: transformation, reconfiguration, technological substitution, de-alignment and re-alignment | add |
| Geels (2002) | landscape pressure at take-off: war, epidemic, depression, demographic change | add as a multi-select |
| Hood, *The Tools of Government* (1983) | state instruments: information, authority, money, organization | add; replaces part of `publicProvision` |
| Tilly, repertoires of contention; protest codes in CAMEO (Schrodt) | form of opposition: publication, petition, lawsuit, strike, demonstration, machine-breaking, violence against persons | add as a multi-select |
| Haidt, Moral Foundations Theory (Graham et al. 2009) | grounds of moral objection: care, fairness, loyalty, authority, sanctity, liberty | add alongside `oppositionGrounds` |
| Autor, Levy and Murnane (2003) | routine versus non-routine, manual versus cognitive tasks displaced | refines `laborEffectType` |
| Perez, *Technological Revolutions and Financial Capital* (2002) | the technological surge a case falls in | derived from dates; no coding |

## B. Standard classifications

A shared classification lets the dataset join other datasets. Each case
gets codes, and every code links the case to data someone else collected.

| Classification | Coded for | Opens |
| --- | --- | --- |
| Cooperative Patent Classification (CPC), subclass level | the technology | patent counts by class and year: HistPat for US counties 1790–1975 (Petralia, Balland and Rigby 2016), PatentsView after 1976 |
| ISIC Rev. 4, division level | the industry that adopted it, and the industry it displaced | industry output and employment series |
| HISCO (van Leeuwen, Maas and Miles 2002), with HISCLASS | occupations displaced and occupations created | a historical skill and class ranking; replaces the hand-coded split between craft and unskilled workers |
| Wikidata item IDs | the technology, the main people, the places | inception dates, "based on" and "followed by" links, other language editions |
| Country codes: ISO 3166, Correlates of War state codes (from 1816), Seshat polities (before 1800) | the place of origin and the place of the case | every country-year dataset in layer C |

## C. External data joined by place and year

These variables are measured by others. A script joins them to each case
for its place at the invention year, first-use year and take-off year. No
agent codes them.

- GDP per head: Maddison Project Database.
- Population, urbanization, literacy, real wages, heights: Clio-Infra; HYDE
  for population before 1800.
- Regime: V-Dem (from 1789), Polity5 (from 1800), Seshat for earlier polities.
  These replace the hand-coded `regimeAtOrigin` with scores.
- War: Correlates of War, interstate and civil.
- Adoption series where the technology overlaps: CHAT (Comin and Hobijn 2009).

Derived variables follow from the joins: the income gap between the place
of origin and the place of adoption; whether the regime changed between
invention and take-off; whether take-off happened in wartime.

### Attention over time

Two corpora give a measured series of how much people wrote about a
technology, year by year:

- the Google Books Ngram corpus, in English, French, German, Spanish,
  Italian, Russian, Hebrew and Chinese;
- Chronicling America, US newspapers from 1756 to 1963.

Fitting a logistic curve to each series gives an onset year, an inflection
year and a plateau year. These are measured, not judged. They test our
hand-coded phase years, and the gap between first use and first written
attention is itself a variable. Michel et al. (2011) used the Ngram corpus
this way and found that the time from invention to widespread mention fell
over two centuries. The series measure print, not use, and the term for a
technology changes over time ("wireless", "radio"), so each case needs a
list of its terms by period.

## D. Text representations

### Embeddings

An embedding model turns a passage into a list of numbers such that
passages with similar meaning get similar lists. For this dataset:

- **What gets embedded.** Each phase paragraph on its own, the whole
  narrative, the opposition passages, and the quoted primary sources.
  Phase paragraphs embedded separately let us compare, for example, the
  take-off of the printing press with the take-off of the internet.
- **Which model.** An open-weights model run locally (candidates: BGE-M3,
  Qwen3-Embedding), pinned to an exact release. An API model can be
  changed or withdrawn by its provider, and then no one can reproduce the
  vectors. Every result is checked with a second model; findings that hold
  only under one model are not reported.
- **Storage.** `research/embeddings/<model>/<unit>.npy` with a manifest
  recording the model release, the text hash of every passage and the date.
  A changed passage is re-embedded; a changed model means re-embedding all.

Uses:

1. **Neighbours and clusters.** Which cases resemble each other, found
   without reference to our categories.
2. **Semantic axes.** The method of Kozlowski, Taddy and Evans (2019): an
   axis is defined by pairs of anchor phrases ("dangerous" against "safe",
   "elite" against "popular", "the state" against "the market"), and each
   passage gets a score by its position along the axis. The anchors are
   written down before scoring, so the scores are repeatable.
3. **A test of the hand coding.** If cases coded alike sit far apart in the
   embedding space, either the coding or the variable is wrong.
4. **Finding missing variables.** Pairs of cases identical on every coded
   variable but far apart in the embedding space differ in some way the
   codebook does not record. Reading those pairs is the most direct way to
   find what we left out (see "The discovery loop").

A caution: the narratives are our prose, written to one style guide. The
embeddings measure how we described each case, not the past itself. The
shared style helps, since differences in tone between authors are small,
but the embeddings inherit every judgment in the writing. The quoted
primary sources are a check on this: embeddings of the sources and of our
narratives should agree.

### Topics

BERTopic, run on the phase paragraphs, groups passages into topics without
a list of topics given in advance. Topics that recur across many cases are
candidates for new variables.

### Dictionaries

Word lists validated by others give fixed scores: the Moral Foundations
Dictionary 2.0 (Frimer et al. 2019) on quoted objections, and concreteness
ratings (Brysbaert, Warriner and Kuperman 2014). Both were built on modern
English. Older texts and translations weaken them, so their scores serve as
checks, not as primary measures.

### Paired comparisons

Some properties are hard to rate on an absolute scale but easy to compare:
"Which met more opposition: the threshing machine or the sewing machine?"
Raters, human or model, judge many such pairs, and a Bradley-Terry model
turns the judgments into a scale. Paired comparisons are known to be more
reliable than direct ratings. They can test ordinal variables such as
`oppositionIntensity`.

## E. Relations between cases

Each case links to others by named relations: *builds on*, *displaces*,
*competes with*, *enables*, plus shared people and shared sources. Wikidata's
"based on" and "followed by" properties seed the links; the coder checks
each one. The resulting graph gives variables such as the depth of a
technology's lineage, its centrality, and the years between a parent
technology and its descendants.

## F. Evidence metadata

A script counts these from each case, with no judgment involved:

- the number of sources, and the share that are primary;
- the date of the earliest source relative to the event;
- the languages of the sources;
- research status, word count, number of null codes.

These are control variables. Better documented cases record more
opposition simply because more was written down. An analysis that ignores
this would find that "documentation causes controversy".

## The discovery loop

New variables enter by a fixed procedure, not by inspiration.

1. **Collect candidates.** Every coding agent ends with a list of features
   of its case that the codebook could not record. These are stored in
   `data/coding.json` under `candidates`.
2. **Every 50 cases**, gather the candidate notes, the BERTopic topics and
   the embedding pairs from D4, and group the candidates.
3. **Write a definition** for each recurring candidate, anchored if possible
   in a published framework (layer A) or classification (layer B).
4. **Pilot** it on 15 cases with two blind coders.
5. **Admit it** only if it passes:
   - agreement between coders: Cohen's kappa of at least 0.6, or an
     intraclass correlation of at least 0.7 for ordinal and numeric values;
   - coverage: at least 70% of cases non-null, unless the gap is the
     finding;
   - variation: no single value in more than 90% of cases;
   - no near-duplicate: correlation below 0.85 with every existing variable.
6. **Backfill** the admitted variable on all coded cases.

A candidate that fails stays as a note and can be tried again later.

## Reliability

Every case is coded twice, by two agents working blind from the same
sources. A person settles the disagreements, and the agreement statistics
are published for each variable. Coding twice costs one more agent per
case, and it replaces the planned 10% recode with measured agreement on
every variable.

## Order of work

1. **Codebook v0.2, before the backfill.** Done: 94 variables, with the
   layer A constructs, the layer B codes, the `candidates` field and blind
   double coding. Every re-sourced case is being coded under v0.2.
2. **Scripts with no agents:** evidence metadata (F), the joins to external
   data (C), the derived variables, and a CSV export for analysis.
3. **Embeddings, semantic axes and topics (D).**
4. **Attention series from Ngram and Chronicling America (C).**
5. **The relations graph (E).**
