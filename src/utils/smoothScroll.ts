let activeRafId: number | null = null;
let cleanupActiveScroll: (() => void) | null = null;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function stopActiveScroll(): void {
  if (activeRafId !== null) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (cleanupActiveScroll) {
    cleanupActiveScroll();
    cleanupActiveScroll = null;
  }
}

export function smoothScrollToY(
  targetY: number,
  durationMs?: number,
  onDone?: () => void,
): void {
  if (typeof window === 'undefined') return;

  stopActiveScroll();

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const startY = window.scrollY || document.documentElement.scrollTop || 0;
  const distance = clampedTarget - startY;

  if (Math.abs(distance) < 4) {
    window.scrollTo(0, clampedTarget);
    onDone?.();
    return;
  }

  // Scale duration gently with scroll distance so both short & long slides feel natural
  const resolvedDuration =
    durationMs ?? Math.min(900, Math.max(520, Math.abs(distance) * 0.28));

  const htmlEl = document.documentElement;
  const prevScrollBehavior = htmlEl.style.scrollBehavior;
  htmlEl.style.scrollBehavior = 'auto';

  const cancelOnUserInput = () => {
    stopActiveScroll();
  };

  window.addEventListener('wheel', cancelOnUserInput, { passive: true });
  window.addEventListener('touchstart', cancelOnUserInput, { passive: true });
  window.addEventListener('keydown', cancelOnUserInput, { passive: true });

  cleanupActiveScroll = () => {
    htmlEl.style.scrollBehavior = prevScrollBehavior;
    window.removeEventListener('wheel', cancelOnUserInput);
    window.removeEventListener('touchstart', cancelOnUserInput);
    window.removeEventListener('keydown', cancelOnUserInput);
  };

  const startTime = performance.now();

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / resolvedDuration);
    const eased = easeInOutCubic(progress);
    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeRafId = window.requestAnimationFrame(tick);
    } else {
      activeRafId = null;
      if (cleanupActiveScroll) {
        cleanupActiveScroll();
        cleanupActiveScroll = null;
      }
      onDone?.();
    }
  };

  activeRafId = window.requestAnimationFrame(tick);
}

export function smoothScrollToElement(el: HTMLElement, offsetPx = 84): void {
  const targetY = el.getBoundingClientRect().top + window.scrollY - offsetPx;
  smoothScrollToY(targetY, undefined, () => {
    el.classList.remove('notes-arrive-pulse');
    void el.offsetWidth;
    el.classList.add('notes-arrive-pulse');
  });
}
