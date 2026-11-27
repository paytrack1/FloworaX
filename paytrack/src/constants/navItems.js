// Single source of truth for bottom-nav items, shared by BottomNav.jsx and
// MoreMenu.jsx so the two can never drift out of sync (a module id must
// appear in exactly one of "core" or "more", never both, never neither).
import {
  Home, BarChart2, Calendar, TrendingDown, Users,
  FileText, MessageSquare, Settings, ClipboardCheck,
} from 'lucide-react';

// Every navigable church module, in priority order for picking the 4 "core"
// bottom-nav slots. 'home' is first and is always enabled, guaranteeing it's
// always a core slot. The remaining three slots are the jobs a church admin
// does most often: record giving, look up a member, see what's coming up.
export const NAV_ITEM_PRIORITY = [
  { id: 'home',           labelKey: null,             label: 'Home',     icon: Home },
  { id: 'sales',          labelKey: null,             label: 'Offerings', icon: BarChart2 },
  { id: 'customers',      labelKey: 'customerPlural', label: 'Members',  icon: Users },
  { id: 'attendance',     labelKey: null,             label: 'Attendance', icon: ClipboardCheck },
  { id: 'events',         labelKey: null,             label: 'Events',   icon: Calendar },
  { id: 'reports',        labelKey: null,             label: 'Reports',  icon: FileText },
  { id: 'communications', labelKey: null,             label: 'Messages', icon: MessageSquare },
  { id: 'expenses',       labelKey: null,             label: 'Expenses', icon: TrendingDown },
  { id: 'settings',       labelKey: null,             label: 'Settings', icon: Settings },
];

const CORE_SLOT_COUNT = 4;

/**
 * Splits enabled modules into up to 4 "core" bottom-nav items (highest
 * priority first, 'home' guaranteed included) and a "more" bucket containing
 * every other enabled module. Every enabled module lands in exactly one bucket.
 */
export function splitNavItems(enabledModules) {
  const enabledSet = new Set(enabledModules);
  const available = NAV_ITEM_PRIORITY.filter((item) => enabledSet.has(item.id));
  const core = available.slice(0, CORE_SLOT_COUNT);
  const more = available.slice(CORE_SLOT_COUNT);
  return { core, more };
}
