import { prefersReducedMotion } from './motion.js';

/**
 * Scroll reveal for [data-reveal]. Content stays visible without JS, without
 * IntersectionObserver and with reduced motion.
 */
export function initReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length || !('IntersectionObserver' in window) || prefersReducedMotion()) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    );

    // Elements already in view are revealed immediately (no flash on reload)
    const viewport = window.innerHeight;
    elements.forEach((element) => {
        if (element.getBoundingClientRect().top < viewport * 0.9) {
            element.classList.add('is-revealed');
        } else {
            observer.observe(element);
        }
    });

    document.documentElement.classList.add('has-reveal');
}
