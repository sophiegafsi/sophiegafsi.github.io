import { onFrame } from './motion.js';

/**
 * Header states: `.is-scrolled` once the page moves, `.is-hidden` while
 * scrolling down (reappears on scroll up or as soon as it receives focus).
 */
export function initHeader() {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    const DELTA = 6;
    let lastY = window.scrollY;

    const update = () => {
        const y = Math.max(0, window.scrollY);
        const height = header.offsetHeight;

        header.classList.toggle('is-scrolled', y > 8);

        if (y <= height) {
            header.classList.remove('is-hidden');
        } else if (y > lastY + DELTA) {
            if (!header.contains(document.activeElement)) {
                header.classList.add('is-hidden');
            }
        } else if (y < lastY - DELTA) {
            header.classList.remove('is-hidden');
        }

        if (Math.abs(y - lastY) > DELTA) {
            lastY = y;
        }
    };

    window.addEventListener('scroll', onFrame(update), { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    update();
}
