import "./components/auth-guard.js";
import "dropzone/dist/dropzone.css";
import "flatpickr/dist/flatpickr.min.css";
import "jsvectormap/dist/jsvectormap.min.css";
import "../css/prism.css";
import "../css/style.css";
import "../js/components/prism.js";

// TailAdmin Theme Manager: reads from localStorage, falls back to dark
(function () {
  var stored = localStorage.getItem("darkMode");
  var isDark = stored !== null ? JSON.parse(stored) : false;

  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
})();

import persist from "@alpinejs/persist";
import Alpine from "alpinejs";
import Dropzone from "dropzone";
import flatpickr from "flatpickr";

import cardsSlider from "./components/cards-slider";
import chart01 from "./components/charts/chart-01";
import chart02 from "./components/charts/chart-02";
import chart03 from "./components/charts/chart-03";
import chart04 from "./components/charts/chart-04";
import chart05 from "./components/charts/chart-05";
import chart06 from "./components/charts/chart-06";
import chart07 from "./components/charts/chart-07";
import chart08 from "./components/charts/chart-08";
import chart09 from "./components/charts/chart-09";
import chart10 from "./components/charts/chart-10";
import chart11 from "./components/charts/chart-11";
import chart12 from "./components/charts/chart-12";
import chart13 from "./components/charts/chart-13";
import chart14 from "./components/charts/chart-14";
import chart15 from "./components/charts/chart-15";
import chart16 from "./components/charts/chart-16";
import chart17 from "./components/charts/chart-17";
import chart18 from "./components/charts/chart-18";
import chart19 from "./components/charts/chart-19";
import chart20 from "./components/charts/chart-20";
import chart21 from "./components/charts/chart-21";
import chart22 from "./components/charts/chart-22";
import chart23 from "./components/charts/chart-23";
import chart24 from "./components/charts/chart-24";
import chart25 from "./components/charts/chart-25";
import chart26 from "./components/charts/chart-26";
import chart27 from "./components/charts/chart-27";
import chart28 from "./components/charts/chart-28";
import chart29 from "./components/charts/chart-29";
import chart30 from "./components/charts/chart-30";
import chart31 from "./components/charts/chart-31";
import chart32 from "./components/charts/chart-32";
import chart33 from "./components/charts/chart-33";
import chart34 from "./components/charts/chart-34";

import "./components/calendar-init.js";
import "./components/carousels/carousel-01";
import "./components/carousels/carousel-02";
import "./components/carousels/carousel-03";
import "./components/carousels/carousel-04";
import "./components/image-resize";
import map01 from "./components/map-01";
import map02 from "./components/map-02";
import customerPinPointMap from "./components/maps/vector/customer-pin-point-map";
import globalUserMap from "./components/maps/vector/global-user-map-init";
import locationMap from "./components/maps/vector/location-maps";
import locationMap3 from "./components/maps/vector/location-maps-3";
import trafficAnalyticsMap from "./components/maps/vector/traffic-analytics-map-init";
import "./components/popover";
import "./components/task-drag.js";
import "./components/tooltip";
import "./components/trending-stocks.js";

import chart35 from "./components/charts/chart-35.js";
import chart36 from "./components/charts/chart-36";
import chart37 from "./components/charts/chart-37";
import chart38 from "./components/charts/chart-38";
import chart39 from "./components/charts/chart-39";
import chart40 from "./components/charts/chart-40";
import chart41 from "./components/charts/chart-41";
import chart42 from "./components/charts/chart-42";
import chart43 from "./components/charts/chart-43";
import chart44 from "./components/charts/chart-44";
import chart45 from "./components/charts/chart-45";
import dataTable from "./components/data-table";
import login from "./components/signin/login.js";
import dashboard from "./dashboard.js";
import countiesPage from "./components/counties/counties.js";
import rolesPage from "./components/roles/roles.js";

Alpine.plugin(persist);
window.Alpine = Alpine;

// Register Alpine.js components before initializing
Alpine.data("dataTable", dataTable);
Alpine.data("dropdown", () => ({
  open: false,
  toggle() {
    this.open = !this.open;
    if (this.open) this.position();
  },
  position() {
    this.$nextTick(() => {
      const button = this.$el;
      const dropdown = this.$refs.dropdown;
      const rect = button.getBoundingClientRect();

      dropdown.style.position = "fixed";
      dropdown.style.top = `${rect.bottom + window.scrollY}px`;
      dropdown.style.right = `${window.innerWidth - rect.right}px`;
      dropdown.style.zIndex = "999";

      // Reposition if would overflow viewport
      const dropdownRect = dropdown.getBoundingClientRect();
      if (dropdownRect.bottom > window.innerHeight) {
        dropdown.style.top = `${rect.top + window.scrollY - dropdownRect.height}px`;
      }
    });
  },
  init() {
    this.$watch("open", (value) => {
      if (value) this.position();
    });
  },
}));

// Start Alpine.js after registering components
Alpine.start();

// Init flatpickr
flatpickr(".datepicker", {
  mode: "range",
  static: true,
  monthSelectorType: "static",
  dateFormat: "M j",
  defaultDate: [new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), new Date()],
  prevArrow:
    '<svg class="stroke-current" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.25 6L9 12.25L15.25 18.5" stroke="" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  nextArrow:
    '<svg class="stroke-current" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.75 19L15 12.75L8.75 6.5" stroke="" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  onReady(selectedDates, dateStr, instance) {
    instance.element.value = dateStr.replace("to", "-");

    const customClass = instance.element.getAttribute("data-class");

    if (instance.calendarContainer) {
      instance.calendarContainer.classList.add(customClass);
    }
  },
  onChange(selectedDates, dateStr, instance) {
    instance.element.value = dateStr.replace("to", "-");
  },
});

flatpickr(".datepickerTwo", {
  static: true,
  monthSelectorType: "static",
  dateFormat: "M j, Y",
  prevArrow:
    '<svg class="stroke-current" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.25 6L9 12.25L15.25 18.5" stroke="" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  nextArrow:
    '<svg class="stroke-current" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="httpwww.w3.org/2000/svg"><path d="M8.75 19L15 12.75L8.75 6.5" stroke="" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  onReady(selectedDates, dateStr, instance) {
    instance.element.value = dateStr.replace("to", "-");

    const customClass = instance.element.getAttribute("data-class");

    if (instance.calendarContainer) {
      instance.calendarContainer.classList.add(customClass);
    }
  },
  onChange(selectedDates, dateStr, instance) {
    instance.element.value = dateStr.replace("to", "-");
  },
});

// Init Dropzone
const dropzoneArea = document.querySelectorAll("#demo-upload");

if (dropzoneArea.length) {
  let myDropzone = new Dropzone("#demo-upload", { url: "/file/post" });
}

// Document Loaded
document.addEventListener("DOMContentLoaded", () => {
  chart01();
  chart02();
  chart03();
  chart04();
  chart05();
  chart06();
  chart07();
  chart08();
  chart09();
  chart10();
  chart11();
  chart12();
  chart13();
  chart14();
  chart15();
  chart16();
  chart17();
  chart18();
  chart19();
  chart20();
  chart21();
  chart22();
  chart23();
  chart24();
  chart25();
  chart26();
  chart27();
  chart28();
  chart29();
  chart30();
  chart31();
  chart32();
  chart33();
  chart34();
  chart35();
  chart36();
  chart37();
  chart38();
  chart39();
  chart40();
  chart41();
  chart42();
  chart43();
  chart44();
  chart45();
  cardsSlider();
  map01();
  map02();
  globalUserMap();
  trafficAnalyticsMap();
  customerPinPointMap();
  locationMap();
  locationMap3();
  login();
dashboard();
countiesPage();
rolesPage();
});

// Get the current year
const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}

//Otp
document.addEventListener("DOMContentLoaded", () => {
  const otpInputs = document.querySelectorAll("#otp-container .otp-input");

  otpInputs.forEach((input, index) => {
    input.addEventListener("input", (e) => {
      const value = e.target.value;

      // If a number is entered, move to the next input
      if (value && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }

      // If the last input is filled, blur the input
      if (index === otpInputs.length - 1 && value) {
        e.target.blur();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        if (!e.target.value && index > 0) {
          // If backspace is pressed on an empty input, move to the previous input
          otpInputs[index - 1].focus();
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        // Navigate left
        otpInputs[index - 1].focus();
      } else if (e.key === "ArrowRight" && index < otpInputs.length - 1) {
        // Navigate right
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener("paste", (e) => {
      e.preventDefault();

      // Paste the OTP value across all inputs
      const pasteData = e.clipboardData
        .getData("text")
        .slice(0, otpInputs.length);
      otpInputs.forEach((input, i) => {
        input.value = pasteData[i] || "";
      });

      // Focus the last filled input
      const lastFilledIndex = pasteData.length - 1;
      if (lastFilledIndex >= 0 && lastFilledIndex < otpInputs.length) {
        otpInputs[lastFilledIndex].focus();
      }
    });
  });
});

// For Copy//

document.addEventListener("DOMContentLoaded", () => {
  const copyInput = document.getElementById("copy-input");
  if (copyInput) {
    // Select the copy button and input field
    const copyButton = document.getElementById("copy-button");
    const copyText = document.getElementById("copy-text");
    const websiteInput = document.getElementById("website-input");

    // Event listener for the copy button
    copyButton.addEventListener("click", () => {
      // Copy the input value to the clipboard
      navigator.clipboard.writeText(websiteInput.value).then(() => {
        // Change the text to "Copied"
        copyText.textContent = "Copied";

        // Reset the text back to "Copy" after 2 seconds
        setTimeout(() => {
          copyText.textContent = "Copy";
        }, 2000);
      });
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("search-input");
  const searchButton = document.getElementById("search-button");

  if (!searchInput || !searchButton) return;

  // Function to focus the search input
  function focusSearchInput() {
    searchInput.focus();
  }

  // Add click event listener to the search button
  searchButton.addEventListener("click", focusSearchInput);

  // Add keyboard event listener for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
  document.addEventListener("keydown", function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key === "k") {
      event.preventDefault(); // Prevent the default browser behavior
      focusSearchInput();
    }
  });

  // Add keyboard event listener for "/" key
  document.addEventListener("keydown", function (event) {
    if (event.key === "/" && document.activeElement !== searchInput) {
      event.preventDefault(); // Prevent the "/" character from being typed
      focusSearchInput();
    }
  });
});
