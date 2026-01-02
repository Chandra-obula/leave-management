import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, viewMode, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Admin routes: only accessible when user is admin AND viewing as admin
  if (requireAdmin) {
    if (!isAdmin()) {
      return <Navigate to="/employee" replace />;
    }
    // If admin is viewing as employee, redirect to employee routes
    if (viewMode === "employee") {
      return <Navigate to="/employee" replace />;
    }
  }

  // Employee routes: accessible by employees OR admins viewing as employee
  // This is handled implicitly - if not requireAdmin, allow access

  return children;
};

export const PublicRoute = ({ children }) => {
  const { user, loading, viewMode, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (user) {
    // Check if admin is viewing as employee
    if (isAdmin() && viewMode === "employee") {
      return <Navigate to="/employee" replace />;
    }
    return isAdmin() ? (
      <Navigate to="/admin" replace />
    ) : (
      <Navigate to="/employee" replace />
    );
  }

  return children;
};
