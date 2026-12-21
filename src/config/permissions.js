// Mirrors src/config/permissions.js in the backend. The backend sends each
// admin's permissions at sign-in and from GET /admin/auth/me; the UI uses them
// only to hide pages and buttons. The backend still checks every request.

export const ADMIN_ROLES = ["SUPER_ADMIN", "PRODUCT_MANAGER", "ORDER_MANAGER", "SUPPORT"];

export const ROLE_INFO = {
  SUPER_ADMIN: { label: "Super admin", description: "Full access, including managing admins" },
  PRODUCT_MANAGER: { label: "Product manager", description: "Products, categories, inventory and imports" },
  ORDER_MANAGER: { label: "Order manager", description: "Orders (view and update) and customers" },
  SUPPORT: { label: "Support", description: "View orders and customers (read-only)" },
};

export const roleLabel = (role) => ROLE_INFO[role]?.label ?? role;

export const isAdminRole = (role) => ADMIN_ROLES.includes(role);
