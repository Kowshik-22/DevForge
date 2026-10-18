const mongoose = require("mongoose");

const passwordResetSchema = new mongoose.Schema(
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

const PasswordReset = mongoose.model(
    "PasswordReset",
    passwordResetSchema
);

module.exports = PasswordReset;