import { useEffect, type RefObject } from 'react';

/**
 * Reveals every `data-reveal` element inside `rootRef` as it scrolls into view.
 *
 * The page is fully visible by default. Only once this runs, and only for
 * elements still below the fold, is anything hidden, so visitors without
 * JavaScript (or with reduced motion set) simply see the finished page.
 * State is kept in `data-reveal-state`, which React does not render and so
 * never overwrites. The matching styles live in HomePage.module.css.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      element => element.getBoundingClientRect().top > window.innerHeight,
    );

    const observer = new IntersectionObserver(
      entries => {
        // Elements arriving together (a row of cards) follow one another in.
        entries
          .filter(entry => entry.isIntersecting)
          .forEach((entry, index) => {
            const element = entry.target as HTMLElement;
            element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 80}ms`);
            element.dataset.revealState = 'in';
            observer.unobserve(element);
          });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );

    // Clear up afterwards so hover transitions are left untouched.
    const finish = (event: AnimationEvent) => {
      const element = event.target as HTMLElement;
      if (element.dataset.revealState === 'in') clear(element);
    };
    const clear = (element: HTMLElement) => {
      delete element.dataset.revealState;
      element.style.removeProperty('--reveal-delay');
    };

    targets.forEach(element => {
      element.dataset.revealState = 'pending';
      observer.observe(element);
    });
    root.addEventListener('animationend', finish);

    return () => {
      observer.disconnect();
      root.removeEventListener('animationend', finish);
      targets.forEach(clear);
    };
  }, [rootRef]);
}
