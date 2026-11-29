/* global jQuery, gsap, ScrollTrigger */
(function () {
  "use strict";
  if (!window.jQuery) return;

  jQuery(async function ($) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // Measure the final font before creating masks and scroll positions.
    if (document.fonts) await document.fonts.ready;
    $("[data-reveal]").each(function () {
      const $element = $(this);
      const lines = $element.html().split(/<br\s*\/?\s*>/i);
      const label = $("<div>").html(lines.join(" ")).text();
      $element.attr("aria-label", label).empty();
      lines.forEach(function (line) {
        $("<span>", { class: "reveal-line", "aria-hidden": "true" })
          .append($("<span>", { class: "reveal-line__text", html: line })).appendTo($element);
      });
    });

    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 1051px)"
    }, function (context) {
      if (!context.conditions.motion) return;
      const desktop = context.conditions.desktop;

      // Connection effect: play once per page load, never again on a breakpoint change.
      if (!document.documentElement.dataset.introPlayed) {
        document.documentElement.dataset.introPlayed = "true";
        gsap.from(".hero__canvas", {
          autoAlpha: 0, y: 60, duration: 1, ease: "power2.out", clearProps: "all"
        });
      }

      $("[data-reveal]").each(function () {
        gsap.from($(this).find(".reveal-line__text").toArray(), {
          yPercent: 110, duration: 1.1, stagger: 0.15, ease: "power3.out",
          scrollTrigger: { trigger: this, start: "top 80%", toggleActions: "play none none reverse" }
        });
      });

      const showcase = document.querySelector(".showcase");
      const viewport = showcase.querySelector(".showcase__viewport");
      const track = showcase.querySelector(".showcase__track");
      let horizontal;
      if (desktop) {
        showcase.classList.add("is-enhanced");
        viewport.scrollLeft = 0;
        horizontal = gsap.to(track, {
          x: () => -(track.scrollWidth - viewport.clientWidth), ease: "none",
          scrollTrigger: {
            id: "showcase", trigger: showcase, start: "top top",
            end: () => "+=" + (track.scrollWidth - viewport.clientWidth),
            pin: true, scrub: 1, invalidateOnRefresh: true
          }
        });
        // The same three cards remain reachable by keyboard in the pinned layout.
        $(viewport).on("keydown.showcase", function (event) {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const trigger = horizontal.scrollTrigger;
          const step = (trigger.end - trigger.start) / 2;
          const target = event.key === "Home" ? trigger.start : event.key === "End" ? trigger.end
            : window.scrollY + (event.key === "ArrowRight" ? step : -step);
          window.scrollTo(0, gsap.utils.clamp(trigger.start, trigger.end, target));
        });
      }

      // Use different travel distances for the five original Figma layers.
      $("[data-parallax]").each(function () {
        gsap.to(this, {
          y: -Number(this.dataset.parallax) * (desktop ? 1 : 0.5), ease: "none",
          scrollTrigger: { trigger: ".ending", start: "top bottom", end: "bottom bottom", scrub: 1 }
        });
      });
      gsap.fromTo(".ending__title span", { color: "#c9c3b7" }, {
        color: "#000000", duration: 0.4, stagger: 0.25, ease: "none",
        scrollTrigger: desktop
          ? { id: "ending-highlight", trigger: ".ending", start: "bottom bottom", end: "+=70%", pin: true, scrub: 0.5 }
          : { id: "ending-highlight", trigger: ".ending", start: "top 75%", end: "bottom bottom", scrub: 0.5 }
      });
      return function () {
        showcase.classList.remove("is-enhanced");
        $(viewport).off("keydown.showcase");
      };
    });

    $("img").on("load error", function () { ScrollTrigger.refresh(); });
    $(window).on("load", function () { ScrollTrigger.refresh(); });
    ScrollTrigger.refresh();
  });
})();
