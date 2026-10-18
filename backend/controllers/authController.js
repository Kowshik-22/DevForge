const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const EmailVerification = require("../models/EmailVerification");
const PasswordReset = require("../models/PasswordReset");

const createOTP = require("../services/otpService");
const createPasswordResetOTP = require("../services/passwordResetService");

// ==========================================
// REGISTER USER
// ==========================================
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Generate and send OTP
        await createOTP(user._id, user.email);

        res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ==========================================
// LOGIN USER
// ==========================================
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check email verification
        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in"
            });
        }

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ==========================================
// GET CURRENT USER
// ==========================================
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get current user error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ==========================================
// VERIFY EMAIL
// ==========================================
const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        // Check required fields
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check if already verified
        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified"
            });
        }

        // Find OTP record
        const verification = await EmailVerification.findOne({
            userId: user._id
        });

        if (!verification) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new OTP"
            });
        }

        // Check maximum attempts
        if (verification.otpAttempts >= 5) {
            await EmailVerification.deleteOne({
                _id: verification._id
            });

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new OTP"
            });
        }

        // Check OTP expiry
        if (verification.otpExpiresAt < new Date()) {
            await EmailVerification.deleteOne({
                _id: verification._id
            });

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP"
            });
        }

        // Compare entered OTP with stored hash
        const isOTPValid = await bcrypt.compare(
            otp,
            verification.otpHash
        );

        if (!isOTPValid) {
            verification.otpAttempts += 1;

            await verification.save();

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Mark user as verified
        user.isVerified = true;

        await user.save();

        // Delete OTP after successful verification
        await EmailVerification.deleteOne({
            _id: verification._id
        });

        res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Email verification error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ==========================================
// RESEND OTP
// ==========================================
const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        // Check email
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check if already verified
        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified"
            });
        }

        // Delete old OTP
        await EmailVerification.deleteMany({
            userId: user._id
        });

        // Generate and send new OTP
        await createOTP(user._id, user.email);

        res.status(200).json({
            success: true,
            message: "New OTP sent successfully"
        });

    } catch (error) {
        console.error("Resend OTP error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });

        // Don't reveal whether the email exists
        if (!user) {
            return res.status(200).json({
                success: true,
                message:
                    "If an account exists for this email, a password reset OTP has been sent."
            });
        }

        // Delete any previous reset OTP
        await PasswordReset.deleteMany({
            userId: user._id
        });

        // Generate and send new reset OTP
        await createPasswordResetOTP(
            user._id,
            user.email
        );

        return res.status(200).json({
            success: true,
            message:
                "If an account exists for this email, a password reset OTP has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


const verifyResetOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        const resetRecord = await PasswordReset.findOne({
            userId: user._id
        });

        if (!resetRecord) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new OTP"
            });
        }

        // Maximum 5 attempts
        if (resetRecord.otpAttempts >= 5) {
            await PasswordReset.deleteOne({
                _id: resetRecord._id
            });

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new OTP"
            });
        }

        // Check expiry
        if (resetRecord.otpExpiresAt < new Date()) {
            await PasswordReset.deleteOne({
                _id: resetRecord._id
            });

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP"
            });
        }

        // Compare OTP with hash
        const isOTPValid = await bcrypt.compare(
            otp,
            resetRecord.otpHash
        );

        if (!isOTPValid) {
            resetRecord.otpAttempts += 1;

            await resetRecord.save();

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // return res.status(200).json({
        //     success: true,
        //     message: "OTP verified successfully"
        // });
        const resetToken = jwt.sign(
    {
        userId: user._id,
        purpose: "password-reset"
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "10m"
    }
);

return res.status(200).json({
    success: true,
    message: "OTP verified successfully",
    resetToken
});

    } catch (error) {
        console.error("Verify reset OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const {
            resetToken,
            newPassword
        } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required"
            });
        }

        // Verify reset token
        let decoded;

        try {
            decoded = jwt.verify(
                resetToken,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired reset token"
            });
        }

        // Make sure this token is specifically for password reset
        if (decoded.purpose !== "password-reset") {
            return res.status(401).json({
                success: false,
                message: "Invalid reset token"
            });
        }

        // Find user
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Validate password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        // Update password
        user.password = hashedPassword;

        await user.save();

        // Delete reset record
        await PasswordReset.deleteMany({
            userId: user._id
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};




const updateCurrentUser = async (req, res) => {
    try {
        const { name, skills } = req.body;
        const userId = req.user.userId;

        // Validate name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }

        // Validate skills
        if (!Array.isArray(skills)) {
            return res.status(400).json({
                success: false,
                message: "Skills must be an array"
            });
        }

        const cleanSkills = [
            ...new Set(
                skills
                    .filter(skill => typeof skill === "string")
                    .map(skill => skill.trim())
                    .filter(Boolean)
                    .map(skill => skill.slice(0, 50))
            )
        ].slice(0, 30);

        const user = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    name: name.trim().slice(0, 100),
                    skills: cleanSkills
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};



// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    verifyEmail,
    resendOTP,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
    updateCurrentUser
};