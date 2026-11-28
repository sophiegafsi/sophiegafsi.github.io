import { prefersReducedMotion } from './motion.js';

/**
 * My Technical Universe — upgrades the constellation into an ARIA tabs widget.
 *
 * Without JS: every node is a link to its panel and all panels are visible.
 * With JS: one panel at a time; select with click/tap, hover (fine pointers
 * only), ← → ↑ ↓ (automatic activation), Home / End. The active ray of the
 * constellation is highlighted. Nothing depends on hover.
 */
export function initUniverse() {
    document.querySelectorAll('[data-universe]').forEach(setup);
}

function setup(root) {
    const list = root.querySelector('[data-universe-list]');
    const nodes = [...root.querySelectorAll('[data-universe-node]')];
    const panels = [...root.querySelectorAll('[data-universe-panel]')];
    const rays = [...root.querySelectorAll('[data-universe-ray]')];
    if (!list || !nodes.length || nodes.length !== panels.length) return;

    // --- ARIA upgrade ---------------------------------------------------------
    list.setAttribute('role', 'tablist');
    list.querySelectorAll('li').forEach((item) => item.setAttribute('role', 'presentation'));
    nodes.forEach((node, index) => {
        node.setAttribute('role', 'tab');
        node.setAttribute('aria-controls', panels[index].id);
    });
    panels.forEach((panel, index) => {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', nodes[index].id);
        panel.setAttribute('tabindex', '0');
    });
    root.classList.add('is-enhanced');

    let current = -1;

    const select = (index, { focus = false, animate = true } = {}) => {
        if (index === current) {
            if (focus) nodes[index].focus();
            return;
        }
        current = index;

        nodes.forEach((node, i) => {
            const active = i === index;
            node.setAttribute('aria-selected', String(active));
            node.tabIndex = active ? 0 : -1;
            node.classList.toggle('is-active', active);
        });
        rays.forEach((ray, i) => ray.classList.toggle('is-active', i === index));
        panels.forEach((panel, i) => {
            panel.hidden = i !== index;
            panel.classList.remove('is-entering');
        });

        const panel = panels[index];
        if (animate && !prefersReducedMotion()) {
            void panel.offsetWidth; // restart the entrance animation
            panel.classList.add('is-entering');
        }
        if (focus) nodes[index].focus();
    };

    // --- Pointer & keyboard ------------------------------------------------------
    nodes.forEach((node, index) => {
        node.addEventListener('click', (event) => {
            event.preventDefault();
            select(index);
            revealPanelOnSmallScreens(panels[index]);
        });
    });

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let hoverTimer = 0;
    nodes.forEach((node, index) => {
        node.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'mouse' || !finePointer.matches) return;
            window.clearTimeout(hoverTimer);
            hoverTimer = window.setTimeout(() => select(index), 90); // ignore fly-overs
        });
        node.addEventListener('pointerleave', () => window.clearTimeout(hoverTimer));
    });

    list.addEventListener('keydown', (event) => {
        const last = nodes.length - 1;
        const keys = {
            ArrowRight: current + 1,
            ArrowDown: current + 1,
            ArrowLeft: current - 1,
            ArrowUp: current - 1,
            Home: 0,
            End: last,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        const target = keys[event.key];
        select(target > last ? 0 : target < 0 ? last : target, { focus: true });
    });

    panels.forEach((panel) => panel.classList.remove('is-entering'));
    panels.forEach((panel) => panel.addEventListener('animationend', (event) => {
        if (event.target === panel) panel.classList.remove('is-entering');
    }));

    // Deep link (#universe-mobile) or first domain
    const fromHash = panels.findIndex((panel) => `#${panel.id}` === window.location.hash);
    select(fromHash >= 0 ? fromHash : 0, { animate: false });
}

/** On stacked layouts the panel sits below the list: bring it into view after a tap. */
function revealPanelOnSmallScreens(panel) {
    if (window.matchMedia('(min-width: 64em)').matches) return;
    const rect = panel.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.75 || rect.top < 0) {
        panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
}
