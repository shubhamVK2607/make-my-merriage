// "Suggestions:" and up to 3 free addresses from the server. Pressing one fills the field.
import { useTranslation } from 'react-i18next';

interface SuggestionChipsProps {
  suggestions: string[];
  onPick: (slug: string) => void;
}

export function SuggestionChips({ suggestions, onPick }: SuggestionChipsProps) {
  const { t } = useTranslation();
  if (suggestions.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
      <span className="mr-1 text-xs font-medium text-ink-secondary">
        {t('weddingSetup.address.suggestions')}
      </span>
      {suggestions.map((slug) => (
        <button
          key={slug}
          type="button"
          onClick={() => onPick(slug)}
          className="rounded-full border border-card-border bg-stone-frame px-3 py-1 font-mono text-xs text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy cursor-pointer hover:bg-stone-muted"
        >
          {slug}
        </button>
      ))}
    </div>
  );
}
