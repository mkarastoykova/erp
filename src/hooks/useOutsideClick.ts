import { useEffect, useCallback, RefObject } from "react";

/**
 * Calls `handler` when a mousedown event fires outside `ref`.
 * Replaces the repeated useEffect + document.addEventListener pattern.
 */
export function useOutsideClick<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: () => void,
): void {
  // Stabilise the handler ref so the effect only re-runs when the element changes.
  const stableHandler = useCallback(handler, [handler]);

  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        stableHandler();
      }
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, stableHandler]);
}
