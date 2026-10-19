// // const nodemailer = require("nodemailer");

// // const transporter = nodemailer.createTransport({
// //     service: "gmail",
// //     auth: {
// //         user: process.env.EMAIL_USER,
// //         pass: process.env.EMAIL_PASS
// //     }
// // });

// // const sendOTPEmail = async (email, otp) => {
// //     const mailOptions = {
// //         from: process.env.EMAIL_USER,
// //         to: email,
// //         subject: "DevForge Email Verification",
// //         text: `Your DevForge verification OTP is ${otp}. It is valid for 5 minutes.`
// //     };

// //     await transporter.sendMail(mailOptions);
// // };

// // module.exports = sendOTPEmail;

// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// // Test Gmail connection
// transporter.verify((error, success) => {
//     if (error) {
//         console.error("Email service connection failed:", error.message);
//     } else {
//         console.log("Email service is ready");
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


const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendOTPEmail = async (email, otp) => {
    const { data, error } = await resend.emails.send({
        from: "DevForge <onboarding@resend.dev>",
        to: email,
        subject: "DevForge Email Verification",
        text: `Your DevForge verification OTP is ${otp}. It is valid for 5 minutes.`
    });

    if (error) {
        console.error("Failed to send OTP email:", error);
        throw new Error("Failed to send OTP email");
    }

    console.log("OTP email sent successfully:", data?.id);
};

module.exports = sendOTPEmail;
