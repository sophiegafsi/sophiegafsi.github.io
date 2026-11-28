/**
 * Project gallery lightbox (native <dialog>: focus trap, Esc and inert page for free).
 * Progressive enhancement: without JS every thumbnail is a link to the full image.
 * Keyboard: ← / → to navigate, Esc to close. Touch: horizontal swipe.
 */
export function initGallery() {
    document.querySelectorAll('[data-gallery]').forEach(setupGallery);
}

function setupGallery(root) {
    const links = [...root.querySelectorAll('[data-gallery-item]')];
    const dialog = root.querySelector('[data-lightbox]');
    if (!links.length || !dialog || typeof dialog.showModal !== 'function') return;

    const image = dialog.querySelector('[data-lightbox-img]');
    const caption = dialog.querySelector('[data-lightbox-caption]');
    const counter = dialog.querySelector('[data-lightbox-count]');
    const prev = dialog.querySelector('[data-lightbox-prev]');
    const next = dialog.querySelector('[data-lightbox-next]');
    const close = dialog.querySelector('[data-lightbox-close]');
    const total = links.length;
    let current = 0;
    let opener = null;

    prev.hidden = total < 2;
    next.hidden = total < 2;

    const show = (index) => {
        current = (index + total) % total;
        const link = links[current];
        const thumb = link.querySelector('img');
        const figcaption = link.closest('figure')?.querySelector('figcaption');

        image.src = link.href;
        image.alt = thumb?.alt ?? '';
        if (thumb?.width && thumb?.height) {
            image.width = thumb.width;
            image.height = thumb.height;
        }
        caption.textContent = figcaption?.textContent.trim() ?? '';
        caption.hidden = caption.textContent === '';
        counter.textContent = (counter.dataset.template || '{n} / {total}')
            .replace('{n}', String(current + 1))
            .replace('{total}', String(total));
    };

    links.forEach((link, index) => {
        link.addEventListener('click', (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            opener = link;
            show(index);
            dialog.showModal();
            close.focus();
        });
    });

    prev.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));
    close.addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            show(current - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            show(current + 1);
        }
    });

    // Click on the dark area (outside the image and controls) closes
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog || event.target.classList.contains('lightbox__figure')) dialog.close();
    });

    let startX = null;
    dialog.addEventListener('pointerdown', (event) => {
        startX = event.pointerType === 'mouse' ? null : event.clientX;
    });
    dialog.addEventListener('pointerup', (event) => {
        if (startX === null || total < 2) return;
        const delta = event.clientX - startX;
        startX = null;
        if (Math.abs(delta) > 50) show(current + (delta < 0 ? 1 : -1));
    });

    dialog.addEventListener('close', () => {
        image.removeAttribute('src');
        opener?.focus();
    });
}
