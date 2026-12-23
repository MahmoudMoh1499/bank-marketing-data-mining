# Part A Presentation Script — Customer Behavior Analysis & Term Deposit Subscription Prediction

**Target Duration:** ~2 minutes 45 seconds (8 slides)  
**Audience:** University Data Mining Course (Instructor & Peers)

---

### Slide 1 — Title Slide (~10 seconds)
> Good [morning/afternoon], everyone. Today we present **Part A** of our Data Mining project: *Customer Behavior Analysis and Term Deposit Subscription Prediction*, based on the UCI Bank Marketing dataset. Our goal in this phase is to thoroughly understand the data, audit its quality, and uncover behavioral patterns before building any predictive or clustering models.

---

### Slide 2 — Business Problem & Dataset (~20 seconds)
> Retail banks rely on outbound telemarketing to sell term deposits, but calling every customer is costly and risks call fatigue. The business goal is to predict **before placing a call** whether a customer will subscribe.  
> We analyze `bank-additional-full.csv`, containing **41,188** customer records and **21** attributes—20 input features spanning demographics, campaign history, and Portuguese macroeconomic indicators from May 2008 to November 2010—plus the binary target variable **`y`** (`yes` or `no`).

---

### Slide 3 — Customer Subscription Distribution (~20 seconds)
> Our first key finding is substantial **class imbalance**. Out of 41,188 customers, **88.73%** (`36,548`) did not subscribe, while only **11.27%** (`4,640`) subscribed—nearly an **8-to-1** ratio.  
> This matters directly for evaluation: a naive classifier predicting `"no"` for everyone would achieve **88.73% accuracy** while catching **zero** subscribers. Therefore, in Part B we must focus on minority-class **Precision, Recall, F1-score, and ROC-AUC**.

---

### Slide 4 — Data Quality Findings (~25 seconds)
> Our quality audit uncovered three critical issues that standard checks can miss:
> 1. **Hidden missing values:** `isna()` reports zero nulls, because missing values are stored as the text `"unknown"`. Overall, **25.98%** of records (`10,700` rows) contain at least one `"unknown"`—highest in `default` (`20.87%`) and `education` (`4.20%`). Importantly, rows with `"unknown"` subscribe at only **7.30%** versus **12.66%** for complete rows, so we will **retain `"unknown"` as an informative category** rather than dropping a quarter of the dataset.
> 2. **Exact duplicates:** We found **12 exact duplicate rows** (`0.03%`), which will be removed before train/test splitting.
> 3. **Sentinel `pdays = 999`:** **96.32%** of records carry `999` (meaning not recently contacted), while actual values range from **0 to 27 days**. Treating `999` as a continuous number distorts correlations and distances, so we will engineer a binary contact indicator.

---

### Slide 5 — Customer Behavior Insights (~25 seconds)
> Looking at customer behavior, three patterns stand out against the **11.27%** baseline:
> - **Age follows a strong U-shape:** mid-career adults (`36–55`) subscribe at only **8.5%–8.7%**, whereas young clients (`17–25`) reach **20.95%** and seniors (`66+`) reach **46.85%**.
> - **Job and education:** **Students** (`31.43%`) and **retired** clients (`25.23%`) convert highest, while **blue-collar** workers convert lowest (`6.89%`) despite receiving **22.5%** of all calls. Higher formal education also trends upward, led by **university degrees** (`13.72%`).
> - **Contact channel:** **Cellular** outreach (`14.74%`) converts nearly **3× higher** than landline **telephone** (`5.23%`).

---

### Slide 6 — Campaign & Economic Insights (~25 seconds)
> Campaign history and economic context are even stronger drivers:
> - Customers who succeeded in a **previous campaign** (`poutcome = success`) subscribe at **65.11%**—nearly 6× the baseline.
> - In contrast, repeated calls during the **same campaign** show clear **call fatigue**: conversion drops steadily from **13.04%** on the first call to **3.11%** after 11+ calls.
> - Macroeconomically, lower interest rates and employment (`nr.employed`: `r = -0.355`, `euribor3m`: `r = -0.308`) strongly associate with higher term deposit uptake, and these indicators are highly collinear (`r = 0.91–0.97`).

---

### Slide 7 — Data Leakage & Methodological Decisions (~25 seconds)
> A crucial methodological finding is **data leakage in `duration`**. Call duration has the highest correlation with `y` (`r = +0.405`), with a median of **449 seconds** for subscribers versus **163.5 seconds** for non-subscribers. Because duration is unknown *before* dialing, we **strictly exclude `duration`** from our primary prediction models.  
> For preprocessing, we will keep the raw CSV untouched, drop the 12 exact duplicates, retain `"unknown"` as a category, engineer a `pdays` indicator, apply stratified 80/20 splitting (`random_state=42`), and fit all encoders and scalers strictly on training data.

---

### Slide 8 — Conclusion & Next Steps (~15 seconds)
> To summarize: Part A revealed a strongly imbalanced dataset with non-random `"unknown"` values, a `pdays = 999` sentinel, severe leakage in `duration`, and clear behavioral targeting opportunities.  
> Next, we build on this clean pipeline to implement **Part B (Decision Tree & Neural Network Classification)**, followed by **Part C (K-Means Customer Segmentation)** and **Part D (Apriori Association Rule Mining)**. Thank you!
