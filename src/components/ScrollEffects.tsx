"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Scroll-driven motion for the whole page. Everything is visible without it,
// and none of it runs when the visitor asks the system to reduce motion.
export default function ScrollEffects() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-animate='fade-up']").forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-animate='stagger']").forEach((group) => {
        gsap.from(group.children, {
          y: 64,
          opacity: 0,
          scale: 0.97,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
        });
      });

      // The hero recedes as you scroll into the work, like a camera pulling back.
      gsap.to("[data-hero-art]", {
        yPercent: 18,
        scale: 0.82,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-copy]", {
        yPercent: -12,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "center top+=35%", end: "bottom top", scrub: true },
      });
    });

    // Fonts and images change the layout after hydration; measure again.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return null;
}
