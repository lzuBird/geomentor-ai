# Data dictionary

The repository bundles original bilingual learning content and locally defined synthetic examples. It requires no remote data downloads. Lesson references are provided as optional reading.

## Content tables

| Entity | Fields and units |
| --- | --- |
| Module | `id` stable string; `en` and `zh` names; `color` and `icon` interface styling |
| Concept | `id`, `module` foreign key; `en`, `zh` titles; `level` 1–3; `requires` directed prerequisite ID list; bilingual `body` and `example`; optional `formula`; multilingual `keywords` |
| Item | `id`, `skill` primary concept, `secondary` 0–1 prerequisite IDs; `difficulty` 1–3; bilingual `prompt`, four bilingual `options` in display order, zero-based integer `answer`, bilingual `explanation` |
| Bilingual text | Object `{en, zh}` with both translations stored together |

Source rows in `assets/questions.js` place the correct option first for authoring. The runtime deterministically places it in one of the four display positions and stores that zero-based answer index. There are 7 modules, 21 concepts and 63 items.

## Learner profile

| Field | Type and meaning |
| --- | --- |
| `geomentor.learning.v1` | localStorage key for one browser learner profile |
| `records[].id` | Locally generated unique answer-event string |
| `records[].q` | Item ID referencing the content table |
| `records[].choice` | Selected zero-based option index |
| `records[].mode` | `diagnostic`, `practice` or `lab` |
| `records[].time` | UTC epoch milliseconds from the browser clock |
| `quiz` | Current session: mode, ordered item IDs, current index, scored answer-event IDs and completion flag |
| `geomentor.locale.v1` | Interface language (`en` or `zh`) |
| Simulation | In-memory profile initialized from 18 authored example events. Banner and export identify simulation. Demo flag and example outcomes are outside learner storage. |
| Report | Downloaded static HTML with a generation timestamp, profile label, computed aggregates, evidence-backed plan and attempt outcome history |

Derived state includes probabilities, practice counts, recent direct error list, item exposure counts, estimated due dates and the mastery trend. It is recomputed from the answer log. The app has one local profile per browser storage scope and includes no sign-in, identity fields, telemetry or analytics service. Search terms and lab settings are held in memory.

## Lab inputs

| Lab | Variables and assumptions |
| --- | --- |
| Terrain | Single synthetic elliptical Gaussian hill on 100 m base elevation. Relief and contour interval in m. The drawing covers a nominal 1,000 m horizontal width for the westward transect. Grade is 100 × rise/run. |
| Projection/distance | User-selected latitude and longitude pairs in degrees. Projection uses spherical Mercator or equirectangular coordinates and radius 6,378,137 m. Display latitude limited to ±85°. Distance uses the haversine formula with a mean Earth radius of 6,371.0088 km. |
| NDVI | Unitless red and near-infrared reflectances from 0 to 1, synthetic grid of 24 × 13 pixels. A 0 denominator gives an undefined result. Clicking the grid reads a modeled pixel. |
| Aerial photo scale | Focal length in mm, camera height above level ground in m and photo length in mm. Scale denominator is converted height divided by focal length. Ground distance is photo length times the denominator, converted to m. |
| Climate | Twelve synthetic monthly temperatures in °C and precipitation totals in mm. User adjusts a uniform temperature offset and precipitation multiplier. Monthly simulated rainfall is rounded to whole mm before summing. |

Further reading: [USGS contour maps](https://www.usgs.gov/faqs/what-a-topographic-map), [USGS NDVI](https://www.usgs.gov/landsat-missions/landsat-normalized-difference-vegetation-index), [PROJ Mercator](https://proj.org/en/stable/operations/projections/merc.html), [Esri Global Moran’s I](https://pro.arcgis.com/en/pro-app/latest/tool-reference/spatial-statistics/h-how-spatial-autocorrelation-moran-s-i-spatial-st.htm).

