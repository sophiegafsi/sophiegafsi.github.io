import { prefersReducedMotion } from './motion.js';

/**
 * Full-screen menu built on the native <dialog> element: showModal() provides
 * the focus trap, makes the page inert and handles Escape natively.
 */
export function initMenu() {
    const dialog = document.querySelector('[data-menu]');
    const toggle = document.querySelector('[data-menu-open]');
    if (!dialog || !toggle || typeof dialog.showModal !== 'function') return;

    const closeButton = dialog.querySelector('[data-menu-close]');
    const desktop = window.matchMedia('(min-width: 75em)');
    let closing = false;

    const setExpanded = (expanded) => toggle.setAttribute('aria-expanded', String(expanded));

    const open = () => {
        if (dialog.open) return;
        dialog.classList.remove('is-closing');
        dialog.showModal();
        setExpanded(true);
    };

    const finishClose = (restoreFocus) => {
        closing = false;
        dialog.classList.remove('is-closing');
        if (dialog.open) dialog.close();
        setExpanded(false);
        if (restoreFocus) toggle.focus({ preventScroll: true });
    };

    const close = ({ restoreFocus = true, animate = true } = {}) => {
        if (!dialog.open || closing) return;
        if (!animate || prefersReducedMotion()) {
            finishClose(restoreFocus);
            return;
        }
        closing = true;
        dialog.classList.add('is-closing');
        let done = false;
        const complete = () => {
            if (done) return;
            done = true;
            finishClose(restoreFocus);
        };
        dialog.addEventListener('animationend', complete, { once: true });
        window.setTimeout(complete, 400);
    };

    toggle.addEventListener('click', open);
    closeButton?.addEventListener('click', () => close());

    // Escape: run the animated close instead of the instant native one
    dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        close();
    });

    // Keep aria-expanded truthful whatever closed the dialog
    dialog.addEventListener('close', () => setExpanded(false));

    // In-page links: close first, then move to the section and focus it
    dialog.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;

        const target = document.getElementById(link.getAttribute('href').slice(1));
        if (!target) return;

        event.preventDefault();
        close({ restoreFocus: false, animate: false });
        history.pushState(null, '', `#${target.id}`);
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    });

    // The menu is not used on desktop: close it if the viewport grows
    desktop.addEventListener('change', (event) => {
        if (event.matches) close({ restoreFocus: false, animate: false });
    });
}
