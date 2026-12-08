import { sendEmail } from "./email.js";
import { otpEmailTemplate } from "./otpEmail.template.js"

export const UserEmailKey=({email,subject}={})=>{
    return `User::${email}::${subject}::OTP`;
}
export const sendEmailOtp = async ({ title = "Confirm your email", recipients, expiresIn = 10, otp, name } = {}) => {
    const html = otpEmailTemplate({ title, name, otp, expiresIn });
    await sendEmail({
        ...recipients, html,
        subject: title
    })
}