import { useEffect, useRef } from "react";

let observer;

// Leave content visible until its entrance can play, and observe each element once.
export default function ScrollReveal({ as: Element = "div", order = 0, children, ...props }) {
  const elementRef = useRef(null);
  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = elementRef.current;
    if (element.dataset.revealed === "true") return;
    if (!observer) {
      observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && target.isConnected) {
            target.dataset.revealed = "true";
            observer.unobserve(target);
          }
        }
      }, { rootMargin: "-68px 0px 0px" });
    }
    observer.observe(element);
    return () => observer.unobserve(element);
  }, []);
  return <Element {...props} ref={elementRef} style={{ "--reveal-delay": Math.min(order, 4) * 35 + "ms" }}>
    {children}
  </Element>;
}
