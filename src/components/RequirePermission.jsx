import { Link, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { roleLabel } from "../config/permissions";

// Shows the nested routes only if the signed-in admin's role has `permission`.
export default function RequirePermission({ permission, children }) {
  const { can, user } = useAuth();

  if (!can(permission)) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-gray-900">You don't have access to this page</h1>
        <p className="mt-1 text-sm text-gray-500">
          Your role ({roleLabel(user?.role)}) doesn't include this section. Ask a super admin if you need access.
        </p>
        <Link to="/" className="mt-5 inline-block text-sm font-medium text-brand-600 hover:underline">
          Go to dashboard
        </Link>
      </div>
    );
  }

  return children ?? <Outlet />;
}
