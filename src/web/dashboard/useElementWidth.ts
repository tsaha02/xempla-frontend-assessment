import { useLayoutEffect, useState, type RefObject } from "react";

/**
 * Returns the current width of an element and updates it when the element
 * resizes (window resize, sidebar opening, rotating a phone…).
 * The chart uses this to redraw at the real available width, so it is responsive
 * without stretching text the way a scaled SVG viewBox would.
 */
export function useElementWidth(ref: RefObject<HTMLElement>): number {
  const [width, setWidth] = useState(0);

  // useLayoutEffect: measure before the browser paints, so there's no flash at width 0.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    setWidth(Math.floor(element.clientWidth));

    const observer = new ResizeObserver(([entry]) => {
      // Rounded down so tiny sub-pixel changes don't cause extra re-renders.
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return width;
}
