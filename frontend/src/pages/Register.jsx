
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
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
            await api.post("/auth/register", formData);

            navigate("/login", {
                state: {
                    message: "Account created successfully. Please sign in."
                }
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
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
                            Create your account
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Start building with DevForge
                        </p>
                    </div>

                    {/* Register Card */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-8">

                        {error && (
                            <div className="mb-5 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >
                            {/* Name */}
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Name
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Your name"
                                    required
                                    autoComplete="name"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />
                            </div>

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
                                    placeholder="Create a password"
                                    required
                                    autoComplete="new-password"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />
                            </div>

                            {/* Register Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Creating account..."
                                    : "Create account"}
                            </button>
                        </form>

                        {/* Login Link */}
                        <div className="mt-6 border-t border-slate-800 pt-6 text-center">
                            <p className="text-sm text-slate-400">
                                Already have an account?{" "}

                                <Link
                                    to="/login"
                                    className="font-medium text-orange-500 transition hover:text-orange-400"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Register;
