import { useEffect, useRef, useState } from 'react';
import content from '../content/contact.json';

/**
 * ContactForm — the one React island. Matches the prototype's layout but keeps
 * the real backend: it POSTs to the /api/contact Pages Function (Turnstile +
 * Resend). On success it shows a confirmation with a WhatsApp hand-off button
 * (details prefilled) so a floor plan/photos can follow. Turnstile renders when
 * a site key is configured; otherwise a manual "I'm not a robot" check stands in
 * for local preview.
 */
const f = content.form;
const inputCls = 'w-full rounded border border-line bg-card px-4 py-3.5 text-[16px] text-ink outline-none';
const labelCls = 'mono text-[11px] tracking-[0.14em] text-muted';

type Status = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactForm({ sitekey, whatsapp }: { sitekey?: string; whatsapp: string }) {
  const [service, setService] = useState<string>(f.services[0]);
  const [status, setStatus] = useState<Status>('idle');
  const [verified, setVerified] = useState(false); // manual fallback (no sitekey)
  const [token, setToken] = useState('');           // turnstile token
  const [hasName, setHasName] = useState(false);
  const [hasPhone, setHasPhone] = useState(false);
  const [waHref, setWaHref] = useState('#');
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('service');
    if (q === 'automation') setService('Smart automation');
    else if (q === 'electrical') setService('Electrical wiring');
    (window as unknown as Record<string, unknown>).onTurnstileToken = (t: string) => setToken(t);
    (window as unknown as Record<string, unknown>).onTurnstileExpired = () => setToken('');
  }, []);

  const humanOk = sitekey ? Boolean(token) : verified;
  const ready = hasName && hasPhone && humanOk;
  const hint = !humanOk ? f.hints.needVerify : ready ? f.hints.ready : f.hints.needFields;

  function onFormInput() {
    const el = formRef.current;
    if (!el) return;
    const fd = new FormData(el);
    setHasName(Boolean((fd.get('name') || '').toString().trim()));
    setHasPhone(Boolean((fd.get('phone') || '').toString().trim()));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready || !formRef.current) return;
    setStatus('submitting');
    const data = Object.fromEntries(new FormData(formRef.current).entries()) as Record<string, string>;

    const lines = ["Hi Vijay, I'd like a quote.", 'Service: ' + service, 'Name: ' + (data.name || ''), 'Phone: ' + (data.phone || '')];
    if (data.email) lines.push('Email: ' + data.email);
    if (data.location) lines.push('Location: ' + data.location);
    if (data.config) lines.push('Configuration: ' + data.config);
    if (data.area) lines.push('Area: ' + data.area + ' sq ft');
    if (data.stage) lines.push('Stage: ' + data.stage);
    if (data.notes) lines.push('Notes: ' + data.notes);
    setWaHref('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(lines.join('\n')));

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, service, message: data.notes || '', 'cf-turnstile-response': token }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="border border-copper bg-card p-9" role="status">
        <div className="mono text-[11px] tracking-[0.16em] text-copper">{f.success.tag}</div>
        <div className="mt-3.5 text-[26px] font-semibold tracking-tight text-ink">{f.success.heading}</div>
        <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-body">{f.success.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-copper px-6 py-3.5">{f.success.whatsapp}</a>
          <button type="button" onClick={() => setStatus('idle')} className="btn btn-outline-light px-6 py-3.5">{f.success.edit}</button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onFormInput} className="grid gap-[22px]" noValidate>
      {/* Service */}
      <div className="grid gap-2.5">
        <span className={labelCls}>{f.labels.service}</span>
        <div className="flex flex-wrap gap-2.5">
          {f.services.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setService(s)}
              aria-pressed={service === s}
              className={
                'rounded border px-[18px] py-3 text-[15px] font-medium transition-colors ' +
                (service === s ? 'border-copper bg-copper text-white' : 'border-line bg-card text-ink hover:border-copper')
              }
            >{s}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-[22px] sm:grid-cols-2">
        <label className="grid gap-2"><span className={labelCls}>{f.labels.name}</span><input className={inputCls} type="text" name="name" required autoComplete="name" placeholder={f.placeholders.name} /></label>
        <label className="grid gap-2"><span className={labelCls}>{f.labels.phone}</span><input className={inputCls} type="tel" name="phone" required inputMode="tel" autoComplete="tel" placeholder={f.placeholders.phone} /></label>
      </div>
      <div className="grid gap-[22px] sm:grid-cols-2">
        <label className="grid gap-2"><span className={labelCls}>{f.labels.email} <span className="text-muted-2">· {f.labels.emailOptional}</span></span><input className={inputCls} type="email" name="email" autoComplete="email" placeholder={f.placeholders.email} /></label>
        <label className="grid gap-2"><span className={labelCls}>{f.labels.location}</span><input className={inputCls} type="text" name="location" placeholder={f.placeholders.location} /></label>
      </div>
      <div className="grid gap-[22px] sm:grid-cols-3">
        <label className="grid gap-2"><span className={labelCls}>{f.labels.config}</span>
          <select className={inputCls} name="config" defaultValue=""><option value="">—</option>{f.config.map((o) => <option key={o} value={o}>{o}</option>)}</select>
        </label>
        <label className="grid gap-2"><span className={labelCls}>{f.labels.area}</span><input className={inputCls} type="number" name="area" min="100" step="50" inputMode="numeric" placeholder={f.placeholders.area} /></label>
        <label className="grid gap-2"><span className={labelCls}>{f.labels.stage}</span>
          <select className={inputCls} name="stage" defaultValue=""><option value="">—</option>{f.stage.map((o) => <option key={o} value={o}>{o}</option>)}</select>
        </label>
      </div>
      <label className="grid gap-2"><span className={labelCls}>{f.labels.notes}</span><textarea className={inputCls + ' resize-y'} name="notes" rows={4} placeholder={f.placeholders.notes}></textarea></label>

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Company<input name="company" type="text" tabIndex={-1} autoComplete="off" /></label></div>

      {/* Spam check */}
      <div className="flex max-w-[360px] items-center justify-between gap-4 border border-line bg-card px-[18px] py-4">
        {sitekey ? (
          <div className="cf-turnstile" data-sitekey={sitekey} data-theme="light" data-callback="onTurnstileToken" data-expired-callback="onTurnstileExpired"></div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setVerified((v) => !v)}
              aria-label="Verify you are human"
              className={'h-[22px] w-[22px] rounded border text-[13px] leading-none text-white ' + (verified ? 'border-copper bg-copper' : 'border-disabled bg-card')}
            >{verified ? '✓' : ''}</button>
            <span className="text-[14px] text-body-2">{verified ? f.verifiedLabel : f.verifyLabel}</span>
          </div>
        )}
        <span className="mono text-[10px] tracking-[0.12em] text-muted-2">TURNSTILE</span>
      </div>

      {status === 'error' && (
        <p className="rounded border border-line bg-card px-4 py-3 text-[15px] text-ink" role="alert">{f.error}</p>
      )}

      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={!ready || status === 'submitting'}
          className={'rounded px-[30px] py-[17px] text-[16px] font-semibold text-white transition-colors ' + (ready && status !== 'submitting' ? 'cursor-pointer bg-copper hover:bg-copper-hi' : 'cursor-not-allowed bg-disabled')}
        >{status === 'submitting' ? f.submitting : f.submit}</button>
        <span className="mono text-[11px] tracking-[0.1em] text-muted">{hint}</span>
      </div>
    </form>
  );
}
