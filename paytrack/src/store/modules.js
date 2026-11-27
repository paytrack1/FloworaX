// FloworaX is a church management product. There is exactly ONE product
// surface: the church workspace. There are no business-type variants, so
// this file no longer branches by vertical — every account gets the same
// church modules.
//
// The module ids map to tabs in App.jsx. Keep this list in sync with the
// switch statement there and with src/constants/navItems.js.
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

// Kept for backwards compatibility with older call sites. The argument is
// intentionally ignored: a church workspace always gets the same modules.
export const getModulesForBusinessType = () => CHURCH_MODULES;

// Nothing is feature-flagged at launch any more — events and communications
// are core to the church workflow, so they are always on.
export const LAUNCH_HIDDEN_MODULES = [];

// The single source of truth for what a church account can open.
export const getEnabledModules = () => CHURCH_MODULES;
