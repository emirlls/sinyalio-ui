import { useEffect, useRef, useState } from 'react';

/**
 * True once the element has scrolled into view, and it stays true: reveal motion plays a single time. Browsers
 * without IntersectionObserver, and visitors who prefer reduced motion, see the content at once.
 */
export const useInView = <T extends Element>(threshold = 0.25) => {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(
    () =>
      typeof IntersectionObserver === 'undefined' ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true),
  );

  useEffect(() => {
    const element = ref.current;
    if (inView || !element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView, threshold]);

  return { ref, inView };
};
