# Final Integrated Presentation Script & Viva Guide (Parts A–D)

**Target Duration:** ~6 minutes (12 slides, ~25–35 seconds per slide)  
**Deck File:** `presentation/final_project_presentation.pptx` (12 slides, 16:9, embedded A–E speaker notes on every slide)  
**Suggested 3-Member Team Split:**
- **Speaker 1 (Slides 1–4, ~2 min):** Problem, Dataset, Part A EDA & Part B Classification
- **Speaker 2 (Slides 5–7, ~1.5 min):** Part C K-Means Clustering & Part D Apriori Design / Sensitivity
- **Speaker 3 (Slides 8–12, ~2.5 min):** Part D Rules (Track 1 & Track 2), Cross-Technique Synthesis & Conclusion

---

## 1. ملخص Part D والربط النهائي بالعامية المصرية (للتحضير للمناقشة)

### ليه عملنا Part D (Apriori)؟
- في **Part B** اتعلمنا نتوقع مين هيشترك (**Supervised**)، وفي **Part C** قسمنا العملاء لـ 6 شرائح (**Unsupervised**).
- في **Part D** بنعمل **Descriptive Pattern Mining** بخوارزمية **Apriori** عشان نطلع قواعد واضحة بصيغة **"لو X حصل ← غالباً Y بيحصل معاه"** (`Antecedent -> Consequent`) ونقيس قوتها بـ 3 مقاييس:
  - **Support:** القاعدة ظهرت في كام % من كل العملاء (`41,176` عميل).
  - **Confidence:** لما الشرط `X` يتحقق، كام % منهم بيحصل معاهم `Y`.
  - **Lift:** هل `X` بتزود احتمالية `Y` فوق المتوسط العام ولا لأ؟ (`Lift > 1` يعني ارتباط إيجابي).

### أهم نقطتين في تصميم Part D (أسئلة دكاترة مضمونة!)
1. **ليه استخدمنا Thresholds مختلفة لـ `y=yes` و `y=no`؟**
   - لأن أقصى Lift ممكن لأي قاعدة هو $\frac{1}{P(Y)}$.
   - بالنسبة لـ `y=yes` (`11.27%`) فأقصى Lift هو **`8.88`** ← استخدمنا `min_conf = 0.25`, `min_lift = 1.50`.
   - لكن بالنسبة لـ `y=no` (`88.73%`) فأقصى Lift ممكن رياضياً هو $\frac{1}{0.8873} = \mathbf{1.127}$! يعني لو حطينا `min_lift = 1.50` مستحيل تطلع ولا قاعدة لـ `y=no`! فاستخدمنا `min_conf = 0.90`, `min_lift = 1.02`.
2. **ليه عملنا مسارين مستقلين (Dual-Track)؟**
   - **Track 1 (`53` عمود، `min_support = 0.015`):** فيه `y` كـ Consequent بس عشان نكتشف إيه الصفات المرتبطة بالاشتراك (`15` قاعدة `y=yes`) وعدم الاشتراك (`19` قاعدة `y=no`).
   - **Track 2 (`51` عمود، `min_support = 0.050`):** شيلنا `y` نهائياً عشان نكتشف علاقات صفات العملاء والحملات ببعض (`48` قاعدة نضيفة).

### إزاي الأجزاء الأربعة (A, B, C, D) اتفقوا مع بعض؟
- **Part A (EDA)**، و**Part B (Decision Tree)**، و**Part C (K-Means)**، و**Part D (Apriori)** — الأربعة المستقلين اتفقوا على نفس الـ 4 عوامل ذهبية:
  1. **النجاح في حملة سابقة (`poutcome=success`):** اشتراك `65.1%` (Part A)، `Cluster 4` `63.8%` (Part C)، `Lift = 5.78–5.91` (Part D).
  2. **الحالة الاقتصادية (`nr.employed < 5,100`):** أهم Split في Decision Tree (`0.660`)، وبيحرك `Cluster 1` (`21.5%`)، وبيدخل في أقوى قواعد Apriori.
  3. **قناة الاتصال (`cellular` مقابل `telephone`):** الموبايل 3 أضعاف الأرضي، و`telephone -> y=no` بثقة **`94.8%`**.
  4. **إرهاق المكالمات (`campaign`):** `Cluster 3` (`12.73` مكالمة، `4.05%`) و`campaign_group=6_plus_calls -> y=no` بثقة **`94.5%`**.

---

## 2. Master One-Page Viva Cheat Sheet (All Verified Numbers: Parts A–D)

| Part | Method | Key Verified Numbers |
| :--- | :--- | :--- |
| **Part A** | EDA & Audit | `41,188` raw → `-12` dups → **`41,176`**; `88.73% No / 11.27% Yes` (`7.88:1`); `25.98%` ≥1 `"unknown"` (`7.30%` vs `12.66%`); `pdays=999` (`96.32%`, real `0–27d`); `duration` excluded (`r=+0.405`, median `449s` vs `163.5s`). |
| **Part B** | Classification (`80/20` stratified, `n_test=8,236`) | **Dummy:** Acc `88.73%`, F1 `0.000`. **Balanced DT (`entropy, d=6, leaf=30`):** **F1 `0.5223`**, **Recall `60.56%`**, Prec `45.92%`, **ROC-AUC `0.8003`**, PR-AUC `0.4576`. **MLP (`(64,32), relu, lr=0.01`, `t=0.22` OOF):** F1 `0.4706`, Recall `48.38%`, ROC-AUC `0.7810` (Default `t=0.50`: Prec `61.25%`, Rec `23.17%`, F1 `0.3362`). |
| **Part C** | K-Means (`K=6`, `59` features, **no `y`**) | Converged in `11` iters, Inertia `286,103.35`, Silhouette `0.1203` (`5k` sample). **C4 (`63.83%`) + C1 (`21.50%`) + C5 (`12.97%`) = `34.16%` of customers → `71.48%` of subscriptions!** C2 landline `3.97%`; C3 call fatigue (`12.73` calls) `4.05%`. PCA 2D = `33.17%` variance (viz only). |
| **Part D** | Apriori (`max_len=3`, **no `duration`**) | **Track 1 (`min_sup=0.015`, `53` items):** `4,321` itemsets → **`15 y=yes`** (`Lift` up to `5.91`, `Conf 66.6%`) + **`19 y=no`** (`Conf` up to `95.9%`, `Lift` up to `1.08 / 1.127`). **Track 2 (`min_sup=0.05`, `51` items, no `y`):** `1,518` itemsets → **`48` profile rules** (`Lift` up to `4.00`). |

---

## 3. Top Likely Part D & Integrated Viva Questions

1. **Why did you need different `min_lift` thresholds for `y=yes` and `y=no`?**  
   Maximum possible lift is `1 / P(consequent)`. For `y=no` (`88.73%`), max lift is `1.127`, so `min_lift = 1.50` is mathematically impossible; we used `1.02` for `y=no` and `1.50` for `y=yes`.
2. **Why is `campaign_group=1_call -> y=yes` different operationally from `poutcome=success -> y=yes`?**  
   `poutcome` is a *historical* outcome known before a campaign begins, whereas `campaign_group` counts calls made *during* the current campaign (useful descriptively, not known prior to launch).
3. **Are `pdays_status` and `poutcome` identical?**  
   No—all `1,373` `poutcome=success` rows are `Recent_0_27d` (`90.6%` overlap), but `142` recent rows are `failure` and `4,110` `Never_999` rows are `failure`. By contrast, `previous == 0` IS a 100% exact match with `poutcome == "nonexistent"` (`35,551` rows), which is why `previous` was excluded.
4. **Why did `{default=no, poutcome=success} -> {y=yes}` pass pruning even though it's close to `{poutcome=success} -> {y=yes}`?**  
   Its lift (`5.85`) exceeded `{poutcome=success}` (`5.78`) by `+0.07`, barely clearing `min_lift_gain = 0.05`. We explicitly noted this limited practical gain because `default=no` already covers `79.1%` of the dataset.
5. **Do Apriori rules prove causation?**  
   No—Support, Confidence, and Lift measure historical co-occurrence in the 2008–2010 dataset, never causal effect.
