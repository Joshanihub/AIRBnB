export const ROLES = ['CLIENT', 'HOST', 'SUPER_ADMIN', 'GATEKEEPER', 'ADMIN', 'STAFF'] as const;
export type Role = (typeof ROLES)[number];

export const Role = {
  CLIENT: 'CLIENT',
  HOST: 'HOST',
  SUPER_ADMIN: 'SUPER_ADMIN',
  GATEKEEPER: 'GATEKEEPER',
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
} as const satisfies Record<string, Role>;

export const PERMISSIONS = [
  'listings_create',
  'listings_update',
  'listings_delete',
  'listings_publish',
  'listings_view_any',
  'bookings_create',
  'bookings_update',
  'bookings_cancel',
  'bookings_view_any',
  'users_assign_role',
  'users_impersonate',
  'users_view_any',
  'users_reset_password',
  'users_manage',
  'payments_process',
  'payments_view_any',
  'subscriptions_manage',
  'analytics_view',
  'system_configure',
  'audit_view',
  'messages_moderate',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const normalizeRole = (value: unknown): Role => {
  if (typeof value !== 'string') return Role.CLIENT;
  const upper = value.toUpperCase();
  return (ROLES as readonly string[]).includes(upper) ? (upper as Role) : Role.CLIENT;
};

