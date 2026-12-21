import api from "./api";

// Admins sign in with Google through Supabase Auth. The Supabase session's
// access token is exchanged here for our backend's admin JWT.
// POST /api/admin/auth/google { accessToken } → { success, token, user: { id, name, email, role, permissions } }
export const loginWithGoogle = async (accessToken) => {
  const { data } = await api.post("/admin/auth/google", { accessToken });
  return data;
};

// GET /api/admin/auth/me → { success, user: { id, name, email, avatarUrl, role, permissions } }
// Read from the database, so role changes show up without signing in again.
export const getMe = async () => {
  const { data } = await api.get("/admin/auth/me");
  return data.user;
};
