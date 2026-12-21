import { NavLink } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../hooks/useAuth";
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, permission: "dashboard:read" },
  // Products also stays highlighted on /products/new, /:id/edit and /import.
  { to: "/products", label: "Products", icon: Package, permission: "products:read" },
  { to: "/categories", label: "Categories", icon: FolderTree, permission: "categories:read" },
  { to: "/orders", label: "Orders", icon: ShoppingCart, permission: "orders:read" },
  { to: "/customers", label: "Customers", icon: Users, permission: "customers:read" },
  { to: "/inventory", label: "Inventory", icon: Boxes, permission: "products:read" },
  { to: "/admins", label: "Admins", icon: ShieldCheck, permission: "admins:manage" },
];

export default function Sidebar({ open, onClose }) {
  const { can } = useAuth();

  return (
    <>
      {/* Backdrop on mobile */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-800 text-white/70 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Logo size={26} light badge="Admin" />
          <button onClick={onClose} className="rounded-full p-1 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.filter((item) => can(item.permission)).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-600 text-white" : "hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
