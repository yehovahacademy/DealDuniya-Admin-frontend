import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, Search, UserMinus, X } from "lucide-react";
import DataTable from "../components/DataTable";
import { useAuth } from "../hooks/useAuth";
import { ADMIN_ROLES, ROLE_INFO, roleLabel } from "../config/permissions";
import { addAdmin, getAdmins, removeAdmin, updateAdminRole } from "../services/adminService";
import { formatDate, getErrorMessage } from "../utils/format";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none";

function Modal({ onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function Avatar({ admin }) {
  const [broken, setBroken] = useState(false);
  const initials = (admin.name || admin.email || "?")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (admin.avatarUrl && !broken) {
    return (
      <img
        src={admin.avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="h-9 w-9 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600">
      {initials}
    </span>
  );
}

function AddAdminDialog({ onClose, onAdded }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("SUPPORT");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const data = await addAdmin({ email: email.trim(), role, ...(name.trim() && { name: name.trim() }) });
      onAdded(data);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't add the admin."));
      setSaving(false);
    }
  };

  return (
    <Modal onClose={saving ? undefined : onClose}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between">
          <h2 className="text-base font-semibold text-gray-900">Add admin</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-gray-400 hover:bg-gray-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          They sign in with Google using this email. If it already has a customer account, that account becomes an admin
          account and can no longer sign in to the store.
        </p>

        <label className="mt-5 block">
          <span className="text-sm font-medium text-gray-700">Google account email</span>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@gmail.com"
            className={inputClass}
          />
        </label>

        <label className="mt-4 block">
          <span className="text-sm font-medium text-gray-700">
            Name <span className="font-normal text-gray-400">(optional)</span>
          </span>
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </label>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-gray-700">Role</legend>
          <div className="mt-1.5 space-y-2">
            {ADMIN_ROLES.map((r) => (
              <label
                key={r}
                className={`flex cursor-pointer gap-3 rounded-lg border px-3 py-2 ${
                  role === r ? "border-brand-500 bg-brand-50/50" : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  onChange={() => setRole(r)}
                  className="mt-0.5 accent-brand-600"
                />
                <span>
                  <span className="block text-sm font-medium text-gray-900">{ROLE_INFO[r].label}</span>
                  <span className="block text-xs text-gray-500">{ROLE_INFO[r].description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
            {saving ? "Adding…" : "Add admin"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function RemoveAdminDialog({ admin, onClose, onRemoved }) {
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");

  const handleRemove = async () => {
    setRemoving(true);
    setError("");
    try {
      const data = await removeAdmin(admin.id);
      onRemoved(data);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't remove admin access."));
      setRemoving(false);
    }
  };

  return (
    <Modal onClose={removing ? undefined : onClose}>
      <div className="flex gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900">Remove admin access?</h2>
          <p className="mt-1 text-sm text-gray-500">
            {admin.name || admin.email} will lose access to the admin panel straight away. Their account is kept as a
            customer account.
          </p>
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          disabled={removing}
          className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={handleRemove}
          disabled={removing}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {removing && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {removing ? "Removing…" : "Remove access"}
        </button>
      </div>
    </Modal>
  );
}

export default function Admins() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [banner, setBanner] = useState(null); // { type: "success" | "error", text }
  const [dialog, setDialog] = useState(null); // { type: "add" } or { type: "remove", admin }
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    getAdmins()
      .then(setAdmins)
      .catch((err) => setError(getErrorMessage(err, "Couldn't load admins.")))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return admins;
    return admins.filter(
      (a) =>
        a.name?.toLowerCase().includes(term) ||
        a.email?.toLowerCase().includes(term) ||
        roleLabel(a.role).toLowerCase().includes(term)
    );
  }, [admins, search]);

  const handleRoleChange = async (admin, role) => {
    setSavingId(admin.id);
    setBanner(null);
    try {
      const data = await updateAdminRole(admin.id, role);
      setAdmins((prev) => prev.map((a) => (a.id === admin.id ? { ...a, ...data.data } : a)));
      setBanner({ type: "success", text: `${admin.name || admin.email} is now ${roleLabel(role)}.` });
    } catch (err) {
      setBanner({ type: "error", text: getErrorMessage(err, "Couldn't update the role.") });
    } finally {
      setSavingId(null);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Admin",
      render: (a) => (
        <div className="flex items-center gap-3">
          <Avatar admin={a} />
          <div>
            <p className="font-medium text-gray-900">
              {a.name || "—"}
              {a.id === user?.id && <span className="ml-2 text-xs font-normal text-gray-400">(you)</span>}
            </p>
            <p className="text-xs text-gray-500">{a.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (a) =>
        a.id === user?.id ? (
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">{roleLabel(a.role)}</span>
        ) : (
          <select
            value={a.role}
            disabled={savingId === a.id}
            onChange={(e) => handleRoleChange(a, e.target.value)}
            aria-label={`Role for ${a.email}`}
            className="rounded-lg border border-gray-300 py-1.5 pr-8 pl-3 text-sm focus:border-brand-500 focus:outline-none disabled:opacity-50"
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>
                {roleLabel(r)}
              </option>
            ))}
          </select>
        ),
    },
    {
      key: "hasSignedIn",
      header: "Status",
      render: (a) =>
        a.hasSignedIn ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Not signed in yet
          </span>
        ),
    },
    {
      key: "createdAt",
      header: "Added",
      render: (a) => <span className="text-gray-500">{formatDate(a.createdAt)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      render: (a) =>
        a.id !== user?.id && (
          <button
            onClick={() => setDialog({ type: "remove", admin: a })}
            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={`Remove ${a.email}`}
            title="Remove admin access"
          >
            <UserMinus className="h-4 w-4" />
          </button>
        ),
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Admins</h1>
          <p className="mt-1 text-sm text-gray-500">Choose who can sign in to the admin panel and what they can do.</p>
        </div>
        <button
          onClick={() => setDialog({ type: "add" })}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Add admin
        </button>
      </div>

      {banner && (
        <div
          className={`mt-6 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            banner.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span className="flex-1">{banner.text}</span>
          <button onClick={() => setBanner(null)} aria-label="Dismiss" className="rounded p-0.5 hover:bg-black/5">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or role"
              className="w-full rounded-lg border border-gray-300 py-2 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>
          {!loading && !error && (
            <p className="hidden text-sm text-gray-500 sm:block">
              {filtered.length} of {admins.length} admins
            </p>
          )}
        </div>

        {error ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <p className="mt-1 text-xs text-gray-400">
              Check that the backend is running and GET /api/admin/admins is mounted.
            </p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            loading={loading}
            emptyMessage={search ? "No admins match your search." : "No admins yet."}
          />
        )}
      </div>

      {dialog?.type === "add" && (
        <AddAdminDialog
          onClose={() => setDialog(null)}
          onAdded={(data) => {
            setAdmins((prev) => [...prev, data.data]);
            setBanner({ type: "success", text: data.message || "Admin added." });
            setDialog(null);
          }}
        />
      )}
      {dialog?.type === "remove" && (
        <RemoveAdminDialog
          admin={dialog.admin}
          onClose={() => setDialog(null)}
          onRemoved={(data) => {
            setAdmins((prev) => prev.filter((a) => a.id !== dialog.admin.id));
            setBanner({ type: "success", text: data.message || "Admin access removed." });
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}
