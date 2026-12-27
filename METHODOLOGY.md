# Methodology

## Learner state

Each of the 21 concepts has a binary latent state (learned or unlearned) and a tracked probability `p`. The starting prior `P(L₀)` is 0.30 for all skills. An original item has one primary skill, a level 1–3 and optionally one prerequisite used as secondary evidence. Its four options share one answer key. Scoring uses the selected option index.

The app replays timestamp-ordered attempts. For a previously observed skill, the effective prior at a new time is:

```text
d = max(0, elapsed days since the last direct or linked observation)
stability = 10 + 4 × min(6, current direct correct streak)
               + 2 × min(8, distinct directly attempted items)
p_effective = max(0.01, p_saved × exp(−0.23 × d / stability))
```

A skill without evidence stays at 0.30. This time-decay extension is a heuristic separate from the underlying BKT observation and learning steps.

## Bayesian update

The parameters vary with nominal question difficulty. All values are assumptions.

| Item level | P(G) Guess | P(S) Slip | P(T) Learn after practice |
| --- | ---: | ---: | ---: |
| 1 · introductory | 0.28 | 0.09 | 0.12 |
| 2 · applied | 0.23 | 0.15 | 0.10 |
| 3 · advanced | 0.19 | 0.22 | 0.08 |

Let `p = p_effective`. A correct response has likelihood `1−S` in the learned state and `G` in the unlearned state. An incorrect response has likelihood `S` in the learned state and `1−G` in the unlearned state. For likelihoods `a` and `b` and evidence weight `w`:

```text
p_evidence = p × a^w / (p × a^w + (1 − p) × b^w)
p_next = p_evidence + (1 − p_evidence) × T × w
w_primary = 1 / (1 + 0.70 × prior submissions of this item)
w_secondary = 0.25 × w_primary
```

For a first level-1 answer at `p = 0.30`, a correct response gives posterior evidence 0.58209 then next probability **0.63224**. A first incorrect response gives 0.05085 then **0.16475**. The additional learning transition represents opportunity to learn from practice and feedback. Because of that transition, a very low estimate can occasionally increase even after an incorrect reply.

Secondary updates discount the same response to one tagged prerequisite. Direct coverage and recent errors only count direct attempts. The association is a heuristic and can propagate a noisy signal.

## Review plan and item selection

**Weakness ranking** sorts directly practiced concepts by current estimated mastery. Every concept is independently ranked for recommendations. For a directly practiced concept, the base priority is `0.86 × (1−p) + 0.22 × errors`, with errors counted across up to three recent direct attempts. For a skill with no direct attempts the base is 0.46. The ranker adds up to 0.16 for directly unlocking unready dependents and 0.17 per overdue day, capped at three days. An unpracticed concept whose prerequisites all meet 0.67 gets a 0.24 advance bonus. Each blocked prerequisite subtracts 0.63; a blocked concept’s suggestion points to the lowest-estimated prerequisite.

**Spacing:** After observation, the review interval is one day if the last direct answer was incorrect or post-update mastery was below 0.45. Otherwise it is `min(14, 2 + 2 × direct correct streak)` days. The plan displays due dates relative to the current browser clock. No scheduled notifications are created.

**Item match:** For an item, estimated success is `p × (1−S) + (1−p) × G`. The selector minimizes distance to 0.65 predicted success plus penalties for exposure, distance from target difficulty and exceeding the prerequisite cap. Target difficulty changes at estimated mastery of 0.47 and 0.76. A blocked prerequisite sets a soft cap at level 2. Additional practice is voluntary; any graph lesson is accessible.

The seven-item placement form samples one introductory item per discipline. It provides broad initial coverage, followed by model-driven item selection. The 0.75 dashboard mastery flag requires at least one direct attempt. All-module means include unobserved priors. Trends show a cross-skill mean recomputed after each attempt.

## Retrieval

The offline knowledge index contains 21 passages. It normalizes text with Unicode NFKC, tokenizes English words and Chinese character bigrams, and removes common prompt terms. Each document includes its title, synonyms, explanatory text, formula and worked example. Title and keyword terms are counted three times. Term weights use log term frequency and smoothed IDF. Ranking adds a title/keyword overlap boost and a concept-name boost to cosine similarity. The top three items above a fixed score threshold can be shown. Low-scoring queries show a prompt to refine the search. Answers are existing lesson passages.

## References

- Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. [DOI](https://doi.org/10.1007/BF01099821)
- Manning, Raghavan, & Schütze. Scoring, term weighting and the vector space model. [Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/html/htmledition/scoring-term-weighting-and-the-vector-space-model-1.html)

