const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = () => reducedMotionQuery.matches;

/** Runs `callback` at most once per animation frame (for scroll handlers). */
export function onFrame(callback) {
    let scheduled = false;
    return () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(() => {
            scheduled = false;
            callback();
        });
    };
}
