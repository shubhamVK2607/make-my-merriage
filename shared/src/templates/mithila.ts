// The Mithila starter template: 5 suggested events, each one joining the steps a family plans together
// (docs/decisions.md, "Events grid": this replaces the 11 separate events of PRD section 10).
// Applying it creates one event per entry with the wedding date, a 10:00 start time and needsDetails: true.
// The schedule starts empty. "usuallyHeldAt" is only a hint shown while editing, never a stored rule.

export type UsuallyHeldAt = 'bride' | 'groom' | 'both';

export interface TemplateEvent {
  key: string;
  name: string;
  description: string;
  usuallyHeldAt: UsuallyHeldAt;
}

export const TEMPLATE_START_TIME = '10:00';

export const MITHILA_TEMPLATE: readonly TemplateEvent[] = [
  {
    key: 'mithila.v2.sagunTilak',
    name: 'Sagun and Tilak',
    description:
      'Gifts and blessings sent to the groom’s family, and the bride’s family formally accepting the groom',
    usuallyHeldAt: 'groom',
  },
  {
    key: 'mithila.v2.matkor',
    name: 'Matkor',
    description: 'Pre-wedding ritual to invite the family deities and elders',
    usuallyHeldAt: 'both',
  },
  {
    key: 'mithila.v2.haldiMehndi',
    name: 'Haldi and Mehndi',
    description: 'Turmeric ceremony and henna application before the wedding',
    usuallyHeldAt: 'both',
  },
  {
    key: 'mithila.v2.weddingDay',
    name: 'Wedding day',
    description:
      'Baraat and Dwar Puja, Varmala (Jaimala), Vivah (Pheras) with Sindoor Daan, Kohbar and Vidai',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.v2.reception',
    name: 'Reception',
    description: 'Celebration for relatives and friends',
    usuallyHeldAt: 'groom',
  },
];

/**
 * The first version of the template had 11 separate events. Weddings that already have them keep their old
 * keys, so the edit panel still needs the old hints.
 */
const FIRST_VERSION_HELD_AT: Readonly<Record<string, UsuallyHeldAt>> = {
  'mithila.sagun': 'groom',
  'mithila.tilak': 'groom',
  'mithila.haldi': 'both',
  'mithila.mehndi': 'bride',
  'mithila.matkor': 'both',
  'mithila.baraatDwarPuja': 'bride',
  'mithila.varmala': 'bride',
  'mithila.vivah': 'bride',
  'mithila.kohbar': 'bride',
  'mithila.vidai': 'bride',
  'mithila.reception': 'groom',
};

/** The "usually held at" hint for a template key, from this template or the first version. */
export function usuallyHeldAtFor(templateKey: string): UsuallyHeldAt | undefined {
  return (
    MITHILA_TEMPLATE.find((entry) => entry.key === templateKey)?.usuallyHeldAt ??
    FIRST_VERSION_HELD_AT[templateKey]
  );
}
