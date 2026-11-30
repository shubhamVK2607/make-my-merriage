// "Coming soon" column: three plain text rows with thin line icons.
import { Languages, LayoutTemplate, MessageCircle, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { comingSoonItems } from './footerLinks';

const icons: Record<(typeof comingSoonItems)[number], LucideIcon> = {
  hindi: Languages,
  templates: LayoutTemplate,
  whatsapp: MessageCircle,
};

export function ComingSoon({ titleClass }: { titleClass: string }) {
  const { t } = useTranslation();

  return (
    <div className="col-span-12 flex flex-col gap-3.5 desktop:col-span-3">
      <h2 className={titleClass}>{t('landing.footer.comingSoon.title')}</h2>
      <ul className="flex flex-col gap-2.5 text-sm text-white/60">
        {comingSoonItems.map((key) => {
          const Icon = icons[key];
          return (
            <li key={key} className="flex items-center gap-2">
              <Icon aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.5} />
              {t(`landing.footer.comingSoon.${key}`)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
