import React, { memo } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  DollarSign,
  Package,
  Users,
  TrendingUp,
  Layers,
  UserCog,
  ShoppingCart,
  CreditCard,
  Settings,
  ChevronRight,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/finance", label: "Finance", icon: DollarSign },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/crm", label: "CRM", icon: Users },
  { to: "/sales", label: "Sales", icon: TrendingUp },
  { to: "/catalog", label: "Product Catalog", icon: Layers },
  { to: "/hr", label: "Human Resources", icon: UserCog },
  { to: "/purchasing", label: "Purchasing", icon: ShoppingCart },
  { to: "/payments", label: "Payments", icon: CreditCard },
  { to: "/settings", label: "Settings", icon: Settings },
];

const Sidebar: React.FC = memo(() => {
  const { currentUser } = useApp();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">⚡</span>
        <span className="logo-text">NexaERP</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "nav-item--active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            <ChevronRight size={14} className="nav-chevron" />
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-avatar">{currentUser.avatar}</div>
        <div className="user-info">
          <div className="user-name">{currentUser.firstName} {currentUser.lastName}</div>
          <div className="user-role">{currentUser.role}</div>
        </div>
      </div>
    </aside>
  );
});

export default Sidebar;
