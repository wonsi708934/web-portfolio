/* global jQuery, gsap, ScrollTrigger */
(function () {
  "use strict";
  if (!window.jQuery) return;

  jQuery(async function ($) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // 웹폰트와 Hero 원본 이미지가 준비된 뒤 마스크 및 스크롤 위치를 계산합니다.
    if (document.fonts) await document.fonts.ready;
    await Promise.all(Array.from(document.querySelectorAll(".hero img"), function (image) {
      return image.decode().catch(function () { /* 개별 이미지 실패가 텍스트 표시를 막지 않도록 합니다. */ });
    }));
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
      desktop: "(min-width: 1051px)",
      mobile: "(max-width: 650px)"
    }, function (context) {
      if (!context.conditions.motion) return;
      const desktop = context.conditions.desktop;

      // 접속: 하나의 타임라인에서 각 요소를 순서대로 표시하며 화면 크기 변경 때 반복하지 않습니다.
      if (!document.documentElement.dataset.introPlayed) {
        document.documentElement.dataset.introPlayed = "true";
        const intro = gsap.timeline({ id: "hero-intro", defaults: { ease: "power2.out" } });
        const bubbles = ["01", "02", "03", "04"].map(function (number) {
          return document.querySelector(".hero__art--bubble-" + number + " .hero__reveal");
        });
        intro
          .from(".hero__background", { autoAlpha: 0, y: 40, duration: 0.8 }, 0)
          .from(".hero__art--ribbon .hero__reveal", { clipPath: "inset(0% 100% 0% 0%)", duration: 1.2, ease: "power3.inOut" }, 0.1)
          // 제목은 큰 글자가 급하게 튀어나오지 않도록 두 줄을 여유 있게 드러냅니다.
          .from(".hero__title-mask > span", { yPercent: 110, duration: 1.6, stagger: 0.25, ease: "power2.out" }, 0.3)
          .from(".hero__art--upper .hero__reveal, .hero__art--lower .hero__reveal", { autoAlpha: 0, y: 30, duration: 0.8, stagger: 0.15 }, 0.4)
          .from(bubbles, { autoAlpha: 0, y: 24, duration: 0.6, stagger: 0.1 }, 0.5)
          .from(".hero__eyebrow, .hero__subtitle", { autoAlpha: 0, y: 24, duration: 0.7 }, 0.7)
          .from(".hero__header", { autoAlpha: 0, y: 20, duration: 0.6 }, 0.8);
      }

      // 스크롤: 외부 래퍼만 이동시켜 접속 효과의 transform 및 clip-path와 분리합니다.
      const heroMotionScale = context.conditions.mobile ? 0.45 : desktop ? 1 : 0.7;
      $("[data-hero-depth]").each(function () {
        gsap.to(this.querySelector(".hero__parallax"), {
          y: -Number(this.dataset.heroDepth) * heroMotionScale, ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1, invalidateOnRefresh: true }
        });
      });

      // 프로필: 실제 줄바꿈을 마스크로 감싸 아래에서 위로 드러냅니다.
      $("[data-reveal]").each(function () {
        gsap.from($(this).find(".reveal-line__text").toArray(), {
          yPercent: 110, duration: 1.1, stagger: 0.15, ease: "power3.out",
          scrollTrigger: { trigger: this, start: "top 80%", toggleActions: "play none none reverse" }
        });
      });

      // 자격증·기술은 제목과 아이콘을 같은 래퍼로 이동시켜 함께 드러냅니다.
      $("[data-reveal-group]").each(function () {
        gsap.from(this.querySelector(".resume-block__content"), {
          yPercent: 110, duration: 1.1, ease: "power3.out",
          scrollTrigger: { trigger: this, start: "top 80%", toggleActions: "play none none reverse" }
        });
      });

      const showcase = document.querySelector(".showcase");
      const viewport = showcase.querySelector(".showcase__viewport");
      const track = showcase.querySelector(".showcase__track");
      let horizontal;
      if (desktop) {
        // PC의 목업은 세로 스크롤을 가로 이동 거리와 연동합니다.
        showcase.classList.add("is-enhanced");
        viewport.scrollLeft = 0;
        const travelDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        const travelScroll = () => travelDistance() * 1.35;
        const holdScroll = () => window.innerHeight * 0.85;
        // 이동 속도를 늦추고 마지막 이미지 도달 후에도 화면을 고정해 풋터 전환에 여유를 둡니다.
        horizontal = gsap.timeline()
          .to(track, { x: () => -travelDistance(), duration: travelScroll(), ease: "none" })
          .to({}, { duration: holdScroll() });
        ScrollTrigger.create({
          id: "showcase", trigger: showcase, start: "top top",
          end: () => "+=" + (travelScroll() + holdScroll()),
          animation: horizontal, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onRefreshInit: function () {
            const phases = horizontal.getChildren();
            phases[0].duration(travelScroll());
            phases[1].duration(holdScroll()).startTime(travelScroll());
          }
        });
        // 고정된 가로 영역도 방향키와 Home/End 키로 탐색할 수 있습니다.
        $(viewport).on("keydown.showcase", function (event) {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const trigger = horizontal.scrollTrigger;
          const travelEnd = trigger.start + (trigger.end - trigger.start) * travelScroll() / (travelScroll() + holdScroll());
          const step = (travelEnd - trigger.start) / 2;
          const target = event.key === "Home" ? trigger.start : event.key === "End" ? travelEnd
            : window.scrollY + (event.key === "ArrowRight" ? step : -step);
          window.scrollTo(0, gsap.utils.clamp(trigger.start, travelEnd, target));
        });
      }

      // 엔딩: 도형별 이동 거리를 다르게 하고 작은 화면에서는 거리를 절반으로 줄입니다.
      $("[data-parallax]").each(function () {
        gsap.to(this, {
          y: -Number(this.dataset.parallax) * (desktop ? 1 : 0.5), ease: "none",
          scrollTrigger: { trigger: ".ending", start: "top bottom", end: "bottom bottom", scrub: 1 }
        });
      });
      // 엔딩 문구는 스크롤 진행에 맞춰 단어별로 연한 색에서 검정으로 강조합니다.
      gsap.fromTo(".ending__title span", { color: "#c9c3b7" }, {
        color: "#000000", duration: 0.4, stagger: 0.25, ease: "none",
        scrollTrigger: desktop
          ? { id: "ending-highlight", trigger: ".ending", start: "bottom bottom", end: "+=70%", pin: true, scrub: 0.5 }
          : { id: "ending-highlight", trigger: ".ending", start: "top 75%", end: "bottom bottom", scrub: 0.5 }
      });
      return function () {
        // 반응형·동작 줄이기 변경 시 GSAP 컨텍스트가 스타일과 트리거를 복구합니다.
        showcase.classList.remove("is-enhanced");
        $(viewport).off("keydown.showcase");
      };
    });

    // 지연 로딩 이미지로 문서 높이가 바뀌어도 스크롤 시작 위치를 다시 계산합니다.
    $("img").on("load error", function () { ScrollTrigger.refresh(); });
    $(window).on("load", function () { ScrollTrigger.refresh(); });
    ScrollTrigger.refresh();
  });
})();
