/**
 * Entrance choreography. The CSS holds [data-intro] elements back while the
 * root has `.js` without `.is-ready`; this module releases them as soon as the
 * fonts are ready (max 700 ms), so the type never re-flows mid-animation.
 * The intro plays once per browsing session.
 */
export const INTRO_KEY = 'sg:intro-seen';

export function initIntro() {
    const root = document.documentElement;

    const release = () => {
        root.classList.add('is-ready');
        try {
            window.sessionStorage.setItem(INTRO_KEY, '1');
        } catch {
            /* storage unavailable (private mode): the intro simply replays */
        }
    };

    if (root.classList.contains('is-ready')) {
        release();
        return;
    }

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const timeout = new Promise((resolve) => window.setTimeout(resolve, 700));

    Promise.race([fontsReady, timeout]).then(() => window.requestAnimationFrame(release));
}
