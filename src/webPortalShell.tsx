import { useState, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  Building2,
  DoorOpen,
  FileClock,
  History,
  Menu,
  PanelLeftClose,
  ScanFace,
  Shield,
  SlidersHorizontal,
  UploadCloud,
  UserCog,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { StoredSession } from "./authSession";
import type { Role, Screen } from "./App";

export type WebPortalRole = "cso" | "manager" | "admin";

export const WEB_PORTAL_ROLES = new Set<Role>(["cso", "manager", "admin"]);

export function isWebPortalRole(role: Role): role is WebPortalRole {
  return role === "cso" || role === "manager" || role === "admin";
}

type WebNavItem = {
  screen: Screen;
  label: string;
  icon: ReactNode;
  badge?: number;
};

const WEB_ROLE_META: Record<WebPortalRole, { label: string; name: string; initials: string; scope: string }> = {
  cso: {
    label: "Chief Security Officer",
    name: "Rohan Mehta",
    initials: "RM",
    scope: "All institutions",
  },
  manager: {
    label: "Institute Manager",
    name: "Priya Raman",
    initials: "PR",
    scope: "Institution B · Assigned institution",
  },
  admin: {
    label: "Super admin",
    name: "Avery Williams",
    initials: "AW",
    scope: "All campus institutions",
  },
};

function getWebNavItems(role: WebPortalRole, alertCount: number): WebNavItem[] {
  if (role === "cso") {
    return [
      { screen: "home", label: "Overview", icon: <Shield size={18} /> },
      { screen: "scan", label: "Scan & Verify", icon: <ScanFace size={18} /> },
      { screen: "alerts", label: "Alerts", icon: <Bell size={18} />, badge: alertCount > 0 ? alertCount : undefined },
      { screen: "login-logs", label: "Worklog", icon: <History size={18} /> },
      { screen: "create-guard", label: "Securities & Supervisors", icon: <UserPlus size={18} /> },
      { screen: "assignments", label: "Block Assignments", icon: <UserCog size={18} /> },
    ];
  }
  if (role === "manager") {
    return [
      { screen: "home", label: "Overview", icon: <Building2 size={18} /> },
      { screen: "manager-students", label: "Students Directory", icon: <Users size={18} /> },
      { screen: "institution-users", label: "Institution Users", icon: <UserCog size={18} /> },
      { screen: "campus-entries", label: "Entry Logs", icon: <DoorOpen size={18} /> },
      { screen: "admin-audit-logs", label: "Audit Logs", icon: <History size={18} /> },
      { screen: "alerts", label: "Alerts & Misbehaviour", icon: <Bell size={18} />, badge: alertCount > 0 ? alertCount : undefined },
    ];
  }
  return [
    { screen: "home", label: "Overview", icon: <BarChart3 size={18} /> },
    { screen: "users", label: "Portal Users", icon: <Users size={18} /> },
    { screen: "campus-entries", label: "Campus Records", icon: <DoorOpen size={18} /> },
    { screen: "admin-bulk-students", label: "Bulk Student Import", icon: <UploadCloud size={18} /> },
    { screen: "admin-audit-logs", label: "Audit Logs History", icon: <History size={18} /> },
    { screen: "admin-access-settings", label: "Access & Field Settings", icon: <SlidersHorizontal size={18} /> },
    { screen: "login-logs", label: "User Worklog", icon: <FileClock size={18} /> },
    { screen: "alerts", label: "Notifications", icon: <Bell size={18} />, badge: alertCount > 0 ? alertCount : undefined },
  ];
}

function getWebScreenHeading(role: WebPortalRole, active: Screen): { title: string; scope: string } {
  const scope = role === "manager" ? "Institution B · SRM Trichy" : "All Institutions";
  const titles: Partial<Record<Screen, string>> = {
    home: role === "cso" ? "CSO Dashboard" : role === "manager" ? "Manager Dashboard" : "Super Admin Dashboard",
    scan: "Scan & Verify Access",
    identity: "Identity Verification",
    unrecognized: "Unrecognized Face",
    unauthorised: "Unauthorized Event",
    success: "Entry Confirmed",
    alerts: role === "admin" ? "Admin Notifications" : role === "manager" ? "Manager Notifications & Misbehaviour" : "Security Alerts & Reports",
    "campus-entries": role === "manager" ? "Institution Entry Logs" : "All Campus Entries",
    "login-logs": role === "cso" ? "Security & Supervisor Worklog" : "User Worklog",
    "create-guard": "Securities & Supervisors",
    "create-supervisor": "Create Supervisor",
    assignments: "Block Security Assignments",
    "manager-students": "Manage Institution Students",
    "add-student": "Add Student",
    "institution-users": "Institution Users",
    "admin-audit-logs": "Audit Logs History",
    users: "Manage Portal Users",
    "admin-bulk-students": "Bulk Student Creation",
    "admin-access-settings": "Field Visibility & Manager Access",
    profile: "Account Profile",
  };
  return { title: titles[active] || WEB_ROLE_META[role].label, scope };
}

export default function WebPortalLayout({
  children,
  role,
  active,
  go,
  session,
  alertCount = 0,
}: {
  children: ReactNode;
  role: WebPortalRole;
  active: Screen;
  go: (screen: Screen) => void;
  session?: StoredSession | null;
  onLogout?: () => void;
  alertCount?: number;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const meta = WEB_ROLE_META[role];
  const displayName = session?.fullName || meta.name;
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map(w => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || meta.initials;
  const navItems = getWebNavItems(role, alertCount);
  const heading = getWebScreenHeading(role, active);

  const isNavItemActive = (itemScreen: Screen) => {
    if (active === itemScreen) return true;
    if (itemScreen === "scan" && ["identity", "unrecognized", "unauthorised", "success"].includes(active)) return true;
    if (itemScreen === "create-guard" && active === "create-supervisor") return true;
    return false;
  };

  const navigateFromSidebar = (nextScreen: Screen) => {
    setDrawerOpen(false);
    go(nextScreen);
  };

  return (
    <div className={`web-shell-layout ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {drawerOpen && (
        <div
          className="web-sidebar-backdrop"
          role="presentation"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <aside className={`web-sidebar ${drawerOpen ? "open" : ""}`} aria-label={`${meta.label} navigation`}>
        <div className="web-sidebar-brand">
          <div className="web-brand-logo">
            <img src="/srm-logo.png" alt="SRM GROUP OF INSTITUTIONS TRICHY" />
          </div>
          <div className="web-brand-copy">
            <strong>SRM INSTITUTIONS</strong>
            <span>TRICHY · CAMPUS SECURE</span>
            <span className="web-role-pill">{meta.label}</span>
          </div>
          <button
            type="button"
            className="web-sidebar-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="web-sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.screen}
              type="button"
              className={`web-nav-item ${isNavItemActive(item.screen) ? "active" : ""}`}
              onClick={() => navigateFromSidebar(item.screen)}
            >
              <span className="web-nav-icon">{item.icon}</span>
              <span className="web-nav-label">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="web-nav-badge">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="web-sidebar-footer">
          <button
            type="button"
            className="web-close-sidebar-btn"
            onClick={() => {
              if (window.innerWidth >= 1024) {
                setSidebarCollapsed(true);
              } else {
                setDrawerOpen(false);
              }
            }}
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={16} />
            <span>Close sidebar</span>
          </button>
        </div>
      </aside>

      <div className="web-main">
        <header className="web-topbar">
          <div className="web-topbar-left">
            <button
              type="button"
              className="web-menu-toggle"
              onClick={() => {
                if (window.innerWidth >= 1024) {
                  setSidebarCollapsed(false);
                } else {
                  setDrawerOpen(true);
                }
              }}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="web-topbar-heading">
              <h1>{heading.title}</h1>
              <span>{heading.scope}</span>
            </div>
          </div>
          <div className="web-topbar-actions">
            <span className="web-scope-chip">
              <Building2 size={14} />
              {role === "manager" ? "Institution B" : "All Institutions"}
            </span>
            <button
              type="button"
              className={`web-icon-action ${active === "alerts" ? "active" : ""}`}
              onClick={() => go("alerts")}
              aria-label="Alerts and Notifications"
              title="Alerts and Notifications"
            >
              <Bell size={18} />
              {alertCount > 0 && <b>{alertCount > 99 ? "99+" : alertCount}</b>}
            </button>
            <button
              type="button"
              className={`web-profile-chip ${active === "profile" ? "active" : ""}`}
              onClick={() => go("profile")}
            >
              <span className="web-chip-avatar">{initials}</span>
              <span className="web-chip-meta">
                <strong>{displayName}</strong>
                <small>{meta.label}</small>
              </span>
            </button>
          </div>
        </header>

        <main className="web-content">
          <div className="web-content-inner">{children}</div>
        </main>
      </div>
    </div>
  );
}
