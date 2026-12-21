import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, Package, ShieldCheck, ShoppingBag } from "lucide-react";
import Logo from "../components/Logo";
import { supabase } from "../config/supabase";
import { useAuth } from "../hooks/useAuth";

const features = [
  { icon: Package, text: "Manage products, categories and inventory" },
  { icon: ShoppingBag, text: "Track and fulfil customer orders" },
  { icon: BarChart3, text: "See sales and store performance at a glance" },
];

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.58-5.15 3.58-8.81Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l3.99-3.1Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.59 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l3.99 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
    </svg>
  );
}

export default function Login() {
  const { googleLogin, completeGoogleLogin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  // "redirecting" = leaving for Google, "finishing" = back from Google, signing in to the backend.
  const [status, setStatus] = useState(supabase ? "finishing" : "idle");
  const finishing = useRef(false);

  const from = location.state?.from?.pathname || "/";

  // Back from Google: exchange the Supabase session for an admin session.
  useEffect(() => {
    if (finishing.current) return; // StrictMode runs effects twice
    finishing.current = true;
    completeGoogleLogin()
      .then((returnTo) => {
        if (returnTo) navigate(returnTo, { replace: true });
        else setStatus("idle");
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message || "Google sign-in failed. Please try again.");
        setStatus("idle");
      })
      .finally(() => {
        // Drop ?code= / #access_token= / errors from the address bar.
        if (window.location.search || window.location.hash) window.history.replaceState({}, "", "/login");
      });
  }, [completeGoogleLogin, navigate]);

  if (isAuthenticated && status === "idle") {
    return <Navigate to={from} replace />;
  }

  const handleGoogle = async () => {
    setError("");
    setStatus("redirecting");
    try {
      await googleLogin(from);
    } catch (err) {
      setError(err.message || "Couldn't start Google sign-in.");
      setStatus("idle");
    }
  };

  const busy = status !== "idle";

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Brand panel (hidden on small screens) */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-800 p-12 text-white lg:flex">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-[#5B2F7E]/40 blur-3xl" />

        <div className="relative">
          <Logo size={32} light badge="Admin" />
        </div>

        <div className="relative">
          <h2 className="text-5xl leading-[1.05] font-semibold tracking-tight">
            Run your store
            <br />
            from <span className="text-brand-400">one place.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/80">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">
          © {new Date().getFullYear()} DealDuniya · Best deals. Whole world.
        </p>
      </aside>

      {/* Sign-in panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo size={30} badge="Admin" />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Welcome back</h1>
          <p className="mt-2 text-gray-500">Sign in with the Google account your admin access was set up for.</p>

          <div className="mt-8 space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {supabase ? (
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-60"
              >
                {busy ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                ) : (
                  <GoogleIcon />
                )}
                {status === "finishing" ? "Signing in…" : status === "redirecting" ? "Redirecting to Google…" : "Continue with Google"}
              </button>
            ) : (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-center text-sm text-amber-800">
                Google sign-in isn't configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
              </p>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-700">{error}</p>
            )}
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-400">
            <ShieldCheck className="h-4 w-4" />
            Access is restricted to authorised administrators.
          </p>
        </div>
      </main>
    </div>
  );
}
