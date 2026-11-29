// ===== chartTwentyNine — User Retention Heatmap (pure table, no ApexCharts)

const COLS = 12;
const ROWS = 12;
const BASE = [84, 61, 52, 45, 40, 37, 34, 31, 29, 27, 25, 23];
const OFFSETS = [0, 4, -3, 6, -2, 3, -5, 7, -1, 5, -3, 2];

function buildMatrix() {
  const matrix = [];
  for (let s = 0; s < ROWS; s++) {
    const numPeriods = s + 1;
    const row = [];
    for (let col = 0; col < COLS; col++) {
      row.push(
        col < numPeriods
          ? Math.min(100, Math.max(1, BASE[col] + OFFSETS[s]))
          : 0,
      );
    }
    matrix.push(row);
  }
  // Reverse so the fullest row (12 active cells) is at the top
  return matrix.slice().reverse();
}

function getCellColor(value) {
  if (value === 0) return "transparent";
  if (value <= 25) return "#DDE9FF";
  if (value <= 50) return "#9CB9FF";
  if (value <= 75) return "#7592FF";
  return "#465FFF";
}

const chart29 = () => {
  const wrapper = document.getElementById("chartTwentyNine");
  if (!wrapper) return;

  const matrix = buildMatrix();

  // --- wrapper setup ---
  wrapper.style.position = "relative";

  // --- tooltip element ---
  const tooltip = document.createElement("div");
  Object.assign(tooltip.style, {
    position: "absolute",
    zIndex: "10",
    pointerEvents: "none",
    transform: "translateX(-50%) translateY(-100%)",
    borderRadius: "6px",
    padding: "2px 8px",
    fontSize: "12px",
    lineHeight: "1.6",
    whiteSpace: "nowrap",
    opacity: "0",
    transition: "opacity 0.15s ease",
  });
  wrapper.appendChild(tooltip);

  function updateTooltipTheme() {
    const dark = document.documentElement.classList.contains("dark");
    tooltip.style.border = dark
      ? "1px solid rgba(255,255,255,0.12)"
      : "1px solid #e5e7eb";
    tooltip.style.backgroundColor = dark ? "#111827" : "#ffffff";
    tooltip.style.color = dark ? "#e5e7eb" : "#374151";
    tooltip.style.boxShadow = dark
      ? "0 2px 8px rgba(0,0,0,0.4)"
      : "0 2px 8px rgba(0,0,0,0.1)";
  }
  updateTooltipTheme();

  // --- build table ---
  const table = document.createElement("table");
  table.style.width = "100%";
  table.style.tableLayout = "fixed";
  table.style.borderCollapse = "separate";
  table.style.borderSpacing = "2px";

  const tbody = document.createElement("tbody");

  matrix.forEach((row) => {
    const tr = document.createElement("tr");

    row.forEach((value, colIdx) => {
      const td = document.createElement("td");
      td.style.padding = "0";

      const cell = document.createElement("div");
      Object.assign(cell.style, {
        width: "100%",
        height: "17px",
        backgroundColor: getCellColor(value),
        borderRadius: "1px",
        cursor: value > 0 ? "pointer" : "default",
        transition: "opacity 0.15s ease",
      });

      if (value > 0) {
        cell.addEventListener("mouseenter", (e) => {
          cell.style.opacity = "0.75";
          const cellRect = e.currentTarget.getBoundingClientRect();
          const wrapperRect = wrapper.getBoundingClientRect();
          tooltip.innerHTML = `<span style="font-weight:500"> ${colIdx + 1}</span>: ${value}%`;
          tooltip.style.left =
            cellRect.left - wrapperRect.left + cellRect.width / 2 + "px";
          tooltip.style.top = cellRect.top - wrapperRect.top - 6 + "px";
          tooltip.style.opacity = "1";
        });

        cell.addEventListener("mouseleave", () => {
          cell.style.opacity = "1";
          tooltip.style.opacity = "0";
        });
      }

      td.appendChild(cell);
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);

  // --- footer labels ---
  const tfoot = document.createElement("tfoot");
  const footRow = document.createElement("tr");
  for (let i = 0; i < COLS; i++) {
    const td = document.createElement("td");
    td.textContent = String(i + 1);
    td.className = "text-center text-xs text-gray-400";
    td.style.padding = "8px 0 0 0";
    footRow.appendChild(td);
  }
  tfoot.appendChild(footRow);
  table.appendChild(tfoot);

  wrapper.appendChild(table);

  // --- react to dark mode toggle for tooltip ---
  const observer = new MutationObserver(() => {
    updateTooltipTheme();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
};

export default chart29;
