# GeoMentor AI

**Adaptive Geography Learning and Intelligent Tutoring Platform**  
地理科学AI自适应学习与智能辅导平台

ForgeHacks December 2026 · AI + Education

GeoMentor helps learners decide which geography skill to study next. It combines a bilingual prerequisite map, an evidence-based mastery estimate, original exercises, and hands-on geography labs.

![GeoMentor AI home screen](screenshots/01-overview.png)

## Run it offline

1. Extract the ZIP to a regular folder and open [index.html](index.html) in a current browser. Keep the `assets` folder next to it.
2. Click **Start diagnostic**. A seven-item placement check samples physical geography, human geography, climatology, remote sensing, GIS, quantitative geography and photogrammetry.
3. Check an answer and inspect the before/after estimate. Use **Knowledge map**, **Geography labs** and **Learning report** to follow the resulting recommendation.
4. Click **Try simulation** to explore example records in a separate, clearly marked profile. Entering it again starts a fresh simulation.

The local file path and any HTTPS deployment keep distinct browser storage. Use the same browser profile and entry URL to resume, or download an HTML report to take a portable snapshot. A hosted copy can be served by any static web host. Opening the extracted files supports offline use without a prior visit.

## What is included

- **Knowledge map:** 21 topics, prerequisite arrows, lesson explanations, worked examples, difficulty and per-skill evidence.
- **Diagnostic and practice:** 63 original bilingual multiple-choice items across three item difficulties. Per-answer scoring and Bayesian updates feed the review plan.
- **Five labs:** contours and slope, map projection and great-circle distance, NDVI, aerial photo scale, and climate graphs. Inputs are synthetic and controls update the results directly.
- **Study assistant:** TF-IDF lesson retrieval in English and Simplified Chinese, with formulas, examples and lesson sources.
- **Learning report:** accuracy, practiced and high-mastery counts, module means, recent attempts, observed weaknesses, trend, explainable recommendations, HTML export and history clearing.

## Explore the implementation

| File | Purpose |
| --- | --- |
| `index.html`, `assets/styles.css`, `assets/app.js` | Offline shell, bilingual interface, routes, history and export |
| `assets/knowledge.js`, `assets/questions.js` | Bilingual lessons, prerequisite graph and original items |
| `assets/engine.js` | BKT, chronological replay, spaced review ranking and TF-IDF |
| `assets/calculations.js`, `assets/labs.js` | Numerical models and Canvas rendering |
| `tests/` | Node functional checks and headless Chrome workflows |

[Architecture diagram](ARCHITECTURE.svg) · [Methodology](METHODOLOGY.md) · [Data dictionary](DATA_DICTIONARY.md) · [Model card](MODEL_CARD.md) · [Test report](TEST_REPORT.md) · [AI disclosure](AI_DISCLOSURE.md) · [Submission guide in Chinese](SUBMISSION_GUIDE.md)

## Tests

Run `node --test tests/core.cjs` from the project directory. Node 24 was used for the supplied runs. For the optional Chrome flow, set `GEOMENTOR_BROWSER` to a Chromium executable if it differs from the default Windows Chrome path. Set `GEOMENTOR_WORK` to an existing writable directory for profile and download checks, then run `node tests/browser.cjs`. Browser tests start a temporary, isolated profile. Set `GEOMENTOR_SHOTS=1` only when intentionally regenerating the gallery.

## Demonstration

[DEMO.mp4](DEMO.mp4) is a 1 min 53 sec recording of scripted interactions with a fresh local app profile, with English narration and burned-in English captions. [DEMO.srt](DEMO.srt) contains the caption text.

## Scope and license

This is a formative-learning prototype. The BKT parameters are hand-set, and outcomes have yet to be validated with learners. Records stay in browser storage. Lesson citations open externally when selected.

The project is available under the [MIT license](LICENSE).

