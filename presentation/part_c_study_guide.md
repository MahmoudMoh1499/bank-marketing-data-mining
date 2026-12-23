# Part C Study & Viva Preparation Guide — Customer Segmentation Using K-Means

**Project:** Customer Behavior Analysis and Term Deposit Subscription Prediction  
**Dataset:** UCI Bank Marketing (`data/bank-additional-full.csv` — `41,188` raw rows → `41,176` deduplicated rows)  
**Companion Deck:** `presentation/part_c_clustering_presentation.pptx` (15 slides with embedded A–E speaker notes)

---

## 1. شرح Part C بالتفصيل (بالعامية المصرية)

### ليه عملنا Clustering أصلاً؟ (الفرق بين Part B و Part C)
- في **Part B (Classification)** كنا شغالين **Supervised Learning** — يعني كنا مدّيين الموديل الإجابة الصح (عمود **`y`**: اشترك `yes` ولا لأ `no`) عشان يتعلم **يتوقع** العميل الجديد هيشترك ولا لأ.
- في **Part C (Clustering)** إحنا شغالين **Unsupervised Learning** — يعني **شيلنا عمود `y` خالص**! هدفنا مش التوقع، هدفنا إننا نكتشف **مجموعات طبيعية للعملاء (Customer Segments)** متشابهين في صفاتهم وسلوكهم في الحملات عشان البنك يعرف يتعامل مع كل شريحة بأسلوب تسويقي مناسب.
- **قاعدة منع التسريب (Strict Anti-Leakage):** عمود `y` مدخلش لا في الـ Preprocessing، ولا في اختيار `K`، ولا في تدريب `K-Means`، ولا موجود في الموديل المحفوظ (`models/kmeans_customer_segmentation.joblib`). رجّعنا `y` بس **في الآخر خالص (Post-Hoc Analysis)** عشان نشوف كل مجموعة طلعت بنسبة اشتراك كام.

### تجهيز البيانات وهندسة الخصائص (Data Prep & Feature Engineering)
1. **إزالة التكرار:** شيلنا نفس الـ **12 صف المكررين** زي Part B (في الذاكرة فقط من غير تعديل ملف الـ CSV الأصلي) فبقى عندنا **`41,176` عميل**.
2. **الأعمدة اللي استبعدناها وليه:**
   - **`y`**: لأن ده Unsupervised Learning.
   - **`duration`**: مدة المكالمة مبتتعرفش غير بعد ما المكالمة تخلص (Data Leakage)، فمينفعش نقسم العملاء بيها قبل ما نتصل.
   - **4 مؤشرات اقتصادية مكررة** (`emp.var.rate`, `euribor3m`, `cons.price.idx`, `cons.conf.idx`): لأن في Part A لقينا ارتباطهم ببعض عالي جداً (`r = 0.91` لـ `0.97`). لو دخلنا الخمسة مع بعض، الاقتصاد هيسيطر 5 أضعاف على المسافات في K-Means. فاختارنا مؤشر واحد ممثل وهو **`nr.employed`**.
3. **حل مشكلة `pdays = 999` (Sentinel Value):**
   - في `96.32%` من البيانات، `pdays = 999` — ده مش 999 يوم، ده كود معناه "متكلمش قبل كده". الأيام الحقيقية من `0` لـ `27` يوم بس!
   - عشان رقم `999` ميبوظش المسافات في K-Means، قسمنا العمود لاثنين:
     - **`pdays_contacted`**: `1` لو اتكلم قبل كده، `0` لو لأ.
     - **`pdays_clean`**: عدد الأيام الحقيقي (`0–27`) لو اتكلم، و`0` لو لأ. وشيلنا `pdays` الأصلي.
4. **الـ Preprocessing Pipeline (`16` ميزة → `59` ميزة مشفّرة):**
   - **6 أعمدة رقمية** (`age`, `campaign`, `previous`, `pdays_contacted`, `pdays_clean`, `nr.employed`) → عملنالها **`StandardScaler`** (متوسط 0 وانحراف معياري 1) عشان عمود كبير زي `nr.employed` (~5167) ميسحقش عمود صغير زي `age` (~40).
   - **10 أعمدة فئوية (Categorical)** (`job`, `marital`, `education`, `default`, `housing`, `loan`, `contact`, `month`, `day_of_week`, `poutcome`) → احتفظنا بـ `"unknown"` كفئة صالحة وعملنا **`OneHotEncoder(handle_unknown="ignore")`** فطلع 53 عمود صفر وواحد.
   - جمعنا الاتنين في **`ColumnTransformer`** جوه **`Pipeline`** → المجموع **`59` عمود**.

### إزاي K-Means بتشتغل وإزاي اخترنا `K = 6`؟
- **خطوات K-Means:** (1) بتختار `K` مراكز بداية (**Centroids**) ← (2) بتحسب **المسافة الإقليدية (Euclidean Distance)** بين كل عميل وكل مركز ← (3) بتنسب كل عميل لأقرب مركز ← (4) بتحدّث كل مركز إنه يبقى المتوسط الحسابي لعملاء مجموعته ← (5) بتكرر لحد ما المراكز تثبت (**Convergence**). الموديل النهائي ثبت في **11 لفة بس** (`max_iter=300`, `n_init=20`, `random_state=42`).
- **اختيار `K` (من `2` لـ `10`):**
  - **Inertia (Elbow Method):** محسوبة على كل البيانات (`41,176` صف). دايماً بتقل لما `K` يزيد. النزول كان قوي لحد **`K = 6` (`-6.30%`)**، وبعدها هدي جامد عند `K = 7` (`-4.10%`) و`K = 8–10` (`-2.5%` لـ `-3.1%`).
  - **Silhouette Score:** محسوب على عينة ثابتة **5,000 عميل** (`random_state=42`) عشان السرعة. **ليه مخترناش `K = 2` رغم إنه أعلى رقم (`0.5577`)؟** لأنه حط `96.31%` من العملاء في مجموعة واحدة و`3.69%` بس في التانية — تقسيم غير عملي!
  - **ليه اخترنا `K = 6` كحل عملي متوازن (Practical Compromise):** قمة محلية في Silhouette (`0.1203` أعلى من `K=5` و`K=7`) + نقطة كوع واضحة + أحجام مجموعات متوازنة (`3.68%` لـ `31.29%`) + بنتجنب المجموعة الصغيرة جداً (`0.78%` = 320 عميل) اللي بتظهر من `K = 8`.

### ملخص الـ 6 مجموعات والنتيجة البعدية (Post-Hoc Subscription)
- **Cluster 0 (`30.53%`, `12,570` عميل):** 100% موبايل، أغلبهم إدارة وخريجين جامعات، اتكلموا في وقت التوظيف العالي (`5,221.5`) → اشتراك **`5.93%`**.
- **Cluster 1 (`20.52%`, `8,451` عميل):** أصغر سناً (الوسيط 36)، 89.4% موبايل، 35.7% عُزّاب، وقت التوظيف المنخفض (`5,078.6`) → اشتراك **`21.50%`** (`1,817` مشترك — أكبر عدد مشتركين!).
- **Cluster 2 (`31.29%`, `12,883` عميل):** 100% تليفون أرضي، 29.2% عمال (`blue-collar`)، 30.4% `default=unknown` → أقل اشتراك **`3.97%`**.
- **Cluster 3 (`4.02%`, `1,655` عميل):** مجموعة الإرهاق من المكالمات (**متوسط `12.73` مكالمة** في نفس الحملة!) → اشتراك ضعيف **`4.05%`**.
- **Cluster 4 (`3.68%`, `1,515` عميل):** 100% اتكلموا مؤخراً (`0–27` يوم) و**`90.6%` نجحوا في حملة سابقة** → أعلى اشتراك **`63.83%`** (`5.67×` المتوسط!).
- **Cluster 5 (`9.96%`, `4,102` عميل):** 100% فشلوا في حملة سابقة، اتكلموا تاني بالموبايل (`92.9%`) → اشتراك **`12.97%`** (أعلى قليلاً من المتوسط `11.27%`).
- **الخلاصة الذهبية:** مجموعات **4 + 1 + 5** يمثلوا **`34.16%`** بس من العملاء، لكن فيهم **`71.48%`** (`3,316 / 4,639`) من كل الاشتراكات!

### PCA والعيوب (Limitations)
- **PCA (2D Visualization):** ضغطنا الـ 59 عمود لـ 2 Components **للرسم بس** (`PC1 = 23.47%`، `PC2 = 9.69%`، المجموع **`33.17%`**). مدربناش K-Means على الـ PCA!
- **العيوب الصريحة:** (1) الـ Silhouette منخفض نسبياً (`0.1203`) وفيه تداخل، (2) K-Means بمسافة إقليدية مش مثالية للبيانات المختلطة (أرقام + One-Hot)، (3) PCA بيفقد `66.83%` من التباين في 2D. البدائل الأفضل مستقبلاً: **K-Prototypes** أو **K-Medoids مع Gower Distance**.

---

## 2. All Verified Metrics Reference Table

| Metric / Artifact | Verified Value |
| :--- | :--- |
| Original CSV rows / columns | `41,188` rows × `21` columns (SHA-256 unchanged) |
| Deduplicated clustered rows | `41,176` (`12` exact duplicates removed in memory) |
| Selected features (before encoding) | `16` (`6` numeric + `10` categorical; `y` & `duration` excluded) |
| Encoded feature space | `59` (`6` scaled numeric + `53` One-Hot binary columns) |
| Final K-Means parameters | `K=6`, `n_init=20`, `max_iter=300`, `random_state=42` |
| Convergence & Final Inertia | Converged in **`11` iterations**; Inertia = **`286,103.35`** |
| Silhouette Score (`K=6`, `sample=5,000`) | **`0.1203`** (vs. `K=2`: `0.5577` with `96.31%` vs `3.69%` split) |
| 2D PCA Explained Variance | `PC1 = 23.47%`, `PC2 = 9.69%`, **Total = `33.17%`** |
| Overall Post-Hoc Subscription Baseline | **`11.27%`** (`4,639 / 41,176`) |
| Top-3 Segments (`Clusters 4 + 1 + 5`) | **`34.16%`** of customers (`14,068`) → **`71.48%`** of subscriptions (`3,316`) |

---

## 3. Complete Simple English Presentation Script (15 Slides)

- **Slide 1 (Title):** Good morning everyone. Today I will present Part C of our Data Mining project: Customer Segmentation Using K-Means Clustering on the UCI Bank Marketing dataset. Our goal is to group similar bank customers together without using the subscription outcome.
- **Slide 2 (Why Clustering?):** In Part B, we used supervised learning to predict whether a customer will subscribe. In Part C, we use unsupervised learning—K-Means clustering—and completely exclude the target variable `y` during training. We want to discover natural customer segments purely from their attributes and only inspect subscription rates afterward.
- **Slide 3 (Dataset Preparation):** Starting from 41,188 records, we removed the same 12 exact duplicates as in Part B, leaving 41,176 customers. We selected 16 features—6 numerical and 10 categorical. We excluded `y` to keep clustering unsupervised, excluded `duration` because it is post-call leakage, and excluded four collinear economic features, keeping `nr.employed` as one representative indicator.
- **Slide 4 (Feature Engineering):** In this dataset, `pdays = 999` for 96.32% of customers—a sentinel code meaning "not previously contacted," while real contact days range from 0 to 27. To prevent 999 from distorting Euclidean distances, we created two features: `pdays_contacted` (1 or 0) and `pdays_clean` (0 to 27, or 0 if not contacted), and dropped raw `pdays`.
- **Slide 5 (Data Preprocessing):** We built a scikit-learn `Pipeline` with a `ColumnTransformer`. The 6 numerical features are scaled with `StandardScaler` so large values like `nr.employed` do not overpower `age` or `campaign`. The 10 categorical features—keeping `"unknown"` as a valid category—are encoded with `OneHotEncoder(handle_unknown="ignore")`. Together, 16 features become 59 encoded features.
- **Slide 6 (How K-Means Works):** K-Means works in five steps: initialize K centroids, calculate Euclidean distance from every customer to every centroid, assign each customer to the nearest centroid, update each centroid to the mean of its cluster, and repeat until convergence. Our final K=6 model converged in 11 iterations.
- **Slide 7 (Choosing K — Elbow):** We tested K from 2 to 10. Inertia measures total squared distance to cluster centroids on all 41,176 records and always decreases as K grows. Here, inertia drops strongly by 6.3% from K=5 to K=6, then flattens to 4.1% at K=7 and 2.5–3.1% afterward, indicating an elbow around K=6.
- **Slide 8 (Silhouette Score):** We also computed Silhouette scores on a reproducible 5,000-row sample. Although K=2 has the highest score (0.5577), it splits the data into 96.31% versus 3.69%, which is useless for segmentation. We selected K=6 as a practical compromise because it shows a local Silhouette peak (0.1203), matches the elbow, has balanced sizes, and avoids the tiny 0.78% sliver at K≥8.
- **Slide 9 (Final Model):** Our final model uses `K=6`, `n_init=20` (20 random restarts to avoid bad local minima), `max_iter=300` (converged in 11), and `random_state=42` for reproducibility, saved cleanly as `models/kmeans_customer_segmentation.joblib`.
- **Slide 10 (Segment Distribution):** All 41,176 customers are assigned with zero missing labels. Three large clusters—Clusters 2, 0, and 1—cover 82.34% of customers, while three specialized clusters—5, 3, and 4—cover 17.66%. Remember that cluster IDs 0 to 5 are arbitrary labels, not rankings.
- **Slide 11 (Clusters 0, 1 & 2):** Cluster 0 (30.53%) is 100% cellular with many admin and university-degree clients in high-employment periods (5.93% subscription). Cluster 1 (20.52%) is younger (median age 36), 89.4% cellular, and 35.7% single during lower employment, showing 21.50% subscription and the highest subscriber count (1,817). Cluster 2 (31.29%) is 100% landline telephone and 29.2% blue-collar, with the lowest subscription rate (3.97%).
- **Slide 12 (Clusters 3, 4 & 5):** Cluster 3 (4.02%) averages 12.73 calls in the current campaign—a call-fatigue group with only 4.05% subscription. Cluster 4 (3.68%) is 100% previously contacted with 90.6% prior campaign success, reaching 63.83% subscription. Cluster 5 (9.96%) is 100% previous campaign failure yet converts at 12.97%, slightly above baseline.
- **Slide 13 (Subscription Analysis):** Reattaching `y` only after clustering reveals over 16× separation in subscription rates against the 11.27% baseline. Clusters 4, 1, and 5 represent just 34.16% of customers yet contain 71.48% of all subscriptions. This is post-hoc analysis only—K-Means does not predict `y`, and these rates show association, not causation.
- **Slide 14 (PCA Visualization):** To visualize 59 dimensions in 2D, we applied PCA strictly for plotting, NOT for training K-Means. PC1 explains 23.47% and PC2 explains 9.69% (33.17% total). Cluster 4 separates clearly on the right, while 2D overlap between Clusters 0 and 2 reflects the remaining 66.83% variance in higher dimensions.
- **Slide 15 (Limitations & Conclusion):** Honestly, K-Means has limitations on mixed data: modest Silhouette (0.1203), overlapping clusters, Euclidean distance mismatch on one-hot dummies, and 2D PCA information loss. Better alternatives for mixed data include K-Prototypes and K-Medoids with Gower distance. Overall, K-Means still uncovered six actionable segments where one-third of customers hold over 71% of subscriptions. Next is Part D: Apriori Association Rule Mining. Thank you!

---

## 4. Likely Viva Questions & Suggested Concise Answers

1. **Why did you exclude `y` during clustering?**  
   Clustering is unsupervised; including `y` would cause target leakage and defeat the goal of discovering segments before knowing the outcome. We only reattached `y` afterward for post-hoc profiling.
2. **Why did you exclude `duration`?**  
   Call duration is only known after the call ends, so it cannot be used to segment customers before calling.
3. **Why did you keep only `nr.employed` out of the 5 macroeconomic features?**  
   Part A showed correlations of `r = 0.91–0.97` among the economic indicators. Including all five would make Euclidean distance 5× dominated by the economy instead of customer behavior.
4. **Why didn't you pick `K = 2` if it had the highest Silhouette score (`0.5577`)?**  
   Because `K = 2` placed `96.31%` of customers in one giant cluster and `3.69%` in the other—mathematically high separation, but useless for marketing segmentation. `K = 6` is a practical compromise combining an elbow inflection, a local Silhouette peak (`0.1203`), and balanced, interpretable segments.
5. **Why did you use a 5,000-row sample for Silhouette score?**  
   Exact Silhouette requires an $O(N^2)$ pairwise distance matrix across `41,176` rows, which is computationally expensive. A fixed `5,000`-row sample with `random_state=42` is fast and reproducible, while Inertia was computed on all `41,176` rows.
6. **What does `n_init = 20` do?**  
   It runs K-Means 20 times from different random initial centroids and keeps the run with the lowest inertia to avoid poor local minima.
7. **Did you train K-Means on the 2 PCA components?**  
   No! K-Means was trained on all `59` preprocessed features. PCA (`33.17%` variance explained) was used strictly for 2D visualization afterward.
8. **Why is the Silhouette score (`0.1203`) relatively low, and what algorithm would you try next?**  
   High-dimensional mixed data (continuous + one-hot binary columns) rarely forms tight spherical clusters under Euclidean distance. **K-Prototypes** or **K-Medoids (PAM) with Gower distance** are better suited for mixed data.
9. **Does being in Cluster 4 *cause* a customer to subscribe?**  
   No. Post-hoc subscription rates measure statistical association, not causation, and K-Means is a segmentation tool—not a classifier.

---

## 5. One-Page Quick Revision Sheet (5-Minute Pre-Viva Check)

- **Data:** `41,188` raw → `-12` exact duplicates → **`41,176`** clustered (`SHA-256` unchanged).
- **Features:** **`16` selected** (`6` numeric + `10` categorical) → **`59` encoded** (`StandardScaler` + `OneHotEncoder`, `"unknown"` kept).
- **Excluded:** `y` (unsupervised), `duration` (leakage), `4` collinear macro features (kept `nr.employed`).
- **`pdays = 999` fix:** Split into `pdays_contacted` (`0/1`) + `pdays_clean` (`0–27` or `0`), dropped raw `pdays`.
- **Model:** `KMeans(n_clusters=6, n_init=20, max_iter=300, random_state=42)` → converged in **`11` iterations**, Inertia = **`286,103.35`**.
- **Why `K = 6`:** Reject `K = 2` (`0.5577`, `96.3%` vs `3.7%` trap); `K = 6` = elbow (`-6.30%` → `-4.10%` at `K=7`) + local Silhouette peak (`0.1203`) + avoids `0.78%` sliver at `K >= 8`.
- **The 6 Clusters (Baseline = `11.27%`):**
  - **C4 (`3.68%`):** `100%` prev contacted, `90.6%` prev success → **`63.83%`** (`5.67×` lift)
  - **C1 (`20.52%`):** Median age `36`, `89.4%` cellular, `35.7%` single, low-emp → **`21.50%`** (`1,817` yes)
  - **C5 (`9.96%`):** `100%` prev failure, `92.9%` cellular → **`12.97%`**
  - **C0 (`30.53%`):** `100%` cellular, `28%` admin, `35%` uni degree, high-emp → **`5.93%`**
  - **C3 (`4.02%`):** Call fatigue (`12.73` avg calls!) → **`4.05%`**
  - **C2 (`31.29%`):** `100%` telephone, `29.2%` blue-collar → **`3.97%`**
- **Headline stat:** **Clusters 4 + 1 + 5 = `34.16%` of customers → `71.48%` of all subscriptions!**
- **PCA:** `59D → 2D` visualization only (`PC1 = 23.47%`, `PC2 = 9.69%`, Total = **`33.17%`**).
- **Limitations & Alternatives:** Low Silhouette (`0.1203`), mixed-data Euclidean distortion, PCA info loss → **K-Prototypes** / **K-Medoids + Gower distance**.
