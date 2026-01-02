import { createContext, useContext, useState, useEffect } from "react";

const NotificationContext = createContext(null);

// Initial notifications
const INITIAL_NOTIFICATIONS = [
  {
    id: "notif1",
    type: "info",
    title: "Welcome to Leave Management",
    message: "System is ready to use",
    timestamp: new Date().toISOString(),
    read: false,
  },
];

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Load notifications from localStorage
    const stored = localStorage.getItem("notifications");
    if (stored) {
      setNotifications(JSON.parse(stored));
    } else {
      setNotifications(INITIAL_NOTIFICATIONS);
    }
  }, []);

  useEffect(() => {
    // Save to localStorage when notifications change
    if (notifications.length > 0) {
      localStorage.setItem("notifications", JSON.stringify(notifications));
    }
  }, [notifications]);

  const addNotification = (notification) => {
    const newNotification = {
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    };
    setNotifications((prev) => [newNotification, ...prev]);
    return newNotification;
  };

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
    localStorage.removeItem("notifications");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Notification types: success, error, warning, info
  const notify = {
    success: (title, message) =>
      addNotification({ type: "success", title, message }),
    error: (title, message) =>
      addNotification({ type: "error", title, message }),
    warning: (title, message) =>
      addNotification({ type: "warning", title, message }),
    info: (title, message) => addNotification({ type: "info", title, message }),
  };

  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    notify,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};
