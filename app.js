(() => {
  "use strict";

  const AGENTS = {
    ceo: {
      code: "CEO",
      name: "Moh Fahri Ramadhan",
      role: "Founder & CEO • Ruang Direksi",
      color: "#f59e0b",
      status: "Aktif Mengarahkan Strategi",
      handoff: "Manager Aria ↔ CEO → Divisi Target",
      metrics: "61 pengajuan aktif, 13 demo live, 4 bid Projects.co.id",
      defaultStatusText: "Mengawasi strategi, approval kontrak & eksekusi prioritas",
      dispatchTarget: "engineering"
    },
    manager: {
      code: "MGR",
      name: "Aria — Manager Operasional",
      role: "Operations Hub • Pusat Komando",
      color: "#6366f1",
      status: "Routing & Prioritisasi Tugas",
      handoff: "Job Hunter / CEO → Manager → 4 Divisi",
      metrics: "Koordinasi 6 divisi, 0 antrean macet, SLA triage < 2 menit",
      defaultStatusText: "Aria (Manager Ops) — Menimbang kelayakan & membagi tugas ke divisi",
      dispatchTarget: "engineering"
    },
    hunter: {
      code: "HNT",
      name: "Raka — Divisi Job Hunter",
      role: "Divisi 1 • Pencari Proyek & Outreach",
      color: "#06b6d4",
      status: "Memantau Radar Lowongan & Email",
      handoff: "Portal Proyek → Raka → Manager Aria",
      metrics: "61 pengajuan Wave 1–6 tanpa bounce + 4 bid aktif Rp6,7 Jt",
      defaultStatusText: "Memantau Projects.co.id & Email",
      dispatchTarget: "hunter"
    },
    engineering: {
      code: "ENG",
      name: "Dimas — Engineering Lab",
      role: "Divisi 2 • Aplikasi Web & GitHub",
      color: "#8b5cf6",
      status: "Merakit Demo HTML & Repo Web",
      handoff: "Manager Aria → Dimas → QA & Finance",
      metrics: "12 demo HTML interaktif + Portofolio & Virtual Office Live",
      defaultStatusText: "Merakit UI & prototipe interaktif",
      dispatchTarget: "engineering"
    },
    editorial: {
      code: "EDT",
      name: "Nadia — Editorial & Docs",
      role: "Divisi 3 • Artikel, SRS & Proposal",
      color: "#10b981",
      status: "Menulis Pitch Media & Spesifikasi",
      handoff: "Manager Aria → Nadia → QA & Finance",
      metrics: "2 artikel Python teknis + 19 dokumen proposal/CV/SRS",
      defaultStatusText: "Menyusun pitch media & SRS teknis",
      dispatchTarget: "editorial"
    },
    qafinance: {
      code: "QA",
      name: "Bima — QA & Finance Lead",
      role: "Divisi 4 • Audit Mutu & Penagihan",
      color: "#f59e0b",
      status: "Verifikasi Deliverable & Invoice",
      handoff: "Produksi → Bima (QA) → Laporan CEO",
      metrics: "100% uji QC browser/XLSX lulus sebelum dikirim ke klien",
      defaultStatusText: "Audit QC XLSX & pantau pencairan",
      dispatchTarget: "qafinance"
    }
  };

  const ROUTE_PATHS = {
    "hunter->manager": "path-hunter-manager",
    "manager->ceo": "path-manager-ceo",
    "ceo->manager": "path-ceo-manager",
    "manager->hunter": "path-manager-hunter",
    "manager->engineering": "path-manager-engineering",
    "manager->editorial": "path-manager-editorial",
    "manager->qafinance": "path-manager-qafinance",
    "hunter->qa": "path-hunter-qa",
    "engineering->qa": "path-engineering-qa",
    "editorial->qa": "path-editorial-qa",
    "qa->ceo": "path-qa-ceo"
  };

  const SIMULATION_SCENARIOS = [
    {
      label: "Alur Cari Proyek",
      hops: [
        { from: "hunter", to: "manager", route: "hunter->manager", pill: "Proyek Web Rp750rb", note: "Raka mengirim peluang proyek web baru ke Manager Aria." },
        { from: "manager", to: "ceo", route: "manager->ceo", pill: "Minta ACC CEO", note: "Aria meneruskan ringkasan kelayakan proyek ke Boss Fahri." },
        { from: "ceo", to: "manager", route: "ceo->manager", pill: "ACC Eksekusi!", note: "CEO Fahri menyetujui proyek & instruksikan demo cepat." },
        { from: "manager", to: "engineering", route: "manager->engineering", pill: "Build Demo Web", note: "Dimas menerima spesifikasi untuk membangun demo interaktif." },
        { from: "engineering", to: "qafinance", route: "engineering->qa", pill: "Uji QA & Tagih", note: "Bima memverifikasi demo bebas error & siap kirim ke klien." }
      ],
      metricKey: "demos",
      divisionKey: "engineering"
    },
    {
      label: "Alur Editorial Media",
      hops: [
        { from: "hunter", to: "manager", route: "hunter->manager", pill: "Brief Media Wave 6", note: "Raka meneruskan respons undangan tulisan Pikiran Rakyat & Tempo." },
        { from: "manager", to: "editorial", route: "manager->editorial", pill: "Susun Artikel AI", note: "Nadia menyusun draf naskah tajam sesuai standar redaksi." },
        { from: "editorial", to: "qafinance", route: "editorial->qa", pill: "Audit Bukti & Kirim", note: "Bima memeriksa lampiran & mencatat pengiriman ke log." },
        { from: "qafinance", to: "ceo", route: "qa->ceo", pill: "Laporan Terkirim", note: "Bima melaporkan status 0% bounce langsung ke Ruang Direksi." }
      ],
      metricKey: "submissions",
      divisionKey: "editorial"
    },
    {
      label: "Alur Bid & QC",
      hops: [
        { from: "ceo", to: "manager", route: "ceo->manager", pill: "Prioritas Projects.co.id", note: "CEO Fahri mengarahkan fokus ke 4 bid aktif senilai Rp6,7 Jt." },
        { from: "manager", to: "qafinance", route: "manager->qafinance", pill: "Audit Modul CPNS", note: "Bima menyelesaikan QC tracker & bukti tabel siap bayar." },
        { from: "qafinance", to: "ceo", route: "qa->ceo", pill: "Siap Cair Rp", note: "Laporan QA lolos penuh & siap penagihan klien." }
      ],
      metricKey: "bids",
      divisionKey: "qafinance"
    }
  ];

  const state = {
    selectedRole: "ceo",
    isPlaying: true,
    scenarioIndex: 0,
    sequenceToken: 0,
    activeRaf: null,
    activeTimer: null,
    kpis: { submissions: 61, demos: 13, bids: 4, efficiency: 98 },
    weeklyData: [
      { day: "Sen", value: 11 },
      { day: "Sel", value: 15 },
      { day: "Rab", value: 14 },
      { day: "Kam", value: 19 },
      { day: "Jum", value: 23 },
      { day: "Sab", value: 17 },
      { day: "Min", value: 22 }
    ],
    divisionStats: [
      { key: "hunter", label: "Job Hunter", color: "#06b6d4", count: 61 },
      { key: "engineering", label: "Engineering", color: "#8b5cf6", count: 16 },
      { key: "editorial", label: "Editorial", color: "#10b981", count: 21 },
      { key: "qafinance", label: "QA & Finance", color: "#f59e0b", count: 18 }
    ]
  };

  const INITIAL_FEED = [
    { tag: "CEO OFFICE", color: "#f59e0b", time: "Hari ini", text: "Instruksi CEO: Bangun Virtual AI Office & publikasikan ke GitHub pribadi." },
    { tag: "QA & FINANCE", color: "#f59e0b", time: "08:55", text: "4 bid Projects.co.id aktif (total Rp6,7 Jt) + sample QC XLSX diverifikasi." },
    { tag: "JOB HUNTER", color: "#06b6d4", time: "08:30", text: "Gelombang 6 dikirim ke media nasional & portal teknologi tanpa bounce." },
    { tag: "ENGINEERING", color: "#8b5cf6", time: "Kemarin", text: "13 demo web/XLSX & portofolio GitHub Pages aktif di @fahri-ramadhan23." }
  ];

  const dom = {
    flowLabel: document.getElementById("flow-stage-label"),
    toggleBtn: document.getElementById("toggle-sim-btn"),
    quickDispatchBtn: document.getElementById("quick-dispatch-btn"),
    packet: document.getElementById("flow-packet"),
    packetCore: document.getElementById("packet-core"),
    packetGlow: document.getElementById("packet-glow"),
    packetPillBg: document.getElementById("packet-pill-bg"),
    packetPillText: document.getElementById("packet-pill-text"),
    trail: document.getElementById("active-route-trail"),
    kpiSubmissions: document.getElementById("kpi-submissions"),
    kpiDemos: document.getElementById("kpi-demos"),
    kpiBids: document.getElementById("kpi-bids"),
    kpiEfficiency: document.getElementById("kpi-efficiency"),
    inspBadge: document.getElementById("insp-badge"),
    inspName: document.getElementById("insp-name"),
    inspRole: document.getElementById("insp-role"),
    inspStatus: document.getElementById("insp-status"),
    inspHandoff: document.getElementById("insp-handoff"),
    inspMetrics: document.getElementById("insp-metrics"),
    inspDispatchBtn: document.getElementById("insp-dispatch-btn"),
    weeklyChart: document.getElementById("weekly-chart-svg"),
    divisionChart: document.getElementById("division-chart-svg"),
    dispatchForm: document.getElementById("dispatch-form"),
    dispatchTarget: document.getElementById("dispatch-target"),
    dispatchPriority: document.getElementById("dispatch-priority"),
    dispatchTitle: document.getElementById("dispatch-title"),
    feedList: document.getElementById("activity-feed")
  };

  function formatTimeNow() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  function flashElement(el) {
    if (!el) return;
    el.classList.remove("kpi-flash");
    void el.offsetWidth;
    el.classList.add("kpi-flash");
  }

  function updateKpis() {
    dom.kpiSubmissions.textContent = String(state.kpis.submissions);
    dom.kpiDemos.textContent = String(state.kpis.demos);
    dom.kpiBids.textContent = `${state.kpis.bids} Bid`;
    dom.kpiEfficiency.textContent = `${state.kpis.efficiency}%`;
  }

  function prependFeed(tag, color, text, timeStr) {
    const li = document.createElement("li");
    li.className = "feed-item";
    li.style.setProperty("--item-color", color);
    li.innerHTML = `
      <div class="feed-meta">
        <span class="feed-tag"></span>
        <span class="feed-time"></span>
      </div>
      <p class="feed-text"></p>
    `;
    li.querySelector(".feed-tag").textContent = tag;
    li.querySelector(".feed-time").textContent = timeStr || formatTimeNow();
    li.querySelector(".feed-text").textContent = text;

    dom.feedList.prepend(li);
    while (dom.feedList.children.length > 14) {
      dom.feedList.removeChild(dom.feedList.lastElementChild);
    }
  }

  function selectRoom(role) {
    const info = AGENTS[role];
    if (!info) return;
    state.selectedRole = role;

    document.querySelectorAll(".room-group").forEach((g) => {
      g.classList.toggle("is-selected", g.dataset.role === role);
    });

    dom.inspBadge.textContent = info.code;
    dom.inspBadge.style.background = info.color;
    dom.inspName.textContent = info.name;
    dom.inspRole.textContent = info.role;
    dom.inspStatus.textContent = info.status;
    dom.inspHandoff.textContent = info.handoff;
    dom.inspMetrics.textContent = info.metrics;
  }

  function setWorkingRooms(activeRoles) {
    document.querySelectorAll(".room-group").forEach((g) => {
      g.classList.toggle("is-working", activeRoles.includes(g.dataset.role));
    });
  }

  function setRoomStatusText(role, text) {
    const el = document.getElementById(`status-${role}`);
    if (el) {
      el.textContent = text.length > 44 ? `${text.slice(0, 41)}...` : text;
    }
  }

  function renderWeeklyChart() {
    const svg = dom.weeklyChart;
    const width = 460;
    const height = 210;
    const pad = { top: 22, right: 20, bottom: 34, left: 36 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const maxVal = Math.max(25, ...state.weeklyData.map((d) => d.value + 4));

    const points = state.weeklyData.map((d, i) => {
      const x = pad.left + (i / (state.weeklyData.length - 1)) * innerW;
      const y = pad.top + innerH - (d.value / maxVal) * innerH;
      return { x, y, ...d };
    });

    const lineD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;

    const gridLines = [0, 0.5, 1].map((ratio) => {
      const y = pad.top + innerH * (1 - ratio);
      const val = Math.round(maxVal * ratio);
      return `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 4" />
        <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="10">${val}</text>
      `;
    }).join("");

    const dots = points.map((p) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />
      <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="#bae6fd" font-size="10" font-weight="700">${p.value}</text>
      <text x="${p.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="#94a3b8" font-size="10.5">${p.day}</text>
    `).join("");

    svg.innerHTML = `
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaD}" fill="url(#areaFill)" />
      <path d="${lineD}" fill="none" stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
    `;
  }

  function renderDivisionChart() {
    const svg = dom.divisionChart;
    const width = 460;
    const padLeft = 112;
    const padRight = 46;
    const barW = width - padLeft - padRight;
    const maxVal = Math.max(65, ...state.divisionStats.map((d) => d.count + 8));

    const rows = state.divisionStats.map((d, idx) => {
      const y = 26 + idx * 44;
      const fillW = Math.max(12, (d.count / maxVal) * barW);
      return `
        <text x="${padLeft - 12}" y="${y + 16}" text-anchor="end" fill="#cbd5e1" font-size="11.5" font-weight="600">${d.label}</text>
        <rect x="${padLeft}" y="${y}" width="${barW}" height="22" rx="6" fill="rgba(148,163,184,0.1)" />
        <rect x="${padLeft}" y="${y}" width="${fillW.toFixed(1)}" height="22" rx="6" fill="${d.color}" fill-opacity="0.88" />
        <text x="${(padLeft + fillW + 8).toFixed(1)}" y="${y + 15}" fill="#f8fafc" font-size="11" font-weight="700">${d.count}</text>
      `;
    }).join("");

    svg.innerHTML = rows;
  }

  function animateHop(hop, token) {
    return new Promise((resolve) => {
      const pathId = ROUTE_PATHS[hop.route];
      const pathEl = document.getElementById(pathId);
      if (!pathEl) {
        resolve(false);
        return;
      }

      const color = AGENTS[hop.from]?.color || "#38bdf8";
      const pillText = hop.pill || "Paket Tugas";
      const pillWidth = Math.max(96, Math.min(200, pillText.length * 6.8 + 24));

      dom.packetCore.setAttribute("fill", color);
      dom.packetGlow.setAttribute("fill", `${color}44`);
      dom.packetPillBg.setAttribute("stroke", color);
      dom.packetPillBg.setAttribute("width", String(pillWidth));
      dom.packetPillText.textContent = pillText;

      dom.trail.setAttribute("d", pathEl.getAttribute("d"));
      dom.trail.setAttribute("stroke", color);
      dom.trail.setAttribute("opacity", "0.55");
      dom.packet.setAttribute("opacity", "1");

      dom.flowLabel.textContent = `${AGENTS[hop.from].code} → ${AGENTS[hop.to === "qa" ? "qafinance" : hop.to].code}: ${pillText}`;
      setWorkingRooms([hop.from, hop.to === "qa" ? "qafinance" : hop.to]);
      setRoomStatusText(hop.to === "qa" ? "qafinance" : hop.to, pillText);

      const totalLen = pathEl.getTotalLength();
      const duration = 1250;
      const startTime = performance.now();

      function step(now) {
        if (token !== state.sequenceToken) {
          resolve(false);
          return;
        }
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

        const pt = pathEl.getPointAtLength(eased * totalLen);
        dom.packet.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);

        if (progress < 1) {
          state.activeRaf = requestAnimationFrame(step);
        } else {
          resolve(true);
        }
      }

      state.activeRaf = requestAnimationFrame(step);
    });
  }

  async function runSequence(hops, onComplete) {
    state.sequenceToken += 1;
    const myToken = state.sequenceToken;

    if (state.activeRaf) cancelAnimationFrame(state.activeRaf);
    if (state.activeTimer) clearTimeout(state.activeTimer);

    for (const hop of hops) {
      if (myToken !== state.sequenceToken) return;
      const ok = await animateHop(hop, myToken);
      if (!ok) return;
    }

    if (myToken !== state.sequenceToken) return;
    dom.packet.setAttribute("opacity", "0");
    dom.trail.setAttribute("opacity", "0");
    setWorkingRooms([]);

    if (onComplete) onComplete();
  }

  function scheduleNextLoop() {
    if (!state.isPlaying) return;
    clearTimeout(state.activeTimer);
    state.activeTimer = setTimeout(() => {
      if (!state.isPlaying) return;
      const scenario = SIMULATION_SCENARIOS[state.scenarioIndex % SIMULATION_SCENARIOS.length];
      state.scenarioIndex += 1;

      runSequence(scenario.hops, () => {
        const lastHop = scenario.hops[scenario.hops.length - 1];
        const sender = AGENTS[lastHop.from] || AGENTS.manager;
        prependFeed(scenario.label.toUpperCase(), sender.color, lastHop.note);
        dom.flowLabel.textContent = `Selesai: ${scenario.label}`;
        scheduleNextLoop();
      });
    }, 900);
  }

  function dispatchCeoTask(targetKey, priority, title) {
    const targetInfo = AGENTS[targetKey] || AGENTS.engineering;
    const cleanTitle = title.trim() || "Eksekusi Tugas Prioritas CEO";
    const shortPill = cleanTitle.length > 20 ? `${cleanTitle.slice(0, 18)}..` : cleanTitle;

    prependFeed(
      `PERINTAH CEO (${priority.toUpperCase()})`,
      "#f59e0b",
      `Boss Fahri menugaskan ${targetInfo.name}: "${cleanTitle}"`
    );

    const hops = [
      { from: "ceo", to: "manager", route: "ceo->manager", pill: `ACC CEO: ${shortPill}` },
      { from: "manager", to: targetKey, route: `manager->${targetKey}`, pill: `Tugas ${targetInfo.code}` }
    ];

    if (targetKey !== "qafinance") {
      hops.push({
        from: targetKey,
        to: "qafinance",
        route: `${targetKey}->qa`,
        pill: "QA & Verifikasi"
      });
    }
    hops.push({
      from: "qafinance",
      to: "ceo",
      route: "qa->ceo",
      pill: "Selesai & Lapor CEO"
    });

    selectRoom(targetKey);

    runSequence(hops, () => {
      state.kpis.demos += 1;
      state.weeklyData[state.weeklyData.length - 1].value += 1;
      const divEntry = state.divisionStats.find((d) => d.key === targetKey);
      if (divEntry) divEntry.count += 1;

      updateKpis();
      flashElement(dom.kpiDemos);
      renderWeeklyChart();
      renderDivisionChart();

      prependFeed(
        "QA TERVERIFIKASI",
        "#10b981",
        `"${cleanTitle}" selesai dikerjakan ${targetInfo.name} dan lolos QA Bima.`
      );
      dom.flowLabel.textContent = `Selesai: ${cleanTitle}`;
      scheduleNextLoop();
    });
  }

  function bindEvents() {
    document.querySelectorAll(".room-group").forEach((room) => {
      room.addEventListener("click", () => {
        selectRoom(room.dataset.role);
      });
    });

    dom.toggleBtn.addEventListener("click", () => {
      state.isPlaying = !state.isPlaying;
      if (state.isPlaying) {
        dom.toggleBtn.innerHTML = "&#10074;&#10074; Jeda Simulasi";
        dom.toggleBtn.classList.remove("btn-ghost-paused");
        dom.flowLabel.textContent = "Simulasi alur aktif kembali";
        scheduleNextLoop();
      } else {
        state.sequenceToken += 1;
        clearTimeout(state.activeTimer);
        if (state.activeRaf) cancelAnimationFrame(state.activeRaf);
        dom.packet.setAttribute("opacity", "0");
        dom.trail.setAttribute("opacity", "0");
        setWorkingRooms([]);
        dom.toggleBtn.innerHTML = "&#9654; Lanjut Simulasi";
        dom.toggleBtn.classList.add("btn-ghost-paused");
        dom.flowLabel.textContent = "Simulasi dijeda sementara";
      }
    });

    dom.quickDispatchBtn.addEventListener("click", () => {
      dom.dispatchForm.scrollIntoView({ behavior: "smooth", block: "center" });
      dom.dispatchTitle.focus();
      dom.dispatchTitle.select();
    });

    dom.inspDispatchBtn.addEventListener("click", () => {
      const target = AGENTS[state.selectedRole]?.dispatchTarget || "engineering";
      dom.dispatchTarget.value = target;
      dom.dispatchForm.scrollIntoView({ behavior: "smooth", block: "center" });
      dom.dispatchTitle.focus();
    });

    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        dom.dispatchTarget.value = chip.dataset.target;
        dom.dispatchTitle.value = chip.dataset.title;
        dom.dispatchTitle.focus();
      });
    });

    dom.dispatchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      dispatchCeoTask(
        dom.dispatchTarget.value,
        dom.dispatchPriority.value,
        dom.dispatchTitle.value
      );
    });
  }

  function init() {
    updateKpis();
    selectRoom("ceo");
    renderWeeklyChart();
    renderDivisionChart();
    INITIAL_FEED.slice().reverse().forEach((item) => {
      prependFeed(item.tag, item.color, item.text, item.time);
    });
    bindEvents();
    scheduleNextLoop();
  }

  init();
})();
