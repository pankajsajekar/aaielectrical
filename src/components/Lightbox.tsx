import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lightbox — one of the TWO permitted React islands. Rendered once per portfolio
 * page as client:visible. It renders nothing until a tile is clicked: on mount
 * it wires listeners onto the SSR'd [data-lightbox-trigger] buttons (which carry
 * data-index), then drives a full-screen dialog with:
 *   - arrow keys to move, Escape to close
 *   - focus trapped inside, focus returned to the trigger on close
 *   - the spec-sheet block beside the image when the entry has `specs`
 *
 * All colours are Tailwind token utilities — no hex.
 */
type Entry = {
  filename: string;
  caption: string;
  alt: string;
  specs?: Record<string, string | undefined>;
};

export default function Lightbox({ items }: { items: Entry[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const triggerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(
    () => setIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length)),
    [items.length],
  );
  const next = useCallback(
    () => setIndex((i) => (i === null ? i : (i + 1) % items.length)),
    [items.length],
  );

  // Wire the SSR'd trigger buttons once.
  useEffect(() => {
    const btns = Array.from(
      document.querySelectorAll<HTMLElement>('[data-lightbox-trigger]'),
    );
    const wired = btns.map((btn) => {
      const handler = () => {
        triggerRef.current = btn;
        setIndex(Number(btn.dataset.index));
      };
      btn.addEventListener('click', handler);
      return { btn, handler };
    });
    return () => wired.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
  }, []);

  // Keyboard handling, scroll lock, focus management while open.
  useEffect(() => {
    if (!open) {
      // Return focus to the trigger that opened the dialog.
      triggerRef.current?.focus();
      return;
    }
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Tab') {
        // Trap focus inside the dialog.
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!nodes || nodes.length === 0) return;
        const list = Array.from(nodes);
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, close, prev, next]);

  if (!open) return null;
  const entry = items[index];
  const specs = entry.specs ? Object.entries(entry.specs) : [];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={entry.caption}
      onClick={close}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative flex max-h-full w-full max-w-5xl flex-col gap-4 outline-none md:flex-row md:gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute -top-2 right-0 z-10 inline-flex h-10 w-10 items-center justify-center rounded border border-rule-ink bg-ink text-paper md:-top-4 md:-right-4"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Image */}
        <div className="min-w-0 flex-1">
          <img
            src={`/images/${entry.filename}`}
            alt={entry.alt}
            className="max-h-[70vh] w-full rounded border border-rule-ink object-contain"
          />
        </div>

        {/* Caption + spec sheet */}
        <div className="flex w-full flex-col gap-4 md:w-72 md:shrink-0">
          <p className="type-data text-paper">{entry.caption}</p>
          {specs.length > 0 && (
            <div className="rounded border border-rule bg-paper-2">
              <dl className="divide-y divide-rule">
                {specs.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-3">
                    <dt className="type-data text-ink-soft">{label}</dt>
                    <dd className="type-data text-right text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Prev / next */}
          <div className="mt-auto flex gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="inline-flex h-10 flex-1 items-center justify-center rounded border border-rule-ink text-paper transition-colors hover:border-copper-lt hover:text-copper-lt"
            >
              ←
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="inline-flex h-10 flex-1 items-center justify-center rounded border border-rule-ink text-paper transition-colors hover:border-copper-lt hover:text-copper-lt"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
