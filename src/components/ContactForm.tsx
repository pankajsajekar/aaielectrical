import { useEffect, useRef, useState } from 'react';
import content from '../content/contact.json';

/**
 * ContactForm — the second permitted React island. One form with a service
 * toggle (Electrical / Automation) that reveals the relevant branch fields.
 * Copy comes from src/content/contact.json (no hardcoded user-facing text).
 *
 * Submits JSON to the /api/contact Pages Function. Client validation is a
 * convenience only — the function re-validates everything server-side.
 * On success the form is replaced by a confirmation + WhatsApp button (the v1
 * path for floorplans, since there is no file upload).
 */
type Service = 'electrical' | 'automation';
type Status = 'idle' | 'submitting' | 'success' | 'error';

const { labels, options, services, submit, submitting, success, error: errorCopy } = content;

// Shared field shell — label above a `raised` input with a hairline border.
const fieldClass =
  'w-full rounded border border-rule bg-field px-3 py-2.5 type-body text-[15px] text-ink placeholder:text-ink-soft';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="type-body text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

export default function ContactForm({
  sitekey,
  whatsappHref,
}: {
  sitekey?: string;
  whatsappHref: string;
}) {
  const [service, setService] = useState<Service>('electrical');
  const [status, setStatus] = useState<Status>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  // Pre-select the service from ?service= on the URL (set by the CTA bands).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('service');
    if (q === 'automation' || q === 'electrical') setService(q);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRef.current) return;
    setStatus('submitting');

    const data = Object.fromEntries(new FormData(formRef.current).entries());
    // Collect the multi-select automation scope explicitly.
    const scope = Array.from(
      formRef.current.querySelectorAll<HTMLInputElement>('input[name="scope"]:checked'),
    ).map((el) => el.value);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, service, scope }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col gap-4 rounded border border-earth bg-paper-2 p-6" role="status">
        <div className="flex items-center gap-2 text-earth">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="10" stroke="currentColor" strokeWidth="1.3" />
            <path d="M6.5 11.5l3 3 6-6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h2 className="type-h3 text-ink">{success.heading}</h2>
        </div>
        <p className="type-body text-ink-soft">{success.body}</p>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center justify-center gap-2 rounded bg-copper px-5 py-3 type-body text-[15px] font-medium text-paper transition-colors duration-150 hover:bg-copper/90"
        >
          {success.button}
        </a>
      </div>
    );
  }

  const busy = status === 'submitting';

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      {/* Service toggle */}
      <fieldset className="flex flex-col gap-2">
        <legend className="type-body text-sm font-medium text-ink">{labels.service}</legend>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-rule bg-rule">
          {services.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setService(s.value as Service)}
              aria-pressed={service === s.value}
              className={
                'type-data px-4 py-3 transition-colors duration-150 ' +
                (service === s.value ? 'bg-field text-copper' : 'bg-paper-2 text-ink-soft hover:text-copper')
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Shared fields */}
      <Field label={labels.name}>
        <input name="name" type="text" required autoComplete="name" className={fieldClass} />
      </Field>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label={labels.phone}>
          <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={fieldClass} />
        </Field>
        <Field label={labels.email}>
          <input name="email" type="email" autoComplete="email" className={fieldClass} />
        </Field>
      </div>
      <Field label={labels.location}>
        <input name="location" type="text" className={fieldClass} />
      </Field>

      {/* Electrical branch */}
      {service === 'electrical' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Field label={labels.config}>
            <select name="config" className={fieldClass} defaultValue="">
              <option value="" disabled>—</option>
              {options.config.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label={labels.area}>
            <input name="area" type="number" min="0" inputMode="numeric" className={fieldClass} />
          </Field>
          <Field label={labels.stage}>
            <select name="stage" className={fieldClass} defaultValue="">
              <option value="" disabled>—</option>
              {options.stage.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
        </div>
      )}

      {/* Automation branch */}
      {service === 'automation' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field label={labels.propertyType}>
              <select name="propertyType" className={fieldClass} defaultValue="">
                <option value="" disabled>—</option>
                {options.propertyType.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label={labels.control}>
              <select name="control" className={fieldClass} defaultValue="">
                <option value="" disabled>—</option>
                {options.control.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>
          <fieldset className="flex flex-col gap-3">
            <legend className="type-body text-sm font-medium text-ink">{labels.scope}</legend>
            <div className="grid grid-cols-2 gap-3">
              {options.scope.map((o) => (
                <label key={o} className="flex items-center gap-2 type-body text-sm text-ink-soft">
                  <input type="checkbox" name="scope" value={o} className="h-4 w-4 rounded border-rule bg-field accent-copper" />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      <Field label={labels.message}>
        <textarea name="message" rows={4} className={fieldClass} />
      </Field>

      {/* Honeypot — hidden from humans; a filled value marks the submission as spam. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* Cloudflare Turnstile — renders when a site key is configured. */}
      {sitekey ? (
        <div className="cf-turnstile" data-sitekey={sitekey} data-theme="dark"></div>
      ) : (
        <p className="type-caption">Spam protection (Turnstile) activates once the site key is configured.</p>
      )}

      {status === 'error' && (
        <p className="rounded border border-rule bg-paper-2 px-4 py-3 type-body text-sm text-ink" role="alert">
          {errorCopy}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-fit items-center justify-center rounded bg-copper px-5 py-3 type-body text-[15px] font-medium text-paper transition-colors duration-150 hover:bg-copper/90 disabled:cursor-not-allowed disabled:bg-rule disabled:text-ink-soft"
      >
        {busy ? submitting : submit}
      </button>
    </form>
  );
}
