import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const result = login(email, password);

    if (result.success) {
      if (result.user.role === "admin") {
        navigate("/admin/leaves/logs");
      } else {
        navigate("/employee/apply");
      }
    } else {
      setError(result.error);
    }
  };

  const quickLogin = (userEmail, userPassword) => {
    setEmail(userEmail);
    setPassword(userPassword);
    const result = login(userEmail, userPassword);
    if (result.success) {
      if (result.user.role === "admin") {
        navigate("/admin/leaves/logs");
      } else {
        navigate("/employee/apply");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Leave Management System
            </h1>
            <p className="text-gray-600">Sign in to continue</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="w-full btn btn-primary py-3">
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3 text-center">
              Quick Login (Demo)
            </p>
            <div className="space-y-2">
              <button
                onClick={() => quickLogin("admin@company.com", "admin123")}
                className="w-full btn btn-secondary text-sm py-2"
              >
                Login as Admin
              </button>
              <button
                onClick={() => quickLogin("john@company.com", "user123")}
                className="w-full btn btn-secondary text-sm py-2"
              >
                Login as Employee (John Doe)
              </button>
              <button
                onClick={() => quickLogin("jane@company.com", "user123")}
                className="w-full btn btn-secondary text-sm py-2"
              >
                Login as Employee (Jane Smith)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          <p>Demo Credentials:</p>
          <p>Admin: admin@company.com / admin123</p>
          <p>Employee: john@company.com / user123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
