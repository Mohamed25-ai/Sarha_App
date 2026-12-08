import { EventEmitter } from "node:events";
import { sendEmailOtp } from "./otpEmail.service.js";

export const emailEvent=new EventEmitter();

emailEvent.on("sendEmail",async({title,recipients,expiresIn,otp,name}={})=>{
    try {
        await sendEmailOtp({recipients,title,expiresIn,otp,name});
    } catch (error) {
        console.log("Send email error",error)
        throw error;
    }
})