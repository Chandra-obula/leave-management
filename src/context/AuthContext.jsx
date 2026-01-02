import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

// Mock users
const MOCK_USERS = [
  {
    id: "admin1",
    email: "admin@company.com",
    password: "admin123",
    name: "Admin User",
    role: "admin",
    department: "HR",
  },
  {
    id: "emp1",
    email: "john@company.com",
    password: "user123",
    name: "John Doe",
    role: "employee",
    department: "Engineering",
    manager: "Sarah Smith",
    employeeId: "EMP001",
    type: "Full Time",
    location: "New York",
  },
  {
    id: "emp2",
    email: "jane@company.com",
    password: "user123",
    name: "Jane Smith",
    role: "employee",
    department: "Marketing",
    manager: "Mike Johnson",
    employeeId: "EMP002",
    type: "Full Time",
    location: "San Francisco",
  },
  {
    id: "emp3",
    email: "bob@company.com",
    password: "user123",
    name: "Bob Wilson",
    role: "employee",
    department: "Sales",
    manager: "Sarah Smith",
    employeeId: "EMP003",
    type: "Contract",
    location: "London",
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // viewMode allows admins to switch between 'admin' and 'employee' views
  const [viewMode, setViewMode] = useState("admin");
  // When viewing as employee, admin can select which employee to impersonate
  const [impersonatedEmployee, setImpersonatedEmployee] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    // Restore view mode from session
    const storedViewMode = sessionStorage.getItem("viewMode");
    if (storedViewMode) {
      setViewMode(storedViewMode);
    }
    const storedImpersonated = sessionStorage.getItem("impersonatedEmployee");
    if (storedImpersonated) {
      setImpersonatedEmployee(JSON.parse(storedImpersonated));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const foundUser = MOCK_USERS.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem("user", JSON.stringify(userWithoutPassword));
      // Reset view mode on login
      setViewMode(foundUser.role === "admin" ? "admin" : "employee");
      setImpersonatedEmployee(null);
      sessionStorage.removeItem("viewMode");
      sessionStorage.removeItem("impersonatedEmployee");
      return { success: true, user: userWithoutPassword };
    }

    return { success: false, error: "Invalid credentials" };
  };

  const logout = () => {
    setUser(null);
    setViewMode("admin");
    setImpersonatedEmployee(null);
    localStorage.removeItem("user");
    sessionStorage.removeItem("viewMode");
    sessionStorage.removeItem("impersonatedEmployee");
  };

  // Toggle between admin and employee view (only for admins)
  const toggleViewMode = (mode, employee = null) => {
    if (user?.role !== "admin") return;

    const newMode = mode || (viewMode === "admin" ? "employee" : "admin");
    setViewMode(newMode);
    sessionStorage.setItem("viewMode", newMode);

    if (newMode === "employee" && employee) {
      setImpersonatedEmployee(employee);
      sessionStorage.setItem("impersonatedEmployee", JSON.stringify(employee));
    } else if (newMode === "admin") {
      setImpersonatedEmployee(null);
      sessionStorage.removeItem("impersonatedEmployee");
    }
  };

  // Get available employees for impersonation
  const getEmployees = () => MOCK_USERS.filter((u) => u.role === "employee");

  // Actual role check (based on logged-in user)
  const isAdmin = () => user?.role === "admin";
  const isEmployee = () => user?.role === "employee";

  // View mode checks (for UI rendering)
  const isViewingAsAdmin = () => user?.role === "admin" && viewMode === "admin";
  const isViewingAsEmployee = () =>
    user?.role === "employee" ||
    (user?.role === "admin" && viewMode === "employee");

  // Get the effective user (impersonated employee or actual user)
  const getEffectiveUser = () => {
    if (
      user?.role === "admin" &&
      viewMode === "employee" &&
      impersonatedEmployee
    ) {
      return impersonatedEmployee;
    }
    return user;
  };

  const value = {
    user,
    login,
    logout,
    isAdmin,
    isEmployee,
    loading,
    mockUsers: MOCK_USERS,
    // Role switching
    viewMode,
    toggleViewMode,
    isViewingAsAdmin,
    isViewingAsEmployee,
    impersonatedEmployee,
    getEmployees,
    getEffectiveUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
