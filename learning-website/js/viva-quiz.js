/* ==========================================================================
   Section 7: Filterable Viva Q&A Bank + Randomized Interactive MCQ Quiz
   Persists best quiz score in localStorage; supports retry incorrect mode.
   ========================================================================== */

window.VivaAndQuiz = (() => {
  const BEST_KEY = "dm_study_best_quiz_score";

  function initVivaBank() {
    const container = document.getElementById("viva-list");
    const partSel = document.getElementById("viva-part-filter");
    const diffSel = document.getElementById("viva-diff-filter");
    const searchIn = document.getElementById("viva-search");
    const countEl = document.getElementById("viva-count");
    if (!container) return;

    function render() {
      const pVal = partSel.value;
      const dVal = diffSel.value;
      const qStr = (searchIn.value || "").trim().toLowerCase();

      const items = window.STUDY_CONTENT.vivaBank.filter((item) => {
        if (pVal !== "ALL" && item.part !== pVal) return false;
        if (dVal !== "ALL" && item.diff !== dVal) return false;
        if (qStr) {
          const hay = `${item.q} ${item.a} ${item.ar}`.toLowerCase();
          if (!hay.includes(qStr)) return false;
        }
        return true;
      });

      if (countEl) countEl.textContent = `Showing ${items.length} of ${window.STUDY_CONTENT.vivaBank.length} viva questions`;
      if (items.length === 0) {
        container.innerHTML = `<div class="card"><p style="color:var(--text-muted);">No viva questions match your filters.</p></div>`;
        return;
      }

      container.innerHTML = items
        .map((item, idx) => {
          const diffCls = item.diff.toLowerCase();
          return `
            <div class="topic-card" style="margin-bottom:0.85rem;">
              <div class="topic-head">
                <div class="topic-title">Q${idx + 1}. ${item.q}</div>
                <div style="display:flex;gap:0.35rem;flex-shrink:0;">
                  <span class="meta-pill">Part ${item.part}</span>
                  <span class="meta-pill ${diffCls}">${item.diff}</span>
                </div>
              </div>
              <div class="ar-block"><span class="lang-tag">توضيح بالعربي</span><p>${item.ar}</p></div>
              <div class="en-block"><span class="lang-tag">Model Answer (Simple English)</span><p>${item.a}</p></div>
            </div>
          `;
        })
        .join("");
    }

    partSel.addEventListener("change", render);
    diffSel.addEventListener("change", render);
    searchIn.addEventListener("input", render);
    render();
  }

  function initQuiz() {
    const box = document.getElementById("quiz-box");
    const scoreBadge = document.getElementById("quiz-score-badge");
    const bestBadge = document.getElementById("quiz-best-badge");
    const btnRestart = document.getElementById("quiz-restart");
    const btnRetryWrong = document.getElementById("quiz-retry-wrong");
    if (!box) return;

    let queue = [];
    let currentIdx = 0;
    let score = 0;
    let answered = false;
    let wrongItems = [];

    function shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function updateHeader() {
      if (scoreBadge) scoreBadge.textContent = `Score: ${score} / ${queue.length}`;
      const best = localStorage.getItem(BEST_KEY);
      if (bestBadge) bestBadge.textContent = best ? `Best Full Score: ${best}` : "Best Full Score: —";
      if (btnRetryWrong) btnRetryWrong.disabled = wrongItems.length === 0;
    }

    function startQuiz(sourceItems) {
      queue = shuffle(sourceItems);
      currentIdx = 0;
      score = 0;
      wrongItems = [];
      answered = false;
      updateHeader();
      renderQuestion();
    }

    function renderQuestion() {
      if (currentIdx >= queue.length) {
        const pct = Math.round((100 * score) / (queue.length || 1));
        if (queue.length === window.STUDY_CONTENT.quiz.length) {
          const prevBest = Number(localStorage.getItem(BEST_KEY) || 0);
          if (score > prevBest) localStorage.setItem(BEST_KEY, String(score));
        }
        updateHeader();
        box.innerHTML = `
          <div class="callout ${pct >= 75 ? "success" : "sim"}">
            <h4>Quiz Complete! Score: ${score} / ${queue.length} (${pct}%)</h4>
            <p>${wrongItems.length === 0 ? "Excellent! You answered every question correctly — you are viva-ready!" : `You missed ${wrongItems.length} question(s). Click "Retry Incorrect Questions" to master them.`}</p>
          </div>
        `;
        return;
      }

      const item = queue[currentIdx];
      answered = false;
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;font-size:0.82rem;color:var(--text-muted);">
          <span>Question ${currentIdx + 1} of ${queue.length}</span>
          <span>Randomized Order</span>
        </div>
        <h4 style="margin-bottom:0.75rem;font-size:1.02rem;">${item.q}</h4>
        <div id="quiz-options">
          ${item.options
            .map(
              (opt, idx) =>
                `<button class="quiz-option" data-opt="${idx}"><strong>${String.fromCharCode(65 + idx)}.</strong> ${opt}</button>`
            )
            .join("")}
        </div>
        <div id="quiz-feedback" style="margin-top:0.65rem;"></div>
        <div style="margin-top:0.8rem;display:flex;justify-content:flex-end;">
          <button id="quiz-next" class="btn btn-primary" disabled>Next Question →</button>
        </div>
      `;

      const nextBtn = document.getElementById("quiz-next");
      const fbEl = document.getElementById("quiz-feedback");

      box.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.getAttribute("data-opt"));
          box.querySelectorAll(".quiz-option").forEach((b) => (b.disabled = true));

          if (chosen === item.answer) {
            score++;
            btn.classList.add("correct");
            fbEl.innerHTML = `<div class="callout success"><strong>Correct!</strong> ${item.exp}</div>`;
          } else {
            btn.classList.add("wrong");
            wrongItems.push(item);
            const rightBtn = box.querySelector(`.quiz-option[data-opt="${item.answer}"]`);
            if (rightBtn) rightBtn.classList.add("correct");
            fbEl.innerHTML = `<div class="callout warn"><strong>Not quite.</strong> ${item.exp}</div>`;
          }
          updateHeader();
          nextBtn.disabled = false;
        });
      });

      nextBtn.addEventListener("click", () => {
        currentIdx++;
        renderQuestion();
      });
    }

    if (btnRestart) btnRestart.addEventListener("click", () => startQuiz(window.STUDY_CONTENT.quiz));
    if (btnRetryWrong) {
      btnRetryWrong.addEventListener("click", () => {
        if (wrongItems.length > 0) startQuiz(wrongItems);
      });
    }

    startQuiz(window.STUDY_CONTENT.quiz);
  }

  return { initVivaBank, initQuiz };
})();
