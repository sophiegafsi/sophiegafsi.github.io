/**
 * Contact form — progressive enhancement of a form that already works
 * without JavaScript.
 *
 * - Inline validation (same rules and same translated messages as the server).
 * - Submission with fetch + JSON; the server's answer is the only source of
 *   truth: "sent" is shown only when the server says the SMTP server accepted
 *   the message. Network errors are reported as such.
 * - Accessible: aria-invalid + aria-describedby on fields, a live status
 *   region, focus moved to the first invalid field or to the status.
 * - Character counter for the message; copy-to-clipboard for the e-mail.
 */
export function initContact() {
    document.querySelectorAll('[data-contact-form]').forEach(setupForm);
    document.querySelectorAll('[data-copy]').forEach(setupCopy);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { name: [2, 100], company: [0, 120], message: [20, 5000] };

function setupForm(form) {
    let messages = {};
    try {
        messages = JSON.parse(form.dataset.messages || '{}');
    } catch {
        return; // keep the native behaviour
    }

    const status = form.querySelector('[data-contact-status]');
    const submit = form.querySelector('[data-contact-submit]');
    const submitLabel = form.querySelector('[data-submit-label]');
    const fields = form.querySelector('.contact-form__fields');
    const textarea = form.elements.namedItem('message');
    const counter = form.querySelector('[data-counter]');
    const idleLabel = submitLabel ? submitLabel.textContent : '';
    let busy = false;

    const length = (value) => [...value].length;

    // --- Counter -----------------------------------------------------------------
    const updateCounter = () => {
        if (!counter || !textarea) return;
        const count = length(textarea.value.trim());
        counter.textContent = (counter.dataset.template || '{count}').replace('{count}', count.toLocaleString(document.documentElement.lang));
        counter.classList.toggle('is-over', count > LIMITS.message[1]);
    };
    textarea?.addEventListener('input', updateCounter);
    updateCounter();

    // --- Validation (mirrors ContactForm::validate) -----------------------------
    const check = (name) => {
        const element = form.elements.namedItem(name);
        if (!element) return null;
        if (name === 'subject') {
            return form.querySelector('input[name="subject"]:checked') ? null : 'subject_invalid';
        }
        const value = element.value.trim();
        if (name === 'email') {
            if (value === '') return 'email_required';
            return EMAIL.test(value) && value.length <= 254 ? null : 'email_invalid';
        }
        const [min, max] = LIMITS[name];
        if (value === '') return min > 0 ? `${name}_required` : null;
        const count = length(value);
        return count < min || count > max ? `${name}_length` : null;
    };

    const setError = (name, code) => {
        const wrapper = form.querySelector(`[data-field="${name}"]`);
        if (!wrapper) return;
        const error = wrapper.querySelector('.field__error');
        const inputs = wrapper.querySelectorAll('input, textarea');
        const text = code ? (messages[code] || code) : '';
        wrapper.classList.toggle('is-invalid', Boolean(code));
        if (error) error.textContent = text;
        inputs.forEach((input) => {
            if (input.type === 'radio') return;
            if (code) input.setAttribute('aria-invalid', 'true');
            else input.removeAttribute('aria-invalid');
        });
    };

    const names = ['name', 'company', 'email', 'subject', 'message'];

    // Validate a field when leaving it, and live once it has been flagged.
    names.forEach((name) => {
        const wrapper = form.querySelector(`[data-field="${name}"]`);
        if (!wrapper) return;
        wrapper.addEventListener('focusout', (event) => {
            if (name === 'subject' && wrapper.contains(event.relatedTarget)) return;
            const element = form.elements.namedItem(name);
            const touched = name === 'subject' ? wrapper.classList.contains('is-invalid') : element && element.value.trim() !== '';
            if (touched) setError(name, check(name));
        });
        wrapper.addEventListener('input', () => {
            if (wrapper.classList.contains('is-invalid')) setError(name, check(name));
        });
        wrapper.addEventListener('change', () => {
            if (wrapper.classList.contains('is-invalid')) setError(name, check(name));
        });
    });

    const showStatus = (kind, text, { focus = false } = {}) => {
        if (!status) return;
        status.classList.remove('is-success', 'is-error');
        status.textContent = '';
        if (!text) return;
        void status.offsetWidth; // restart the entrance animation
        status.classList.add(kind === 'success' ? 'is-success' : 'is-error');
        status.textContent = text;
        if (focus) status.focus({ preventScroll: false });
    };

    const setBusy = (state) => {
        busy = state;
        if (!submit) return;
        submit.setAttribute('aria-busy', String(state));
        submit.disabled = state;
        if (submitLabel) submitLabel.textContent = state ? (messages.sending || idleLabel) : idleLabel;
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy || fields?.disabled) return;

        // 1. Client-side checks (the server checks again, always).
        let firstInvalid = null;
        names.forEach((name) => {
            const code = check(name);
            setError(name, code);
            if (code && !firstInvalid) firstInvalid = name;
        });
        if (firstInvalid) {
            showStatus('error', messages.status_invalid || '');
            const target = firstInvalid === 'subject'
                ? form.querySelector('input[name="subject"]')
                : form.elements.namedItem(firstInvalid);
            target?.focus();
            return;
        }

        // 2. Send.
        setBusy(true);
        showStatus('', '');
        let response;
        let payload = null;
        try {
            response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            payload = await response.json();
        } catch {
            setBusy(false);
            showStatus('error', messages.status_send_failed || '', { focus: true });
            return;
        }
        setBusy(false);

        if (response.ok && payload && payload.status === 'sent') {
            form.reset();
            names.forEach((name) => setError(name, null));
            updateCounter();
            showStatus('success', payload.message || messages.status_sent || '', { focus: true });
            return;
        }

        // 3. Server-side errors: field messages + a status, never a fake success.
        const errors = (payload && payload.errors) || {};
        let firstField = null;
        names.forEach((name) => {
            const text = errors[name];
            const wrapper = form.querySelector(`[data-field="${name}"]`);
            if (!wrapper) return;
            wrapper.classList.toggle('is-invalid', Boolean(text));
            const error = wrapper.querySelector('.field__error');
            if (error) error.textContent = text || '';
            if (text && !firstField) firstField = name;
        });
        showStatus('error', (payload && payload.message) || messages.status_send_failed || '', { focus: !firstField });
        if (firstField) {
            const target = firstField === 'subject' ? form.querySelector('input[name="subject"]') : form.elements.namedItem(firstField);
            target?.focus();
        }
    });
}

function setupCopy(button) {
    if (!navigator.clipboard || !window.isSecureContext) return; // the mailto link remains
    button.hidden = false;
    const label = button.querySelector('[data-copy-label]');
    const idle = label ? label.textContent : '';
    const done = button.closest('section')?.querySelector('[data-contact-form]');
    let copied = idle;
    try {
        copied = JSON.parse(done?.dataset.messages || '{}').copied || idle;
    } catch {
        /* keep idle label */
    }

    let timer = 0;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy || '');
        } catch {
            return;
        }
        button.classList.add('is-done');
        if (label) label.textContent = copied;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
            button.classList.remove('is-done');
            if (label) label.textContent = idle;
        }, 2200);
    });
}
