export function getRolePermissions(role) {
  const normalizedRole = String(role || '').toLowerCase();

  return {
    canAccessCart: normalizedRole === 'user' || normalizedRole === 'admin',
    canPlaceOrders: normalizedRole === 'user' || normalizedRole === 'admin',
    canManageProducts: normalizedRole === 'admin',
  };
}
