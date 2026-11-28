import { onFrame, prefersReducedMotion } from './motion.js';

/**
 * Light parallax for [data-parallax="speed"] elements. Desktop with a fine
 * pointer only; disabled for reduced motion. Writes a CSS custom property
 * (CSSOM writes are allowed by the Content Security Policy).
 */
export function initParallax() {
    const items = [...document.querySelectorAll('[data-parallax]')];
    if (!items.length || prefersReducedMotion()) return;

    const enabled = window.matchMedia('(min-width: 64em) and (pointer: fine)');

    const update = () => {
        if (!enabled.matches) {
            items.forEach((item) => item.style.removeProperty('--parallax-y'));
            return;
        }
        const y = window.scrollY;
        if (y > window.innerHeight * 1.5) return;
        items.forEach((item) => {
            const speed = Number.parseFloat(item.dataset.parallax) || 0.05;
            item.style.setProperty('--parallax-y', `${(y * speed).toFixed(2)}px`);
        });
    };

    window.addEventListener('scroll', onFrame(update), { passive: true });
    enabled.addEventListener('change', update);
    update();
}
