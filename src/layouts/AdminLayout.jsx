import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  HomeIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  ArrowRightOnRectangleIcon,
  ArrowsRightLeftIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";

const AdminLayout = () => {
  const { user, logout, toggleViewMode } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leaveMenuOpen, setLeaveMenuOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSwitchToEmployee = () => {
    // Admin views as themselves (same user, employee view)
    toggleViewMode("employee", {
      id: user.id,
      employeeId: user.employeeId,
      name: user.name,
      email: user.email,
      department: user.department,
      role: "employee",
    });
    navigate("/employee/apply");
  };

  const leaveNavItems = [
    {
      name: "Leave Logs",
      path: "/admin/leaves/logs",
      icon: ClipboardDocumentListIcon,
    },
    {
      name: "Leave Rules",
      path: "/admin/leaves/rules",
      icon: DocumentTextIcon,
    },
    {
      name: "Leave Balance",
      path: "/admin/leaves/balance",
      icon: CalendarDaysIcon,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="px-4">
          <div className="flex justify-between items-center h-14">
            {/* Left: Logo & Title */}
            <div className="flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden mr-2 p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="h-5 w-5" />
                ) : (
                  <Bars3Icon className="h-5 w-5" />
                )}
              </button>

              <HomeIcon className="h-7 w-7 text-blue-600" />
              <span className="ml-2 text-lg font-semibold text-gray-900 hidden sm:block">
                Leave Management
              </span>
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                ADMIN
              </span>
            </div>

            {/* Center: Switch View */}
            <div className="hidden md:flex items-center">
              <button
                onClick={handleSwitchToEmployee}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-sm font-medium text-blue-700 hover:bg-blue-100 transition-all"
              >
                <ArrowsRightLeftIcon className="h-4 w-4" />
                <span>View as User</span>
              </button>
            </div>

            {/* Right: User Info & Logout */}
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-medium">
                  {user?.name?.charAt(0)}
                </div>
                <div className="text-sm hidden lg:block">
                  <div className="font-medium text-gray-900">{user?.name}</div>
                  <div className="text-xs text-gray-500">
                    {user?.department}
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-2 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Desktop */}
        <aside
          className={`
          fixed lg:sticky top-14 z-20
          w-56 bg-white border-r border-gray-200 h-[calc(100vh-3.5rem)]
          transform transition-transform duration-300 ease-in-out
          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
        >
          <nav className="p-3 space-y-1 overflow-y-auto h-full">
            {/* Leave Section with Accordion */}
            <div className="mb-2">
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
                  {leaveNavItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                          isActive
                            ? "bg-blue-50 text-blue-700 font-medium"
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

            {/* Mobile: Switch View Button */}
            <div className="lg:hidden pt-3 border-t border-gray-200 mt-3">
              <button
                onClick={handleSwitchToEmployee}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <ArrowsRightLeftIcon className="h-4 w-4" />
                <span>View as User</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Mobile sidebar overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-10 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-3.5rem)]">
          <div className="p-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
