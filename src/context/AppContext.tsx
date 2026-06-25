import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import {
  SystemUser, AppNotification,
  systemUsers as initialUsers,
  appNotifications as initialNotifications,
} from "../data/mockData";

interface AppContextType {
  currentUser: SystemUser;
  users: SystemUser[];
  setUsers: React.Dispatch<React.SetStateAction<SystemUser[]>>;
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<SystemUser[]>(initialUsers);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  const currentUser = useMemo(
    () => users.find(u => u.id === "USR001") ?? users[0],
    [users],
  );
  const unreadCount = useMemo(
    () => notifications.filter(n => !n.isRead).length,
    [notifications],
  );

  const markNotificationRead = useCallback(
    (id: string) =>
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n)),
    [],
  );
  const markAllRead = useCallback(
    () => setNotifications(prev => prev.map(n => ({ ...n, isRead: true }))),
    [],
  );

  return (
    <AppContext.Provider value={{ currentUser, users, setUsers, notifications, unreadCount, markNotificationRead, markAllRead }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
