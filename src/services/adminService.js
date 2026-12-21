import api from "./api";

// Backend: src/routes/adminUserRoutes.js (SUPER_ADMIN only, permission "admins:manage")
//   Admin: { id, name, email, avatarUrl, role, createdAt, hasSignedIn, permissions }

// GET /api/admin/admins → { success, data: Admin[] }
export const getAdmins = async () => {
  const { data } = await api.get("/admin/admins");
  return data.data ?? [];
};

// POST /api/admin/admins { email, role, name? } → { success, message, data: Admin }
// 409 if the email is already an admin. An existing customer account becomes an admin account.
export const addAdmin = async (admin) => {
  const { data } = await api.post("/admin/admins", admin);
  return data;
};

// PATCH /api/admin/admins/:id { role } → { success, message, data: Admin }
export const updateAdminRole = async (id, role) => {
  const { data } = await api.patch(`/admin/admins/${id}`, { role });
  return data;
};

// DELETE /api/admin/admins/:id → { success, message }
// Removes admin access; the account is kept as a customer account.
export const removeAdmin = async (id) => {
  const { data } = await api.delete(`/admin/admins/${id}`);
  return data;
};
