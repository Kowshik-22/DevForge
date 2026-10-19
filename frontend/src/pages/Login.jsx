
import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const { fetchCurrentUser } = useAuth();

    const successMessage = location.state?.message;

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/login",
                formData
            );

            const { token } = response.data;

            localStorage.setItem("token", token);

            await fetchCurrentUser();

            navigate("/dashboard");
        } catch (error) {
            console.error("Login error:", error);

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0B1120] text-slate-100">
            <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-6">
                <div className="w-full max-w-md">

                    {/* Heading */}
                    <div className="mb-8 text-center">
                        <h1 className="text-3xl font-semibold text-white">
                            Welcome back
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Sign in to continue to DevForge
                        </p>
                    </div>

                    {/* Login Card */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-8">

                        {/* Registration Success */}
                        {successMessage && (
                            <div className="mb-5 rounded-md border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
                                {successMessage}
                            </div>
                        )}

                        {/* Login Error */}
                        {error && (
                            <div className="mb-5 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >
                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Email
                                </label>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                    autoComplete="email"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Password
                                </label>

                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    autoComplete="current-password"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Signing in..."
                                    : "Sign in"}
                            </button>
                        </form>

                        {/* Register Link */}
                        <div className="mt-6 border-t border-slate-800 pt-6 text-center">
                            <p className="text-sm text-slate-400">
                                Don't have an account?{" "}

                                <Link
                                    to="/register"
                                    className="font-medium text-orange-500 transition hover:text-orange-400"
                                >
                                    Create one
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Login;
