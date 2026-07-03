export const USER_ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  PATIENT: 'patient',
  STAFF: 'staff',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export type NavItem = {
  href: string;
  label: string;
  showCartCount?: boolean;
};

export function getDashboardPath(role: string | undefined): string {
  switch (role) {
    case USER_ROLES.ADMIN:
    case USER_ROLES.STAFF:
      return '/admin/dashboard';
    case USER_ROLES.DOCTOR:
      return '/doctor/dashboard';
    case USER_ROLES.PATIENT:
      return '/patient/dashboard';
    default:
      return '/';
  }
}

export function isRoleAllowed(role: string | undefined, allowedRoles: string[]): boolean {
  if (!role) {
    return false;
  }
  return allowedRoles.includes(role);
}

export function getNavItems(role: string | undefined): NavItem[] {
  switch (role) {
    case USER_ROLES.ADMIN:
    case USER_ROLES.STAFF:
      return [
        { href: '/admin/dashboard', label: 'Dashboard' },
        { href: '/admin/products', label: 'Products' },
        { href: '/admin/orders', label: 'Orders' },
        { href: '/admin/users', label: 'Users' },
        { href: '/profile', label: 'Profile' },
      ];
    case USER_ROLES.DOCTOR:
      return [
        { href: '/doctor/dashboard', label: 'Dashboard' },
        { href: '/doctor/appointments', label: 'Appointments' },
        { href: '/doctor/availability', label: 'Availability' },
        { href: '/doctor/profile', label: 'Profile' },
        { href: '/profile', label: 'Account' },
      ];
    case USER_ROLES.PATIENT:
      return [
        { href: '/patient/dashboard', label: 'Dashboard' },
        { href: '/appointments', label: 'Appointments' },
        { href: '/shop', label: 'Shop' },
        { href: '/orders', label: 'Orders' },
        { href: '/cart', label: 'Cart', showCartCount: true },
        { href: '/profile', label: 'Profile' },
      ];
    default:
      return [
        { href: '/shop', label: 'Shop' },
        { href: '/login', label: 'Login' },
      ];
  }
}

export function getPostLoginRedirect(role: string | undefined, requestedPath: string): string {
  if (requestedPath && requestedPath !== '/') {
    return requestedPath;
  }
  return getDashboardPath(role);
}
