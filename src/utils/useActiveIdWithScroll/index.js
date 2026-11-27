import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { NAVIGATION_LINKS } from "../../config";

const home = NAVIGATION_LINKS[0];
const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

export default function useActiveIdWithScroll(rootRef, enabled) {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const [activeId, setActiveId] = useState(home.value);
  const router = useRef(null);
  const goToSection = useRef(null);
  const hasPositioned = useRef(false);
  const legacyId = location.pathname === "/" ? location.hash.slice(1) : "";
  const legacySection = legacyId === "/" ? home : NAVIGATION_LINKS.find(link => link.value === legacyId);

  useLayoutEffect(() => {
    router.current = { location, navigate };
  }, [location, navigate]);

  useLayoutEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const header = root.querySelector(".header-container");
    const sections = NAVIGATION_LINKS.map(link => ({
      ...link,
      element: document.getElementById(link.value),
    }));
    const sectionsFromBottom = [...sections].reverse();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    let anchor;
    let alignedTop;
    let scrollingToSection = false;
    let settleTimer;
    let frame;

    function sectionTop(section) {
      if (section.value === home.value) return 0;
      const page = document.scrollingElement;
      const top = section.element.getBoundingClientRect().top + window.scrollY - header.offsetHeight;
      return Math.max(0, Math.min(top, page.scrollHeight - page.clientHeight));
    }

    function visibleSection() {
      const page = document.scrollingElement;
      if (page.scrollTop > 0 && page.scrollHeight - page.clientHeight - page.scrollTop <= 3) {
        return sections[sections.length - 1];
      }
      return sectionsFromBottom.find(section =>
        section.element.getBoundingClientRect().top <= header.offsetHeight + 54
      ) || sections[0];
    }

    function alignAnchor(behavior) {
      alignedTop = sectionTop(anchor);
      window.scrollTo({ top: alignedTop, behavior });
    }

    function settle() {
      if (anchor) {
        if (scrollingToSection) {
          scrollingToSection = false;
          alignAnchor("instant");
        }
        return;
      }
      const section = visibleSection();
      setActiveId(section.value);
      const { location: current, navigate: replaceRoute } = router.current;
      if (current.pathname !== section.path) {
        replaceRoute({ pathname: section.path, search: current.search }, {
          replace: true,
          state: { portfolioScroll: true },
        });
      }
    }

    function scheduleSettle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 160);
    }

    function updateFromScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (anchor && !scrollingToSection && Math.abs(window.scrollY - alignedTop) > 2 &&
            Math.abs(sectionTop(anchor) - alignedTop) <= 2) {
          // Scrollbar drags and assistive navigation may scroll without a wheel or key event.
          anchor = null;
        }
        if (!anchor) setActiveId(visibleSection().value);
        if (!anchor || scrollingToSection) scheduleSettle();
      });
    }

    function updateFromLayout() {
      // Projects and fonts can change the section's position after a deep link loads.
      if (anchor) {
        if (!scrollingToSection && Math.abs(sectionTop(anchor) - alignedTop) > 1) {
          alignAnchor("instant");
        }
      } else {
        updateFromScroll();
      }
    }

    function releaseAnchor() {
      anchor = null;
      scrollingToSection = false;
    }

    function onKeyDown(event) {
      if (!event.defaultPrevented && scrollKeys.has(event.key) &&
          !event.target.closest?.("input, textarea, select, button, [contenteditable]")) {
        releaseAnchor();
      }
    }

    goToSection.current = (id, smooth) => {
      clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
      anchor = sections.find(section => section.value === id) || sections[0];
      setActiveId(anchor.value);
      scrollingToSection = smooth && !reducedMotion.matches;
      alignAnchor(scrollingToSection ? "smooth" : "instant");
      if (scrollingToSection) scheduleSettle();
    };

    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromLayout);
    window.addEventListener("wheel", releaseAnchor, { passive: true });
    window.addEventListener("touchmove", releaseAnchor, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(updateFromLayout) : null;
    observer?.observe(root.querySelector("main"));
    sections.forEach(({ element }) => observer?.observe(element));

    return () => {
      clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromLayout);
      window.removeEventListener("wheel", releaseAnchor);
      window.removeEventListener("touchmove", releaseAnchor);
      window.removeEventListener("keydown", onKeyDown);
      window.history.scrollRestoration = previousRestoration;
      goToSection.current = null;
      hasPositioned.current = false;
    };
  }, [enabled, rootRef]);

  useLayoutEffect(() => {
    if (!enabled) return;
    const fromScroll = navigationType === "REPLACE" && location.state?.portfolioScroll;
    if (fromScroll && hasPositioned.current) return;
    const section = legacySection || NAVIGATION_LINKS.find(link =>
      link.path === (location.pathname.replace(/\/+$/, "").toLowerCase() || "/")
    );
    goToSection.current(section?.value, hasPositioned.current && navigationType !== "POP" && !legacySection);
    hasPositioned.current = true;
  }, [enabled, legacySection, location, navigationType]);

  useEffect(() => {
    if (legacySection) {
      navigate({ pathname: legacySection.path, search: location.search }, {
        replace: true,
        state: { portfolioScroll: true },
      });
    }
  }, [legacySection, location.search, navigate]);

  return activeId;
}
