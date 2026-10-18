import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await api.post("/auth/forgot-password", {
                email
            });

            navigate("/verify-reset-otp", {
                state: {
                    email
                }
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to process request. Please try again."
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
                            Forgot your password?
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                            Enter your email and we'll send you a
                            <br />
                            verification code.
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
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                                />

                            </div>


                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Sending code..."
                                    : "Send verification code"}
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

export default ForgotPassword;