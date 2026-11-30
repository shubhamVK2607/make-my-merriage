// "Before" card: a tidy pile of a family chat, a notebook, a spreadsheet and a sticky note.
// The pieces sit on a small grid (slightly tilted) so they never cover each other's text.
import { Clock, Sheet } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const piece = 'rounded-xl border border-card-border p-3 shadow-md';

export function BeforeCard() {
  const { t } = useTranslation();

  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-card-border bg-stone-muted p-6 transition-shadow duration-300 hover:shadow-sm">
      <h3 className="text-xs font-semibold tracking-wider text-ink-secondary uppercase">
        {t('landing.compare.before.label')}
      </h3>

      <div className="grid grid-cols-2 gap-3 py-2">
        <ChatPiece />
        <NotebookPiece />
        <StickyNote />
        <SheetPiece />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-card-border pt-2 text-xs text-ink-secondary">
        <span className="flex items-center gap-1.5">
          <Clock aria-hidden="true" className="size-4" />
          {t('landing.compare.before.footer')}
        </span>
        <span className="shrink-0 rounded-full bg-card-border px-2.5 py-1 text-[11px] font-medium">
          {t('landing.compare.before.pill')}
        </span>
      </div>
    </div>
  );
}

/** The busy family chat group. */
function ChatPiece() {
  const { t } = useTranslation();
  const k = 'landing.compare.before.chat';
  return (
    <div className={`${piece} col-span-2 -rotate-1 bg-white/95`}>
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-stone-frame pb-1.5">
        <span className="truncate text-[11px] font-semibold text-ink">{t(`${k}.title`)}</span>
        <span className="shrink-0 text-[9px] text-ink-secondary">{t(`${k}.time`)}</span>
      </div>
      <div className="flex flex-col gap-1 text-[11px]">
        <p className="max-w-[88%] self-start rounded-lg rounded-tl-none bg-stone-frame p-1.5 text-ink">
          {t(`${k}.message1`)}
        </p>
        <p className="max-w-[85%] self-start rounded-lg rounded-tl-none bg-stone-frame p-1.5 text-ink-secondary">
          {t(`${k}.message2`)}
        </p>
      </div>
    </div>
  );
}

/** The paper diary with half-crossed-out notes. */
function NotebookPiece() {
  const { t } = useTranslation();
  const k = 'landing.compare.before.notebook';
  const line = 'border-b border-card-border pb-1';
  return (
    <div className={`${piece} rotate-2 bg-stone`}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-wider text-ink-secondary uppercase">
          {t(`${k}.title`)}
        </span>
        <span className="size-1.5 shrink-0 rounded-full bg-error/70" />
      </div>
      <ul className="flex flex-col gap-1.5 font-mono text-[11px] text-ink-secondary">
        <li className={line}>• {t(`${k}.line1`)}</li>
        <li className={`${line} text-ink-secondary/60 line-through`}>• {t(`${k}.line2`)}</li>
        <li className="pb-0.5">• {t(`${k}.line3`)}</li>
      </ul>
    </div>
  );
}

/** A handwritten reminder with a strip of tape on top. */
function StickyNote() {
  const { t } = useTranslation();
  return (
    <div className="flex -rotate-3 flex-col justify-center rounded border border-card-border bg-stone-frame p-3 shadow-sm">
      <div className="mx-auto mb-2 h-1.5 w-5 rounded-xs bg-silver/80" />
      <p className="font-display text-[13px] leading-snug tracking-tight text-burgundy italic">
        {t('landing.compare.before.sticky')}
      </p>
    </div>
  );
}

/** The "FINAL v7" guest spreadsheet with unknown answers. */
function SheetPiece() {
  const { t } = useTranslation();
  const k = 'landing.compare.before.sheet';
  const head = 'rounded bg-stone-muted p-1 font-semibold text-ink';
  const cell = 'truncate rounded bg-stone p-1 text-ink-secondary';
  return (
    <div className={`${piece} col-span-2 rotate-1 bg-white shadow-lg`}>
      <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-ink">
        <Sheet aria-hidden="true" className="size-3.5 shrink-0 text-teal" />
        <span className="truncate">{t(`${k}.title`)}</span>
      </div>
      <div className="grid grid-cols-3 gap-1 text-center font-mono text-[9px]">
        <span className={head}>{t(`${k}.name`)}</span>
        <span className={head}>{t(`${k}.haldi`)}</span>
        <span className={head}>{t(`${k}.count`)}</span>
        <span className={cell}>{t(`${k}.row1.name`)}</span>
        <span className="rounded bg-stone-frame p-1 font-medium text-burgundy">
          {t(`${k}.row1.haldi`)}
        </span>
        <span className={cell}>{t(`${k}.row1.count`)}</span>
        <span className={cell}>{t(`${k}.row2.name`)}</span>
        <span className={cell}>{t(`${k}.row2.haldi`)}</span>
        <span className={cell}>{t(`${k}.row2.count`)}</span>
      </div>
    </div>
  );
}
