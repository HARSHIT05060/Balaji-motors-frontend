'use client';
// Tiny coordination layer between the intro loader and the hero.
// States: undefined (no loader) → 'playing' → 'revealing' → 'done'.
export const INTRO_REVEAL_EVENT = 'bev:intro-reveal';
export const INTRO_DONE_EVENT = 'bev:intro-done';

export function setIntroState(state) {
  if (typeof window === 'undefined') return;
  window.__bevIntro = state;
  if (state === 'revealing') window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
  if (state === 'done') window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

/** Calls `cb` once no intro is covering the page (immediately if none plays). */
export function onIntroDone(cb) {
  if (typeof window === 'undefined') return () => {};
  let called = false;
  const run = () => {
    if (called) return;
    called = true;
    cb();
  };
  const busy = () => window.__bevIntro === 'playing' || window.__bevIntro === 'revealing' || document.documentElement.classList.contains('bev-loading');
  // two frames: a loader mounting in the same commit claims the page first
  let raf2;
  const raf = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      if (busy()) window.addEventListener(INTRO_DONE_EVENT, run, { once: true });
      else run();
    });
  });
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(raf2);
    window.removeEventListener(INTRO_DONE_EVENT, run);
  };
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
