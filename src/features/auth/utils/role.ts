const ADMIN_ROLES = new Set(['admin', 'super_admin', 'superadmin', 'super admin', 'administrator']);

export function isAdminRole(role?: string): boolean {
  return Boolean(role && ADMIN_ROLES.has(role.trim().toLowerCase()));
}
