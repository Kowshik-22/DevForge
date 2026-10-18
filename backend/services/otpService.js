const bcrypt = require("bcryptjs");

const generateOTP = require("../utils/otp");
const EmailVerification = require("../models/EmailVerification");
const sendOTPEmail = require("./emailService");

const createOTP = async (userId, email) => {

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Hash OTP
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires in 5 minutes
    const otpExpiresAt = new Date(
        Date.now() + 5 * 60 * 1000
    );

    // Store OTP information
    await EmailVerification.create({
        userId,
        otpHash,
        otpExpiresAt
    });

    // Send OTP to user's email
    await sendOTPEmail(email, otp);

    return otp;
};

module.exports = createOTP;