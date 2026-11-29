import jsVectorMap from "jsvectormap";
import "jsvectormap/dist/maps/world";

const map02 = () => {
  const mapSelectorTwo = document.querySelectorAll("#mapTwo");

  if (mapSelectorTwo.length) {
    const mapTwo = new jsVectorMap({
      selector: "#mapTwo",
      map: "world",
      zoomButtons: false,
      zoomOnScroll: false,
      regionStyle: {
        initial: {
          fontFamily: "Outfit",
          fill: "#9CB9FF",
          stroke: "transparent",
          strokeWidth: 1,
        },
        hover: {
          fillOpacity: 1,
          fill: "#8098F9",
        },
        selected: {
          fill: "#465FFF",
        },
        selectedHover: {},
      },
      selectedRegions: ["US"],
      markers: [
        {
          name: "United States",
          coords: [37.0902, -95.7129],
        },
        {
          name: "Brazil",
          coords: [-14.235, -51.9253],
        },
        {
          name: "Nigeria",
          coords: [9.082, 8.6753],
        },
        {
          name: "India",
          coords: [20.5937, 78.9629],
        },
        {
          name: "Australia",
          coords: [-25.2744, 133.7751],
        },
      ],

      markerStyle: {
        initial: {
          strokeWidth: 0,
          fill: "#465FFF",
          fillOpacity: 1,
          r: 5,
        },
        hover: {
          fill: "#3538CD",
          fillOpacity: 1,
          r: 7,
        },
        selected: {},
        selectedHover: {},
      },

      onRegionTooltipShow: function (tooltip) {},
    });
  }
};

export default map02;
