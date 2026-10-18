const bcrypt = require("bcryptjs");

const generateOTP = require("../utils/otp");
const PasswordReset = require("../models/PasswordReset");
const sendOTPEmail = require("./emailService");

const createPasswordResetOTP = async (userId, email) => {

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Hash OTP before storing
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires in 5 minutes
    const otpExpiresAt = new Date(
        Date.now() + 5 * 60 * 1000
    );

    // Store reset information
    await PasswordReset.create({
        userId,
        otpHash,
        otpExpiresAt
    });

    // Send OTP to user's email
    await sendOTPEmail(email, otp);

    return otp;
};

module.exports = createPasswordResetOTP;