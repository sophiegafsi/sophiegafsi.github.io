import { prefersReducedMotion } from './motion.js';

/**
 * Engineering Mindset — "follow the cycle".
 * The steps are always fully readable; this only lights the circuit:
 * - once, step by step, when the section arrives on screen;
 * - then on hover (fine pointers) or keyboard focus inside a step.
 * Without JavaScript (or with reduced motion) every step is lit.
 */
export function initMindset() {
    document.querySelectorAll('[data-cycle]').forEach(setup);
}

function setup(cycle) {
    const steps = [...cycle.querySelectorAll('[data-step]')];
    const section = cycle.closest('section');
    if (!steps.length || !section) return;

    cycle.classList.add('is-enhanced');
    const last = steps.length - 1;
    const light = (index, current = index) => {
        steps.forEach((step, i) => {
            step.classList.toggle('is-lit', i <= index);
            step.classList.toggle('is-current', i === current);
        });
        section.style.setProperty('--progress', String(last > 0 ? Math.max(0, index) / last : 1));
    };

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        light(last, -1);
        return;
    }

    light(-1, -1);
    let played = false;
    let timer = 0;

    const play = () => {
        played = true;
        let i = 0;
        const tick = () => {
            light(i, i);
            i += 1;
            if (i <= last) timer = window.setTimeout(tick, 380);
            else timer = window.setTimeout(() => light(last, -1), 600);
        };
        tick();
    };

    const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !played) {
            observer.disconnect();
            window.setTimeout(play, 450);
        }
    }, { threshold: 0.35 });
    observer.observe(cycle);

    const focusStep = (index) => {
        window.clearTimeout(timer);
        played = true;
        light(index, index);
    };

    steps.forEach((step, index) => {
        step.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') focusStep(index);
        });
        step.addEventListener('focusin', () => focusStep(index));
    });
    cycle.addEventListener('pointerleave', () => light(last, -1));
}
