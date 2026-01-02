import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LeaveProvider } from "./context/LeaveContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";

// Admin Pages
import AdminLeaveLogs from "./pages/admin/LeaveLogs";
import AdminLeaveRules from "./pages/admin/LeaveRules";
import AdminLeaveBalance from "./pages/admin/LeaveBalance";

// Employee Pages
import EmployeeApplyLeave from "./pages/employee/ApplyLeave";
import EmployeeLeaveLogs from "./pages/employee/LeaveLogs";
import EmployeeLeaveRules from "./pages/employee/LeaveRules";

function App() {
  return (
    <Router>
      <AuthProvider>
        <LeaveProvider>
          <NotificationProvider>
            <Routes>
              {/* Public Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route
                  index
                  element={<Navigate to="/admin/leaves/logs" replace />}
                />
                <Route path="leaves/logs" element={<AdminLeaveLogs />} />
                <Route path="leaves/rules" element={<AdminLeaveRules />} />
                <Route path="leaves/balance" element={<AdminLeaveBalance />} />
              </Route>

              {/* Employee Routes */}
              <Route
                path="/employee"
                element={
                  <ProtectedRoute>
                    <EmployeeLayout />
                  </ProtectedRoute>
                }
              >
                <Route
                  index
                  element={<Navigate to="/employee/apply" replace />}
                />
                <Route path="apply" element={<EmployeeApplyLeave />} />
                <Route path="logs" element={<EmployeeLeaveLogs />} />
                <Route path="rules" element={<EmployeeLeaveRules />} />
              </Route>

              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </NotificationProvider>
        </LeaveProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
