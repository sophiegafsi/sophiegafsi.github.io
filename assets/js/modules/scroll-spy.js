/**
 * Highlights the navigation link of the section currently in view
 * (desktop navigation and mobile menu share the same data attribute).
 */
export function initScrollSpy() {
    const links = [...document.querySelectorAll('[data-nav-link]')];
    if (!links.length || !('IntersectionObserver' in window)) return;

    const ids = [...new Set(links.map((link) => link.dataset.navLink))];
    const targets = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const hero = document.getElementById('top');
    if (hero) targets.push(hero);
    if (!targets.length) return;

    const setActive = (id) => {
        links.forEach((link) => {
            const active = link.dataset.navLink === id;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    };

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        },
        { rootMargin: '-45% 0px -50% 0px' },
    );

    targets.forEach((target) => observer.observe(target));
}
