/**
 * POST /api/contact — Cloudflare Pages Function (the ONE serverless function
 * in scope for v1). Responsibilities:
 *   - reject honeypot fills silently
 *   - rate-limit by IP (best-effort, uses the RATE_LIMIT KV binding if present)
 *   - validate + length-cap every field server-side (never trust the client)
 *   - verify the Turnstile token
 *   - send the enquiry via Resend (plain-text + HTML)
 *   - return a JSON result
 *
 * Secrets come from environment variables / bindings — never committed, never
 * sent to the client. Failures are logged WITHOUT field contents.
 */

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  // Optional KV namespace for IP rate-limiting. `any` avoids a workers-types dep.
  RATE_LIMIT?: any;
}

type Ctx = { request: Request; env: Env };

const MAX = { short: 120, medium: 400, long: 2000 };
const RATE = { limit: 5, windowSeconds: 3600 }; // 5 submissions / hour / IP

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const cap = (v: unknown, n: number) =>
  typeof v === 'string' ? v.trim().slice(0, n) : '';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json(400, { ok: false, error: 'invalid_body' });
  }

  // 1. Honeypot — a filled hidden field means a bot. Accept silently so the bot
  //    sees success and moves on; do not send anything.
  if (cap(payload.company, MAX.short)) {
    return json(200, { ok: true });
  }

  // 2. Rate-limit by IP (best-effort; skipped if no KV binding).
  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (env.RATE_LIMIT && ip) {
    try {
      const key = `rl:${ip}`;
      const count = parseInt((await env.RATE_LIMIT.get(key)) || '0', 10);
      if (count >= RATE.limit) return json(429, { ok: false, error: 'rate_limited' });
      await env.RATE_LIMIT.put(key, String(count + 1), {
        expirationTtl: RATE.windowSeconds,
      });
    } catch {
      // Never let a rate-limit backend hiccup block a genuine enquiry.
    }
  }

  // 3. Validate + cap. Name and phone are the only hard requirements.
  const name = cap(payload.name, MAX.short);
  const phone = cap(payload.phone, MAX.short);
  if (name.length < 2 || phone.length < 6) {
    return json(400, { ok: false, error: 'missing_required' });
  }

  const service = payload.service === 'automation' ? 'automation' : 'electrical';
  const fields: Record<string, string> = {
    Service: service,
    Name: name,
    Phone: phone,
    Email: cap(payload.email, MAX.short),
    Location: cap(payload.location, MAX.medium),
    Configuration: cap(payload.config, MAX.short),
    Area: cap(payload.area, MAX.short),
    Stage: cap(payload.stage, MAX.short),
    'Property type': cap(payload.propertyType, MAX.short),
    'Automation scope': Array.isArray(payload.scope)
      ? payload.scope.map((s) => cap(s, MAX.short)).filter(Boolean).join(', ').slice(0, MAX.medium)
      : '',
    'Preferred control': cap(payload.control, MAX.short),
    Message: cap(payload.message, MAX.long),
  };

  // 4. Verify Turnstile (skipped only if no secret is configured, e.g. local dev).
  if (env.TURNSTILE_SECRET_KEY) {
    try {
      const token = cap(payload['cf-turnstile-response'], 2048);
      const verify = await fetch(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
        },
      );
      const result = (await verify.json()) as { success?: boolean };
      if (!result.success) return json(400, { ok: false, error: 'turnstile_failed' });
    } catch {
      console.error('turnstile_verify_error');
      return json(502, { ok: false, error: 'turnstile_unavailable' });
    }
  }

  // 5. Send via Resend.
  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) {
    console.error('email_not_configured');
    return json(500, { ok: false, error: 'not_configured' });
  }

  const lines = Object.entries(fields).filter(([, v]) => v);
  const text = lines.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2>New ${escapeHtml(service)} enquiry</h2><table>${lines
    .map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`)
    .join('')}</table>`;

  try {
    const send = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL || 'AAI Electrical <onboarding@resend.dev>',
        to: [env.CONTACT_TO_EMAIL],
        reply_to: fields.Email || undefined,
        subject: `New ${service} enquiry — ${name}`,
        text,
        html,
      }),
    });
    if (!send.ok) {
      console.error('resend_send_failed', send.status);
      return json(502, { ok: false, error: 'send_failed' });
    }
  } catch {
    console.error('resend_send_error');
    return json(502, { ok: false, error: 'send_failed' });
  }

  return json(200, { ok: true });
};
