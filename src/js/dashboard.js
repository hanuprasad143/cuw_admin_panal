import ApexCharts from "apexcharts";

const dashboard = () => {
  const root = document.querySelector("#hqDashboard");
  if (!root) return;

  // ====================================
  // URLS
  // dev server (port other than 80): goes through the webpack proxy -> XAMPP
  // hosted next to the PHP files: relative paths
  // ====================================
  const IS_DEV =
    (window.location.port !== "" && window.location.port !== "80") ||
    !/(^|\.)cuftw\.org$/i.test(window.location.hostname);

  const API = IS_DEV
    ? "/cuw-api/hq_reports_data.php"
    : "../hq_reports_data.php";
  const SIGNIN_PAGE = "signin.html";
  const PHP_DASHBOARD = IS_DEV
    ? "https://cuftw.org/cuwapp/dashboard.php"
    : "../dashboard.php";

  const PALETTE = [
    "#0079B6",
    "#22C55E",
    "#F4B400",
    "#EF4444",
    "#8B5CF6",
    "#14B8A6",
    "#F97316",
    "#64748B",
  ];

  const $ = (sel) => document.querySelector(sel);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const num = (v) => Number(v || 0).toLocaleString("en-US");
  const money = (v) =>
    (Number(v) < 0 ? "-$" : "$") +
    Math.abs(Number(v || 0)).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const short = (v) => {
    v = Number(v || 0);
    if (v >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(Math.round(v));
  };

  const state = { month: "", county: 0, data: null };
  const charts = {};

  const isDark = () => document.documentElement.classList.contains("dark");
  const textColor = () => (isDark() ? "#98A2B3" : "#667085");
  const gridColor = () => (isDark() ? "#344054" : "#E4E7EC");
  const baseChart = () => ({
    fontFamily: "Outfit, sans-serif",
    foreColor: textColor(),
    toolbar: { show: false },
    background: "transparent",
  });

  // ====================================
  // MESSAGES
  // ====================================
  const showError = (msg, html = false) => {
    const box = $("#hqError");
    if (html) box.innerHTML = msg;
    else box.textContent = msg;
    box.classList.remove("hidden");
  };
  const hideError = () => $("#hqError").classList.add("hidden");

  // ====================================
  // CHART HELPERS
  // ====================================
  const destroyChart = (id) => {
    if (charts[id]) {
      charts[id].destroy();
      delete charts[id];
    }
  };

  const drawChart = (id, options) => {
    const el = $("#" + id);
    if (!el) return;
    destroyChart(id);
    el.innerHTML = "";
    charts[id] = new ApexCharts(el, options);
    charts[id].render();
  };

  const emptyChart = (id, msg = "No data for this period.") => {
    const el = $("#" + id);
    if (!el) return;
    destroyChart(id);
    el.innerHTML = `<p class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">${esc(msg)}</p>`;
  };

  const donut = (id, items, centerLabel, centerValue) => {
    const total = (items || []).reduce((s, i) => s + Number(i.value || 0), 0);
    if (!total) return emptyChart(id);
    drawChart(id, {
      chart: { ...baseChart(), type: "donut", height: 300 },
      series: items.map((i) => Number(i.value)),
      labels: items.map((i) => i.label),
      colors: items.map((i, idx) => i.color || PALETTE[idx % PALETTE.length]),
      legend: { position: "bottom", labels: { colors: textColor() } },
      dataLabels: { enabled: false },
      stroke: { width: 2, colors: [isDark() ? "#101828" : "#ffffff"] },
      plotOptions: {
        pie: {
          donut: {
            size: "70%",
            labels: {
              show: true,
              value: {
                color: isDark() ? "#ffffff" : "#1F2933",
                fontSize: "26px",
                fontWeight: 700,
              },
              total: {
                show: true,
                label: centerLabel,
                color: textColor(),
                formatter: () =>
                  centerValue !== undefined ? centerValue : num(total),
              },
            },
          },
        },
      },
      tooltip: { theme: isDark() ? "dark" : "light" },
    });
  };

  // ====================================
  // RENDER CHARTS
  // ====================================
  const renderCharts = () => {
    const d = state.data;
    if (!d) return;

    // Income vs expenses
    drawChart("chartTrend", {
      chart: { ...baseChart(), type: "area", height: 320 },
      series: [
        { name: "Income", data: d.trend.income },
        { name: "Expenses", data: d.trend.expense },
      ],
      colors: ["#22C55E", "#EF4444"],
      stroke: { curve: "smooth", width: 3 },
      fill: {
        type: "gradient",
        gradient: { opacityFrom: 0.35, opacityTo: 0.02 },
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: d.trend.labels,
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: { labels: { formatter: (v) => "$" + short(v) } },
      grid: { borderColor: gridColor() },
      legend: {
        position: "top",
        horizontalAlign: "left",
        labels: { colors: textColor() },
      },
      tooltip: {
        theme: isDark() ? "dark" : "light",
        y: { formatter: (v) => money(v) },
      },
    });

    // Expenses by category
    donut(
      "chartExpenses",
      d.expense_by_category,
      "this month",
      money(d.finance.expense),
    );

    // Budget gauge
    const pct = Number(d.finance.budget_pct || 0);
    drawChart("chartBudget", {
      chart: { ...baseChart(), type: "radialBar", height: 300 },
      series: [pct],
      labels: ["Budget used"],
      colors: [pct >= 90 ? "#EF4444" : "#F4B400"],
      stroke: { lineCap: "round" },
      plotOptions: {
        radialBar: {
          hollow: { size: "66%" },
          track: { background: isDark() ? "#344054" : "#EEF2F7" },
          dataLabels: {
            name: { color: textColor(), fontSize: "13px" },
            value: {
              color: isDark() ? "#ffffff" : "#1F2933",
              fontSize: "28px",
              fontWeight: 700,
              formatter: (v) => v + "%",
            },
          },
        },
      },
    });

    // RSVP answers
    donut("chartRsvp", d.rsvp, "invitations");

    // Attendance per week
    drawChart("chartWeeks", {
      chart: { ...baseChart(), type: "bar", height: 300 },
      series: [{ name: "Confirmed (Yes)", data: d.weeks.map((w) => w.value) }],
      colors: ["#0079B6"],
      plotOptions: { bar: { columnWidth: "45%", borderRadius: 6 } },
      dataLabels: {
        enabled: true,
        style: { colors: [isDark() ? "#ffffff" : "#334155"] },
        offsetY: -22,
      },
      xaxis: {
        categories: d.weeks.map((w) => w.label),
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: { labels: { formatter: (v) => Math.round(v) } },
      grid: { borderColor: gridColor() },
      tooltip: { theme: isDark() ? "dark" : "light" },
    });

    // Prayers / tickets / social
    donut("chartPrayers", d.prayers, "requests");
    donut("chartTickets", d.tickets, "tickets");
    donut("chartSocial", d.social, "posts");

    // Users by role
    if (!d.roles.length) {
      emptyChart("chartRoles", "No data.");
    } else {
      drawChart("chartRoles", {
        chart: {
          ...baseChart(),
          type: "bar",
          height: Math.max(220, d.roles.length * 44),
        },
        series: [{ name: "Users", data: d.roles.map((r) => r.value) }],
        colors: PALETTE,
        plotOptions: {
          bar: {
            horizontal: true,
            borderRadius: 6,
            barHeight: "55%",
            distributed: true,
          },
        },
        legend: { show: false },
        dataLabels: { enabled: true },
        xaxis: {
          categories: d.roles.map((r) => r.label),
          axisBorder: { show: false },
          axisTicks: { show: false },
        },
        grid: { borderColor: gridColor() },
        tooltip: { theme: isDark() ? "dark" : "light" },
      });
    }
  };

  // ====================================
  // RENDER PAGE
  // ====================================
  const renderPage = () => {
    const d = state.data;

    $("#hqSubtitle").textContent =
      `Signed in as ${d.user.full_name}. ${d.county_label}, every report.`;
    $("#monthLabel").textContent = d.month_label;
    $("#countyLabel").textContent = d.county_label;
    $("#snapshotMonth").textContent = d.month_label;
    $("#monthNext").disabled = !d.has_next;

    // County chips
    const chip = (id, label, active) =>
      `<button type="button" data-county="${id}" class="rounded-full border px-4 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-brand-500 border-brand-500 text-white"
          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/5"
      }">${esc(label)}</button>`;
    $("#countyChips").innerHTML =
      chip(0, "All counties", d.county_id === 0) +
      d.counties
        .map((c) => chip(Number(c.id), c.name, d.county_id === Number(c.id)))
        .join("");

    // Tiles
    $("#tiles").innerHTML = d.tiles
      .map(
        (
          t,
        ) => `<div class="rounded-xl bg-gray-50 p-4 text-center dark:bg-white/[0.03]">
          <p class="text-brand-500 text-2xl font-semibold">${num(t.value)}</p>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">${esc(t.label)}</p></div>`,
      )
      .join("");

    // Finance
    const f = d.finance;
    $("#balanceValue").textContent = money(f.balance);
    $("#balanceCounty").textContent = d.county_label;
    $("#finIncome").textContent = "+" + money(f.income);
    $("#finExpense").textContent = "-" + money(f.expense);
    $("#finNet").textContent = money(f.net);
    $("#finBudget").textContent = f.budget_pct + "%";

    // Transactions
    $("#txList").innerHTML = d.transactions.length
      ? d.transactions
          .map(
            (
              t,
            ) => `<div class="flex items-start justify-between gap-3 border-b border-gray-100 py-3 text-sm last:border-0 dark:border-gray-800">
              <div><p class="text-gray-800 dark:text-white/90">${esc(t.description)}</p>
              <p class="text-xs text-gray-400">${esc(t.d)}</p></div>
              <p class="whitespace-nowrap font-semibold ${t.direction === "income" ? "text-success-500" : "text-error-500"}">
              ${t.direction === "income" ? "+" : "-"}${money(t.amount)}</p></div>`,
          )
          .join("")
      : `<p class="py-6 text-center text-sm text-gray-500 dark:text-gray-400">No transactions yet.</p>`;

    // Reports list
    $("#reportsList").innerHTML = d.reports
      .map(
        (
          r,
        ) => `<div class="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-white/[0.03]">
          <span class="text-sm font-medium text-gray-800 dark:text-white/90">${esc(r.label)}</span>
          <div class="flex gap-2 whitespace-nowrap">
            <button type="button" data-view="${esc(r.key)}" data-label="${esc(r.label)}" class="bg-brand-500 hover:bg-brand-600 rounded-md px-3 py-1 text-xs font-semibold text-white">View</button>
            <a href="${esc(reportUrl("download", r.key))}" class="bg-success-500 hover:bg-success-600 rounded-md px-3 py-1 text-xs font-semibold text-white">CSV</a>
          </div></div>`,
      )
      .join("");

    renderCharts();
  };

  const reportUrl = (type, key) => {
    const qs = new URLSearchParams({
      [type]: key,
      month: state.month,
      county: state.county,
    });
    return `${API}?${qs}`;
  };

  // ====================================
  // LOAD DATA
  // ====================================
  const load = async () => {
    hideError();
    $("#hqSubtitle").textContent = "Loading...";

    try {
      const qs = new URLSearchParams({ county: state.county });
      if (state.month) qs.set("month", state.month);

      const response = await fetch(`${API}?${qs}`, { credentials: "include" });

      if (response.status === 401) {
        window.location.href = SIGNIN_PAGE; // not logged in
        return;
      }

      const result = await response.json().catch(() => null);

      if (response.status === 403) {
        showError(
          `Headquarters (Super Admin) only. <a class="underline" href="${PHP_DASHBOARD}">Go to your dashboard</a>`,
          true,
        );
        $("#hqSubtitle").textContent = "";
        return;
      }

      if (!result || !result.success) {
        showError(
          (result && result.message) ||
            "Could not load reports. Check browser console (F12).",
        );
        return;
      }

      state.data = result.data;
      state.month = result.data.month;
      state.county = result.data.county_id;
      renderPage();
    } catch (error) {
      console.error("DASHBOARD LOAD ERROR:", error);
      showError("Unable to connect to server. Check browser console (F12).");
    }
  };

  // ====================================
  // REPORT PREVIEW MODAL
  // ====================================
  const modal = $("#reportModal");
  const closeModal = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  const openReport = async (key, label) => {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    $("#reportTitle").textContent = label;
    $("#reportMeta").textContent = "";
    $("#reportDownload").href = reportUrl("download", key);
    $("#reportBody").innerHTML =
      `<p class="py-8 text-center text-sm text-gray-500">Loading...</p>`;

    try {
      const response = await fetch(reportUrl("report", key), {
        credentials: "include",
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.message || "Failed");

      const rows = result.data.rows || [];
      const cols = rows.length ? Object.keys(rows[0]) : [];
      $("#reportTitle").textContent =
        result.data.label +
        (result.data.dated ? " - " + state.data.month_label : "");
      $("#reportMeta").textContent =
        `${state.data.county_label} | ${rows.length} row(s)${
          rows.length >= 300 ? " (first 300 shown, the CSV has everything)" : ""
        }`;

      $("#reportBody").innerHTML = rows.length
        ? `<table class="w-full text-left text-sm">
            <thead><tr>${cols
              .map(
                (c) =>
                  `<th class="whitespace-nowrap bg-gray-50 px-3 py-2 font-medium text-gray-700 dark:bg-white/5 dark:text-gray-300">${esc(c)}</th>`,
              )
              .join("")}</tr></thead>
            <tbody>${rows
              .map(
                (r) =>
                  `<tr class="border-b border-gray-100 dark:border-gray-800">${cols
                    .map(
                      (c) =>
                        `<td class="px-3 py-2 align-top text-gray-700 dark:text-gray-400">${esc(r[c] ?? "-")}</td>`,
                    )
                    .join("")}</tr>`,
              )
              .join("")}</tbody></table>`
        : `<p class="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No data for this report and period.</p>`;
    } catch (error) {
      console.error("REPORT ERROR:", error);
      $("#reportBody").innerHTML =
        `<p class="py-8 text-center text-sm text-error-500">Could not load this report.</p>`;
    }
  };

  // ====================================
  // EVENTS
  // ====================================
  $("#monthPrev").addEventListener("click", () => {
    if (!state.data) return;
    state.month = state.data.prev;
    load();
  });

  $("#monthNext").addEventListener("click", () => {
    if (!state.data || !state.data.has_next) return;
    state.month = state.data.next;
    load();
  });

  $("#countyChips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-county]");
    if (!btn) return;
    state.county = Number(btn.dataset.county);
    load();
  });

  $("#reportsList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn) return;
    openReport(btn.dataset.view, btn.dataset.label);
  });

  $("#reportClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Redraw charts when dark mode is toggled
  new MutationObserver(() => {
    if (state.data) renderCharts();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  load();
};

export default dashboard;
