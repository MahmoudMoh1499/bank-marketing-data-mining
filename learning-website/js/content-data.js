/* ==========================================================================
   Structured Bilingual (Simple English + Egyptian Arabic) Educational Content
   100% grounded in verified UCI Bank Marketing project outputs (Parts A–D)
   ========================================================================== */

window.STUDY_CONTENT = {
  partA: [
    {
      title: "Dataset Structure (bank-additional-full.csv)",
      en: "The dataset contains 41,188 records and 21 semicolon-separated columns (20 input features + binary target y) from Portuguese bank telemarketing campaigns (May 2008 – Nov 2010).",
      ar: "ملف البيانات فيه 41,188 صف و21 عمود مفصولين بفاصلة منقوطة (;) — 20 ميزة + عمود الهدف y — من حملات تسويق تليفوني لبنك برتغالي بين مايو 2008 ونوفمبر 2010.",
      example: "Loaded via load_bank_dataset() with pd.read_csv(..., sep=';'); verified shape (41188, 21) and SHA-256 hash untouched.",
      why: "Using bank-additional-full.csv (not the 10% sample) gives full statistical power and includes the 5 macroeconomic indicators.",
      viva: "Why must we pass sep=';' to pd.read_csv? Because European CSV exports use semicolons as delimiters."
    },
    {
      title: "Input Features & Binary Target (y)",
      en: "Features split into 4 groups: Bank Client (7), Last Contact (4), Campaign History (4), and Social & Economic Context (5). Target y indicates whether the client subscribed to a term deposit ('yes' or 'no').",
      ar: "الخصائص مقسمة 4 مجموعات: بيانات العميل (7)، آخر مكالمة (4)، تاريخ الحملات (4)، والمؤشرات الاقتصادية (5). وعمود الهدف y معناه العميل اشترك في وديعة بنكية ولا لأ.",
      example: "10 numerical features (age, duration, campaign, pdays, previous, 5 macro) and 10 categorical features.",
      why: "Grouping attributes clarifies which variables describe the customer versus the campaign or the economy.",
      viva: "What is the target variable y? Binary term deposit subscription ('yes' = 1, 'no' = 0)."
    },
    {
      title: "Exploratory Data Analysis (EDA)",
      en: "EDA uses summary statistics and visualizations to inspect distributions, anomalies, and subscription rates before modeling.",
      ar: "الـ EDA هي مرحلة استكشاف البيانات بالإحصاءات والرسومات عشان نفهم التوزيعات والمشاكل قبل ما نبني أي موديل.",
      example: "Revealed U-shaped age conversion (17–25: 20.95%, 66+: 46.85% vs 36–45: 8.51%) and cellular (14.74%) vs telephone (5.23%).",
      why: "EDA directly guided our feature exclusions, numerical binning in Part D, and imbalance-aware metrics in Part B.",
      viva: "Why was age useful even though its Pearson correlation with y was only +0.030? Because the relationship is non-linear (U-shaped)."
    },
    {
      title: "Data Distributions & Skewness",
      en: "Several campaign variables are heavily right-skewed (campaign max=56, skewness 4.76; previous max=7), while macroeconomic features show multimodal 2008–2010 regimes.",
      ar: "أعمدة زي campaign (وصلت لـ 56 مكالمة!) فيها التواء يميني شديد (right-skewed)، والمؤشرات الاقتصادية فيها أكتر من قمة بسبب تغير الأزمة الاقتصادية بين 2008 و2010.",
      example: "nr.employed clusters around ~5,099 (2009–2010 downturn) and ~5,228 (2008 pre-crisis).",
      why: "Skewness and scale differences require StandardScaler for neural networks and K-Means, and domain binning for Apriori.",
      viva: "What operational insight did the campaign distribution reveal? Call fatigue: conversion drops from 13.04% (1 call) to 3.11% (11+ calls)."
    },
    {
      title: "Hidden Missing Values ('unknown')",
      en: "Standard isna() reports 0 nulls because missing categorical values are stored as literal 'unknown' across 6 columns (10,700 rows = 25.98%).",
      ar: "دالة isna() بتطلع صفر لأن القيم الناقصة مكتوبة كنص 'unknown' في 6 أعمدة (25.98% من الصفوف). ومهم جداً: الصفوف اللي فيها unknown اشتراكها 7.30% مقابل 12.66% للصفوف الكاملة!",
      example: "default='unknown' (20.87%) converts at 5.15% vs 12.88% for 'no'. housing='unknown' and loan='unknown' match on the exact same 990 rows.",
      why: "Dropping 'unknown' would lose 26% of customers and introduce bias; retaining 'unknown' preserves informative signal.",
      viva: "Why didn't you drop rows containing 'unknown'? Because missingness is non-random (informative) and affects 25.98% of the dataset."
    },
    {
      title: "Duplicate Record Handling",
      en: "12 exact duplicate rows (24 involved rows, 0.03%: 11 'no', 1 'yes') were found across all 21 columns and removed in memory (41,188 -> 41,176).",
      ar: "لقينا 12 صف مكرر بالمللي في كل الـ 21 عمود (بما فيهم مدة المكالمة بالثانية!). شيلناهم في الذاكرة بس من غير ما نلمس ملف الـ CSV الأصلي، فبقى عندنا 41,176 صف.",
      example: "drop_duplicates(keep='first') applied consistently across Parts B, C, and D.",
      why: "Prevents identical rows from leaking across train and test splits while preserving 99.97% of the dataset.",
      viva: "Did you overwrite bank-additional-full.csv when removing duplicates? No—its SHA-256 hash was verified unchanged."
    },
    {
      title: "Class Imbalance (7.88 : 1)",
      en: "36,548 (88.73%) did not subscribe vs 4,640 (11.27%) who subscribed (after deduplication: 36,537 'no' vs 4,639 'yes').",
      ar: "عدم توازن كبير جداً في الفئات: 88.73% ماشتركوش مقابل 11.27% بس اشتركوا (نسبة 7.88 لـ 1). يعني لو موديل غبي قال 'no' لكل الناس هياخد 88.73% accuracy!",
      example: "DummyClassifier got 88.73% accuracy with 0.00% recall and missed all 928 test subscribers.",
      why: "Forces us to use stratified splitting, class_weight='balanced', threshold tuning, and minority-class F1 / Recall / ROC-AUC.",
      viva: "Why is accuracy misleading here? Because predicting the majority class 'no' gives 88.73% accuracy while catching 0 subscribers."
    },
    {
      title: "Sentinel Value pdays = 999",
      en: "pdays = 999 in 96.32% of rows means 'never previously contacted', while actual elapsed days span only 0 to 27 (median 6).",
      ar: "رقم 999 في عمود pdays موجود في 96.32% من الصفوف، وده مش 999 يوم بجد — ده كود (sentinel) معناه العميل متكلمش قبل كده. الأيام الحقيقية من 0 لـ 27 يوم بس!",
      example: "Engineered pdays_contacted (0/1) + pdays_clean (0–27, else 0) in Parts B & C; binned Never_999 vs Recent_0_27d in Part D.",
      why: "Treating 999 as a real number creates a massive artificial jump (27 vs 999) that distorts correlations, scaling, and K-Means distances.",
      viva: "Why did pdays correlation with y jump from -0.325 to -0.035 when excluding 999? Because -0.325 was almost entirely the binary effect of 999 vs 0–27."
    },
    {
      title: "Call Duration & Data Leakage",
      en: "duration is the length of the call in seconds. It has the highest correlation with y (r = +0.405; median 449s yes vs 163.5s no), but is ONLY known after the call ends.",
      ar: "عمود duration (مدة المكالمة بالثواني) بيعمل تسريب بيانات (Data Leakage) خطير جداً لأنه بيتعرف بعد المكالمة ما تخلص، فمينفعش نستخدمه عشان نتوقع قبل ما نتصل بالعميل!",
      example: "Strictly excluded from all primary models in Parts B, C, and D (verified via assertions).",
      why: "Including post-call information produces fake high accuracy that completely fails in real-world pre-call deployment.",
      viva: "What is data leakage? Using information at training time that would not be available at prediction time."
    },
    {
      title: "OneHotEncoder(handle_unknown='ignore')",
      en: "Converts nominal categorical variables into binary 0/1 columns without imposing fake numeric ordering.",
      ar: "بيحول الأعمدة النصية (زي الوظيفة والحالة الاجتماعية) لأعمدة أصفار ووحايد من غير ما يديها أرقام ترتيبية غلط زي LabelEncoder.",
      example: "Encoded 10 categorical columns into 53 binary columns in Part C (16 -> 59 total) and 63 total features in Part B.",
      why: "Prevents distance-based (K-Means) and gradient-based (MLP) models from misinterpreting arbitrary category integers.",
      viva: "Why use handle_unknown='ignore'? So unseen rare categories in test data do not crash the pipeline."
    },
    {
      title: "StandardScaler (Z-Score Scaling)",
      en: "Centers each numerical feature to mean = 0 and standard deviation = 1: z = (x - mean) / std.",
      ar: "بيوحد مقياس الأرقام (متوسط 0 وانحراف معياري 1) عشان عمود كبير زي nr.employed (~5167) ميسحقش عمود صغير زي age (~40) في الـ Neural Network و K-Means.",
      example: "Fitted ONLY on X_train inside Pipeline in Part B; applied to all 6 numeric features in Part C.",
      why: "Mandatory for gradient descent convergence in MLPClassifier and fair Euclidean distance in K-Means.",
      viva: "Does DecisionTreeClassifier need StandardScaler? No—trees split on rank order/thresholds, which are scale-invariant."
    },
    {
      title: "Stratified 80/20 Train/Test Split",
      en: "Splits 41,176 deduplicated rows into 32,940 training (80%) and 8,236 test (20%) records while preserving the exact 11.27% positive rate in both sets.",
      ar: "قسمنا البيانات 80% تدريب (32,940) و20% اختبار (8,236) بطريقة Stratified عشان نحافظ على نفس نسبة الـ 11.27% في الاتنين، وحفظنا الـ indices في ملف JSON عشان نقارن كل الموديلات بعدل.",
      example: "Saved to data/train_test_split_indices.json with random_state=42 and zero overlap.",
      why: "Guarantees fair comparison between Dummy, Decision Tree, and MLP on the exact same held-out test customers.",
      viva: "Why fit preprocessing inside Pipeline after splitting? Fitting scalers/encoders before splitting leaks test distribution statistics into training."
    },
    {
      title: "Reproducibility & Pipeline Discipline",
      en: "Fixed random_state=42 everywhere, scikit-learn ColumnTransformer + Pipeline, persisted split indices, unit tests, and SHA-256 checksums.",
      ar: "ثبتنا random_state=42 في كل حتة، واستخدمنا Pipelines منظمة عشان أي حد يشغل النوتبوك يطلعله نفس الأرقام بالظبط.",
      example: "110-cell unified notebook executes from a fresh kernel with 0 errors and verified CSVs.",
      why: "Academic and engineering rigor requires every reported metric to be 100% reproducible.",
      viva: "How did you verify the raw dataset was never modified? By comparing its SHA-256 checksum before and after every phase."
    }
  ],

  partB: [
    {
      title: "Supervised Learning",
      en: "Learns a mapping X -> y from labeled historical examples ('yes'/'no') to predict outcomes on unseen customers.",
      ar: "تعلم تحت إشراف: بندّي الموديل البيانات ومعاها الإجابة الصح (y) عشان يتعلم يتوقع العملاء الجداد هيشتركوا ولا لأ.",
      example: "Trained on 32,940 labeled training rows; evaluated once on 8,236 held-out test rows."
    },
    {
      title: "Decision Tree Classifier",
      en: "Recursively splits data using impurity criteria (Gini or Entropy) into an interpretable tree of if-then rules.",
      ar: "شجرة قرارات بتقسم العملاء بخطوات متتالية بناءً على Gini أو Entropy لحد ما توصل لقرار، وميزتها إنها سهلة الفهم جداً لمديرين البنك.",
      example: "Best model: Entropy, max_depth=6, min_samples_leaf=30, class_weight='balanced' -> Test F1=0.5223, Recall=60.56%, ROC-AUC=0.8003."
    },
    {
      title: "Neural Network (MLPClassifier)",
      en: "Multi-Layer Perceptron using hidden layers, non-linear activations (ReLU/Tanh), and Adam backpropagation on standardized inputs.",
      ar: "شبكة عصبية (MLP) بتتعلم علاقات معقدة بين المتغيرات، وبتحتاج StandardScaler ضروري عشان الـ Gradient Descent يشتغل صح.",
      example: "Selected converged config: (64, 32), relu, lr=0.01, batch_size=256, max_iter=200, early_stopping=True (0/5 convergence warnings)."
    },
    {
      title: "Cross-Validation & Hyperparameter Tuning",
      en: "Used 5-fold StratifiedKFold CV strictly on X_train (60 DT configs + 8 MLP configs) so test data never influences model selection.",
      ar: "جربنا 60 تركيبة للـ Decision Tree و8 للـ MLP باستخدام 5-Fold CV على بيانات التدريب بس عشان ميبقاش فيه تسريب من بيانات الاختبار.",
      example: "At max_iter=50, MLP triggered ConvergenceWarning on 5/5 folds; max_iter=200 + early_stopping=True resolved it to 0/5 folds."
    },
    {
      title: "Confusion Matrix (TP, TN, FP, FN)",
      en: "2x2 table counting True Positives (caught subscribers), True Negatives (correctly skipped), False Positives (wasted calls), and False Negatives (missed subscribers).",
      ar: "جدول 2×2 بيورينا الموديل أصاب في كام مشترك (TP) وفوّت كام مشترك (FN) وعمل كام مكالمة زيادة على الفاضي (FP).",
      example: "Balanced DT on test set: TN=6,646, FP=662, FN=366, TP=562 (catching 562 of 928 real subscribers!)."
    },
    {
      title: "Accuracy vs Precision, Recall, F1 & ROC-AUC",
      en: "Accuracy = (TP+TN)/N; Precision = TP/(TP+FP); Recall = TP/(TP+FN); F1 = harmonic mean of Precision & Recall; ROC-AUC & PR-AUC evaluate ranking across all thresholds.",
      ar: "الـ Accuracy لوحدها بتخدع مع عدم التوازن! الـ Precision معناها دقة مكالماتنا، الـ Recall معناها لقطنا كام % من المشتركين الحقيقيين، والـ F1 بيوازن بينهم.",
      example: "Balanced DT leads F1 (0.5223), Recall (60.56%), ROC-AUC (0.8003), and PR-AUC (0.4576) — over 4x precision lift vs 11.27% baseline."
    },
    {
      title: "Handling Class Imbalance in Part B",
      en: "Decision Tree used class_weight='balanced'; because sklearn MLPClassifier lacks class_weight, we tuned the probability threshold (t=0.22) strictly on training out-of-fold predictions.",
      ar: "في الشجرة استخدمنا class_weight='balanced'. أما الـ MLP في sklearn مفيهاش class_weight فظبطنا عتبة الاحتمال (threshold = 0.22) من الـ training CV بس، فرفعت الـ Recall من 23.2% لـ 48.4%!",
      example: "MLP Default (t=0.50): F1=0.3362, Prec=61.25%, Rec=23.17% -> MLP Tuned (t=0.22): F1=0.4706, Prec=45.82%, Rec=48.38%."
    }
  ],

  partC: [
    {
      title: "Supervised vs Unsupervised Clustering",
      en: "Clustering discovers natural customer groups purely from input attributes without knowing the target label y.",
      ar: "في الـ Clustering بنشيل عمود y خالص عشان الخوارزمية تقسم العملاء بناءً على صفاتهم بس من غير ما تغش من النتيجة.",
      example: "Zero target columns in X_cluster and in saved models/kmeans_customer_segmentation.joblib (verified by assertions)."
    },
    {
      title: "K-Means, Centroids & Euclidean Distance",
      en: "Iteratively initializes K centroids, computes straight-line Euclidean distance across 59 encoded features, assigns points to nearest centroid, and updates centroids to cluster means until convergence.",
      ar: "K-Means بتختار K مراكز (Centroids)، وتحسب المسافة الإقليدية بين كل عميل وكل مركز، وتنسبه لأقرب مركز، وتحدث المراكز للمتوسط، وتكرر لحد ما تثبت (الموديل ثبت في 11 لفة بس!).",
      example: "K=6, n_init=20 (avoids poor local minima), max_iter=300 (converged in 11 iterations), random_state=42, Inertia=286,103.35."
    },
    {
      title: "Feature Selection, Scaling & Mixed-Data Limit",
      en: "Selected 16 features (6 scaled numeric including nr.employed + 10 one-hot categorical = 59 features). Excluded y, duration, and 4 collinear macro indicators.",
      ar: "اخترنا 16 ميزة (6 أرقام بـ StandardScaler + 10 فئات بـ OneHotEncoder = 59 عمود). وعيب K-Means المعروف إن المسافة الإقليدية مش مثالية مع البيانات المختلطة (البدائل: K-Prototypes أو K-Medoids بـ Gower Distance).",
      example: "41,176 customers cleanly transformed into (41176, 59)."
    },
    {
      title: "Elbow Method & Silhouette Score (Choosing K=6)",
      en: "Evaluated K=2..10 using full-data Inertia and 5,000-row sampled Silhouette. Rejected K=2 (0.5577 silhouette but 96.31% vs 3.69% imbalance!). Selected K=6 as a practical compromise.",
      ar: "رغم إن K=2 جاب أعلى Silhouette (0.5577) رفضناه لأنه قسم العملاء 96.3% ضد 3.7%! اخترنا K=6 كحل عملي متوازن: نقطة كوع واضحة (-6.30% ثم هدت لـ -4.10%)، وقمة محلية في Silhouette (0.1203)، وأحجام متوازنة.",
      example: "K>=8 creates a tiny 0.78% (320-row) fragment cluster."
    },
    {
      title: "2D PCA Visualization (33.17% Variance)",
      en: "PCA reduces 59 features to 2 components (PC1=23.47%, PC2=9.69%, Total=33.17%) strictly for plotting—NOT used to fit K-Means.",
      ar: "استخدمنا PCA عشان نضغط 59 بُعد لبُعدين للرسم بس (بيوضح 33.17% من التباين). مدربناش K-Means على الـ PCA! والتداخل الظاهر بين C0 و C2 في 2D بسبب الـ 66.83% الباقيين.",
      example: "Cluster 4 separates distinctly to the right along PC1."
    },
    {
      title: "Cluster Profiling & Post-Hoc Subscription Analysis",
      en: "Cluster IDs (0–5) are arbitrary labels. Reattaching y strictly post-hoc reveals >16x separation in subscription rates (3.97% to 63.83%) — association, not causation.",
      ar: "بعد ما خلصنا ورجّعنا y للتحليل البعدي، لقينا إن Clusters 4 و1 و5 يمثلوا 34.16% بس من العملاء لكن فيهم 71.48% من كل المشتركين!",
      example: "C4 (63.83%, prior successes), C1 (21.50%, younger low-emp cellular), C5 (12.97%, prior failures) vs C2 (3.97%, landline) & C3 (4.05%, 12.73 avg calls)."
    }
  ],

  partD: [
    {
      title: "Transactions, Boolean Matrix & Itemsets",
      en: "Each customer row is converted into a transaction of binary True/False items (feature=value). An itemset is any combination of items occurring together.",
      ar: "كل عميل بيتحول لـ 'سلة مشتريات' (Transaction) فيها صفاته كأعمدة صح وغلط (Boolean Matrix)، ومجموعة الصفات اللي بتيجي مع بعض اسمها Itemset.",
      example: "Track 1: 41,176 x 53 boolean items (2.08 MB). Track 2: 41,176 x 51 boolean items (2.00 MB, zero y)."
    },
    {
      title: "Apriori Principle & Frequent Itemsets",
      en: "Anti-monotone property: if an itemset is infrequent (support < min_support), none of its supersets can be frequent—allowing Apriori to prune the search space efficiently.",
      ar: "مبدأ Apriori الذكي: لو صفة لوحدها نادرة (أقل من min_support)، مستحيل أي تركيبة فيها الصفة دي تبقى متكررة — فبنوفر وقت وحسابات ضخمة!",
      example: "Track 1 (min_support=0.015, max_len=3) found 4,321 frequent itemsets in ~0.20s; Track 2 (0.05) found 1,518 in ~0.12s."
    },
    {
      title: "Support, Confidence, Lift, Leverage & Conviction",
      en: "Support = P(X ∪ Y); Confidence = P(Y|X); Lift = Conf / P(Y) (>1 positive association); Leverage = P(X ∪ Y) - P(X)P(Y); Conviction = (1 - P(Y)) / (1 - Conf).",
      ar: "Support نسبة ظهور القاعدة في كل البيانات؛ Confidence لما X يحصل كام % بيحصل Y؛ Lift أهم مقياس لأنه بيقارن بالمتوسط العام (أكبر من 1 = ارتباط حقيقي).",
      example: "{macro_emp=Low_lt5100, poutcome=success} -> {y=yes}: Support=2.16%, Confidence=66.59%, Lift=5.91."
    },
    {
      title: "Dual-Track Design & Separate y=yes / y=no Lift Bounds",
      en: "Track 1 mines subscription rules (y consequent only). Because P(y=no)=88.73%, max theoretical lift for y=no is 1/0.8873 = 1.127—so y=yes uses min_lift=1.50 while y=no uses min_lift=1.02. Track 2 excludes y completely.",
      ar: "عملنا مسارين: Track 1 للاشتراك (مع ملاحظة رياضية مهمة جداً إن أقصى Lift لـ y=no هو 1.127 فاستخدمنا min_lift=1.02 بدل 1.50)، وTrack 2 من غير y خالص لاكتشاف علاقات صفات العملاء ببعض.",
      example: "Track 1 retained 15 y=yes + 19 y=no = 34 rules; Track 2 retained 48 profile rules."
    },
    {
      title: "Redundancy Pruning, Structural Pruning & Non-Causality",
      en: "We pruned superset rules failing to improve lift by >= +0.05 over simpler subsets (removing 252 redundant y=no rules & 71 Track 2 rules), transparently documented pdays_status/poutcome overlap (90.6%, not identical), and emphasized association != causation.",
      ar: "عملنا تنقية للقواعد المكررة (شيلنا 252 قاعدة مكررة من y=no و71 من Track 2)، ووضحنا إن campaign_group بتتعرف أثناء الحملة، وإن قواعد Apriori بتبين ارتباط (Association) مش سببية (Causation).",
      example: "Adding default=no to poutcome=success -> y=yes adds only +0.07 lift (5.78 -> 5.85) because 79.1% of rows are default=no."
    }
  ],

  vivaBank: [
    { part: "A", diff: "Beginner", q: "What is the main research question and dataset used in this project?", ar: "إيه السؤال البحثي الأساسي وإيه البيانات اللي اشتغلتوا عليها؟", a: "We investigate how Classification, Clustering, and Association Rule Mining analyze customer behavior and term deposit subscription on UCI Bank Marketing (bank-additional-full.csv: 41,188 rows, 20 input features + target y; 41,176 after removing 12 exact duplicates)." },
    { part: "A", diff: "Beginner", q: "Why did you exclude the 'duration' column from all primary models?", ar: "ليه استبعدتوا عمود duration من كل الموديلات الأساسية؟", a: "Because call duration is only known AFTER the phone call finishes. It strongly leaks the outcome (median 449s for 'yes' vs 163.5s for 'no', r=+0.405), so including it creates severe data leakage and an unusable pre-call model." },
    { part: "A", diff: "Intermediate", q: "How did you handle 'unknown' values, and why didn't you drop them?", ar: "اتعاملتوا إزاي مع قيم unknown وليه ممسحتوهاش؟", a: "Standard isna() found 0 nulls because missing entries are coded as 'unknown' in 25.98% of rows (10,700). Rows with 'unknown' convert at 7.30% vs 12.66% for complete rows (default='unknown': 5.15% vs 12.88%), proving informative missingness—so we retained 'unknown' as a valid category." },
    { part: "A", diff: "Intermediate", q: "Why is pdays = 999 a problem, and how did you fix it?", ar: "ليه قيمة 999 في pdays مشكلة، وحليتوها إزاي؟", a: "999 is a sentinel code in 96.32% of rows meaning 'not previously contacted', while real elapsed days span only 0–27. Treating 999 as numeric distorts correlations and distances. We engineered pdays_contacted (binary 0/1) + pdays_clean (0–27, else 0) in Parts B/C, and binned Never_999 vs Recent_0_27d in Part D." },
    { part: "A", diff: "Intermediate", q: "Explain class imbalance in this dataset and why accuracy alone is misleading.", ar: "اشرح مشكلة عدم توازن الفئات وليه الـ Accuracy لوحدها مضللة؟", a: "88.73% of customers did not subscribe vs 11.27% who did (7.88:1 ratio). Our DummyClassifier predicting 'no' for everyone achieved 88.73% accuracy with 0% recall and missed all 928 test subscribers. Minority-class F1, Recall, Precision, ROC-AUC, and PR-AUC are essential." },
    { part: "A", diff: "Hard", q: "Why must OneHotEncoder and StandardScaler be fitted inside a Pipeline on training data only?", ar: "ليه لازم نعمل fit للـ Scaler والـ Encoder جوه Pipeline على بيانات التدريب بس؟", a: "Fitting on the full dataset before splitting leaks test-set mean, standard deviation, and category frequencies into training, causing optimistic bias. Putting them inside sklearn Pipeline ensures each CV fold and the final test set remain strictly leak-free." },

    { part: "B", diff: "Beginner", q: "Which classification model performed best overall, and what were its test metrics?", ar: "أنهي موديل تصنيف كسب في Part B وإيه أرقامه على الـ test set؟", a: "The pruned Balanced Decision Tree (entropy, max_depth=6, min_samples_leaf=30, class_weight='balanced') won on minority-class detection: F1=0.5223, Recall=60.56% (562/928 caught), Precision=45.92% (>4x lift), ROC-AUC=0.8003, and PR-AUC=0.4576." },
    { part: "B", diff: "Intermediate", q: "Why did Balanced Decision Tree beat Unweighted Decision Tree even though Unweighted had higher accuracy?", ar: "ليه الـ Balanced Decision Tree أحسن من الـ Unweighted مع إن الـ Unweighted جايبة Accuracy أعلى؟", a: "Unweighted DT got 89.15% accuracy vs 87.52%, but its recall collapsed to 28.45% (F1=0.3713, missing 664 of 928 subscribers). Balancing class weights doubled recall to 60.56% and raised ROC-AUC from 0.7505 to 0.8003." },
    { part: "B", diff: "Intermediate", q: "What convergence issue did you observe in MLPClassifier, and how did you fix it?", ar: "إيه مشكلة التقارب (Convergence) اللي ظهرت في الـ MLP وحليتوها إزاي؟", a: "At max_iter=50 without early stopping, Adam triggered ConvergenceWarning on 5/5 CV folds. Increasing max_iter=200 with early_stopping=True resolved all warnings cleanly (0/5 folds across all 7 remaining configs)." },
    { part: "B", diff: "Hard", q: "Why was MLP's default recall so low (23.17%), and how did you improve it without test leakage?", ar: "ليه الـ Recall بتاع الـ MLP كان قليل (23.17%)، وحسنتوه إزاي من غير تسريب من الـ test set؟", a: "sklearn's MLPClassifier does not support class_weight='balanced', so its default 0.50 threshold is too conservative on an 11.27% class (Precision 61.25%, Recall 23.17%, F1 0.3362). We selected an F1-optimal threshold (t=0.22) strictly from out-of-fold CV predictions on X_train only, lifting test recall to 48.38% and F1 to 0.4706." },

    { part: "C", diff: "Beginner", q: "Why did you exclude the target variable y from K-Means clustering?", ar: "ليه استبعدتوا عمود y من K-Means؟", a: "Clustering is unsupervised—our goal is discovering customer segments from their attributes before knowing subscription outcomes. Including y causes target leakage. We reattached y strictly post-hoc to inspect subscription rates per cluster." },
    { part: "C", diff: "Intermediate", q: "Why did you select K = 6 when K = 2 had the highest Silhouette score (0.5577)?", ar: "ليه اخترتوا K=6 مع إن K=2 جاب أعلى Silhouette (0.5577)؟", a: "K=2 merely separated the 3.69% previously contacted clients from the remaining 96.31%—useless for marketing segmentation. K=6 is a practical compromise: clear elbow inflection (-6.30% flattening to -4.10% at K=7), local Silhouette peak (0.1203), balanced sizes (3.68%–31.29%), and avoids the tiny 0.78% sliver at K>=8." },
    { part: "C", diff: "Intermediate", q: "Why did you drop 4 macroeconomic features and keep only nr.employed in K-Means?", ar: "ليه شيلتوا 4 مؤشرات اقتصادية وسبتوا nr.employed بس في K-Means؟", a: "Part A proved emp.var.rate, euribor3m, and nr.employed correlate at r=0.91–0.97. Keeping all five would let Euclidean distances be 5x dominated by the macroeconomic cycle rather than customer and campaign behavior." },
    { part: "C", diff: "Intermediate", q: "What were the most actionable K-Means cluster findings?", ar: "إيه أهم النتايج العملية من الـ 6 مجموعات في K-Means؟", a: "Clusters 4 (prior successes, 63.83%), 1 (younger low-emp cellular, 21.50%), and 5 (prior failures, 12.97%) represent 34.16% of customers yet capture 71.48% of all subscriptions. Meanwhile Cluster 2 (100% landline, 3.97%) and Cluster 3 (12.73 avg calls, 4.05%) highlight clear cost-reduction targets." },
    { part: "C", diff: "Hard", q: "Did you train K-Means on the 2 PCA components, and what are K-Means' main limitations here?", ar: "هل دربتوا K-Means على الـ PCA؟ وإيه عيوب K-Means على البيانات دي؟", a: "No—K-Means was trained on all 59 preprocessed features; 2D PCA (33.17% variance) was strictly for plotting. Main limitations: modest Silhouette (0.1203) because Euclidean distance handles standardized continuous features (var=1) differently from binary one-hot dummies (var<=0.25). K-Prototypes or K-Medoids with Gower distance are better mixed-data alternatives." },

    { part: "D", diff: "Beginner", q: "Explain Support, Confidence, and Lift in simple terms.", ar: "اشرح Support و Confidence و Lift ببساطة.", a: "Support is how often X and Y appear together across all 41,176 customers. Confidence is how often Y occurs given X. Lift divides Confidence by Y's baseline rate: Lift > 1 means positive association above random chance." },
    { part: "D", diff: "Intermediate", q: "Why did you create two separate Apriori tracks?", ar: "ليه عملتوا مسارين منفصلين (Track 1 و Track 2) في Apriori؟", a: "Track 1 (53 items, min_support=0.015) includes y strictly as a consequent to discover subscription and non-subscription patterns (15 y=yes + 19 y=no rules). Track 2 (51 items, min_support=0.05) excludes y completely to uncover structural customer and campaign co-occurrences (48 rules)." },
    { part: "D", diff: "Hard", q: "Why couldn't you use min_lift = 1.50 for y=no rules in Track 1?", ar: "ليه مينفعش نستخدم min_lift = 1.50 لقواعد y=no؟", a: "Because maximum possible lift is 1 / P(consequent). Since P(y=no) = 0.8873, max theoretical lift for y=no is 1 / 0.8873 = 1.127—so min_lift=1.50 makes y=no rules mathematically impossible! We used min_conf=0.90 and min_lift=1.02 instead." },
    { part: "D", diff: "Intermediate", q: "Why did you exclude 'previous' from Apriori, and are pdays_status and poutcome identical?", ar: "ليه استبعدتوا previous من Apriori؟ وهل pdays_status و poutcome متطابقين؟", a: "previous == 0 matches poutcome == 'nonexistent' on 100% of rows (35,551), which would create trivial duplicate rules. By contrast, pdays_status and poutcome are NOT identical (90.6% overlap on Recent_0_27d -> success, but 142 recent rows and 4,110 Never_999 rows are 'failure')." },
    { part: "D", diff: "Hard", q: "Do Apriori rules prove causation, and what is the operational caveat with campaign_group?", ar: "هل قواعد Apriori بتثبت سببية؟ وإيه التحذير المهم بخصوص campaign_group؟", a: "No—association rules show historical co-occurrence, never causation. Also, poutcome is a historical outcome known before a campaign starts, whereas campaign_group counts calls during the current campaign (useful descriptively, not known prior to launch)." }
  ],

  quiz: [
    {
      q: "After removing exact duplicate rows in memory, how many customer records were used in Parts B, C, and D?",
      options: ["41,188", "41,176", "32,940", "4,119"],
      answer: 1,
      exp: "12 exact duplicate rows were removed in memory from the 41,188 raw records, leaving 41,176 records (while keeping data/bank-additional-full.csv untouched)."
    },
    {
      q: "Why must the 'duration' feature be excluded from pre-call prediction and customer segmentation?",
      options: ["It has too many missing values", "It causes post-call data leakage (unknown before dialing)", "It is a categorical variable", "It has zero correlation with y"],
      answer: 1,
      exp: "Call duration (median 449s for 'yes' vs 163.5s for 'no', r=+0.405) is only known after a call ends, so using it causes severe data leakage."
    },
    {
      q: "What percentage of records in bank-additional-full.csv have at least one literal 'unknown' value?",
      options: ["0.00%", "4.20%", "25.98%", "96.32%"],
      answer: 2,
      exp: "10,700 rows (25.98%) contain at least one 'unknown', and they subscribe at 7.30% vs 12.66% for complete rows—justifying retaining 'unknown' as a category."
    },
    {
      q: "What does pdays = 999 represent in the UCI Bank Marketing dataset?",
      options: ["999 days since last call", "A data entry error that should be deleted", "A sentinel value meaning the client was not previously contacted", "Maximum call duration"],
      answer: 2,
      exp: "96.32% of rows carry pdays = 999 as a sentinel code; actual elapsed days among previously contacted clients span only 0–27 days."
    },
    {
      q: "What accuracy and minority-class F1-score did DummyClassifier(strategy='most_frequent') achieve on the test set?",
      options: ["Accuracy 50.0%, F1 0.500", "Accuracy 88.73%, F1 0.0000", "Accuracy 87.52%, F1 0.5223", "Accuracy 11.27%, F1 0.1127"],
      answer: 1,
      exp: "Predicting 'no' for all 8,236 test customers gives 88.73% accuracy while catching 0 of 928 subscribers (0% recall, 0.0000 F1)."
    },
    {
      q: "Which Part B classifier achieved the highest minority-class F1-score (0.5223) and ROC-AUC (0.8003)?",
      options: ["Decision Tree (Unweighted)", "MLPClassifier (Default t=0.50)", "Decision Tree (Balanced: entropy, max_depth=6, min_leaf=30)", "DummyClassifier"],
      answer: 2,
      exp: "The pruned Balanced Decision Tree achieved F1=0.5223, Recall=60.56%, Precision=45.92%, ROC-AUC=0.8003, and PR-AUC=0.4576."
    },
    {
      q: "How did we improve MLPClassifier's minority-class recall from 23.17% to 48.38% without test-set leakage?",
      options: ["By adding duration back in", "By tuning threshold t=0.22 strictly on out-of-fold training CV predictions", "By tuning threshold directly on X_test", "By setting max_iter=50"],
      answer: 1,
      exp: "Since sklearn's MLPClassifier lacks class_weight='balanced', we selected t=0.22 strictly from 5-fold out-of-fold predictions on X_train, raising test F1 from 0.3362 to 0.4706."
    },
    {
      q: "In Part C, why did we NOT select K = 2 even though its Silhouette score was highest (0.5577)?",
      options: ["K=2 failed to converge", "K=2 placed 96.31% of customers in one giant cluster vs 3.69% in the other", "K=2 had lower inertia than K=6", "K=2 used target y"],
      answer: 1,
      exp: "K=2 simply isolated the small 3.69% previously contacted group from the remaining 96.31%. K=6 was chosen as a practical compromise (elbow bend + local Silhouette peak 0.1203 + balanced segments)."
    },
    {
      q: "How many encoded features were passed into K-Means (K = 6), and how many iterations did it take to converge?",
      options: ["16 features, 300 iterations", "59 features, 11 iterations", "2 PCA features, 20 iterations", "63 features, 50 iterations"],
      answer: 1,
      exp: "16 selected features (6 scaled numeric + 10 one-hot categorical) became 59 encoded features; KMeans(n_clusters=6, n_init=20, max_iter=300, random_state=42) converged in 11 iterations (Inertia = 286,103.35)."
    },
    {
      q: "What percentage of total variance did the 2D PCA visualization explain in Part C, and was PCA used to train K-Means?",
      options: ["95.0%, yes", "33.17%, no (visualization only)", "59.0%, yes", "12.03%, no"],
      answer: 1,
      exp: "PC1 (23.47%) + PC2 (9.69%) = 33.17% total explained variance. PCA was used strictly for 2D plotting—K-Means was trained on all 59 encoded features."
    },
    {
      q: "In Part C post-hoc analysis, Clusters 4, 1, and 5 together cover 34.16% of customers. What share of ALL term deposit subscriptions do they contain?",
      options: ["34.16%", "50.00%", "71.48%", "96.32%"],
      answer: 2,
      exp: "Clusters 4 (63.83%), 1 (21.50%), and 5 (12.97%) contain 3,316 of 4,639 subscriptions (71.48%), discovered without using y during clustering."
    },
    {
      q: "Which clustering algorithm is a stronger alternative to standard Euclidean K-Means for mixed numerical + categorical data?",
      options: ["Linear Regression", "K-Prototypes or K-Medoids with Gower distance", "DummyClassifier", "StandardScaler"],
      answer: 1,
      exp: "K-Prototypes and K-Medoids (PAM) with Gower distance handle mixed numeric and categorical attributes natively without Euclidean one-hot distortion."
    },
    {
      q: "Why is min_lift = 1.50 mathematically impossible for rules with consequent y=no in Part D?",
      options: ["Because Apriori cannot mine negative classes", "Because P(y=no) = 88.73%, so max possible lift is 1 / 0.8873 = 1.127", "Because max_len=3 prevents lift > 1.5", "Because duration was excluded"],
      answer: 1,
      exp: "Maximum theoretical lift is 1 / P(consequent). For y=no (0.8873), lift cannot exceed 1.127, so we used min_confidence=0.90 and min_lift=1.02."
    },
    {
      q: "Why was the 'previous' column excluded from the Part D Apriori transaction matrices?",
      options: ["It had missing values", "previous == 0 matches poutcome == 'nonexistent' on 100% of rows (35,551)", "It is post-call leakage", "It was numeric"],
      answer: 1,
      exp: "Because (previous == 0) is an exact 100% match with (poutcome == 'nonexistent'), keeping both generates trivial 100%-confidence duplicate rules."
    },
    {
      q: "In Part D Track 1 (min_support=0.015, max_len=3), which rule achieved the highest lift for y=yes?",
      options: ["contact=telephone -> y=yes (Lift 5.91)", "macro_emp=Low_lt5100, poutcome=success -> y=yes (Lift 5.91, Conf 66.6%)", "campaign_group=6_plus_calls -> y=yes (Lift 3.54)", "job=blue-collar -> y=yes (Lift 2.65)"],
      answer: 1,
      exp: "{macro_emp=Low_lt5100, poutcome=success} -> {y=yes} achieved Lift=5.9107, Confidence=66.59%, and Support=2.16%."
    },
    {
      q: "Which statement is TRUE about Part D Track 2 (Customer & Campaign Profile Rules)?",
      options: ["It includes y as an antecedent", "It strictly excludes y (51 boolean items) and retained 48 rules at min_support=0.05", "It proves education causes occupation", "It uses duration"],
      answer: 1,
      exp: "Track 2 is built from an independent 51-item boolean matrix with zero y columns, retaining 48 non-redundant profile rules (e.g., professional.course -> technician, Lift=3.87–4.00)."
    }
  ]
};
