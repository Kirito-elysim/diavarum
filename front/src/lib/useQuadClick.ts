import { useRef } from 'react';

/** Retourne un onClick qui déclenche onQuad après 4 clics rapprochés (≤ 1,5 s entre deux clics). */
export function useQuadClick(onQuad: () => void) {
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  return () => {
    count.current += 1;
    clearTimeout(timer.current);
    if (count.current >= 4) {
      count.current = 0;
      onQuad();
    } else {
      timer.current = setTimeout(() => { count.current = 0; }, 1500);
    }
  };
}
