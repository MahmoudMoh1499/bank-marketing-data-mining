# Part B Presentation Script — Data Preprocessing & Classification Modeling

**Target Duration:** ~2 minutes 45 seconds (8 slides)  
**Audience:** University Data Mining Course (Instructor & Peers)

---

### Slide 1 — Title Slide (~10 seconds)
> Good [morning/afternoon], everyone. Building directly on our Part A findings, today we present **Part B** of our Data Mining project: *Leak-Free Preprocessing and Classification Modeling*, comparing a **Decision Tree** and a **Neural Network (`MLPClassifier`)** on the UCI Bank Marketing dataset.

---

### Slide 2 — Leak-Free Preprocessing & Experimental Setup (~20 seconds)
> To guarantee a fair, leak-free evaluation, we kept the original CSV untouched, removed the **12 exact duplicate rows** (`41,176` records remaining), retained `"unknown"` as an informative category, replaced the `pdays = 999` sentinel with `pdays_contacted` and `pdays_clean`, and **strictly excluded `duration`** to prevent post-call leakage.  
> We created a single **stratified 80/20 train/test split** (`32,940` train / `8,236` test, `random_state=42`), saved the split indices, and wrapped `OneHotEncoder(handle_unknown="ignore")` and `StandardScaler` inside scikit-learn `Pipeline`s fitted strictly on training folds. All hyperparameter tuning used **5-fold Stratified Cross-Validation on training data only**.

---

### Slide 3 — Baseline Classification & The Accuracy Trap (~20 seconds)
> We first evaluated a majority-class baseline, `DummyClassifier(strategy="most_frequent")`, which predicts `"no"` for every client.  
> It achieves **88.73% accuracy**, yet gets **0.00% precision, 0.00% recall, 0.00% F1-score**, and **0.500 ROC-AUC**—missing all **928 actual subscribers** in the test set. This proves why accuracy alone is misleading under our `7.88 : 1` imbalance and why we focus on minority-class **F1, Recall, Precision, ROC-AUC, and PR-AUC**.

---

### Slide 4 — Decision Tree Classification (~25 seconds)
> We ran 5-fold CV across 60 `DecisionTreeClassifier` combinations varying `criterion` (Gini/Entropy), `max_depth`, `min_samples_leaf`, and `class_weight`.  
> Every top-performing configuration used `class_weight="balanced"`. Our best model—**Entropy, `max_depth=6`, `min_samples_leaf=30`, `balanced`**—achieved **0.5223 F1**, **60.56% recall** (562/928 subscribers caught), and **0.8003 ROC-AUC**, far outperforming the best unweighted tree (`F1 = 0.3713`, `Recall = 28.45%`). Its top splits—`nr.employed`, `cons.conf.idx`, `euribor3m`, and `pdays_contacted`—directly confirm our Part A EDA.

---

### Slide 5 — Neural Network Classification (`MLPClassifier`) (~25 seconds)
> Next, we tested 8 `MLPClassifier` configurations with `StandardScaler` across hidden layer sizes, `relu`/`tanh` activations, learning rates, batch sizes, and `max_iter`.  
> At `max_iter=50`, Adam failed to converge on **5 out of 5 folds** (`ConvergenceWarning`), whereas `max_iter=200` with `early_stopping=True` resolved convergence warnings completely (**0/5 folds**). Because scikit-learn's `MLPClassifier` lacks `class_weight="balanced"`, our CV-selected converged model (`(64, 32), relu, lr=0.01, bs=256`) was conservative at the default `0.50` threshold (`61.25%` precision, `23.17%` recall, `0.3362` F1). Applying a **train-only out-of-fold threshold (`t = 0.22`)** more than doubled recall to **48.38%** and lifted F1 to **0.4706**.

---

### Slide 6 — Fair Model Comparison: Metrics & Confusion Matrices (~20 seconds)
> Comparing all models on the **exact same 8,236-customer test set**: notice that the Dummy baseline (`88.73%`), Unweighted Decision Tree (`89.15%`), and Default MLP (`89.69%`) all beat the Balanced Decision Tree (`87.52%`) on raw accuracy—yet miss **71% to 100%** of subscribers. On minority-class detection, the **Balanced Decision Tree** leads clearly with **0.5223 F1** and **60.56% recall**, followed by the **CV-tuned MLP** at **0.4706 F1**.

---

### Slide 7 — ROC & Precision-Recall Curve Analysis (~20 seconds)
> Threshold-independent curves confirm this ranking. The **Balanced Decision Tree** dominates both **ROC-AUC (0.800)** and **PR-AUC (0.458)**—delivering more than a **4× precision lift** over the `11.27%` no-skill baseline—while the **MLP** tracks closely at **0.781 ROC-AUC** and **0.430 PR-AUC**, offering higher precision when operating at stricter call budgets.

---

### Slide 8 — Conclusions, Limitations & Next Steps (~15 seconds)
> In conclusion, the **pruned, class-weighted Decision Tree** is our strongest overall classifier for subscriber capture and business interpretability, while the **MLP** offers a high-precision alternative under tight call limits. Key limitations include `MLPClassifier`'s lack of native class weighting and evaluating in-period rather than out-of-time temporal splits across 2008–2010.  
> Next, we move to **Part C (K-Means Customer Segmentation)** and **Part D (Apriori Association Rule Mining)**. Thank you!
