/* ==========================================================================
   Pure SVG Verified Project Charts + Interactive Educational K-Means Sandbox
   Zero external CDN dependencies — works 100% offline.
   ========================================================================== */

window.ProjectCharts = (() => {
  const CL_COLORS = ["#3B82F6", "#F97316", "#64748B", "#EC4899", "#10B981", "#D97706"];

  function renderModelComparisonChart(containerId, models) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const width = 680;
    const rowH = 54;
    const padL = 195;
    const padR = 55;
    const padT = 26;
    const height = padT + models.length * rowH + 28;
    const barW = width - padL - padR;

    let svg = `<svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:740px;height:auto;" role="img" aria-label="Part B Model Comparison Chart">`;
    // Grid lines
    [0, 0.25, 0.5, 0.75, 1.0].forEach((v) => {
      const x = padL + v * barW;
      svg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${height - 24}" stroke="var(--border)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${x}" y="${height - 8}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${Math.round(v * 100)}%</text>`;
    });

    models.forEach((m, i) => {
      const y = padT + i * rowH;
      svg += `<text x="${padL - 8}" y="${y + 22}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--text)">${m.model}</text>`;
      // F1 bar
      const wF1 = Math.max(2, m.f1 * barW);
      svg += `<rect x="${padL}" y="${y + 6}" width="${wF1}" height="13" rx="3" fill="#DD8452"/>`;
      svg += `<text x="${padL + wF1 + 5}" y="${y + 16.5}" font-size="10.5" font-weight="700" fill="var(--text)">F1: ${m.f1.toFixed(3)}</text>`;
      // ROC-AUC bar
      const wAuc = Math.max(2, m.roc_auc * barW);
      svg += `<rect x="${padL}" y="${y + 23}" width="${wAuc}" height="13" rx="3" fill="#2563EB"/>`;
      svg += `<text x="${padL + wAuc + 5}" y="${y + 33.5}" font-size="10.5" fill="var(--text-muted)">AUC: ${m.roc_auc.toFixed(3)}</text>`;
    });

    // Legend
    svg += `<rect x="${padL}" y="5" width="12" height="10" rx="2" fill="#DD8452"/><text x="${padL + 16}" y="14" font-size="11" fill="var(--text)">Minority F1 (yes)</text>`;
    svg += `<rect x="${padL + 135}" y="5" width="12" height="10" rx="2" fill="#2563EB"/><text x="${padL + 151}" y="14" font-size="11" fill="var(--text)">ROC-AUC</text>`;
    svg += `</svg>`;
    el.innerHTML = svg;
  }

  function renderElbowSilhouetteCharts(containerId, metrics) {
    const el = document.getElementById(containerId);
    if (!el || !metrics.length) return;

    const makeLine = (title, yKey, color, fmtFn) => {
      const W = 340, H = 220, pL = 52, pR = 18, pT = 30, pB = 34;
      const vals = metrics.map((d) => Number(d[yKey]));
      const minV = yKey === "Inertia" ? Math.min(...vals) * 0.94 : 0;
      const maxV = Math.max(...vals) * 1.12;
      const xScale = (k) => pL + ((k - 2) / 8) * (W - pL - pR);
      const yScale = (v) => H - pB - ((v - minV) / (maxV - minV || 1)) * (H - pT - pB);

      const pts = metrics.map((d) => `${xScale(d.K)},${yScale(Number(d[yKey]))}`).join(" ");
      let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;" role="img" aria-label="${title}">`;
      s += `<text x="${W / 2}" y="17" text-anchor="middle" font-size="12" font-weight="700" fill="var(--navy)">${title}</text>`;
      // Vertical line at K=6
      const x6 = xScale(6);
      s += `<line x1="${x6}" y1="${pT}" x2="${x6}" y2="${H - pB}" stroke="#dc2626" stroke-dasharray="4,3" stroke-width="1.5"/>`;
      s += `<polyline fill="none" stroke="${color}" stroke-width="2.5" points="${pts}"/>`;
      metrics.forEach((d) => {
        const cx = xScale(d.K);
        const cy = yScale(Number(d[yKey]));
        const is6 = Number(d.K) === 6;
        s += `<circle cx="${cx}" cy="${cy}" r="${is6 ? 5.5 : 3.5}" fill="${is6 ? "#dc2626" : color}"/>`;
        s += `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${d.K}</text>`;
        if (is6 || Number(d.K) === 2) {
          s += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${is6 ? "#dc2626" : "var(--text)"}">${fmtFn(Number(d[yKey]))}</text>`;
        }
      });
      s += `<text x="${W / 2}" y="${H - 1}" text-anchor="middle" font-size="10" fill="var(--text-muted)">K (Selected K = 6)</text>`;
      s += `</svg>`;
      return s;
    };

    el.innerHTML = `<div class="grid-2">
      <div>${makeLine("Elbow Curve: Full-Data Inertia", "Inertia", "#2563EB", (v) => `${Math.round(v / 1000)}k`)}</div>
      <div>${makeLine("Silhouette Score (5,000-Row Sample)", "Silhouette_Score_Sample5000", "#15803D", (v) => v.toFixed(3))}</div>
    </div>`;
  }

  function renderClusterSubChart(containerId, clusters) {
    const el = document.getElementById(containerId);
    if (!el || !clusters.length) return;
    const W = 660, H = 250, pL = 50, pR = 20, pT = 26, pB = 38;
    const maxR = 72;
    const baseline = 11.27;
    const bw = (W - pL - pR) / clusters.length;
    const yScale = (v) => H - pB - (v / maxR) * (H - pT - pB);

    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:720px;height:auto;" role="img" aria-label="Post-hoc Subscription Rate by Cluster">`;
    [0, 20, 40, 60].forEach((v) => {
      const y = yScale(v);
      s += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3,3"/>`;
      s += `<text x="${pL - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="var(--text-muted)">${v}%</text>`;
    });

    clusters.forEach((c, i) => {
      const x = pL + i * bw + bw * 0.18;
      const w = bw * 0.64;
      const y = yScale(c.sub_rate_pct);
      const h = H - pB - y;
      const col = c.sub_rate_pct >= baseline ? "#DD8452" : "#4C72B0";
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${col}"/>`;
      s += `<text x="${x + w / 2}" y="${y - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">${c.sub_rate_pct.toFixed(2)}%</text>`;
      s += `<text x="${x + w / 2}" y="${H - 18}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text)">Cluster ${c.cluster}</text>`;
      s += `<text x="${x + w / 2}" y="${H - 5}" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">${c.share_pct}% (n=${c.customers.toLocaleString()})</text>`;
    });

    const yBase = yScale(baseline);
    s += `<line x1="${pL}" y1="${yBase}" x2="${W - pR}" y2="${yBase}" stroke="#dc2626" stroke-dasharray="5,4" stroke-width="1.8"/>`;
    s += `<text x="${W - pR - 4}" y="${yBase - 5}" text-anchor="end" font-size="10" font-weight="700" fill="#dc2626">Overall Baseline: 11.27%</text>`;
    s += `</svg>`;
    el.innerHTML = s;
  }

  /* ========================================================================
     Interactive K-Means Educational Simulation (Synthetic 2D Illustrative Data)
     ======================================================================== */
  function initKMeansSimulation() {
    const canvas = document.getElementById("kmeans-sim-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const kSelect = document.getElementById("sim-k-select");
    const statusEl = document.getElementById("sim-status");
    const btnAssign = document.getElementById("sim-step-assign");
    const btnUpdate = document.getElementById("sim-step-update");
    const btnRun = document.getElementById("sim-run");
    const btnReset = document.getElementById("sim-reset");

    // Deterministic seeded PRNG for reproducible educational simulation
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    let points = [];
    let centroids = [];
    let iter = 0;
    let converged = false;

    function generatePoints() {
      seed = 42;
      points = [];
      const blobs = [
        { x: 130, y: 95 },
        { x: 465, y: 90 },
        { x: 300, y: 245 },
        { x: 145, y: 255 },
        { x: 485, y: 240 },
      ];
      blobs.forEach((b) => {
        for (let i = 0; i < 24; i++) {
          const angle = rand() * Math.PI * 2;
          const r = (rand() + rand()) * 36;
          points.push({
            x: Math.max(24, Math.min(596, b.x + Math.cos(angle) * r)),
            y: Math.max(24, Math.min(316, b.y + Math.sin(angle) * r)),
            cluster: -1,
          });
        }
      });
    }

    function resetSim() {
      const K = Number(kSelect.value) || 3;
      generatePoints();
      centroids = [];
      for (let i = 0; i < K; i++) {
        const p = points[Math.floor(rand() * points.length)];
        centroids.push({ x: p.x + (rand() - 0.5) * 30, y: p.y + (rand() - 0.5) * 30 });
      }
      iter = 0;
      converged = false;
      draw();
      updateStatus("Initialized random centroids. Click '1. Assign' or 'Run to Convergence'.");
    }

    function computeInertia() {
      let sum = 0;
      points.forEach((p) => {
        if (p.cluster >= 0) {
          const c = centroids[p.cluster];
          sum += (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        }
      });
      return Math.round(sum);
    }

    function stepAssign() {
      let changed = 0;
      points.forEach((p) => {
        let best = 0, bestD = Infinity;
        centroids.forEach((c, idx) => {
          const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
          if (d < bestD) { bestD = d; best = idx; }
        });
        if (p.cluster !== best) changed++;
        p.cluster = best;
      });
      draw();
      updateStatus(`Assigned points to nearest centroid (${changed} reassignments). Inertia = ${computeInertia().toLocaleString()}.`);
      return changed;
    }

    function stepUpdate() {
      let moved = 0;
      centroids.forEach((c, idx) => {
        const members = points.filter((p) => p.cluster === idx);
        if (members.length > 0) {
          const nx = members.reduce((a, p) => a + p.x, 0) / members.length;
          const ny = members.reduce((a, p) => a + p.y, 0) / members.length;
          moved += Math.hypot(nx - c.x, ny - c.y);
          c.x = nx;
          c.y = ny;
        }
      });
      iter++;
      converged = moved < 0.5;
      draw();
      updateStatus(
        converged
          ? `Converged at Iteration ${iter}! Total centroid shift < 0.5px. Final Inertia = ${computeInertia().toLocaleString()}.`
          : `Iteration ${iter}: Centroids moved to cluster means. Inertia = ${computeInertia().toLocaleString()}.`
      );
      return moved;
    }

    function runAll() {
      for (let step = 0; step < 30; step++) {
        const ch = stepAssign();
        const mv = stepUpdate();
        if (ch === 0 && mv < 0.5) break;
      }
    }

    function updateStatus(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Draw faint assignment lines
      points.forEach((p) => {
        if (p.cluster >= 0) {
          const c = centroids[p.cluster];
          ctx.strokeStyle = CL_COLORS[p.cluster % CL_COLORS.length] + "33";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(c.x, c.y);
          ctx.stroke();
        }
      });
      // Draw points
      points.forEach((p) => {
        ctx.fillStyle = p.cluster >= 0 ? CL_COLORS[p.cluster % CL_COLORS.length] : "#94a3b8";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // Draw centroids as X markers
      centroids.forEach((c, idx) => {
        ctx.fillStyle = CL_COLORS[idx % CL_COLORS.length];
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`C${idx}`, c.x, c.y);
      });
    }

    kSelect.addEventListener("change", resetSim);
    btnAssign.addEventListener("click", stepAssign);
    btnUpdate.addEventListener("click", stepUpdate);
    btnRun.addEventListener("click", runAll);
    btnReset.addEventListener("click", resetSim);
    resetSim();
  }

  return {
    renderModelComparisonChart,
    renderElbowSilhouetteCharts,
    renderClusterSubChart,
    initKMeansSimulation,
  };
})();
