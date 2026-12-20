import { badRequestException } from "../../common/exceptions/error.exception.js";
import { create, findById } from "../../common/repository/db.repository.js";
import { UserModel } from "../../models/user.model.js";
import { MessageModel } from './../../models/message.model.js';

export const createMessage = async ({ user, body, files, filesPaths }) => {
    const { receiverId, content, senderId } = body;
    if (!receiverId) {
        badRequestException({ message: "Receiver id is required" })
    }
    if (!content && !files.length) {
        badRequestException({ message: "You must add content or attachment" })
    }
    if (user && !senderId) {
        badRequestException({ message: "Sender id is required for authorized users" })
    }
    const payload = {}
    if (files.length != 0 && filesPaths.length != 0) {
        payload.attachments = filesPaths;
    }
    payload.content = content;
    payload.receiverId = receiverId
    if (user && senderId) {
        payload.senderId = senderId;
    }
    const isReceiverExist=await findById({model:UserModel,id:receiverId});
    if(!isReceiverExist){
        throw badRequestException({message:"Invalid receiver id"})
    }
    const createdMessage=await create({
        model:MessageModel,
        data:payload
    })
    return createdMessage
}