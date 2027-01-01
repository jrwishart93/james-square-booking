import { useEffect, type RefObject } from 'react';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Writes the hero's scroll progress to CSS variables on `ref`: `--night` runs
 * 0 to 1 over the pinned stretch, `--dusk` rises and falls midway through it.
 * Plain JavaScript rather than CSS scroll timelines, so it works in every
 * browser. Without it, or with reduced motion set, the daytime photo is shown.
 */
export function useDayToNight(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current;
    const stage = hero?.firstElementChild as HTMLElement | null | undefined;
    if (!hero || !stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const draw = () => {
      frame = 0;
      const distance = hero.offsetHeight - stage.offsetHeight;
      const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0;
      const raw = reduced.matches || distance < 1 ? 0 : (pinnedAt - hero.getBoundingClientRect().top) / distance;
      // Finish a little early, so night is held for a moment before the page moves on.
      const progress = clamp(raw / 0.88);
      hero.style.setProperty('--night', progress.toFixed(4));
      hero.style.setProperty('--dusk', Math.sin(Math.PI * clamp(progress / 0.8)).toFixed(4));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    reduced.addEventListener('change', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      reduced.removeEventListener('change', request);
    };
  }, [ref]);
}
