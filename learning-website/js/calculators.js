/* ==========================================================================
   Interactive Calculators & Demos for Parts A, B, and D
   ========================================================================== */

window.ProjectCalculators = (() => {
  /* ---- Part A Interactive Examples ---- */
  function initPartAInteractives() {
    // 1. Class Imbalance Simulator
    const imbSlider = document.getElementById("imb-recall-slider");
    const imbOut = document.getElementById("imb-output");
    if (imbSlider && imbOut) {
      const updateImb = () => {
        const recallPct = Number(imbSlider.value);
        const total = 8236, actualYes = 928, actualNo = 7308;
        const tp = Math.round((recallPct / 100) * actualYes);
        const fn = actualYes - tp;
        const acc = ((actualNo + tp) / total) * 100;
        imbOut.innerHTML = `
          <div class="metric-box"><div class="m-val">${acc.toFixed(2)}%</div><div class="m-lbl">Accuracy (assuming 0 FP)</div></div>
          <div class="metric-box"><div class="m-val">${tp} / ${actualYes}</div><div class="m-lbl">Subscribers Caught (TP)</div></div>
          <div class="metric-box"><div class="m-val">${fn}</div><div class="m-lbl">Subscribers Missed (FN)</div></div>
        `;
      };
      imbSlider.addEventListener("input", updateImb);
      updateImb();
    }

    // 2. Data Leakage Toggle
    const leakToggle = document.getElementById("leak-toggle");
    const leakOut = document.getElementById("leak-output");
    if (leakToggle && leakOut) {
      const updateLeak = () => {
        if (leakToggle.checked) {
          leakOut.className = "callout warn";
          leakOut.innerHTML = `<strong>LEAKAGE ACTIVE (duration included):</strong> Call length (median <code>449s</code> for 'yes' vs <code>163.5s</code> for 'no', <code>r = +0.405</code>) is only known AFTER the call ends! A model looks unrealistically accurate offline but <strong>cannot be deployed before dialing</strong>.`;
        } else {
          leakOut.className = "callout success";
          leakOut.innerHTML = `<strong>LEAK-FREE MODE (duration excluded — Our Project Standard):</strong> Only pre-call attributes are used. Balanced Decision Tree achieves honest <code>ROC-AUC = 0.8003</code> and <code>F1 = 0.5223</code> that can be used before calling.`;
        }
      };
      leakToggle.addEventListener("change", updateLeak);
      updateLeak();
    }

    // 3. OneHotEncoder Live Demo
    const oheSelect = document.getElementById("ohe-select");
    const oheOut = document.getElementById("ohe-output");
    if (oheSelect && oheOut) {
      const cats = ["admin.", "blue-collar", "retired", "student", "unknown"];
      const updateOhe = () => {
        const chosen = oheSelect.value;
        const cols = cats.map((c) => `<th>job=${c}</th>`).join("");
        const vals = cats.map((c) => `<td style="text-align:center;font-weight:700;color:${c === chosen ? "var(--green)" : "var(--text-muted)"}">${c === chosen ? "1" : "0"}</td>`).join("");
        oheOut.innerHTML = `<div class="table-wrap"><table><thead><tr>${cols}</tr></thead><tbody><tr>${vals}</tr></tbody></table></div>`;
      };
      oheSelect.addEventListener("change", updateOhe);
      updateOhe();
    }

    // 4. StandardScaler Live Calculator (using actual dataset means & stds)
    const scAge = document.getElementById("sc-age");
    const scNr = document.getElementById("sc-nr");
    const scOut = document.getElementById("sc-output");
    if (scAge && scNr && scOut) {
      const meta = window.VERIFIED_PROJECT_DATA.meta;
      const updateScaler = () => {
        const age = Number(scAge.value);
        const nr = Number(scNr.value);
        if (!Number.isFinite(age) || !Number.isFinite(nr)) {
          scOut.innerHTML = `<div class="error-msg">Please enter valid numbers.</div>`;
          return;
        }
        const zAge = (age - meta.age_mean) / meta.age_std;
        const zNr = (nr - meta.nr_employed_mean) / meta.nr_employed_std;
        scOut.innerHTML = `
          <div class="metric-box"><div class="m-val">${zAge.toFixed(3)}</div><div class="m-lbl">Scaled age (mean=40.02, std=10.42)</div></div>
          <div class="metric-box"><div class="m-val">${zNr.toFixed(3)}</div><div class="m-lbl">Scaled nr.employed (mean=5167.0, std=72.25)</div></div>
        `;
      };
      scAge.addEventListener("input", updateScaler);
      scNr.addEventListener("input", updateScaler);
      updateScaler();
    }
  }

  /* ---- Part B Confusion Matrix & Metrics Calculator ---- */
  function initConfusionCalculator() {
    const ids = ["cm-tp", "cm-tn", "cm-fp", "cm-fn"];
    const inputs = ids.map((id) => document.getElementById(id));
    const out = document.getElementById("cm-results");
    const err = document.getElementById("cm-error");
    if (inputs.some((x) => !x) || !out) return;

    function compute() {
      const [tp, tn, fp, fn] = inputs.map((el) => Number(el.value));
      if ([tp, tn, fp, fn].some((v) => !Number.isFinite(v) || v < 0 || !Number.isInteger(v))) {
        err.textContent = "Please enter non-negative whole numbers for TP, TN, FP, and FN.";
        out.innerHTML = "";
        return;
      }
      const total = tp + tn + fp + fn;
      if (total === 0) {
        err.textContent = "Total records (TP + TN + FP + FN) must be greater than 0.";
        out.innerHTML = "";
        return;
      }
      err.textContent = "";
      const acc = (tp + tn) / total;
      const prec = tp + fp > 0 ? tp / (tp + fp) : 0;
      const rec = tp + fn > 0 ? tp / (tp + fn) : 0;
      const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;

      out.innerHTML = `
        <div class="metric-box"><div class="m-val">${(acc * 100).toFixed(2)}%</div><div class="m-lbl">Accuracy = (TP+TN)/N</div></div>
        <div class="metric-box"><div class="m-val">${(prec * 100).toFixed(2)}%</div><div class="m-lbl">Precision = TP/(TP+FP)</div></div>
        <div class="metric-box"><div class="m-val">${(rec * 100).toFixed(2)}%</div><div class="m-lbl">Recall = TP/(TP+FN)</div></div>
        <div class="metric-box"><div class="m-val">${f1.toFixed(4)}</div><div class="m-lbl">F1-Score (yes)</div></div>
      `;
    }

    inputs.forEach((el) => el.addEventListener("input", compute));

    // Preset buttons loading actual verified Part B test confusion matrices
    document.querySelectorAll("[data-cm-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cm-preset"));
        const m = window.VERIFIED_PROJECT_DATA.classification_models[idx];
        if (!m) return;
        document.getElementById("cm-tp").value = m.tp;
        document.getElementById("cm-tn").value = m.tn;
        document.getElementById("cm-fp").value = m.fp;
        document.getElementById("cm-fn").value = m.fn;
        compute();
      });
    });

    compute();
  }

  /* ---- Part D Association Rule Metrics Calculator ---- */
  function initAprioriCalculator() {
    const elN = document.getElementById("ap-n");
    const elX = document.getElementById("ap-x");
    const elY = document.getElementById("ap-y");
    const elXY = document.getElementById("ap-xy");
    const out = document.getElementById("ap-results");
    const err = document.getElementById("ap-error");
    if (!elN || !elX || !elY || !elXY || !out) return;

    function compute() {
      const N = Number(elN.value);
      const cX = Number(elX.value);
      const cY = Number(elY.value);
      const cXY = Number(elXY.value);

      if ([N, cX, cY, cXY].some((v) => !Number.isFinite(v) || v < 0)) {
        err.textContent = "All counts must be non-negative numbers.";
        out.innerHTML = "";
        return;
      }
      if (N <= 0 || cX <= 0 || cY <= 0) {
        err.textContent = "N, Count(X), and Count(Y) must be greater than 0.";
        out.innerHTML = "";
        return;
      }
      if (cX > N || cY > N || cXY > cX || cXY > cY) {
        err.textContent = "Invalid counts: Count(X ∩ Y) cannot exceed Count(X) or Count(Y), and none can exceed N.";
        out.innerHTML = "";
        return;
      }
      err.textContent = "";

      const supX = cX / N;
      const supY = cY / N;
      const supXY = cXY / N;
      const conf = cXY / cX;
      const lift = conf / supY;
      const leverage = supXY - supX * supY;
      const conviction = conf < 1 ? (1 - supY) / (1 - conf) : Infinity;
      const maxLift = 1 / supY;

      out.innerHTML = `
        <div class="metric-box"><div class="m-val">${(supXY * 100).toFixed(2)}%</div><div class="m-lbl">Support = P(X ∩ Y)</div></div>
        <div class="metric-box"><div class="m-val">${(conf * 100).toFixed(2)}%</div><div class="m-lbl">Confidence = P(Y|X)</div></div>
        <div class="metric-box"><div class="m-val">${lift.toFixed(3)}</div><div class="m-lbl">Lift (max possible: ${maxLift.toFixed(2)})</div></div>
        <div class="metric-box"><div class="m-val">${leverage.toFixed(4)}</div><div class="m-lbl">Leverage</div></div>
        <div class="metric-box"><div class="m-val">${Number.isFinite(conviction) ? conviction.toFixed(3) : "∞"}</div><div class="m-lbl">Conviction</div></div>
      `;
    }

    [elN, elX, elY, elXY].forEach((el) => el.addEventListener("input", compute));

    // Real project rule presets
    const presets = {
      success_yes: { N: 41176, cX: 1373, cY: 4639, cXY: 894 },
      telephone_no: { N: 41176, cX: 15041, cY: 36537, cXY: 14254 },
      prof_tech: { N: 41176, cX: 5240, cY: 6739, cXY: 3317 },
    };
    document.querySelectorAll("[data-ap-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-ap-preset")];
        if (!p) return;
        elN.value = p.N;
        elX.value = p.cX;
        elY.value = p.cY;
        elXY.value = p.cXY;
        compute();
      });
    });

    compute();
  }

  return {
    initPartAInteractives,
    initConfusionCalculator,
    initAprioriCalculator,
  };
})();
