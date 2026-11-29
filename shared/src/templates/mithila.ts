// The Mithila starter template: 11 suggested events (PRD section 10, database document 10.1).
// Applying it creates one event per entry with the wedding date, a 10:00 start time and needsDetails: true.
// "usuallyHeldAt" is only a hint shown while editing, never a stored rule.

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
    key: 'mithila.sagun',
    name: 'Sagun',
    description: 'Gifts and blessings sent to the groom’s family to fix the match',
    usuallyHeldAt: 'groom',
  },
  {
    key: 'mithila.tilak',
    name: 'Tilak',
    description: 'The bride’s family visits to formally accept the groom',
    usuallyHeldAt: 'groom',
  },
  {
    key: 'mithila.haldi',
    name: 'Haldi',
    description: 'Turmeric ceremony before the wedding',
    usuallyHeldAt: 'both',
  },
  {
    key: 'mithila.mehndi',
    name: 'Mehndi',
    description: 'Henna application and celebration',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.matkor',
    name: 'Matkor',
    description: 'Pre-wedding ritual to invite the family deities and elders',
    usuallyHeldAt: 'both',
  },
  {
    key: 'mithila.baraatDwarPuja',
    name: 'Baraat and Dwar Puja',
    description: 'The groom’s procession arrives and is welcomed',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.varmala',
    name: 'Varmala (Jaimala)',
    description: 'Exchange of garlands',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.vivah',
    name: 'Vivah (Pheras)',
    description: 'Main wedding rituals, including Sindoor Daan',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.kohbar',
    name: 'Kohbar',
    description: 'Post-wedding ritual in the traditional Kohbar room',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.vidai',
    name: 'Vidai',
    description: 'Farewell of the bride',
    usuallyHeldAt: 'bride',
  },
  {
    key: 'mithila.reception',
    name: 'Reception',
    description: 'Celebration for relatives and friends',
    usuallyHeldAt: 'groom',
  },
];
