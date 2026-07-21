import { getRolePermissions } from './authUtils';

describe('getRolePermissions', () => {
  it('permite al usuario agregar productos y realizar pedidos', () => {
    const permissions = getRolePermissions('user');

    expect(permissions.canManageProducts).toBe(false);
    expect(permissions.canPlaceOrders).toBe(true);
    expect(permissions.canAccessCart).toBe(true);
  });

  it('permite al administrador gestionar productos', () => {
    const permissions = getRolePermissions('admin');

    expect(permissions.canManageProducts).toBe(true);
    expect(permissions.canPlaceOrders).toBe(true);
    expect(permissions.canAccessCart).toBe(true);
  });
});
