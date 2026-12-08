import nodemailer from "nodemailer";
import { APP_EMAIL, APP_PASSWORD } from "../../../config/env.config.js";
import { badRequestException } from "../../exceptions/index.js";

export const transporter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:APP_EMAIL,
        pass:APP_PASSWORD
    }
});

export const sendEmail=async({to,cc,bcc,subject,text,html,attachments=[]}={})=>{
    if(!to.length&&!cc.length&&!bcc.length){
        badRequestException({message:"Missing email content"})
    }
    if(!text&&!html&&!attachments.length){
        badRequestException({message:"Missing email content"})
    }
    try {
        const info=await transporter.sendMail({
            from:`SARHA_APP <${APP_EMAIL}>`,
            to,cc,bcc,subject,text,html,attachments
        });
        return info;
    } catch (error) {
        badRequestException({message:"Error happen"});
        throw error;
    }
}