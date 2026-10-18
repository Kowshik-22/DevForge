const mongoose = require("mongoose");

const emailVerificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        otpHash: {
            type: String,
            required: true
        },

        otpExpiresAt: {
            type: Date,
            required: true
        },

        otpAttempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const EmailVerification = mongoose.model(
    "EmailVerification",
    emailVerificationSchema
);

module.exports = EmailVerification;