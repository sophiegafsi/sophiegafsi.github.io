import { INTRO_KEY } from './intro.js';

/**
 * Language switch: remembers the choice in a first-party, functional cookie
 * (read by the server when visiting "/"), keeps the current section anchor
 * and skips the entrance animation on the translated page.
 */
export function initLanguage() {
    const links = document.querySelectorAll('[data-lang-link]');

    links.forEach((link) => {
        link.addEventListener('click', () => {
            const lang = link.dataset.langLink;
            const secure = window.location.protocol === 'https:' ? '; Secure' : '';
            const oneYear = 60 * 60 * 24 * 365;
            document.cookie = `lang=${encodeURIComponent(lang)}; Path=/; Max-Age=${oneYear}; SameSite=Lax${secure}`;

            try {
                window.sessionStorage.setItem(INTRO_KEY, '1');
            } catch {
                /* ignore */
            }

            const hash = window.location.hash;
            if (hash && /^#[a-z][\w-]*$/i.test(hash) && document.getElementById(hash.slice(1))) {
                link.href = `${link.pathname}${hash}`;
            }
        });
    });
}
