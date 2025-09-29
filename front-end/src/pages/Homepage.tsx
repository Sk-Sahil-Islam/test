import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import axios from "axios";

const REGISTER_PATH = "/v1/auth/register";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const Homepage: React.FC = () => {
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isEmployee, setIsEmployee] = useState(false);

  const [signUpData, setSignUpData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);

  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);
    if (!email || !password) return;

    try {
      setSignInLoading(true);
      const path = isEmployee ? "/v1/employee-auth/login" : "/v1/auth/login";
      const res = await axios.post(
        `${API_BASE_URL}${path}`,
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      const { accessToken, refreshToken } = res.data || {};
      if (isEmployee) {
        if (accessToken) localStorage.setItem("empAccessToken", accessToken);
        if (refreshToken) localStorage.setItem("empRefreshToken", refreshToken);
      } else {
        if (accessToken) localStorage.setItem("accessToken", accessToken);
        if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
      }
      navigate(isEmployee ? "/dashboard" : "/add-client");
    } catch (err: any) {
      setSignInError(err?.response?.data?.error || err?.message || "Login failed");
    } finally {
      setSignInLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!signUpData.name || !signUpData.email || !signUpData.password) {
      alert("Name, email, and password are required");
      return;
    }
    if (signUpData.password !== signUpData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE_URL}${REGISTER_PATH}`,
        { name: signUpData.name, email: signUpData.email, password: signUpData.password },
        { headers: { "Content-Type": "application/json" } }
      );

      const ok = res && (res.status === 200 || res.status === 201);
      if (!ok) {
        const msg = res?.data?.message || "Unexpected response from server";
        alert(msg);
        return;
      }

      const { accessToken, refreshToken, message } = res.data || {};

      // Optional: store tokens if backend auto-logs in on signup; else remove these two lines.
      if (accessToken) localStorage.setItem("accessToken", accessToken);
      if (refreshToken) localStorage.setItem("refreshToken", refreshToken);

      alert(message || "Account created successfully. Please sign in.");

      // Close Sign Up and open Sign In
      setShowSignUp(false);
      setShowSignIn(true);

      // Reset the signup form
      setSignUpData({ name: "", email: "", password: "", confirmPassword: "" });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Sign up failed";
      alert(msg);
    }
  };

  const handleSignUpDataChange = (field: string, value: string) => {
    setSignUpData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="w-full">
        <div className="mx-auto max-w-7xl p-6">
          <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">Credit Risk Analyzer</div>
            <div className="flex gap-3">{/* header buttons intentionally hidden */}</div>
          </div>

          {/* Subtitle directly below the header bar */}
          <p className="mt-3 text-center text-sm text-gray-600">
            Analyze, evaluate, and monitor client credit risk with precision.
          </p>
        </div>
      </header>

      {/* Center hero with ocean-green gradient */}
      <div className="px-6">
        <div className="mx-auto max-w-4xl mt-12">
          <div className="rounded-3xl p-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500">
            <div className="rounded-3xl bg-white p-10 text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
                Empower Your Financial Decisions
              </h1>
              <p className="text-lg md:text-xl mb-8 text-gray-600">
                Gain insights into credit risk and financial health with our advanced analysis tools. Make informed
                decisions with confidence.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => setShowSignUp(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors duration-200"
                >
                  Sign Up
                </button>
                <button
                  onClick={() => setShowSignIn(true)}
                  className="border border-gray-300 text-gray-700 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold text-lg transition-colors duration-200"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sign In Modal */}
      {showSignIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSignIn(false)}></div>
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Select the checkbox below if signing in as an Employee.
                </p>
              </div>
              <button onClick={() => setShowSignIn(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="name@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="is-employee"
                  type="checkbox"
                  checked={isEmployee}
                  onChange={(e) => setIsEmployee(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <label htmlFor="is-employee" className="text-sm text-gray-700">
                  I am an Employee
                </label>
              </div>

              {signInError && <div className="text-sm text-red-600">{signInError}</div>}

              <button
                type="submit"
                disabled={signInLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200 disabled:opacity-60"
              >
                {signInLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">If the password is forgotten, please contact BNP IT support team.</p>
            </div>
          </div>
        </div>
      )}

      {/* Sign Up Modal */}
      {showSignUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSignUp(false)}></div>
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Sign Up</h2>
              <button onClick={() => setShowSignUp(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    id="signup-name"
                    value={signUpData.name}
                    onChange={(e) => handleSignUpDataChange("name", e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="email"
                    id="signup-email"
                    value={signUpData.email}
                    onChange={(e) => handleSignUpDataChange("email", e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showSignUpPassword ? "text" : "password"}
                    id="signup-password"
                    value={signUpData.password}
                    onChange={(e) => handleSignUpDataChange("password", e.target.value)}
                    className="w-full pl-10 pr-12 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showSignUpPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="signup-confirm-password" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showSignUpConfirmPassword ? "text" : "password"}
                    id="signup-confirm-password"
                    value={signUpData.confirmPassword}
                    onChange={(e) => handleSignUpDataChange("confirmPassword", e.target.value)}
                    className="w-full pl-10 pr-12 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showSignUpConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200"
              >
                Sign Up
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setShowSignUp(false);
                    setShowSignIn(true);
                  }}
                  className="text-emerald-700 hover:text-emerald-800 font-medium"
                >
                  Sign In
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Homepage;
