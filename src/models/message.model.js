import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    content: {
        type: String,
        required: function () {
            this.attachments.length > 0 ? false : true;
        }
    },
    attachments: [String],
    receiverId: {
        type: mongoose.ObjectId,
        ref: "User",
        required: true
    },
    senderId: {
        type: mongoose.ObjectId,
        ref: "User",
    }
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
    }
});

export const MessageModel = mongoose.models.Message || mongoose.model('Message', messageSchema)