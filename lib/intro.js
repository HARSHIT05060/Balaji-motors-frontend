'use client';
// Tiny coordination layer between the intro loader and the hero.
// States: undefined (no loader) → 'playing' → 'revealing' → 'done'.
export const INTRO_REVEAL_EVENT = 'bev:intro-reveal';

export function setIntroState(state) {
  if (typeof window === 'undefined') return;
  window.__bevIntro = state;
  if (state === 'revealing') window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
}

/** Calls `cb` once the hero may start animating (immediately if no loader is playing). */
export function onIntroReveal(cb) {
  if (typeof window === 'undefined') return () => {};
  let called = false;
  const run = () => {
    if (called) return;
    called = true;
    cb();
  };
  // Wait a frame so a loader mounting in the same commit can claim the stage first.
  const raf = requestAnimationFrame(() => {
    if (window.__bevIntro === 'playing') window.addEventListener(INTRO_REVEAL_EVENT, run, { once: true });
    else run();
  });
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener(INTRO_REVEAL_EVENT, run);
  };
}
