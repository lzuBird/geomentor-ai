# GeoMentor AI — Adaptive Geography Learning and Intelligent Tutoring Platform

**Track:** AI + Education  
**Elevator pitch:** An offline geography tutor that turns each answer into an explainable mastery update and a personalized next step.

## Inspiration

After a geography quiz, a student may know their score and still have to decide whether to revisit the concept, practice a prerequisite, or try a harder question. Geography also depends on relationships that are hard to see in a flat question list. Reading a climate graph and explaining a rain shadow draw on different skills, and understanding reflectance helps make sense of NDVI.

## What it does

GeoMentor asks seven placement questions across seven disciplines. Each answer updates the relevant skill estimate. The knowledge map explains how 21 topics connect, and a 63-item original bilingual bank supports follow-up practice at three levels. The study assistant retrieves definitions, formulas and worked examples from local lessons. Five interactive labs let students manipulate terrain, projections, spectral bands, photo scale and climate series. A learning report shows the evidence behind the review plan and can be exported as HTML.

## Target users

Senior secondary geography learners, introductory university students in geography, GIS or remote sensing, self-directed learners, and teachers looking for a formative practice resource. The software has English and Simplified Chinese interfaces and runs from local files.

## How we built it

The project uses native HTML, CSS, JavaScript, Canvas and localStorage. Structured lesson and item records drive the knowledge map, tutor and diagnostics. An attempt is scored, appended to the local profile and replayed through the same model used to render the feedback, recommendation, map and report. The code, lessons, labs and visuals were developed for this entry with assistance from OpenAI Codex. The disclosure records the reference review and production tools.

## AI methodology

Difficulty-conditioned Bayesian Knowledge Tracing updates a probability for each skill from answer evidence and a learning transition. Prior evidence comes from the student’s actual saved attempts. Repeated items and linked skills receive lower observation weights. Time since practice and recent practice history modify the estimated retention and review date. The ranker uses mastery, recent errors, elapsed review time and prerequisite readiness, and selects an item based on predicted success, difficulty and exposure. The study assistant ranks local passages with TF-IDF and cosine similarity.

## Real-world impact

A learner can move from one incorrect answer to a specific concept, a worked example and a new practice item. The labs connect calculations to visible geographic changes. Offline access can make the tool useful in settings with inconsistent connectivity or no paid API access. These are intended uses and benefits. The prototype has not measured learning outcomes.

## Challenges

A short placement check provides sparse evidence. The UI exposes starting priors and distinguishes direct practice from linked evidence. The recommendation engine balances review of observed errors with exploring skills that are still untested. The simulations explicitly mark their inputs and show the assumptions behind the calculations.

## Accomplishments

The deliverable includes an offline prototype with 21 linked skills, 63 original bilingual items, five live numerical labs, explainable recommendations, retrieval and HTML report export. Reproducible numerical tests and scripted Chrome tests cover probability updates, scoring, graph interaction, lab controls, storage, export and mobile layout.

## What we learned

The build showed that separating observations, probability estimates and recommendation rules makes the tutor easier to verify. A clear explanation of study priorities benefits from showing both the available evidence and the prerequisite threshold. The geography labs make model assumptions easier to discuss through specific quantities and results.

## Limitations

Mastery probabilities are model estimates. The parameters are heuristic and have not been fitted or validated with student data. Topics, languages and item formats are limited. Lexical search can miss synonyms or unfamiliar wording. The labs use simplified synthetic examples. Browser storage is local to a profile and can be removed by browser settings.

## What's next

Expand the question bank and lesson vocabulary, add accessible alternate lab interactions, and evaluate item quality with geography educators. With an appropriate study protocol and consent, collect anonymized practice sequences to calibrate parameters and compare learning pathways against a fixed-order baseline.

## Built with

HTML · CSS · JavaScript · HTML Canvas · Web Storage · Bayesian Knowledge Tracing · TF-IDF · Node.js test runner · Chrome DevTools Protocol · FFmpeg

