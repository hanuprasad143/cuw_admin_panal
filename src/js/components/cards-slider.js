import Swiper from "swiper";
import { Navigation, Pagination, EffectFade } from "swiper/modules";
import "swiper/css/bundle";

const cardsSlider = () => {
  const swiperSelector = document.querySelectorAll(".my-cards-slider");
  if (!swiperSelector.length) return;

  new Swiper(".my-cards-slider", {
    modules: [Navigation, Pagination, EffectFade],
    loop: false,
    slidesPerView: 1,
    effect: "fade",
    spaceBetween: 0,
    navigation: {
      nextEl: "#card-slider-next",
      prevEl: "#card-slider-prev",
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
  });
};

export default cardsSlider;
