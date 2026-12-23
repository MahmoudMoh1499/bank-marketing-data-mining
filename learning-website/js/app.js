/* ==========================================================================
   Main Application Controller — Navigation, Progress, Search, Theme & Language
   ========================================================================== */

(() => {
  const PROG_KEY = "dm_study_completed_sections";
  const THEME_KEY = "dm_study_theme";
  const LANG_KEY = "dm_study_lang";
  const SECTIONS = [
    "overview",
    "part-a",
    "part-b",
    "part-c",
    "part-d",
    "comparison",
    "viva",
    "revision",
  ];

  let completed = new Set(JSON.parse(localStorage.getItem(PROG_KEY) || "[]"));

  function saveCompleted() {
    localStorage.setItem(PROG_KEY, JSON.stringify([...completed]));
  }

  function updateProgressUI() {
    const pct = Math.round((completed.size / SECTIONS.length) * 100);
    const fill = document.getElementById("progress-fill");
    const txt = document.getElementById("progress-text");
    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.textContent = `${completed.size} / ${SECTIONS.length} (${pct}%)`;

    document.querySelectorAll(".nav-btn[data-section]").forEach((btn) => {
      const sec = btn.getAttribute("data-section");
      const check = btn.querySelector(".nav-check");
      if (check) check.textContent = completed.has(sec) ? "✓" : "";
    });

    document.querySelectorAll(".btn-complete[data-complete]").forEach((btn) => {
      const sec = btn.getAttribute("data-complete");
      const isDone = completed.has(sec);
      btn.textContent = isDone ? "✓ Marked Completed" : "Mark Section Completed";
      btn.classList.toggle("btn-success", isDone);
    });
  }

  function navigateTo(sectionId) {
    if (!SECTIONS.includes(sectionId)) return;
    document.querySelectorAll(".page-section").forEach((el) => {
      el.classList.toggle("active", el.id === `sec-${sectionId}`);
    });
    document.querySelectorAll(".nav-btn[data-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-section") === sectionId);
    });
    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderTopicCards(containerId, items, showExtra = false) {
    const el = document.getElementById(containerId);
    if (!el || !items) return;
    el.innerHTML = items
      .map(
        (t) => `
      <article class="topic-card">
        <div class="topic-head"><div class="topic-title">${t.title}</div></div>
        <div class="en-block"><span class="lang-tag">Simple English</span><p>${t.en}</p></div>
        <div class="ar-block"><span class="lang-tag">بالعامية المصرية</span><p>${t.ar}</p></div>
        <div class="topic-extra">
          ${t.example ? `<p><strong>Project Example:</strong> ${t.example}</p>` : ""}
          ${showExtra && t.why ? `<p><strong>Why This Decision:</strong> ${t.why}</p>` : ""}
          ${showExtra && t.viva ? `<p><strong>Likely Viva Q:</strong> ${t.viva}</p>` : ""}
        </div>
      </article>`
      )
      .join("");
  }

  function renderTables() {
    const data = window.VERIFIED_PROJECT_DATA;

    // Part B classification table
    const bBody = document.getElementById("partb-models-tbody");
    if (bBody) {
      bBody.innerHTML = data.classification_models
        .map(
          (m, idx) => `
        <tr class="${idx === 0 ? "winner-row" : ""}">
          <td><strong>${m.model}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">${m.params}</span></td>
          <td>${(m.accuracy * 100).toFixed(2)}%</td>
          <td>${(m.precision * 100).toFixed(2)}%</td>
          <td><strong>${(m.recall * 100).toFixed(2)}%</strong></td>
          <td><strong>${m.f1.toFixed(4)}</strong></td>
          <td>${m.roc_auc.toFixed(4)}</td>
          <td>${m.pr_auc.toFixed(4)}</td>
          <td>${m.tn} / ${m.fp} / ${m.fn} / ${m.tp}</td>
        </tr>`
        )
        .join("");
    }

    // Part C 6-cluster verified table
    const cBody = document.getElementById("partc-clusters-tbody");
    const clusterDescriptions = {
      0: "100% cellular, 28% admin, 35% uni. degree, high nr.employed (5,221.5)",
      1: "Youngest median age (36), 89.4% cellular, 35.7% single, low nr.employed (5,078.6)",
      2: "100% landline telephone, 29.2% blue-collar, 30.4% default=unknown",
      3: "Call-fatigue group: average 12.73 contacts in current campaign",
      4: "100% previously contacted (0–27d), 90.6% prior campaign success",
      5: "100% previous campaign failure, 92.9% cellular, low nr.employed (5,095.2)",
    };
    if (cBody) {
      cBody.innerHTML = data.clusters
        .map(
          (c) => `
        <tr class="${[4, 1, 5].includes(c.cluster) ? "winner-row" : ""}">
          <td><strong>Cluster ${c.cluster}</strong></td>
          <td>${c.customers.toLocaleString()}</td>
          <td>${c.share_pct.toFixed(2)}%</td>
          <td>${clusterDescriptions[c.cluster] || ""}</td>
          <td>${c.yes.toLocaleString()}</td>
          <td><strong>${c.sub_rate_pct.toFixed(2)}%</strong></td>
        </tr>`
        )
        .join("");
    }
  }

  function initThemeAndLanguage() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const themeBtn = document.getElementById("theme-toggle");
    const syncThemeLabel = () => {
      const cur = document.documentElement.getAttribute("data-theme");
      if (themeBtn) themeBtn.textContent = cur === "dark" ? "☀ Light" : "🌙 Dark";
    };
    syncThemeLabel();
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(THEME_KEY, next);
        syncThemeLabel();
      });
    }

    const applyLang = (mode) => {
      document.body.classList.remove("lang-both", "lang-en", "lang-ar");
      document.body.classList.add(`lang-${mode}`);
      localStorage.setItem(LANG_KEY, mode);
      document.querySelectorAll("[data-lang-mode]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-lang-mode") === mode);
      });
    };
    document.querySelectorAll("[data-lang-mode]").forEach((btn) => {
      btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang-mode")));
    });
    applyLang(localStorage.getItem(LANG_KEY) || "both");
  }

  function initGlobalSearch() {
    const input = document.getElementById("global-search");
    const box = document.getElementById("search-results");
    if (!input || !box) return;

    const index = [];
    const addTopics = (secId, secLabel, arr) => {
      arr.forEach((t) => index.push({ section: secId, label: secLabel, title: t.title, text: `${t.title} ${t.en} ${t.ar} ${t.example || ""}` }));
    };
    addTopics("part-a", "Part A: EDA & Prep", window.STUDY_CONTENT.partA);
    addTopics("part-b", "Part B: Classification", window.STUDY_CONTENT.partB);
    addTopics("part-c", "Part C: K-Means", window.STUDY_CONTENT.partC);
    addTopics("part-d", "Part D: Apriori", window.STUDY_CONTENT.partD);
    window.STUDY_CONTENT.vivaBank.forEach((v) => {
      index.push({ section: "viva", label: `Viva Q (Part ${v.part})`, title: v.q, text: `${v.q} ${v.a} ${v.ar}` });
    });

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        box.classList.remove("open");
        box.innerHTML = "";
        return;
      }
      const hits = index.filter((item) => item.text.toLowerCase().includes(q)).slice(0, 8);
      if (hits.length === 0) {
        box.innerHTML = `<div class="search-item"><span>No matching concepts found for "${input.value}".</span></div>`;
      } else {
        box.innerHTML = hits
          .map(
            (h, i) => `<div class="search-item" data-hit-sec="${h.section}"><strong>${h.title}</strong><span>${h.label}</span></div>`
          )
          .join("");
        box.querySelectorAll(".search-item[data-hit-sec]").forEach((el) => {
          el.addEventListener("click", () => {
            navigateTo(el.getAttribute("data-hit-sec"));
            box.classList.remove("open");
            input.value = "";
          });
        });
      }
      box.classList.add("open");
    });

    document.addEventListener("click", (e) => {
      if (!box.contains(e.target) && e.target !== input) box.classList.remove("open");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Navigation listeners
    document.querySelectorAll(".nav-btn[data-section], [data-jump]").forEach((el) => {
      el.addEventListener("click", () => {
        const target = el.getAttribute("data-section") || el.getAttribute("data-jump");
        navigateTo(target);
      });
    });

    const menuBtn = document.getElementById("menu-toggle");
    const sidebar = document.getElementById("sidebar");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
    }

    // 2. Completion buttons
    document.querySelectorAll(".btn-complete[data-complete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sec = btn.getAttribute("data-complete");
        if (completed.has(sec)) completed.delete(sec);
        else completed.add(sec);
        saveCompleted();
        updateProgressUI();
      });
    });

    // 3. Render bilingual study cards & verified tables
    renderTopicCards("parta-topics", window.STUDY_CONTENT.partA, true);
    renderTopicCards("partb-topics", window.STUDY_CONTENT.partB, false);
    renderTopicCards("partc-topics", window.STUDY_CONTENT.partC, false);
    renderTopicCards("partd-topics", window.STUDY_CONTENT.partD, false);
    renderTables();

    // 4. Render verified SVG charts + K-Means simulation
    const data = window.VERIFIED_PROJECT_DATA;
    window.ProjectCharts.renderModelComparisonChart("partb-chart", data.classification_models);
    window.ProjectCharts.renderElbowSilhouetteCharts("partc-elbow-sil-chart", data.clustering_metrics);
    window.ProjectCharts.renderClusterSubChart("partc-sub-chart", data.clusters);
    window.ProjectCharts.initKMeansSimulation();

    // 5. Initialize interactive calculators, live Rule Explorer, Viva & Quiz
    window.ProjectCalculators.initPartAInteractives();
    window.ProjectCalculators.initConfusionCalculator();
    window.ProjectCalculators.initAprioriCalculator();
    window.RuleExplorer.init();
    window.VivaAndQuiz.initVivaBank();
    window.VivaAndQuiz.initQuiz();

    // 6. Initialize theme, language, search, and progress
    initThemeAndLanguage();
    initGlobalSearch();
    updateProgressUI();
    navigateTo("overview");
  });
})();
