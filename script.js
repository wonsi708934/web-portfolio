/* global jQuery, gsap, ScrollTrigger */
(function ($) {
  "use strict";

  $(function () {
    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.from(".hero__image", {
      autoAlpha: 0,
      y: 48,
      duration: 1.3,
      ease: "power2.out",
      clearProps: "all"
    });

    const profileReveal = gsap.timeline({
      scrollTrigger: {
        trigger: ".profile",
        start: "top 78%",
        once: true
      }
    });

    profileReveal
      .from(".profile__header", { autoAlpha: 0, y: 20, duration: 0.65, ease: "power2.out" })
      .from(".profile__portrait", { autoAlpha: 0, x: -90, duration: 1, ease: "power3.out" }, "-=0.25")
      .from(".profile__content", { autoAlpha: 0, x: 90, duration: 1, ease: "power3.out" }, "<")
      .from(".profile__footer", { autoAlpha: 0, y: 28, duration: 0.75, ease: "power2.out" }, "-=0.3");

    // jQuery waits for the portrait so ScrollTrigger measures the final layout.
    $(".profile__portrait img").on("load", function () {
      ScrollTrigger.refresh();
    });
  });
})(jQuery);
