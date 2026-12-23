# Hindsight codebook, version 0.1

Every case is coded on the same 44 variables so the cases can be compared statistically: factor analysis, clustering, and regression on timing, opposition, state response and effects. Allowed values are in `codebook.json`; this file gives the rules for choosing them.

## Rules that apply to every variable

1. **Code from the case's sources only.** A value must rest on a source in the case's `sources` list, or on a source added to it. Background knowledge is not evidence.
2. **Unknown is `null`, never 0.** A 0 is a claim ("there was no opposition"). Use 0 only when the sources describe how the technology was received and report none. If they are silent, the value is `null`. Analysis treats `null` as missing data; treating it as 0 would bias every result toward "nothing happened".
3. **Every coded value carries evidence.** Each entry has the form:
   ```json
   "oppositionIntensity": {"value": 4, "confidence": "high", "sources": [2, 3], "note": "Luddites broke frames in Nottinghamshire, 1811–12."}
   ```
   - `confidence`: `high` (a source states it directly), `medium` (it follows from what sources state), `low` (the coder's best reading of thin evidence).
   - `sources`: the case's source numbers.
   - `note`: one sentence giving the fact the value rests on. Required for every non-null value except timing years that the narrative already gives.
   - A `null` value still needs a `note` saying what was looked for.
4. **Code the case as the archive defines it.** The unit is the case's place and period (its `primaryLocation`, `period`), not the technology worldwide. The power loom in Lancashire and the power loom in India would be two cases.
5. **Phase years mark when each phase's condition was met, using the narrative's evidence.** `takeOffYear`: the first users or first opponents. `accelerationYear`: the first evidence of rapid spread. `stabilizationYear`: the first evidence the technology had become routine in the case's setting. Pick the year from the dated events in that phase's paragraph that show the condition, not merely the first date the paragraph mentions; a paragraph may open with an earlier figure for comparison. If the paragraph gives only an approximate date ("early 14th century"), code the midpoint year and set `datePrecision` to match. Do not rewrite the narrative to add years. The phase paragraphs are a way of telling the story; the phase years record adoption. If a technology never spread or never became routine in the case's setting, `accelerationYear` or `stabilizationYear` is null even though the narrative has a paragraph for that phase. A phase year may come from an event in a neighbouring paragraph if that is where the narrative dates it.
6. **Background facts may come from standard references.** For `originRegion` and `regimeAtOrigin`, a standard reference work counts as evidence even if it is not among the case's sources; name it in the `note` and leave `sources` as the case source that places the event. All other variables need a case source.
7. **A case that covers two technologies** (for example Semmelweis's washing and Lister's carbolic) is coded on the first one the narrative describes for origin and timing, and on both together for opposition, state and effects.
8. **A technology that came from elsewhere.** `inventionYear` is the true origin, wherever it was. `firstUseYear` is first use in the case's own place. `crossBorderLagYears` is the time from first use in the case's place to first use in another country.
9. **Properties versus events.** Some variables describe how the technology works (`novelty`, `infrastructureDependence`, `trialability`, `networkEffects`, `standardRequired`, `laborEffectType`, `knowledgeBase`). Code these from the case's description of the device, with `confidence: medium` if no source states the property outright; do not leave them null merely because no source names the property. Variables that record events (a law, a standard, public ownership, opposition) may be 0 only when a source describes that side of the case in enough detail that the event would have been mentioned; then use `confidence: low` and say so in the note. Otherwise null.
10. **Ordinary patents are not state promotion.** A patent goes in `legalProtection`. `statePromotionAtOrigin` is 1 only for a prize, grant, commission, purchase or a privilege beyond an ordinary patent.
11. **Military adoption means the armed forces used the technology itself**, not goods made with it. Uniforms sewn on sewing machines do not count.
12. **Disputes between rival makers are not opposition.** Patent suits between makers of the same technology go in the note for `legalProtection`, not in the opposition variables.

## Timing

| Variable | Rule |
|---|---|
| `inventionYear` | First working device or method documented in a source. BCE years are negative. |
| `firstUseYear` | First use beyond the inventor's own trials: a sale, an official adoption, or regular use by someone else. |
| `takeOffYear` | Year the take-off phase begins: first users and first opponents. |
| `accelerationYear` | Year rapid spread begins. `null` if the case never reached it. |
| `stabilizationYear` | Year the technology became routine in the case's setting. `null` if it never did or was reversed first. |
| `datePrecision` | Precision of the least precise of the years above. |

Lags (invention to first use, first use to stabilization) are computed from these years, not coded.

## Technology

| Variable | Values and rule |
|---|---|
| `adopterUnit` | Who decided to adopt: a household or individual, a workshop or firm, a farm, a professional (doctor, teacher, scholar), a municipality or public body, the state or military. `mixed` only if no one unit made most adoption decisions. |
| `novelty` | 1 = improved an existing device; 2 = new device for an existing task; 3 = made possible a task that could not be done before. |
| `infrastructureDependence` | 0 = works alone; 1 = needs supplies or repairers; 2 = needs a shared network built by others (rails, wires, pipes, a postal system); 3 = is itself such a network. |
| `adoptionCost` | Cost for one adopter at take-off. 0 = trivial; 1 = within an ordinary household's means; 2 = needs a firm's or wealthy household's capital; 3 = needs public or large corporate finance. |
| `trialability` | 0 = one adopter cannot try it without full commitment; 1 = trial is costly but possible; 2 = cheap to try and to give up. |
| `networkEffects` | 1 if each user gained from more users adopting (telephone, standard gauge, a script). |
| `standardRequired` | 1 if it only worked once users agreed on a common standard (units, thread pitch, gauge, code). |
| `laborEffectType` | Main effect on the work it touched. `replaces-skilled`: did work that had needed trained workers. `replaces-unskilled`. `augments`: workers did more with it. `new-tasks-only`: created work without replacing any. `none`. |
| `knowledgeBase` | 0 = craft or trial and error; 1 = mixed; 2 = designed from explicit scientific theory. |

## Origin

| Variable | Values and rule |
|---|---|
| `originatorType` | Who made the first working version: an independent individual, a craft workshop or firm, a scientist or academy, the state or military, a religious institution, or `collective-unattributable`. |
| `originRegion` | Region where the first working version was made. |
| `regimeAtOrigin` | Form of government where and when it was made. |
| `statePromotionAtOrigin` | 1 if a government gave a prize, grant, commission or privilege before or during first use. |
| `legalProtection` | Main protection the originator held: none, a patent, a royal privilege or monopoly, or trade secrecy. |
| `transferMode` | How it first reached another country: exported goods, migrating workers, publication, licensing, copying or espionage, conquest or colonial rule, or `did-not-spread` within the case period. |

## Opposition

| Variable | Values and rule |
|---|---|
| `oppositionPresent` | 1 if any source records someone objecting at the time. 0 only if sources describe reception and report no objection. |
| `oppositionIntensity` | Highest level reached. 0 = none recorded; 1 = criticism in print or speech; 2 = organized petitions, campaigns or lawsuits; 3 = a law, ban or official restriction sought or enacted, including a binding rule a guild or professional body imposed on its members; 4 = physical violence or destruction of machines. |
| `opponents` | List every group recorded objecting: `workers-craft` (skilled or trained workers), `workers-unskilled` (day laborers, hand workers without a trade), `incumbent-producers` (guilds, rival firms), `professionals`, `religious-authorities`, `state-officials`, `consumers-public`, `intellectuals-press`, `foreign-rivals`. Empty list if there was no opposition. |
| `oppositionGrounds` | List every stated reason: `livelihood`, `safety-health`, `moral-religious`, `doubt-it-works`, `political-sovereignty`, `cultural-aesthetic`, `cost`. |
| `oppositionOutcome` | What opposition achieved: `no-effect`, `delayed` adoption, forced a `modified` design or practice, `restricted` it by a lasting legal limit, or `blocked` it within the case period. `null` if there was no opposition. |
| `oppositionVindicated` | Whether the harms opponents named later happened, by the sources' account. 0 = not borne out; 1 = partly; 2 = largely. `null` if there was no opposition or no source assesses it. |

## State

| Variable | Values and rule |
|---|---|
| `stateStanceAtTakeOff` | Government stance in the case's setting during take-off. −2 = banned; −1 = restricted; 0 = permitted, including regulation that neither aided nor limited adoption; 1 = encouraged (endorsement, procurement, tax relief); 2 = actively promoted (funding, a mandate, state construction). |
| `militaryRole` | `military-origin` if made for or by the military; `major-military-adoption` if armed forces were a main adopter; otherwise `none`. |
| `stateStandardSetting` | 1 if a government set a binding standard for it within the case period. |
| `publicProvision` | 1 if a government or municipality owned or ran it for public use within the case period. |

## Diffusion

| Variable | Values and rule |
|---|---|
| `displacedTechnology` | 1 if it replaced a named earlier technology or practice. |
| `incumbentPersisted` | 1 if the displaced technology stayed in common use for 25 years or more after take-off. `null` if nothing was displaced. |
| `crossBorderLagYears` | Years from first use to first documented use in another country. |
| `reversal` | 1 if adoption was later largely abandoned or banned. |

## Effects

Each effect is the change in the named quantity for the people the case is about, by the end of the case period, as the sources report it. −2 = large decrease; −1 = decrease; 0 = no clear change; 1 = increase; 2 = large increase. `null` if no source addresses it.

| Variable | Quantity |
|---|---|
| `effectIncumbentEmployment` | Employment in the trade or practice it displaced. |
| `effectWages` | Wages or earnings of the workers most affected. |
| `effectConsumerAccess` | How many people could afford or reach the product or service. |
| `effectHealth` | Health or survival of the people exposed to it. Negative if it caused injury or death. |
| `effectStateCapacity` | A government's ability to tax, count, communicate, police or fight. |
| `effectInequality` | Gap in wealth or power between those who gained and those who lost. Positive means the gap widened. |
| `effectEnvironment` | Environmental quality. Negative means harm. |
| `gainsDistribution` | 0 = gains went mainly to a few owners; 1 = mixed; 2 = spread widely. |
| `unforeseenConsequence` | 1 if a source documents a major effect that neither promoters nor opponents predicted at the time. |

## Limits of the data

- **Selection.** Cases were chosen because they are well documented and often because they were contested, so the archive overrepresents opposition and success. Report results as patterns within the archive, not rates for all technologies.
- **Survivorship.** Technologies that failed quietly leave few sources and are underrepresented.
- **Source density.** European and North American cases have more surviving sources, so they will have fewer `null`s. Check results for regional bias before reading them as findings.
- **One coder per case.** Until a second coder recodes a sample, treat agreement as unmeasured. A recode of 10% of cases, with Cohen's kappa per variable, is planned before any analysis is published.
