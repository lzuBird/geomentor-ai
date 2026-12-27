# Test report

**Run date:** 27 December 2026  
**Environment:** Windows, Node.js 24.19.0, headless Chrome 159.0.8154.113, FFmpeg 9.1  
**Result:** 8 Node test groups and 13 Chrome workflow checks passed.

## Core and content verification

| Area | Test evidence |
| --- | --- |
| Curriculum and graph | Seven modules, 21 unique concepts, resolvable prerequisites and no prerequisite cycles. Each skill maps to three item difficulties. |
| Item bank and scoring | 63 original bilingual records, four distinct choices per question and complete explanations. Checked each answer key against an explicit expected answer and scored all 252 possible item responses. |
| Bayes calculation | Verified first level-1 response on a 0.30 prior. Correct: 0.63223880597. Incorrect: 0.16474576271. Checked difficulty-conditioned likelihoods across all three levels. |
| Adaptive history | Checked fractional exposure weights, secondary skill evidence, direct coverage, recency decay, chronological trend, and bounded percentages. |
| Recommendations | Checked error-driven review, blocked prerequisites, progression after readiness, due dates, and preference for a fresh item when another is available. |
| Placement, storage format | Seven disciplines represented in the placement check. Invalid choices, unknown questions and duplicate IDs are rejected when restoring storage. |
| Retrieval | Representative English and Chinese queries target the expected lesson. An unrelated query produces no results. |
| Numerical labs | Checked contour peak and slope, NDVI 0.50 and zero-denominator behavior, quarter-Earth and anti-meridian distances, Mercator scale, photo scale, and precipitation/temperature aggregates. |

## Chrome workflows

1. Opened `index.html` by `file://` in a fresh profile with network emulation offline. Learner history started empty.
2. Checked the browser Back and Forward controls between Overview and Knowledge map.
3. Selected NDVI in the 21-node map and verified its lesson and prerequisite.
4. Submitted correct and incorrect answers, observed the 30% → 63% and 30% → 16% updates, then refreshed and verified the answer and estimate persisted.
5. Completed placement with four correct answers out of seven and observed a ranked plan with mastery estimates and recent errors.
6. Operated all five labs, including real range controls and programmatic input events through the same browser handlers. Checked live outputs, NDVI pixel click, reset behavior and the linked scored exercise.
7. Used the study assistant, read the retrieved NDVI lesson and checked the unknown-query state.
8. Opened the dashboard, checked five correct answers out of eight resulting in 63% displayed accuracy, and verified the simulated profile did not modify the saved learner history.
9. Triggered an actual HTML report download and verified its contents, including the score, recommendations and trend.
10. At 390 px, checked all six views, Chinese text and Chinese retrieval. The language preference survived reload.
11. At 320 px, checked that all six views stay within the viewport. The map remains scrollable within its panel.
12. Confirmed both Cancel and Clear paths for local history. Confirmed the cleared state persisted.
13. Observed zero uncaught runtime exceptions and zero outbound HTTP/HTTPS requests during the offline workflow.

The tests use scripted data and emulated screen widths. Device-specific behavior and learning efficacy require separate evaluation.

## Findings corrected

- An initial terrain test had an incorrect hard-coded benchmark. Replaced it with a calculation from the specified Gaussian transect and verified the implementation against it.
- Corrected route restoration so browser Back does not write a new history entry. Added a Back/Forward regression check.
- The sandboxed Chrome launcher failed during local setup. The successful runs used an explicitly absolute, temporary profile in the workspace and the permitted host launcher.

## Media verification

- Six 1440 × 960 PNG screenshots captured from the app, including the clearly labeled simulated report.
- Architecture diagram exported as SVG and 1440 × 880 PNG.
- Demo run submitted seven actual answer events in an isolated profile. Captured 892 Chrome frames over 113 seconds. Inspected montage samples spanning the landing page, map, two BKT updates, review plan, two lab scenes, tutor and report.
- Final MP4 verified at 1440 × 900, 24 fps, H.264 video and AAC English narration. FFmpeg decoded both streams without errors. Contains 17 burned-in English caption cues with matching SRT. No background music.

## Reproduce

Run `node --test tests/core.cjs`. To reproduce the Chrome run, use `node tests/browser.cjs` with the optional environment variables documented in [README](README.md).

