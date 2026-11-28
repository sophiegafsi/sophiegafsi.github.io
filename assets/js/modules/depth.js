import { prefersReducedMotion } from './motion.js';

/**
 * Light 3D depth for device mockups: on [data-depth] containers the pointer
 * position tilts the .device inside (CSS reads --px / --py, unitless -0.5…0.5).
 * Fine pointers with hover only; never with reduced motion. CSSOM writes are
 * allowed by the Content Security Policy (no inline style attributes).
 */
export function initDepth() {
    const areas = [...document.querySelectorAll('[data-depth]')];
    if (!areas.length || prefersReducedMotion()) return;

    const capable = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!capable.matches) return;

    areas.forEach((area) => {
        const device = area.querySelector('.device');
        if (!device) return;

        let frame = 0;
        const set = (x, y) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                device.style.setProperty('--px', x.toFixed(3));
                device.style.setProperty('--py', y.toFixed(3));
            });
        };

        area.addEventListener('pointermove', (event) => {
            const rect = area.getBoundingClientRect();
            set((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
        });
        area.addEventListener('pointerleave', () => set(0, 0));
    });
}
