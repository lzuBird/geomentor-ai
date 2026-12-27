# Model card

| Property | GeoMentor AI prototype |
| --- | --- |
| Model family | Bayesian Knowledge Tracing with difficulty-conditioned likelihoods, temporal decay and fractional evidence for item exposure and one tagged prerequisite |
| Parameters | Authored priors, guess, slip and learning transition values. See [methodology](METHODOLOGY.md). |
| Training data | None. In-app probabilities are computed by replaying answer evidence. |
| Input | Correctness derived from the submitted option, item difficulty, primary and optional prerequisite tag, timestamps and practice history |
| Output | Per-skill estimated mastery in [0, 1], evidence counts, explanations, and ranked review suggestions |
| Companion retrieval | TF-IDF scoring over 21 original bilingual lessons. Output comprises existing lesson passages, worked examples, and references. |
| Evaluation | Unit checks and scripted Chrome workflows. No human participants or classroom efficacy data. |

## Intended use

Formative self-study, instructional demonstration, and review planning for the bundled geography topics. The output helps learners decide what to review first and helps teachers discuss study strategies. A student can open any lesson and choose any lab regardless of the estimated probability.

## Boundaries and uncertainty

- Estimates come from a binary latent knowledge state, hand-set parameters and sparse observations. A seven-question check samples breadth and leaves many skills unevaluated.
- Item difficulty is an author label. Guessing, careless errors, accessibility differences and memorization can affect the signal. Repeated-item discount reduces one source of inflation.
- Prerequisites and secondary tags are curriculum hypotheses. Correlated skills and shared errors violate strict independence. Fractional evidence and time decay are extensions with no fitted calibration.
- The 67% readiness and 75% mastery flags are product thresholds. The app is unsuitable for high-stakes grading, placement decisions or evaluating teachers.
- Estimation uses browser time, is sensitive to session spacing and may behave differently if the system clock changes.
- The lexically matched lessons cover the bundled domain and can miss synonyms, misspellings or out-of-scope questions. Cross-language behavior is not benchmarked.
- Even where the numerical formulas are valid for the stated assumptions, synthetic lab data represent examples. Classroom impact and subgroup fairness are unmeasured.

## Controls and data

The learner report shows observed coverage alongside probabilities, recent errors, and reasons. Source passages and graph links make the study path inspectable. The browser stores no account fields or identifying profile information. Learners can export an HTML report and clear history. Simulated events have a visible profile label and separate lifecycle.

