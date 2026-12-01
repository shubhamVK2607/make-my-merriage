// The sidebar menu in one place: address, text key and icon for each item (plan dashboard.md step 6).
import {
  BadgeCheck,
  Banknote,
  CalendarDays,
  CircleCheck,
  Handshake,
  Images,
  Layers,
  LayoutDashboard,
  Mail,
  Settings,
  Users,
  Video,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  /** Active only on exactly this address (the Dashboard, so it is not lit on every /app page). */
  end?: boolean;
}

export const mainNavItems: NavItem[] = [
  { to: '/app', labelKey: 'shell.nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/events', labelKey: 'shell.nav.events', icon: CalendarDays },
  { to: '/app/guests', labelKey: 'shell.nav.guests', icon: Users },
  { to: '/app/invitations', labelKey: 'shell.nav.invitations', icon: Mail },
  { to: '/app/card', labelKey: 'shell.nav.card', icon: Layers },
  { to: '/app/tasks', labelKey: 'shell.nav.tasks', icon: CircleCheck },
  { to: '/app/expenses', labelKey: 'shell.nav.expenses', icon: Banknote },
  { to: '/app/vendors', labelKey: 'shell.nav.vendors', icon: Handshake },
  { to: '/app/live', labelKey: 'shell.nav.live', icon: Video },
  { to: '/app/photos', labelKey: 'shell.nav.photos', icon: Images },
  { to: '/app/organizers', labelKey: 'shell.nav.organizers', icon: BadgeCheck },
];

export const settingsNavItem: NavItem = {
  to: '/app/settings',
  labelKey: 'shell.nav.settings',
  icon: Settings,
};
