// "Scan to share your photos" card. The QR picture is decorative only; it does not scan.
import { useTranslation } from 'react-i18next';

export function QrCard() {
  const { t } = useTranslation();

  return (
    <div className="relative z-40 mt-6 flex w-full max-w-[420px] items-center gap-4 rounded-2xl border border-card-border bg-white p-5 shadow-lg tablet:gap-5">
      <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-card-border bg-white p-1.5 shadow-2xs tablet:size-[104px]">
        <QrPattern />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        <span className="text-[12px] font-semibold tracking-wider text-burgundy uppercase">
          {t('landing.photos.qr.label')}
        </span>
        <span className="font-display text-[26px] leading-tight font-medium text-ink">
          {t('landing.photos.qr.couple')}
        </span>
        <span className="text-[14px] text-ink-secondary">{t('landing.photos.qr.note')}</span>
        <span className="mt-1 inline-flex items-center gap-1.5 self-start rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal">
          <span className="size-1.5 rounded-full bg-teal" />
          {t('landing.photos.qr.status')}
        </span>
      </div>
    </div>
  );
}

/** Blocks arranged to look like a QR code (copied from the design). */
function QrPattern() {
  const blocks = [
    [36, 4, 6, 12],
    [48, 10, 12, 6],
    [58, 20, 6, 16],
    [4, 36, 12, 6],
    [22, 42, 8, 8],
    [38, 38, 14, 6],
    [40, 48, 8, 14],
    [54, 44, 12, 6],
    [72, 38, 8, 16],
    [86, 44, 10, 6],
    [36, 72, 8, 8],
    [50, 68, 6, 18],
    [64, 72, 14, 6],
    [84, 68, 10, 8],
    [64, 84, 8, 12],
    [80, 84, 14, 12],
  ] as const;

  return (
    <svg
      aria-hidden="true"
      className="h-full w-full text-ink"
      viewBox="0 0 100 100"
      fill="currentColor"
    >
      {/* The three corner squares */}
      <path d="M0,0 h30 v30 h-30 z M6,6 v18 h18 v-18 z M10,10 h10 v10 h-10 z" />
      <path d="M70,0 h30 v30 h-30 z M76,6 v18 h18 v-18 z M80,10 h10 v10 h-10 z" />
      <path d="M0,70 h30 v30 h-30 z M6,76 v18 h18 v-18 z M10,80 h10 v10 h-10 z" />
      {blocks.map(([x, y, width, height]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} />
      ))}
    </svg>
  );
}
