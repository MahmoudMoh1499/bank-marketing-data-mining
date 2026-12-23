# Customer Behavior Analysis and Term Deposit Subscription Prediction

Academic Data Mining project analyzing the **UCI Bank Marketing (`bank-additional-full.csv`)** dataset to understand customer behavior, predict term deposit subscription (`y`), discover customer segments, and uncover association patterns.

> **Completed Phases (Full Project Pipeline):**
> - **Part A:** Data Understanding, Dataset Inspection & Exploratory Data Analysis (EDA) + Executive Slide Deck
> - **Part B:** Leak-Free Preprocessing, Stratified 80/20 Split, Baseline (`DummyClassifier`), Decision Tree (`DecisionTreeClassifier`), Neural Network (`MLPClassifier`), Fair Model Comparison + Executive Slide Deck
> - **Part C:** Unsupervised Customer Segmentation using **K-Means Clustering (`K = 6`)**, PCA Visualization, Target-Free Cluster Profiling, Post-Hoc Subscription Analysis + Study & Viva Slide Deck
> - **Part D:** **Apriori Association Rule Mining** (Dual-Track: Subscription Rules & Target-Free Customer Profile Rules), Support Sensitivity Analysis, Redundancy Pruning & Cross-Technique Synthesis

---

## Project Structure

```text
data-mining/
├── data/
│   ├── bank-additional-full.csv                 # Original UCI dataset (41,188 x 21; untouched)
│   ├── train_test_split_indices.json            # Saved stratified 80/20 split indices (Part B)
│   ├── clustering_metrics.csv                   # K=2..10 inertia & silhouette metrics (Part C)
│   ├── cluster_assignments.csv                  # Row-aligned cluster labels & post-hoc y (Part C)
│   ├── apriori_frequent_itemsets.csv            # Track 1 frequent itemsets (Part D)
│   ├── apriori_rules_subscription.csv           # Track 1 pruned y=yes & y=no rules (Part D)
│   └── apriori_rules_customer_profiles.csv      # Track 2 target-free profile rules (Part D)
├── models/
│   └── kmeans_customer_segmentation.joblib      # Fitted target-free K-Means pipeline (K=6)
├── notebooks/
│   └── bank_marketing_analysis.ipynb            # Unified Parts A + B + C + D notebook (fully executed)
├── presentation/
│   ├── part_a_eda_presentation.pptx & part_a_speaker_script.md
│   ├── part_b_classification_presentation.pptx & part_b_speaker_script.md
│   ├── part_c_clustering_presentation.pptx & part_c_study_guide.md
│   └── final_project_presentation.pptx & final_presentation_study_guide.md
├── src/
│   ├── __init__.py                              # Package exports
│   ├── data_utils.py                            # Part A data loading & inspection utilities
│   ├── modeling_utils.py                        # Part B leak-free preprocessing & evaluation helpers
│   ├── clustering_utils.py                      # Part C target-free K-Means & profiling helpers
│   ├── association_utils.py                     # Part D dual-track Apriori & rule pruning helpers
│   └── plot_utils.py                            # Consistent Matplotlib/Seaborn visualization helpers
├── tests/
│   └── test_association_utils.py                # Unit tests for Part D utilities & plotting
├── requirements.txt                             # Python package dependencies
├── .gitignore                                   # Git ignore rules
└── README.md                                    # Project overview, setup, and execution guide
```

---

## Part C — Customer Segmentation Using K-Means Clustering

- **Objective:** Discover customer segments purely from customer, campaign-history, and macroeconomic attributes without using `y`.
- **Features Used (`16` → `59` encoded dimensions):** `6` standardized numeric (`age`, `campaign`, `previous`, `pdays_contacted`, `pdays_clean`, `nr.employed`) + `10` one-hot categorical (`"unknown"` retained). Excluded `y`, `duration`, and 4 collinear macro indicators (`41,176` deduplicated rows).
- **Final Selected `K = 6`:** Practical compromise balancing the elbow inflection (`-6.30%` drop at `K=6` flattening to `-4.10%` at `K=7`), local Silhouette peak (`0.1203` on 5,000-row sample), and balanced sizes (`3.68%–31.29%`), rejecting the degenerate `K = 2` split (`96.31%` vs `3.69%`).
- **Post-Hoc Subscription Findings (`11.27%` baseline):** **Clusters 4 (`63.83%`), 1 (`21.50%`), and 5 (`12.97%`)** cover **`34.16%`** of customers yet capture **`71.48%`** of all subscriptions; **Clusters 2 (`3.97%`, landline)** and **3 (`4.05%`, 12.73 avg calls)** represent key cost-reduction targets.

---

## Part D — Association Rule Mining Using Apriori

- **Objective:** Discover interpretable descriptive *if–then* patterns across `41,176` deduplicated customer transactions using `mlxtend.frequent_patterns.apriori` (`low_memory=True`) and `association_rules`.
- **Feature Selection & Binning:**
  - *Binned numerical (`4`):* `age_group` (`17–25`, `26–35`, `36–55`, `56+`), `campaign_group` (`1`, `2–3`, `4–5`, `6+` calls), `pdays_status` (`Never_999`, `Recent_0_27d`), and `macro_emp` (`nr.employed`: `<5100`, `5100–5200`, `>=5200`).
  - *Categorical (`8`, retaining `"unknown"`):* `job`, `marital`, `education`, `default`, `housing`, `loan`, `contact`, `poutcome`.
  - *Excluded:* `duration` (post-call leakage), `4` collinear macro indicators, `previous` (`100%` exact duplicate of `poutcome=nonexistent`), `month`, and `day_of_week`.
- **Dual-Track Final Parameters & Outputs:**
  - **Track 1 — Subscription Rules (`y` consequent only; `41,176 × 53` boolean items):** `min_support = 0.015` (`618` rows), `max_len = 3` → **`4,321` frequent itemsets**, **`15` retained `y=yes` rules** (`min_conf = 0.25`, `min_lift = 1.50`), and **`19` retained `y=no` rules** (`min_conf = 0.90`, `min_lift = 1.02`, accounting for `y=no` max theoretical lift `1 / 0.8873 = 1.127`). Exported to `data/apriori_frequent_itemsets.csv` and `data/apriori_rules_subscription.csv`.
  - **Track 2 — Customer & Campaign Profile Rules (`y` strictly excluded; `41,176 × 51` boolean items):** `min_support = 0.05` (`2,059` rows), `max_len = 3`, `min_conf = 0.60`, `min_lift = 1.20` → **`1,518` frequent itemsets** and **`48` retained non-redundant rules**. Exported to `data/apriori_rules_customer_profiles.csv`.
- **Key Highlights:**
  - Top `y=yes` rules: `{macro_emp=Low_lt5100, poutcome=success} -> {y=yes}` (`Lift = 5.91`, `Conf = 66.59%`), `{age_group=Senior_56_plus, macro_emp=Low_lt5100} -> {y=yes}` (`Lift = 3.54`, `Conf = 39.88%`).
  - Top `y=no` rules: `{macro_emp=Mid_5100_5200} -> {y=no}` (`Conf = 95.87%`, `Lift = 1.08`), `{default=unknown} -> {y=no}` (`94.85%`), `{contact=telephone} -> {y=no}` (`94.77%`), `{campaign_group=6_plus_calls} -> {y=no}` (`94.51%`).
  - Top Track 2 profile rules: `{education=professional.course} -> {job=technician}` (`Lift = 3.87`), `{poutcome=failure} -> {macro_emp=Low_lt5100}` (`Conf = 83.56%`, `Lift = 2.55`), `{default=unknown, macro_emp=Mid_5100_5200} -> {contact=telephone}` (`Conf = 86.43%`, `Lift = 2.37`).
- **Important Limitations:** Discretization sensitivity; `campaign_group` is observed during (not before) a campaign; residual mild redundancy when high-prevalence items (e.g., `default=no`) pair with strong predictors; association reflects co-occurrence, **not causation**.

---

## Environment Setup & Execution

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# Run Part D unit tests
python -m unittest discover -s tests -v

# Execute the complete Parts A-D notebook end-to-end
jupyter nbconvert --to notebook --execute --inplace notebooks/bank_marketing_analysis.ipynb
```

---

## Citation

S. Moro, P. Cortez, and P. Rita (2014). *A Data-Driven Approach to Predict the Success of Bank Telemarketing*. Decision Support Systems, Elsevier, 62:22–31.
