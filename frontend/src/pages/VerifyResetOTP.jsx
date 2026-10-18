import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

const VerifyResetOTP = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/verify-reset-otp",
                {
                    email,
                    otp
                }
            );

            const { resetToken } = response.data;

            navigate("/reset-password", {
                state: {
                    email,
                    resetToken
                }
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Invalid or expired OTP."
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
                            Verify reset code
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                            Enter the 6-digit code sent to
                            <br />

                            <span className="text-slate-300">
                                {email}
                            </span>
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

                            {/* OTP */}
                            <div>

                                <label
                                    htmlFor="otp"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Verification code
                                </label>

                                <input
                                    id="otp"
                                    name="otp"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength="6"
                                    value={otp}
                                    onChange={(e) => {
                                        setOtp(
                                            e.target.value.replace(
                                                /\D/g,
                                                ""
                                            )
                                        );
                                    }}
                                    placeholder="Enter 6-digit OTP"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-center text-lg tracking-[0.3em] text-white outline-none transition focus:border-orange-500"
                                />

                            </div>


                            {/* Verify Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Verifying..."
                                    : "Verify code"}
                            </button>

                        </form>


                        {/* Back */}
                        <div className="mt-6 border-t border-slate-800 pt-6 text-center">

                            <Link
                                to="/forgot-password"
                                className="text-sm text-slate-400 transition hover:text-white"
                            >
                                Back to forgot password
                            </Link>

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
};

export default VerifyResetOTP;