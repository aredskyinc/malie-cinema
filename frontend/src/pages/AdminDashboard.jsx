import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Shield, Users, Mail, Calendar, Loader2, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "../lib/authApi";
import { useAuth } from "../lib/AuthContext";
import { BRAND } from "../data/content";
import { useNavigate } from "react-router-dom";

const ROLE_LABEL = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

const roleColor = (r) =>
  r === "super_admin"
    ? "text-[color:var(--gold)] border-[color:var(--gold)]/40"
    : r === "admin"
    ? "text-amber-200 border-amber-200/30"
    : "text-white/70 border-white/15";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("bookings");

  // Pending-approval screen for inactive editors (shouldn't ever hit here since get_current_user blocks, but guard anyway)
  if (!user) return null;

  const canManageUsers = user.role === "super_admin";
  const canSeeUsersTab = user.role === "super_admin" || user.role === "admin";

  const doLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  const tabs = [
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "newsletter", label: "Newsletter", icon: Mail },
    ...(canSeeUsersTab ? [{ id: "users", label: "Admins", icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Sidebar + content layout */}
      <aside className="fixed inset-y-0 left-0 w-20 lg:w-64 glass-strong border-r border-white/5 flex flex-col z-10">
        <div className="p-5 lg:p-6 flex items-center gap-3 border-b border-white/5">
          <img src={BRAND.logo} alt="logo" className="w-10 h-10 rounded-full border border-white/10 shrink-0" />
          <div className="hidden lg:block min-w-0">
            <p className="font-display text-lg leading-none truncate">it&apos;s Malie</p>
            <p className="overline mt-1 opacity-70">Admin</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                data-testid={`admin-tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-3 lg:px-4 py-3 rounded-lg text-sm transition-all ${
                  active
                    ? "bg-[color:var(--gold)]/10 text-[color:var(--gold)] border border-[color:var(--gold)]/30"
                    : "text-white/65 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="hidden lg:inline uppercase tracking-[0.18em] text-xs">{t.label}</span>
                {active && <ChevronRight size={14} className="hidden lg:inline ml-auto" />}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-white/[0.03]">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="w-9 h-9 rounded-full border border-white/10 shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-white/10 grid place-items-center text-xs font-semibold shrink-0">
                {user.name?.[0]?.toUpperCase() || "?"}
              </div>
            )}
            <div className="hidden lg:block min-w-0 flex-1">
              <p className="text-sm text-white/90 truncate">{user.name}</p>
              <p className="text-[0.65rem] uppercase tracking-[0.18em] gold-text">
                {ROLE_LABEL[user.role]}
              </p>
            </div>
          </div>
          <button
            onClick={doLogout}
            data-testid="admin-logout"
            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-xs uppercase tracking-[0.18em] text-white/70 hover:text-[color:var(--gold)] hover:border-[color:var(--gold)]/40 transition-all"
          >
            <LogOut size={13} />
            <span className="hidden lg:inline">Sign out</span>
          </button>
        </div>
      </aside>

      <main className="pl-20 lg:pl-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 lg:py-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {tab === "bookings" && <BookingsTab />}
              {tab === "newsletter" && <NewsletterTab />}
              {tab === "users" && canSeeUsersTab && <UsersTab canManage={canManageUsers} currentUserId={user.user_id} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

const Header = ({ eyebrow, title, meta }) => (
  <div className="flex items-end justify-between gap-6 mb-10">
    <div>
      <p className="overline mb-3">{eyebrow}</p>
      <h1 className="font-condensed text-5xl sm:text-6xl leading-[0.95]">{title}</h1>
    </div>
    {meta ? <div className="hidden sm:block text-right text-sm text-white/55 font-mono">{meta}</div> : null}
  </div>
);

const Empty = ({ children }) => (
  <div className="glass rounded-xl p-10 text-center text-white/50 text-sm">{children}</div>
);

const LoadingBlock = () => (
  <div className="glass rounded-xl p-10 flex items-center justify-center gap-3 text-white/60">
    <Loader2 size={16} className="animate-spin" />
    <span className="overline">Loading</span>
  </div>
);

const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

function BookingsTab() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    authApi
      .get("/admin/bookings")
      .then((r) => setRows(r.data))
      .catch(() => setRows([]));
  }, []);

  return (
    <div data-testid="bookings-tab">
      <Header
        eyebrow="Inquiries"
        title={<>Bookings<span className="font-display italic gold-text">.</span></>}
        meta={rows ? `${rows.length} total` : null}
      />
      {rows === null ? (
        <LoadingBlock />
      ) : rows.length === 0 ? (
        <Empty>No bookings yet. First inquiry will show here.</Empty>
      ) : (
        <div className="glass-strong rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 text-[0.65rem] uppercase tracking-[0.22em] text-white/40 border-b border-white/5">
            <div className="col-span-3">Name</div>
            <div className="col-span-3">Email</div>
            <div className="col-span-2">Event</div>
            <div className="col-span-2">Location</div>
            <div className="col-span-2 text-right">Received</div>
          </div>
          {rows.map((b, i) => (
            <div
              key={b.id}
              data-testid={`booking-row-${i}`}
              className="grid md:grid-cols-12 gap-2 md:gap-4 px-6 py-5 border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
            >
              <div className="md:col-span-3">
                <p className="font-medium">{b.full_name}</p>
                {b.budget && <p className="text-xs text-white/40 mt-1">Budget: {b.budget}</p>}
              </div>
              <a href={`mailto:${b.email}`} className="md:col-span-3 text-white/80 hover:text-[color:var(--gold)] text-sm break-all">
                {b.email}
              </a>
              <div className="md:col-span-2 text-sm text-white/70">{b.event_type}</div>
              <div className="md:col-span-2 text-sm text-white/70">
                {b.location}
                {b.event_date && <p className="text-xs text-white/40 mt-1">{b.event_date}</p>}
              </div>
              <div className="md:col-span-2 text-xs text-white/40 md:text-right font-mono">{fmtDate(b.created_at)}</div>
              {b.details && (
                <div className="md:col-span-12 text-sm text-white/55 pt-3 border-t border-white/5 mt-2">{b.details}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NewsletterTab() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    authApi
      .get("/admin/newsletter")
      .then((r) => setRows(r.data))
      .catch(() => setRows([]));
  }, []);

  const exportCsv = () => {
    const csv = ["email,source,created_at", ...rows.map((r) => `${r.email},${r.source},${r.created_at}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `malie-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-testid="newsletter-tab">
      <div className="flex items-end justify-between gap-6 mb-10">
        <div>
          <p className="overline mb-3">The Family</p>
          <h1 className="font-condensed text-5xl sm:text-6xl leading-[0.95]">
            Newsletter<span className="font-display italic gold-text">.</span>
          </h1>
        </div>
        {rows && rows.length > 0 && (
          <button
            onClick={exportCsv}
            data-testid="export-csv-btn"
            className="btn-ghost text-xs"
          >
            Export CSV
          </button>
        )}
      </div>

      {rows === null ? (
        <LoadingBlock />
      ) : rows.length === 0 ? (
        <Empty>No subscribers yet.</Empty>
      ) : (
        <div className="glass-strong rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 text-[0.65rem] uppercase tracking-[0.22em] text-white/40 border-b border-white/5">
            <div className="col-span-6">Email</div>
            <div className="col-span-3">Source</div>
            <div className="col-span-3 text-right">Subscribed</div>
          </div>
          {rows.map((s, i) => (
            <div key={s.id} data-testid={`subscriber-row-${i}`} className="grid md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
              <a href={`mailto:${s.email}`} className="md:col-span-6 text-white/85 hover:text-[color:var(--gold)] text-sm break-all">{s.email}</a>
              <div className="md:col-span-3 text-xs uppercase tracking-[0.18em] text-white/50">{s.source}</div>
              <div className="md:col-span-3 text-xs text-white/40 md:text-right font-mono">{fmtDate(s.created_at)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersTab({ canManage, currentUserId }) {
  const [rows, setRows] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    authApi
      .get("/admin/users")
      .then((r) => setRows(r.data))
      .catch(() => setRows([]));

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (u, role) => {
    setBusyId(u.user_id);
    try {
      await authApi.patch(`/admin/users/${u.user_id}/role`, { role });
      toast.success(`Role updated to ${ROLE_LABEL[role]}`);
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not update role");
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = async (u) => {
    setBusyId(u.user_id);
    try {
      await authApi.patch(`/admin/users/${u.user_id}/activate`, { is_active: !u.is_active });
      toast.success(u.is_active ? "User deactivated" : "User activated");
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not update status");
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.email}? This cannot be undone.`)) return;
    setBusyId(u.user_id);
    try {
      await authApi.delete(`/admin/users/${u.user_id}`);
      toast.success("User removed");
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not delete user");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div data-testid="users-tab">
      <Header
        eyebrow="Access Control"
        title={<>Admins<span className="font-display italic gold-text">.</span></>}
        meta={rows ? `${rows.length} total` : null}
      />

      {!canManage && (
        <p className="glass rounded-xl p-5 text-sm text-white/55 mb-6">
          Read-only view. Only super admins can promote, activate, or remove users.
        </p>
      )}

      {rows === null ? (
        <LoadingBlock />
      ) : rows.length === 0 ? (
        <Empty>No users yet.</Empty>
      ) : (
        <div className="glass-strong rounded-xl overflow-hidden">
          {rows.map((u) => {
            const isSelf = u.user_id === currentUserId;
            return (
              <div
                key={u.user_id}
                data-testid={`user-row-${u.user_id}`}
                className="grid md:grid-cols-[1fr_auto] gap-4 px-6 py-5 border-b border-white/5 last:border-0 items-center"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {u.picture ? (
                    <img src={u.picture} alt={u.name} className="w-11 h-11 rounded-full border border-white/10 shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-white/10 grid place-items-center text-sm font-semibold shrink-0">
                      {u.name?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium truncate">
                        {u.name} {isSelf && <span className="text-xs text-white/40">(you)</span>}
                      </p>
                      <span
                        className={`text-[0.65rem] uppercase tracking-[0.18em] px-2 py-0.5 rounded-full border ${roleColor(u.role)}`}
                      >
                        {ROLE_LABEL[u.role]}
                      </span>
                      {!u.is_active && (
                        <span className="text-[0.65rem] uppercase tracking-[0.18em] px-2 py-0.5 rounded-full border border-red-300/30 text-red-300/80">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/50 truncate mt-1">{u.email}</p>
                  </div>
                </div>

                {canManage && !isSelf && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u, e.target.value)}
                      disabled={busyId === u.user_id}
                      data-testid={`role-select-${u.user_id}`}
                      className="bg-white/5 border border-white/10 rounded-full px-3 py-2 text-xs uppercase tracking-[0.18em] outline-none focus:border-[color:var(--gold)]"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                    </select>
                    <button
                      onClick={() => toggleActive(u)}
                      disabled={busyId === u.user_id}
                      data-testid={`toggle-active-${u.user_id}`}
                      className={`px-4 py-2 rounded-full border text-xs uppercase tracking-[0.18em] transition-colors ${
                        u.is_active
                          ? "border-white/15 text-white/70 hover:text-red-300 hover:border-red-300/40"
                          : "border-[color:var(--gold)]/40 text-[color:var(--gold)] hover:bg-[color:var(--gold)]/10"
                      }`}
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      onClick={() => removeUser(u)}
                      disabled={busyId === u.user_id}
                      data-testid={`delete-user-${u.user_id}`}
                      className="w-9 h-9 rounded-full border border-white/10 grid place-items-center text-white/50 hover:text-red-300 hover:border-red-300/40"
                      aria-label="Delete user"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {canManage && (
        <p className="mt-8 text-xs text-white/40 glass rounded-xl p-5">
          <Users size={13} className="inline mr-2 opacity-70" />
          New admins sign in with Google at <span className="gold-text">/admin/login</span>. They land as inactive editors until you activate and assign a role here.
        </p>
      )}
    </div>
  );
}
