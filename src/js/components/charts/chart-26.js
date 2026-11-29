import ApexCharts from "apexcharts";

// ===== chartSeven
const chart26 = () => {
  // Strip ApexCharts' own tooltip border/bg so our inner div is the only styled wrapper
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    #chartTwentySix .apexcharts-tooltip {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }
  `;
  document.head.appendChild(styleEl);

  const chartTwentySixOptions = {
    series: [900, 700, 850],
    colors: ["#7592FF", "#7CD4FD", "#BDB4FE"],
    labels: ["GPT", "Gemini", "xAI"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "donut",
      width: 250,
      height: 250,
    },
    stroke: {
      show: false,
      width: 0,
      colors: "transparent",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          background: "transparent",
          labels: {
            show: true,
            name: {
              show: true,
              offsetY: 0,
              color: "#1D2939",
              fontSize: "12px",
              fontWeight: "normal",
              text: "Total API Token Used",
            },
            value: {
              show: true,
              offsetY: 10,
              color: "#667085",
              fontSize: "12px",
              fontWeight: "normal",
              formatter: () => "Total API Token Used",
            },
            total: {
              show: true,
              label: "13.5M",
              color: "#000000",
              fontSize: "24px",
              fontWeight: "semibold",
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: false,
    },

    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, w }) => {
        const label = w.config.labels[seriesIndex];
        const value = series[seriesIndex];
        const color = w.config.colors[seriesIndex];
        return `<div class="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800" style="font-family: Outfit, sans-serif; font-size: 13px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;flex-shrink:0;"></span>
          <span class="text-gray-600 dark:text-gray-400">${label}:</span>
          <strong class="text-gray-900 dark:text-white">${value} Units</strong>
        </div>`;
      },
    },

    legend: {
      show: false,
    },

    responsive: [
      {
        breakpoint: 640,
        options: {
          chart: {
            width: 280,
            height: 280,
          },
        },
      },
      {
        breakpoint: 2600,
        options: {
          chart: {
            width: 240,
            width: 240,
          },
        },
      },
    ],
  };

  const chartSelector = document.querySelectorAll("#chartTwentySix");

  if (chartSelector.length) {
    const chartTwentySix = new ApexCharts(
      document.querySelector("#chartTwentySix"),
      chartTwentySixOptions,
    );
    chartTwentySix.render();
  }
};

export default chart26;
