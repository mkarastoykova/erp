import React, { useState, useRef, memo } from "react";
import { useOutsideClick } from "../hooks/useOutsideClick";
import { Bell, Search, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { NotificationType } from "../data/mockData";

interface TopbarProps {
  title: string;
  subtitle?: string;
}

const NOTIF_COLORS: Record<NotificationType, string> = {
  error: "#ef4444",
  warning: "#f59e0b",
  info: "#3b82f6",
  success: "#10b981",
};
const NOTIF_BG: Record<NotificationType, string> = {
  error: "#fef2f2",
  warning: "#fffbeb",
  info: "#eff6ff",
  success: "#f0fdf4",
};

const Topbar: React.FC<TopbarProps> = memo(({ title, subtitle }) => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useOutsideClick(panelRef, () => setNotifOpen(false));

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="topbar-title">{title}</h1>
        {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
      </div>
      <div className="topbar-right">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Search..." />
        </div>

        {/* Notification bell */}
        <div className="notif-wrapper" ref={panelRef}>
          <button
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => setNotifOpen(o => !o)}
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>

          {notifOpen && (
            <div className="notif-panel">
              <div className="notif-panel-header">
                <span className="notif-panel-title">Notifications</span>
                {unreadCount > 0 && (
                  <button className="notif-mark-all" onClick={markAllRead}>Mark all as read</button>
                )}
              </div>
              <div className="notif-panel-list">
                {notifications.length === 0 && (
                  <div className="notif-empty">No notifications</div>
                )}
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={`notif-item ${!n.isRead ? "notif-item--unread" : ""}`}
                    onClick={() => markNotificationRead(n.id)}
                  >
                    <div
                      className="notif-dot"
                      style={{ background: NOTIF_COLORS[n.type] }}
                    />
                    <div className="notif-body" style={{ background: !n.isRead ? NOTIF_BG[n.type] + "90" : undefined }}>
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-msg">{n.message}</div>
                      <div className="notif-item-meta">
                        <span className="notif-module-tag" style={{ background: NOTIF_COLORS[n.type] + "18", color: NOTIF_COLORS[n.type] }}>{n.module}</span>
                        <span className="notif-time">{n.createdAt}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          className="icon-btn"
          aria-label="Settings"
          onClick={() => navigate("/settings")}
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}) as React.FC<TopbarProps>;

export default Topbar;
