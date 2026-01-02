import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { format } from "date-fns";
import {
  HomeIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftIcon,
  Bars3Icon,
  XMarkIcon,
  EyeIcon,
  ChevronDownIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  PlusCircleIcon,
  BellIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const EmployeeLayout = () => {
  const { logout, isAdmin, viewMode, toggleViewMode, getEffectiveUser } =
    useAuth();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leaveMenuOpen, setLeaveMenuOpen] = useState(true);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef = useRef(null);

  const effectiveUser = getEffectiveUser();
  const isImpersonating = isAdmin() && viewMode === "employee";

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    const colors = {
      success: "bg-emerald-100 text-emerald-600",
      error: "bg-red-100 text-red-600",
      warning: "bg-amber-100 text-amber-600",
      info: "bg-blue-100 text-blue-600",
    };
    return colors[type] || colors.info;
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleBackToAdmin = () => {
    toggleViewMode("admin");
    navigate("/admin/leaves/logs");
  };

  const leaveItems = [
    { name: "Apply Leave", path: "/employee/apply", icon: PlusCircleIcon },
    { name: "Logs", path: "/employee/logs", icon: ClipboardDocumentListIcon },
    { name: "Rules", path: "/employee/rules", icon: DocumentTextIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Viewing Banner */}
      {isImpersonating && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EyeIcon className="h-4 w-4" />
              <span className="text-sm font-medium">Viewing as Employee</span>
            </div>
            <button
              onClick={handleBackToAdmin}
              className="flex items-center gap-1.5 px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-sm font-medium transition-colors"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Back to Admin
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded text-gray-500 hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <XMarkIcon className="h-5 w-5" />
              ) : (
                <Bars3Icon className="h-5 w-5" />
              )}
            </button>
            <HomeIcon className="h-7 w-7 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">
              Leave Management
            </span>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
              Employee
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <BellIcon className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-semibold text-gray-900">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        <CheckIcon className="h-3 w-3" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-500 text-sm">
                        No notifications
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notif) => (
                        <div
                          key={notif.id}
                          className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                            !notif.read ? "bg-blue-50/50" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getNotificationIcon(
                                notif.type
                              )}`}
                            >
                              <BellIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {notif.title}
                                </p>
                                <button
                                  onClick={() => deleteNotification(notif.id)}
                                  className="text-gray-400 hover:text-red-500 p-0.5"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <p className="text-xs text-gray-600 mt-0.5">
                                {notif.message}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {format(
                                  new Date(notif.timestamp),
                                  "MMM d, h:mm a"
                                )}
                              </p>
                            </div>
                          </div>
                          {!notif.read && (
                            <button
                              onClick={() => markAsRead(notif.id)}
                              className="text-xs text-blue-600 hover:text-blue-700 mt-2 ml-11"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-medium">
                {effectiveUser?.name?.charAt(0)}
              </div>
              <div className="hidden sm:block text-sm">
                <div className="font-medium text-gray-900">
                  {effectiveUser?.name}
                </div>
                <div className="text-xs text-gray-500">
                  {effectiveUser?.department}
                </div>
              </div>
            </div>
            {!isImpersonating && (
              <button
                onClick={handleLogout}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`
          fixed z-20 w-56 bg-white border-r border-gray-200
          lg:sticky
          transform transition-transform duration-200 ease-out
          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
          ${
            isImpersonating
              ? "lg:top-[calc(3.5rem+2.5rem)] lg:h-[calc(100vh-6rem)]"
              : "lg:top-14 lg:h-[calc(100vh-3.5rem)]"
          }
        `}
        >
          <nav className="p-3">
            {/* Leave Dropdown */}
            <div>
              <button
                onClick={() => setLeaveMenuOpen(!leaveMenuOpen)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <span>Leave</span>
                <ChevronDownIcon
                  className={`h-4 w-4 transition-transform ${
                    leaveMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {leaveMenuOpen && (
                <div className="mt-1 ml-2 space-y-0.5">
                  {leaveItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        }`
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </aside>

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-10 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-3.5rem)] p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EmployeeLayout;
