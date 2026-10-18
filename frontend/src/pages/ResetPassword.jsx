import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

const ResetPassword = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const resetToken = location.state?.resetToken || "";

    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        // Check password confirmation
        if (formData.newPassword !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        // Basic password validation
        if (formData.newPassword.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/auth/reset-password", {
                resetToken,
                newPassword: formData.newPassword
            });

            setSuccess(
                "Password reset successfully. Redirecting to login..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to reset password. Please try again."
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
                            Create new password
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                            Choose a new password for your DevForge account.
                        </p>

                    </div>


                    {/* Card */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-8">

                        {/* Error */}
                        {error && (
                            <div className="mb-5 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}


                        {/* Success */}
                        {success && (
                            <div className="mb-5 rounded-md border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
                                {success}
                            </div>
                        )}


                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            {/* New Password */}
                            <div>

                                <label
                                    htmlFor="newPassword"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    New password
                                </label>

                                <input
                                    id="newPassword"
                                    name="newPassword"
                                    type="password"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    placeholder="Enter new password"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />

                            </div>


                            {/* Confirm Password */}
                            <div>

                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Confirm password
                                </label>

                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm new password"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />

                            </div>


                            {/* Reset Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Resetting password..."
                                    : "Reset password"}
                            </button>

                        </form>


                        {/* Back to Login */}
                        <div className="mt-6 border-t border-slate-800 pt-6 text-center">

                            <Link
                                to="/login"
                                className="text-sm text-slate-400 transition hover:text-white"
                            >
                                Back to login
                            </Link>

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
};

export default ResetPassword;