/* global jQuery, gsap, ScrollTrigger */
(function () {
  "use strict";
  if (!window.jQuery) return;
  jQuery(function ($) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    // Preserve editable text and authored line breaks; masks reveal each line.
    $("[data-reveal]").each(function () {
      const $element = $(this);
      const accessibleText = $element.html().replace(/<br\s*\/?\s*>/gi, " ");
      const lines = $element.html().split(/<br\s*\/?\s*>/i);
      $element.attr("aria-label", $("<div>").html(accessibleText).text()).empty();
      lines.forEach(function (line) {
        $("<span>", { class: "reveal-line", "aria-hidden": "true" })
          .append($("<span>", { class: "reveal-line__text", html: line })).appendTo($element);
      });
    });
    media.add("(prefers-reduced-motion: no-preference)", function () {
      gsap.from(".hero__canvas", { autoAlpha: 0, y: 48, duration: 1.3, ease: "power2.out", clearProps: "all" });
      $("[data-reveal]").each(function () {
        gsap.from($(this).find(".reveal-line__text").toArray(), {
          yPercent: 110, autoAlpha: 0, duration: 0.9, stagger: 0.13, ease: "power3.out", clearProps: "all",
          scrollTrigger: { trigger: this, start: "top 92%", once: true }
        });
      });
      $(".profile__portrait, .certificate__badges, .skills__icons").each(function () {
        gsap.from(this, {
          autoAlpha: 0, y: 32, duration: 1, ease: "power2.out", clearProps: "all",
          scrollTrigger: { trigger: this, start: "top 94%", once: true }
        });
      });
    });
    $("img").on("load", function () { ScrollTrigger.refresh(); });
    $(window).on("load", function () { ScrollTrigger.refresh(); });
    if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  });
})();
