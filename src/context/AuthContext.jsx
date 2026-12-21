import { createContext, useCallback, useEffect, useState } from "react";
import { supabase } from "../config/supabase";
import { isAdminRole } from "../config/permissions";
import { getMe, loginWithGoogle } from "../services/authService";
import { TOKEN_KEY, USER_KEY } from "../services/api";

export const AuthContext = createContext(null);

// Sign-in: Google through Supabase Auth (redirect) -> Supabase access token ->
// POST /admin/auth/google -> our backend's admin JWT, kept in localStorage.
// The Supabase session is only needed for that exchange, so it is dropped afterwards.
// The user object (role + permissions) is for the UI only: the backend checks
// the token and the admin's current role on every request.

// Where to go after the Google redirect brings the admin back to /login.
const RETURN_TO_KEY = "adminLoginReturnTo";

// Reads the `exp` claim from the JWT so expired sessions aren't restored.
function isTokenValid(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function loadSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const storedUser = localStorage.getItem(USER_KEY);

  if (token && storedUser && isTokenValid(token)) {
    try {
      return { token, user: JSON.parse(storedUser) };
    } catch {
      // fall through to clear a corrupted session
    }
  }

  clearSession();
  return { token: null, user: null };
}

// Supabase reports OAuth failures (e.g. the admin cancelled) in the redirect URL.
function readOAuthError() {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  return params.get("error_description") || hash.get("error_description") || "";
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const saveUser = useCallback((token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSession({ token, user });
  }, []);

  const logout = useCallback(() => {
    supabase?.auth.signOut({ scope: "local" });
    clearSession();
    setSession({ token: null, user: null });
  }, []);

  // Refresh role and permissions from the backend, so a SUPER_ADMIN's changes
  // (or removal) apply without the admin signing in again.
  const token = session.token;
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getMe()
      .then((user) => {
        if (!cancelled && user) saveUser(token, user);
      })
      .catch((err) => {
        // 401 is handled by the api interceptor; 403 means admin access was removed.
        if (!cancelled && err.response?.status === 403) logout();
      });
    return () => {
      cancelled = true;
    };
  }, [token, saveUser, logout]);

  // Step 1: send the admin to Google. The page leaves; it comes back to /login.
  const googleLogin = async (returnTo = "/") => {
    if (!supabase) throw new Error("Google sign-in isn't configured.");
    sessionStorage.setItem(RETURN_TO_KEY, returnTo);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (error) throw new Error(error.message);
  };

  // Step 2, on /login after the redirect: exchange the Supabase session for our JWT.
  // Resolves to the path to go to, or null when there is no Google sign-in to finish.
  const completeGoogleLogin = useCallback(async () => {
    if (!supabase) return null;

    const oauthError = readOAuthError();
    if (oauthError) throw new Error(oauthError);

    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(error.message);
    if (!data.session) return null;

    try {
      const result = await loginWithGoogle(data.session.access_token);
      saveUser(result.token, result.user);
      const returnTo = sessionStorage.getItem(RETURN_TO_KEY) || "/";
      sessionStorage.removeItem(RETURN_TO_KEY);
      return returnTo;
    } finally {
      // Success or not (e.g. not an admin), don't leave a Supabase session behind.
      await supabase.auth.signOut({ scope: "local" });
    }
  }, [saveUser]);

  const user = session.user;
  const permissions = user?.permissions ?? [];
  const can = useCallback((permission) => permissions.includes(permission), [permissions]);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token) && isAdminRole(user?.role),
    can,
    googleLogin,
    completeGoogleLogin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
