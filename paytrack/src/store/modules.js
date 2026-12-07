// FloworaX is a church management product. There is exactly ONE product
// surface: the church workspace. There are no business-type variants, so
// this file no longer branches by vertical - every account gets the same
// church modules, filtered by what the signed-in person is allowed to see.
//
// The module ids map to tabs in App.jsx. Keep this list in sync with the
// switch statement there and with src/constants/navItems.js.
import { can } from '../utils/permissions';

export const CHURCH_MODULES = [
  'home',           // dashboard
  'sales',          // offerings / giving records
  'customers',      // members
  'attendance',     // weekly service attendance
  'events',         // services & church events
  'communications', // SMS / WhatsApp to members
  'reports',        // giving & attendance reporting
  'expenses',       // church expenses
  'settings',       // church profile & billing
];

// Which permission unlocks each module. `home` is always available.
const MODULE_PERMISSIONS = {
  home: null,
  sales: 'sales:read',
  customers: 'members:read',
  attendance: 'attendance:read',
  events: 'events:read',
  communications: 'communications:read',
  reports: 'reports:read',
  expenses: 'expenses:read',
  settings: 'settings:read',
};

// Kept for backwards compatibility with older call sites. The argument is
// intentionally ignored: a church workspace always gets the same modules.
export const getModulesForBusinessType = () => CHURCH_MODULES;

// Nothing is feature-flagged at launch any more - events and communications
// are core to the church workflow, so they are always on.
export const LAUNCH_HIDDEN_MODULES = [];

// The single source of truth for what the signed-in person can open.
// A pastor (staff without sales:read) never sees offerings, expenses,
// financial reports or settings.
export const getEnabledModules = (user) => {
  if (!user) return CHURCH_MODULES;
  return CHURCH_MODULES.filter((id) => {
    const permission = MODULE_PERMISSIONS[id];
    return !permission || can(user, permission);
  });
};
