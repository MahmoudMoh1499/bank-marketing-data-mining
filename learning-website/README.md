# Interactive Study & Viva Platform — Bank Marketing Data Mining Project

A standalone, zero-dependency (**HTML5 + CSS3 + Vanilla JavaScript**) educational web application designed specifically for studying, understanding, and defending our UCI Bank Marketing Data Mining project (**Parts A, B, C, and D**).

---

## Key Features

- **100% Grounded in Verified Project Outputs:** All numbers, classification metrics, `K = 2..10` clustering metrics, 6-cluster post-hoc subscription profiles, and Apriori rules come directly from our executed notebook and exported CSV deliverables.
- **Bilingual Study Modes (`EN + عربي` / `EN` / `عربي`):** Side-by-side Simple English technical explanations and RTL **Egyptian Arabic** explanations with instant switching.
- **Light & Dark Theme + Progress Tracking:** Preferences, section completion progress, and best quiz scores are saved locally in `localStorage` (no backend or login required).
- **Global Concept Search:** Instant search across Parts A–D concepts and all 20 viva questions.
- **Interactive Learning Labs & Calculators:**
  - **Part A:** Class Imbalance Trap simulator, Data Leakage (`duration`) toggle, Live `OneHotEncoder` (`unknown` retained), Live `StandardScaler` using actual dataset means/stds.
  - **Part B:** Interactive Confusion Matrix & Metrics Calculator (`TP, TN, FP, FN` + instant presets for all 5 actual project models) + SVG Model Comparison chart.
  - **Part C:** Real SVG Elbow/Silhouette & 6-Cluster Post-Hoc Subscription charts + **Interactive 2D K-Means Educational Simulation** (clearly labeled as synthetic illustrative points).
  - **Part D:** Live CSV **Dual-Track Apriori Rule Explorer** (filter by support, confidence, lift, consequent, and search; click any rule for bilingual plain-language interpretation) + interactive Support/Confidence/Lift/Leverage/Conviction calculator.
- **Viva Preparation & Randomized Quiz:** 20-question filterable Viva Bank (Beginner / Intermediate / Hard) + randomized 16-MCQ quiz with immediate explanations and **Retry Incorrect** mode.
- **Final Revision Sheet:** Key numbers, formulas, common viva traps, 30-second pitch, and 2-minute spoken summary.

---

## Folder Structure

```text
learning-website/
├── index.html                           # Single-page semantic HTML5 application
├── css/
│   └── styles.css                       # Responsive Light/Dark + RTL Arabic CSS3 system
├── js/
│   ├── project-data.js                  # Verified project outputs & offline fallback bundle
│   ├── content-data.js                  # Bilingual Part A–D cards, 20 Viva Qs, 16 MCQs
│   ├── charts.js                        # Pure SVG verified charts + Canvas K-Means sandbox
│   ├── calculators.js                   # Part A, B, and D interactive calculators
│   ├── rule-explorer.js                 # Live CSV parser & dual-track Apriori explorer
│   ├── viva-quiz.js                     # Viva bank filters & randomized interactive quiz
│   └── app.js                           # Navigation, search, progress, theme & language
├── data/                                # Read-only copies of verified project CSVs
│   ├── apriori_frequent_itemsets.csv
│   ├── apriori_rules_subscription.csv
│   ├── apriori_rules_customer_profiles.csv
│   └── clustering_metrics.csv
└── README.md                            # This documentation
```

---

## How to Run Locally

### Option 1 — Recommended (Live CSV Fetching via Python HTTP Server)
From the **project root** (`/home/mahmoud/Documents/Me/data-mining`):

```bash
python3 -m http.server 8000
```

Then open in your browser:
`http://localhost:8000/learning-website/`

*(Alternatively, run `python3 -m http.server 8000 --directory learning-website` and open `http://localhost:8000/`.)*

### Option 2 — Direct File Open (Offline)
Double-click `learning-website/index.html` in any modern browser. If `file://` CORS blocks `fetch()`, the Rule Explorer automatically falls back to the verified embedded snapshot (`js/project-data.js`) and indicates this in the data-source badge.

---

## How Actual Project Data Is Loaded

1. `js/rule-explorer.js` attempts `fetch("../data/apriori_rules_subscription.csv")` and `fetch("../data/apriori_rules_customer_profiles.csv")` first (directly reading the live project deliverables).
2. If served from inside `learning-website/`, it falls back to `./data/*.csv`.
3. If opened via `file://` without an HTTP server, it falls back seamlessly to `window.VERIFIED_PROJECT_DATA` in `js/project-data.js`.

---

## How to Update Content

- **Update educational cards, Viva Qs, or Quiz MCQs:** Edit `learning-website/js/content-data.js`.
- **Sync new CSV deliverables:** Copy updated CSVs from `data/` to `learning-website/data/` and regenerate `js/project-data.js`.

---

## Browser Compatibility

Works in all modern desktop and mobile browsers (Chrome, Firefox, Edge, Safari) with zero external CDN dependencies or build steps.
