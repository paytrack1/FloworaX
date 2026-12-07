// Mirrors paytrack-lite-backend/src/utils/permissions.js. The backend is the
// source of truth; this copy only decides what the UI shows.
export const PASTOR_PERMISSIONS = [
  'members:read',
  'members:write',
  'attendance:read',
  'attendance:write',
  'events:read',
  'events:write',
  'communications:read',
  'communications:write',
];

export const MANAGER_PERMISSIONS = [
  ...PASTOR_PERMISSIONS,
  'sales:read',
  'sales:write',
  'expenses:read',
  'expenses:write',
  'reports:read',
];

export const ROLE_PERMISSIONS = {
  pastor: PASTOR_PERMISSIONS,
  manager: MANAGER_PERMISSIONS,
  staff: [],
};

export const ROLE_LABELS = {
  pastor: 'Pastor',
  manager: 'Manager',
  staff: 'Staff',
};

export const can = (user, permission) => {
  if (!user) return false;
  if (!user.isStaff) return true; // church owner
  const explicit = Array.isArray(user.permissions) ? user.permissions : [];
  if (explicit.includes('*')) return true;
  if (explicit.length > 0) return explicit.includes(permission);
  return (ROLE_PERMISSIONS[user.role] || []).includes(permission);
};

export const isMinistryUser = (user) => Boolean(user?.isStaff) && !can(user, 'sales:read');
