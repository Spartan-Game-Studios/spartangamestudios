import { useCallback, useEffect, useRef, type PointerEvent } from 'react';

/** Degrees of tilt at the card's edges. */
const MAX_TILT = 9;

/**
 * Library-card hover: the card tilts toward the pointer and a sheen tracks it.
 * Writes CSS custom properties straight onto the element (no re-renders):
 * --rx/--ry the rotation, --px/--py the pointer position as 0–100%. Mouse and
 * pen only, and never when the visitor asks for reduced motion.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const frame = useRef(0);
  const enabled = useRef(false);

  useEffect(() => {
    const query = window.matchMedia?.('(hover: hover) and (prefers-reduced-motion: no-preference)');
    if (!query) return;
    const update = () => (enabled.current = query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => {
      query.removeEventListener?.('change', update);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<T>) => {
    const el = ref.current;
    if (!el || !enabled.current || event.pointerType === 'touch') return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const y = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
      el.style.setProperty('--rx', `${((0.5 - y) * 2 * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((x - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty('--px', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--py', `${(y * 100).toFixed(1)}%`);
      el.dataset.tilting = 'true';
    });
  }, []);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    if (!el) return;
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
    delete el.dataset.tilting;
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
