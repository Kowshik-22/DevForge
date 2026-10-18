const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
    registerUser,
    loginUser,
    getCurrentUser,
    verifyEmail,
    resendOTP,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
    updateCurrentUser

} = require("../controllers/authController");


const router = express.Router();

router.get("/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Auth route is working"
    });
});

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/verify-email", verifyEmail);

router.post("/resend-otp", resendOTP);

router.post("/forgot-password", forgotPassword);

router.post("/verify-reset-otp", verifyResetOTP);

router.post("/reset-password", resetPassword);

router.get("/me", protect, getCurrentUser);

router.put("/me", protect, updateCurrentUser);





module.exports = router;