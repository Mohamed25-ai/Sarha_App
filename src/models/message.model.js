import mongoose from "mongoose";
import { SENDER_TYPE_ENUM } from "../common/enum/message.enum.js";

const messageSchema = new mongoose.Schema({
    content: {
        type: String,
        required: function () {
            this.attachments.length > 0 ? false : true;
        }
    },
    attachments: [String],
    receiverId: {
        type:mongoose.ObjectId,
        ref: "User",
        required: true
    },
    senderId: {
        type:mongoose.ObjectId,
        ref: "User",
    },
    senderType:{
        type:String,
        enum:Object.values(SENDER_TYPE_ENUM),
        default:SENDER_TYPE_ENUM.GUEST
    },
}, {
    strict: true,
    validateBeforeSave: true,
    strictQuery: true,
    optimisticConcurrency: true,
    timestamps: true,
    toObject: {
        virtuals: true
    },
    toJSON: {
        virtuals: true,
        transform(doc,ret){
            delete ret.id
            delete ret.createdAt
            delete ret.updatedAt
            delete ret.__v
        }
    }
});

export const MessageModel = mongoose.models.Message || mongoose.model('Message', messageSchema)