import React, { useState } from "react";
import {
  Users, Building2, Bell, Shield, Key, ClipboardList,
  Plus, Edit2, Trash2, UserX, UserCheck, Check, Save,
} from "lucide-react";
import Topbar from "../components/Topbar";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { useApp } from "../context/AppContext";
import {
  SystemUser, UserRole, UserStatus,
  auditLog, companyProfile as initialProfile,
  CompanyProfile,
} from "../data/mockData";

// ─── Constants ─────────────────────────────────────────────────────────────
const ROLES: UserRole[] = ["Admin", "Finance", "HR", "Sales", "Inventory", "Purchasing", "Viewer"];
const DEPARTMENTS = ["IT", "Finance", "HR", "Sales", "Operations", "Marketing", "Purchasing", "General"];
const USER_STATUSES: UserStatus[] = ["Active", "Pending", "Inactive"];

const ROLE_COLORS: Record<UserRole, string> = {
  Admin: "#6366f1", Finance: "#0ea5e9", HR: "#ec4899",
  Sales: "#10b981", Inventory: "#f59e0b", Purchasing: "#f97316", Viewer: "#94a3b8",
};

const MODULES = ["Dashboard", "Finance", "Inventory", "CRM", "Sales", "HR", "Purchasing", "Payments", "Product Catalog", "Settings"];

const DEFAULT_PERMISSIONS: Record<string, Record<UserRole, "full" | "read" | "none">> = {
  Dashboard:        { Admin: "full", Finance: "read", HR: "read", Sales: "read", Inventory: "read", Purchasing: "read", Viewer: "read" },
  Finance:          { Admin: "full", Finance: "full", HR: "none", Sales: "none", Inventory: "none", Purchasing: "read", Viewer: "none" },
  Inventory:        { Admin: "full", Finance: "read", HR: "none", Sales: "read", Inventory: "full", Purchasing: "full", Viewer: "read" },
  CRM:              { Admin: "full", Finance: "none", HR: "none", Sales: "full", Inventory: "none", Purchasing: "none", Viewer: "read" },
  Sales:            { Admin: "full", Finance: "read", HR: "none", Sales: "full", Inventory: "none", Purchasing: "none", Viewer: "read" },
  HR:               { Admin: "full", Finance: "read", HR: "full", Sales: "none", Inventory: "none", Purchasing: "none", Viewer: "none" },
  Purchasing:       { Admin: "full", Finance: "read", HR: "none", Sales: "none", Inventory: "full", Purchasing: "full", Viewer: "read" },
  Payments:         { Admin: "full", Finance: "full", HR: "none", Sales: "read", Inventory: "none", Purchasing: "none", Viewer: "none" },
  "Product Catalog":{ Admin: "full", Finance: "none", HR: "none", Sales: "full", Inventory: "full", Purchasing: "read", Viewer: "read" },
  Settings:         { Admin: "full", Finance: "none", HR: "none", Sales: "none", Inventory: "none", Purchasing: "none", Viewer: "none" },
};

const NOTIF_EVENTS = [
  { id: "ne1", label: "Invoice Overdue",        module: "Finance" },
  { id: "ne2", label: "Low Stock Alert",         module: "Inventory" },
  { id: "ne3", label: "Payroll Due",             module: "HR" },
  { id: "ne4", label: "Purchase Order Pending",  module: "Purchasing" },
  { id: "ne5", label: "New Deal Closed",         module: "Sales" },
  { id: "ne6", label: "New User Created",        module: "Settings" },
  { id: "ne7", label: "Contract Expiring",       module: "CRM" },
  { id: "ne8", label: "Payment Received",        module: "Finance" },
  { id: "ne9", label: "Leave Request Submitted", module: "HR" },
];

const DEFAULT_NOTIF: Record<string, { email: boolean; inApp: boolean }> = {
  ne1: { email: true, inApp: true }, ne2: { email: true, inApp: true },
  ne3: { email: true, inApp: true }, ne4: { email: false, inApp: true },
  ne5: { email: true, inApp: true }, ne6: { email: true, inApp: true },
  ne7: { email: true, inApp: true }, ne8: { email: false, inApp: true },
  ne9: { email: false, inApp: true },
};

const DEFAULT_SECURITY = {
  minPasswordLength: 8, requireUppercase: true, requireNumbers: true,
  requireSpecialChars: false, passwordExpiryDays: 90,
  sessionTimeoutMinutes: 60, maxActiveSessions: 3, twoFactorEnabled: false,
};

const NAV_ITEMS = [
  { id: "users",         label: "Users & Access",      icon: Users },
  { id: "company",       label: "Company Profile",      icon: Building2 },
  { id: "notifications", label: "Notification Events",  icon: Bell },
  { id: "security",      label: "Security",             icon: Shield },
  { id: "roles",         label: "Roles & Permissions",  icon: Key },
  { id: "audit",         label: "Audit Log",            icon: ClipboardList },
];

const emptyUser = (): Partial<SystemUser> => ({
  firstName: "", lastName: "", email: "", username: "",
  role: "Viewer", department: "General", phone: "", status: "Active", avatar: "",
});

// ─── Toggle helper ──────────────────────────────────────────────────────────
const Toggle: React.FC<{ on: boolean; onChange: () => void }> = ({ on, onChange }) => (
  <div className={`catalog-toggle ${on ? "catalog-toggle--on" : ""}`} onClick={onChange}>
    <div className="catalog-toggle-thumb" />
  </div>
);

// ─── Main component ─────────────────────────────────────────────────────────
const Settings: React.FC = () => {
  const { users, setUsers } = useApp();
  const [section, setSection] = useState("users");

  // User CRUD
  const [userModal, setUserModal] = useState(false);
  const [editUser, setEditUser] = useState<SystemUser | null>(null);
  const [userForm, setUserForm] = useState<Partial<SystemUser>>(emptyUser());
  const [userSearch, setUserSearch] = useState("");

  // Company
  const [companyForm, setCompanyForm] = useState<CompanyProfile>({ ...initialProfile });
  const [companySaved, setCompanySaved] = useState(false);

  // Notifications
  const [notifSettings, setNotifSettings] = useState(DEFAULT_NOTIF);

  // Security
  const [security, setSecurity] = useState(DEFAULT_SECURITY);
  const [securitySaved, setSecuritySaved] = useState(false);

  // Roles
  const [perms, setPerms] = useState(DEFAULT_PERMISSIONS);

  // Audit
  const [auditSearch, setAuditSearch] = useState("");
  const [auditModule, setAuditModule] = useState("All");

  // ── User handlers ────────────────────────────────────────────────────────
  const openAdd = () => { setEditUser(null); setUserForm(emptyUser()); setUserModal(true); };
  const openEdit = (u: SystemUser) => { setEditUser(u); setUserForm({ ...u }); setUserModal(true); };
  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = `${(userForm.firstName ?? "?")[0]}${(userForm.lastName ?? "?")[0]}`.toUpperCase();
    if (editUser) {
      setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, ...userForm, avatar: initials } as SystemUser : u));
    } else {
      const newUser: SystemUser = {
        ...userForm as SystemUser,
        id: `USR${String(users.length + 1).padStart(3, "0")}`,
        avatar: initials,
        lastLogin: "",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setUsers(prev => [...prev, newUser]);
    }
    setUserModal(false);
  };
  const toggleUserStatus = (id: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id !== id) return u;
      return { ...u, status: u.status === "Active" ? "Inactive" : "Active" };
    }));
  };
  const deleteUser = (id: string) => setUsers(prev => prev.filter(u => u.id !== id));

  const filteredUsers = users.filter(u => {
    const q = userSearch.toLowerCase();
    return `${u.firstName} ${u.lastName} ${u.email} ${u.username} ${u.role} ${u.department}`.toLowerCase().includes(q);
  });

  // ── Company handlers ──────────────────────────────────────────────────────
  const saveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setCompanySaved(true);
    setTimeout(() => setCompanySaved(false), 2500);
  };

  // ── Security handlers ─────────────────────────────────────────────────────
  const saveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    setSecuritySaved(true);
    setTimeout(() => setSecuritySaved(false), 2500);
  };

  // ── Permission cycle: full → read → none ─────────────────────────────────
  const cyclePermission = (module: string, role: UserRole) => {
    if (role === "Admin") return; // Admin always full
    setPerms(prev => {
      const cur = prev[module][role];
      const next = cur === "full" ? "read" : cur === "read" ? "none" : "full";
      return { ...prev, [module]: { ...prev[module], [role]: next } };
    });
  };

  // ── Audit filter ──────────────────────────────────────────────────────────
  const auditModules = ["All", ...Array.from(new Set(auditLog.map(a => a.module)))];
  const filteredAudit = auditLog.filter(a => {
    const q = auditSearch.toLowerCase();
    const matchMod = auditModule === "All" || a.module === auditModule;
    const matchQ = !q || `${a.userName} ${a.action} ${a.details} ${a.module}`.toLowerCase().includes(q);
    return matchMod && matchQ;
  });

  const activeCount = users.filter(u => u.status === "Active").length;
  const pendingCount = users.filter(u => u.status === "Pending").length;
  const adminCount = users.filter(u => u.role === "Admin").length;

  return (
    <div className="page-content">
      <Topbar title="Settings" subtitle="System administration & configuration" />

      <div className="settings-layout">
        {/* Left nav */}
        <div className="settings-sidebar">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`settings-nav-item ${section === id ? "settings-nav-item--active" : ""}`}
              onClick={() => setSection(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Main content */}
        <div className="settings-main">

          {/* ── USERS ─────────────────────────────────────────────────── */}
          {section === "users" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Users & Access</h2>
                  <p className="settings-section-desc">Manage ERP system users, roles, and access rights.</p>
                </div>
                <button className="btn btn--primary btn--sm" onClick={openAdd}><Plus size={14} /> Add User</button>
              </div>

              <div className="summary-cards" style={{ marginBottom: 20 }}>
                <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}><div className="summary-label">Total Users</div><div className="summary-value" style={{ color: "#6366f1" }}>{users.length}</div></div>
                <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}><div className="summary-label">Active</div><div className="summary-value" style={{ color: "#10b981" }}>{activeCount}</div></div>
                <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}><div className="summary-label">Pending</div><div className="summary-value" style={{ color: "#f59e0b" }}>{pendingCount}</div></div>
                <div className="summary-card" style={{ borderTop: "4px solid #ec4899" }}><div className="summary-label">Admins</div><div className="summary-value" style={{ color: "#ec4899" }}>{adminCount}</div></div>
              </div>

              <div className="settings-card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <input className="form-input" placeholder="Search users..." style={{ maxWidth: 280 }} value={userSearch} onChange={e => setUserSearch(e.target.value)} />
                </div>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead><tr>
                      <th>User</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr></thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div className="settings-avatar" style={{ background: ROLE_COLORS[u.role] + "20", color: ROLE_COLORS[u.role] }}>{u.avatar}</div>
                              <div>
                                <div style={{ fontWeight: 600, fontSize: 13 }}>{u.firstName} {u.lastName}</div>
                                <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td><code style={{ fontSize: 12, color: "var(--primary)" }}>{u.username}</code></td>
                          <td>
                            <span className="settings-role-badge" style={{ background: ROLE_COLORS[u.role] + "18", color: ROLE_COLORS[u.role], border: `1px solid ${ROLE_COLORS[u.role]}30` }}>
                              {u.role}
                            </span>
                          </td>
                          <td style={{ fontSize: 13 }}>{u.department}</td>
                          <td><StatusBadge status={u.status} /></td>
                          <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>{u.lastLogin || "—"}</td>
                          <td>
                            <button className="link-btn" onClick={() => openEdit(u)}><Edit2 size={12} /></button>
                            <button className="link-btn" title={u.status === "Active" ? "Deactivate" : "Activate"} onClick={() => toggleUserStatus(u.id)}>
                              {u.status === "Active" ? <UserX size={12} /> : <UserCheck size={12} />}
                            </button>
                            <button className="link-btn" style={{ color: "#ef4444" }} onClick={() => deleteUser(u.id)}><Trash2 size={12} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── COMPANY ───────────────────────────────────────────────── */}
          {section === "company" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Company Profile</h2>
                  <p className="settings-section-desc">Organization details and regional preferences.</p>
                </div>
              </div>
              <form onSubmit={saveCompany}>
                <div className="settings-card" style={{ marginBottom: 16 }}>
                  <div className="settings-card-title">Organization</div>
                  <div className="form-grid">
                    <div className="form-field"><label className="form-label">Company Name</label><input className="form-input" value={companyForm.name} onChange={e => setCompanyForm({ ...companyForm, name: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Tagline</label><input className="form-input" value={companyForm.tagline} onChange={e => setCompanyForm({ ...companyForm, tagline: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Industry</label><input className="form-input" value={companyForm.industry} onChange={e => setCompanyForm({ ...companyForm, industry: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Tax ID / EIN</label><input className="form-input" value={companyForm.taxId} onChange={e => setCompanyForm({ ...companyForm, taxId: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Phone</label><input className="form-input" value={companyForm.phone} onChange={e => setCompanyForm({ ...companyForm, phone: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Email</label><input className="form-input" type="email" value={companyForm.email} onChange={e => setCompanyForm({ ...companyForm, email: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Website</label><input className="form-input" value={companyForm.website} onChange={e => setCompanyForm({ ...companyForm, website: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Logo Emoji</label><input className="form-input" value={companyForm.logoEmoji} onChange={e => setCompanyForm({ ...companyForm, logoEmoji: e.target.value })} style={{ maxWidth: 80 }} /></div>
                  </div>
                </div>
                <div className="settings-card" style={{ marginBottom: 16 }}>
                  <div className="settings-card-title">Address</div>
                  <div className="form-grid">
                    <div className="form-field span-2"><label className="form-label">Street Address</label><input className="form-input" value={companyForm.address} onChange={e => setCompanyForm({ ...companyForm, address: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">City</label><input className="form-input" value={companyForm.city} onChange={e => setCompanyForm({ ...companyForm, city: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">State / Province</label><input className="form-input" value={companyForm.state} onChange={e => setCompanyForm({ ...companyForm, state: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">ZIP / Postal Code</label><input className="form-input" value={companyForm.zip} onChange={e => setCompanyForm({ ...companyForm, zip: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Country</label><input className="form-input" value={companyForm.country} onChange={e => setCompanyForm({ ...companyForm, country: e.target.value })} /></div>
                  </div>
                </div>
                <div className="settings-card" style={{ marginBottom: 16 }}>
                  <div className="settings-card-title">Regional Preferences</div>
                  <div className="form-grid">
                    <div className="form-field"><label className="form-label">Currency</label>
                      <select className="form-select" value={companyForm.currency} onChange={e => setCompanyForm({ ...companyForm, currency: e.target.value })}>
                        {["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "MXN"].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-field"><label className="form-label">Date Format</label>
                      <select className="form-select" value={companyForm.dateFormat} onChange={e => setCompanyForm({ ...companyForm, dateFormat: e.target.value })}>
                        {["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"].map(f => <option key={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="form-field"><label className="form-label">Timezone</label><input className="form-input" value={companyForm.timezone} onChange={e => setCompanyForm({ ...companyForm, timezone: e.target.value })} /></div>
                    <div className="form-field"><label className="form-label">Fiscal Year Start</label><input className="form-input" value={companyForm.fiscalYearStart} onChange={e => setCompanyForm({ ...companyForm, fiscalYearStart: e.target.value })} /></div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button type="submit" className="btn btn--primary btn--sm"><Save size={14} /> Save Changes</button>
                  {companySaved && <span style={{ color: "#10b981", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}><Check size={14} /> Saved successfully</span>}
                </div>
              </form>
            </div>
          )}

          {/* ── NOTIFICATIONS ─────────────────────────────────────────── */}
          {section === "notifications" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Notification Events</h2>
                  <p className="settings-section-desc">Configure which events send email or in-app notifications.</p>
                </div>
              </div>
              <div className="settings-card">
                <table className="data-table">
                  <thead><tr>
                    <th>Event</th>
                    <th>Module</th>
                    <th style={{ textAlign: "center" }}>Email</th>
                    <th style={{ textAlign: "center" }}>In-App</th>
                  </tr></thead>
                  <tbody>
                    {NOTIF_EVENTS.map(ev => (
                      <tr key={ev.id}>
                        <td style={{ fontWeight: 500, fontSize: 13 }}>{ev.label}</td>
                        <td><span className="settings-module-tag">{ev.module}</span></td>
                        <td style={{ textAlign: "center" }}>
                          <Toggle on={notifSettings[ev.id].email} onChange={() => setNotifSettings(p => ({ ...p, [ev.id]: { ...p[ev.id], email: !p[ev.id].email } }))} />
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <Toggle on={notifSettings[ev.id].inApp} onChange={() => setNotifSettings(p => ({ ...p, [ev.id]: { ...p[ev.id], inApp: !p[ev.id].inApp } }))} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── SECURITY ──────────────────────────────────────────────── */}
          {section === "security" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Security</h2>
                  <p className="settings-section-desc">Password policy, session management, and authentication.</p>
                </div>
              </div>
              <form onSubmit={saveSecurity}>
                <div className="settings-card" style={{ marginBottom: 16 }}>
                  <div className="settings-card-title">Password Policy</div>
                  <div className="catalog-settings-grid">
                    {([
                      ["Minimum Password Length", "minPasswordLength", "number"],
                      ["Password Expiry (days)", "passwordExpiryDays", "number"],
                    ] as [string, keyof typeof security, string][]).map(([label, key, type]) => (
                      <div key={key} className="catalog-settings-row">
                        <span className="catalog-settings-label">{label}</span>
                        <input type={type} className="form-input" style={{ maxWidth: 100 }} value={security[key] as number}
                          onChange={e => setSecurity(p => ({ ...p, [key]: Number(e.target.value) }))} />
                      </div>
                    ))}
                    {([
                      ["Require Uppercase Letters", "requireUppercase"],
                      ["Require Numbers", "requireNumbers"],
                      ["Require Special Characters", "requireSpecialChars"],
                    ] as [string, keyof typeof security][]).map(([label, key]) => (
                      <div key={key} className="catalog-settings-row catalog-settings-toggle-row">
                        <span className="catalog-settings-label">{label}</span>
                        <Toggle on={security[key] as boolean} onChange={() => setSecurity(p => ({ ...p, [key]: !p[key] }))} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="settings-card" style={{ marginBottom: 16 }}>
                  <div className="settings-card-title">Session & Authentication</div>
                  <div className="catalog-settings-grid">
                    <div className="catalog-settings-row">
                      <span className="catalog-settings-label">Session Timeout (minutes)</span>
                      <input type="number" className="form-input" style={{ maxWidth: 100 }} value={security.sessionTimeoutMinutes}
                        onChange={e => setSecurity(p => ({ ...p, sessionTimeoutMinutes: Number(e.target.value) }))} />
                    </div>
                    <div className="catalog-settings-row">
                      <span className="catalog-settings-label">Max Active Sessions per User</span>
                      <input type="number" className="form-input" style={{ maxWidth: 100 }} value={security.maxActiveSessions}
                        onChange={e => setSecurity(p => ({ ...p, maxActiveSessions: Number(e.target.value) }))} />
                    </div>
                    <div className="catalog-settings-row catalog-settings-toggle-row">
                      <span className="catalog-settings-label">Two-Factor Authentication (2FA)</span>
                      <Toggle on={security.twoFactorEnabled} onChange={() => setSecurity(p => ({ ...p, twoFactorEnabled: !p.twoFactorEnabled }))} />
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button type="submit" className="btn btn--primary btn--sm"><Save size={14} /> Save Policy</button>
                  {securitySaved && <span style={{ color: "#10b981", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}><Check size={14} /> Saved</span>}
                </div>
              </form>
            </div>
          )}

          {/* ── ROLES & PERMISSIONS ───────────────────────────────────── */}
          {section === "roles" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Roles & Permissions</h2>
                  <p className="settings-section-desc">Click a cell to cycle through Full / Read / None. Admin is always Full Access.</p>
                </div>
              </div>
              <div className="settings-card" style={{ overflowX: "auto" }}>
                <table className="data-table settings-perms-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: 160 }}>Module</th>
                      {ROLES.map(r => (
                        <th key={r} style={{ textAlign: "center", minWidth: 90 }}>
                          <span style={{ color: ROLE_COLORS[r], fontWeight: 700, fontSize: 11 }}>{r}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MODULES.map(mod => (
                      <tr key={mod}>
                        <td style={{ fontWeight: 500, fontSize: 13 }}>{mod}</td>
                        {ROLES.map(role => {
                          const perm = perms[mod]?.[role] ?? "none";
                          const isAdmin = role === "Admin";
                          return (
                            <td key={role} style={{ textAlign: "center" }}>
                              <button
                                className={`settings-perm-cell settings-perm-cell--${perm}`}
                                onClick={() => cyclePermission(mod, role)}
                                disabled={isAdmin}
                                title={isAdmin ? "Admin always has Full Access" : `Click to cycle: Full → Read → None`}
                              >
                                {perm === "full" ? "Full" : perm === "read" ? "Read" : "—"}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── AUDIT LOG ─────────────────────────────────────────────── */}
          {section === "audit" && (
            <div>
              <div className="settings-section-header">
                <div>
                  <h2 className="settings-section-title">Audit Log</h2>
                  <p className="settings-section-desc">Read-only record of all system actions and changes.</p>
                </div>
              </div>
              <div className="settings-card">
                <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  <input className="form-input" placeholder="Search log..." style={{ maxWidth: 280 }} value={auditSearch} onChange={e => setAuditSearch(e.target.value)} />
                  <select className="form-select" style={{ maxWidth: 180 }} value={auditModule} onChange={e => setAuditModule(e.target.value)}>
                    {auditModules.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead><tr>
                      <th>Timestamp</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Module</th>
                      <th>Details</th>
                      <th>IP Address</th>
                    </tr></thead>
                    <tbody>
                      {filteredAudit.map(a => (
                        <tr key={a.id}>
                          <td style={{ fontSize: 12, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{a.timestamp}</td>
                          <td style={{ fontWeight: 600, fontSize: 13 }}>{a.userName}</td>
                          <td>
                            <span className={`settings-audit-action settings-audit-action--${a.action.includes("Login") ? "auth" : a.action.includes("Created") || a.action.includes("Processed") ? "create" : a.action.includes("Updated") || a.action.includes("Changed") || a.action.includes("Adjusted") || a.action.includes("Approved") ? "update" : "other"}`}>
                              {a.action}
                            </span>
                          </td>
                          <td><span className="settings-module-tag">{a.module}</span></td>
                          <td style={{ fontSize: 12, color: "var(--text-secondary)", maxWidth: 320 }}>{a.details}</td>
                          <td style={{ fontSize: 12, fontFamily: "monospace", color: "var(--text-secondary)" }}>{a.ipAddress}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── User Modal ─────────────────────────────────────────────────────── */}
      {userModal && (
        <Modal title={editUser ? `Edit User — ${editUser.firstName} ${editUser.lastName}` : "Add New User"} onClose={() => setUserModal(false)}>
          <form onSubmit={handleUserSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">First Name</label><input className="form-input" required value={userForm.firstName ?? ""} onChange={e => setUserForm({ ...userForm, firstName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Last Name</label><input className="form-input" required value={userForm.lastName ?? ""} onChange={e => setUserForm({ ...userForm, lastName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Email</label><input className="form-input" type="email" required value={userForm.email ?? ""} onChange={e => setUserForm({ ...userForm, email: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Username</label><input className="form-input" required placeholder="e.g. jdoe" value={userForm.username ?? ""} onChange={e => setUserForm({ ...userForm, username: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Role</label>
                <select className="form-select" value={userForm.role ?? "Viewer"} onChange={e => setUserForm({ ...userForm, role: e.target.value as UserRole })}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Department</label>
                <select className="form-select" value={userForm.department ?? "General"} onChange={e => setUserForm({ ...userForm, department: e.target.value })}>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Phone</label><input className="form-input" placeholder="+1-555-0000" value={userForm.phone ?? ""} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Status</label>
                <select className="form-select" value={userForm.status ?? "Active"} onChange={e => setUserForm({ ...userForm, status: e.target.value as UserStatus })}>
                  {USER_STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {!editUser && (
              <div style={{ margin: "12px 0 4px", padding: "10px 14px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 8, fontSize: 13, color: "#1d4ed8" }}>
                📧 A password reset email will be sent to the user's email address upon account creation.
              </div>
            )}
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setUserModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editUser ? "Save Changes" : "Create User"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Settings;
