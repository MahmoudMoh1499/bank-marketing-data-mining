/* ==========================================================================
   Part D Live CSV Loader & Interactive Dual-Track Apriori Rule Explorer
   Tries live fetch("../data/...") -> "./data/..." -> verified JS fallback.
   ========================================================================== */

window.RuleExplorer = (() => {
  let track1Rules = [];
  let track2Rules = [];
  let activeTrack = "track1";
  let selectedRuleIdx = -1;

  function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const headers = splitCSVLine(lines[0]);
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const vals = splitCSVLine(lines[i]);
      const obj = {};
      headers.forEach((h, idx) => {
        const raw = vals[idx] ?? "";
        const num = Number(raw);
        obj[h] = raw !== "" && !Number.isNaN(num) && !h.endsWith("_str") ? num : raw;
      });
      rows.push(obj);
    }
    return rows;
  }

  function splitCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  async function fetchCSVWithFallback(filename, fallbackRows) {
    const candidates = [`../data/${filename}`, `./data/${filename}`];
    for (const url of candidates) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const txt = await res.text();
          const parsed = parseCSV(txt);
          if (parsed.length > 0) return { rows: parsed, source: `Live CSV (${url})` };
        }
      } catch (_err) {
        // Ignore CORS/file:// error and try next source
      }
    }
    return { rows: fallbackRows, source: "Verified Project Snapshot (Offline Fallback)" };
  }

  function interpretRule(r, isTrack1) {
    const N = window.VERIFIED_PROJECT_DATA.meta.dedup_rows;
    const approxCustomers = Math.round(Number(r.support) * N);
    const supPct = (Number(r.support) * 100).toFixed(2);
    const confPct = (Number(r.confidence) * 100).toFixed(2);
    const liftVal = Number(r.lift).toFixed(2);
    const levVal = Number(r.leverage).toFixed(4);
    const convVal = Number(r.conviction).toFixed(3);

    const ant = r.antecedents_str;
    const cons = r.consequents_str;
    const caveat = ant.includes("campaign_group")
      ? `<p><strong>Operational Note:</strong> <code>campaign_group</code> reflects calls made <em>during</em> the current campaign (useful descriptively, not known before a campaign starts).</p>`
      : "";
    const defaultNote = ant.includes("default=no") && ant.includes("poutcome=success")
      ? `<p><strong>Redundancy Note:</strong> Adding <code>default=no</code> (79.1% of all rows) adds only ~+0.07 lift over <code>poutcome=success</code> alone.</p>`
      : "";

    return `
      <h4>Selected Rule Interpretation</h4>
      <div class="callout info" style="margin-top:0.4rem;">
        <strong>IF</strong> <code>{ ${ant} }</code> &nbsp;<strong>→ THEN</strong>&nbsp; <code>{ ${cons} }</code>
      </div>
      <div class="en-block">
        <span class="lang-tag">Simple English</span>
        <p>Among all <strong>41,176</strong> customers, <strong>${approxCustomers.toLocaleString()}</strong> customers (<strong>${supPct}%</strong>) match both <code>${ant}</code> and <code>${cons}</code>. Whenever <code>${ant}</code> is present, <code>${cons}</code> occurs <strong>${confPct}%</strong> of the time — which is <strong>${liftVal}×</strong> more frequent than baseline expectation (Leverage = ${levVal}, Conviction = ${convVal}).</p>
        ${caveat}${defaultNote}
        <p style="margin-top:0.35rem;"><em>Reminder: This shows historical co-occurrence (${isTrack1 ? "Track 1: Subscription Association" : "Track 2: Target-Free Profile Association"}), NOT causation.</em></p>
      </div>
      <div class="ar-block">
        <span class="lang-tag">بالعامية المصرية</span>
        <p>القاعدة دي ظهرت في حوالي <strong>${approxCustomers.toLocaleString()} عميل (${supPct}%)</strong> من إجمالي 41,176 عميل. لما الشرط <code>${ant}</code> بيتحقق، النتيجة <code>${cons}</code> بتحصل بنسبة <strong>${confPct}%</strong> (يعني <strong>${liftVal} ضعف</strong> المتوسط العام). خلي بالك: ده ارتباط إحصائي (Association) مش علاقة سببية (Causation).</p>
      </div>
    `;
  }

  function renderTable() {
    const tbody = document.getElementById("rules-tbody");
    const countEl = document.getElementById("rules-count");
    const interpEl = document.getElementById("rule-interpretation");
    if (!tbody) return;

    const minSup = Number(document.getElementById("filter-sup").value) || 0;
    const minConf = Number(document.getElementById("filter-conf").value) || 0;
    const minLift = Number(document.getElementById("filter-lift").value) || 0;
    const consFilter = document.getElementById("filter-cons").value;
    const query = (document.getElementById("filter-search").value || "").trim().toLowerCase();

    const sourceRows = activeTrack === "track1" ? track1Rules : track2Rules;
    const filtered = sourceRows.filter((r) => {
      if (Number(r.support) < minSup) return false;
      if (Number(r.confidence) < minConf) return false;
      if (Number(r.lift) < minLift) return false;
      if (activeTrack === "track1" && consFilter !== "all" && r.consequents_str !== consFilter) return false;
      if (query) {
        const hay = `${r.antecedents_str} ${r.consequents_str}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${sourceRows.length} verified rules`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:1.2rem;">No rules match your current filters. Try lowering Min Lift / Min Confidence or clearing search.</td></tr>`;
      if (interpEl) interpEl.innerHTML = `<p style="color:var(--text-muted);">Select a rule row to see its full English and Egyptian Arabic interpretation.</p>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (r, idx) => `
      <tr class="clickable-row ${idx === selectedRuleIdx ? "selected-row" : ""}" data-rule-idx="${idx}">
        <td><code>${r.antecedents_str}</code></td>
        <td><strong><code>${r.consequents_str}</code></strong></td>
        <td>${(Number(r.support) * 100).toFixed(2)}%</td>
        <td>${(Number(r.confidence) * 100).toFixed(2)}%</td>
        <td><strong>${Number(r.lift).toFixed(3)}</strong></td>
        <td>${Number(r.leverage).toFixed(4)}</td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr[data-rule-idx]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const idx = Number(tr.getAttribute("data-rule-idx"));
        selectedRuleIdx = idx;
        tbody.querySelectorAll("tr").forEach((row) => row.classList.remove("selected-row"));
        tr.classList.add("selected-row");
        if (interpEl) interpEl.innerHTML = interpretRule(filtered[idx], activeTrack === "track1");
      });
    });

    // Auto-select first rule for immediate learning clarity
    if (interpEl) {
      selectedRuleIdx = 0;
      const firstRow = tbody.querySelector('tr[data-rule-idx="0"]');
      if (firstRow) firstRow.classList.add("selected-row");
      interpEl.innerHTML = interpretRule(filtered[0], activeTrack === "track1");
    }
  }

  async function init() {
    const badge = document.getElementById("csv-source-badge");
    const [t1Res, t2Res] = await Promise.all([
      fetchCSVWithFallback("apriori_rules_subscription.csv", window.VERIFIED_PROJECT_DATA.subscription_rules),
      fetchCSVWithFallback("apriori_rules_customer_profiles.csv", window.VERIFIED_PROJECT_DATA.profile_rules),
    ]);
    track1Rules = t1Res.rows;
    track2Rules = t2Res.rows;

    if (badge) badge.textContent = `Data Source: ${t1Res.source} | Track 1: ${track1Rules.length} rules, Track 2: ${track2Rules.length} rules`;

    const tab1 = document.getElementById("tab-track1");
    const tab2 = document.getElementById("tab-track2");
    const consWrap = document.getElementById("filter-cons-wrap");

    const switchTrack = (track) => {
      activeTrack = track;
      selectedRuleIdx = -1;
      tab1.classList.toggle("active", track === "track1");
      tab2.classList.toggle("active", track === "track2");
      if (consWrap) consWrap.style.display = track === "track1" ? "block" : "none";
      document.getElementById("filter-sup").value = track === "track1" ? "0.015" : "0.05";
      document.getElementById("filter-conf").value = track === "track1" ? "0.25" : "0.60";
      document.getElementById("filter-lift").value = track === "track1" ? "1.02" : "1.20";
      document.getElementById("filter-cons").value = "all";
      document.getElementById("filter-search").value = "";
      renderTable();
    };

    if (tab1) tab1.addEventListener("click", () => switchTrack("track1"));
    if (tab2) tab2.addEventListener("click", () => switchTrack("track2"));

    ["filter-sup", "filter-conf", "filter-lift", "filter-cons", "filter-search"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", renderTable);
      if (el && el.tagName === "SELECT") el.addEventListener("change", renderTable);
    });

    const resetBtn = document.getElementById("filter-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => switchTrack(activeTrack));

    switchTrack("track1");
  }

  return { init };
})();
