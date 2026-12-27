# AI and reuse disclosure

## AI used by the product

The running app executes a Bayesian knowledge-tracing update, ranks practice and spaced-review tasks with explicit rules, and uses TF-IDF retrieval over bundled lessons. It uses no remote model calls. Live item scores, probability updates and plan rankings are calculated from the active profile’s events. The opt-in simulation loads 18 authored sample events and is marked in the interface and exported report.

## AI assistance in development

OpenAI Codex was used to author and revise the interface, model implementation, bilingual curriculum and original questions, numerical simulations, testing scripts, documentation, diagram and demo workflow. The demo includes Microsoft Zira synthetic English narration synchronized to a scripted walkthrough. The video shows actual app interactions in an isolated browser profile using sample answers. The entrant supplied the project brief.

## Prior project review

| Project | Review and reuse |
| --- | --- |
| UrbanHeat Lab | Reviewed project layout and the documented use of synthetic datasets. No runtime files, algorithms, styles or images were copied. |
| EcoWatch AI | Reviewed project layout and the documented offline multispectral approach. GeoMentor’s NDVI instructions, synthetic grid and implementation were authored for this entry. No code or data was copied. |
| GeoFinance | Reviewed project layout and the documented bilingual offline conventions. The GeoMentor web interface, knowledge-tracing stack and report export are independent implementations. |
| GeoFlood | No matching project directory was located in the inspected Codex project folders, so it was not used. |

Runtime component reuse from prior projects: **none**. General browser APIs, the published BKT formulation and standard calculation methods are used and documented. Existing installed Chrome, Node.js and FFmpeg were used as production tools. The new deliverable is an independent project with a standalone folder and ZIP.

