// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// const sendOTPEmail = async (email, otp) => {
//     const mailOptions = {
//         from: process.env.EMAIL_USER,
//         to: email,
//         subject: "DevForge Email Verification",
//         text: `Your DevForge verification OTP is ${otp}. It is valid for 5 minutes.`
//     };

//     await transporter.sendMail(mailOptions);
// };

// module.exports = sendOTPEmail;

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Test Gmail connection
transporter.verify((error, success) => {
    if (error) {
        console.error("Email service connection failed:", error.message);
    } else {
        console.log("Email service is ready");
    }
});

const sendOTPEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "DevForge Email Verification",
        text: `Your DevForge verification OTP is ${otp}. It is valid for 5 minutes.`
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendOTPEmail;