import { resolve } from "path";
import { FILTER_MESSAGES_ENUM, SENDER_TYPE_ENUM } from "../../common/enum/message.enum.js";
import { badRequestException, conflictException } from "../../common/exceptions/error.exception.js";
import { create, find, findById, findByIdAndUpdate, paginate, updateOne } from "../../common/repository/db.repository.js";
import { cleanupUploadedFiles, mergeHostToPath } from "../../common/utils/files.helper.js";
import { UserModel } from "../../models/user.model.js";
import { MessageModel } from './../../models/message.model.js';
import mongoose from "mongoose";

export const createMessage = async ({
    user,
    body,
    files = [],
    filesPaths = [],
    host,
    protocol
}) => {
    const { receiverId, content, senderId } = body || {};

    if (!receiverId) {

        throw badRequestException({
            message: "Receiver id is required"
        });
    }

    if (!content?.trim() && files.length === 0) {

        throw badRequestException({
            message: "You must add content or attachment"
        });
    }
    if (user) {
        if (!senderId) {

            throw badRequestException({
                message: "Sender id is required for authorized users"
            });
        }

        if (user._id?.toString() !== senderId?.toString()) {


            throw badRequestException({
                message: "Invalid sender id"
            });
        }
    }

    const isReceiverExist = await findById({
        model: UserModel,
        id: receiverId
    });

    if (!isReceiverExist) {
        await cleanupUploadedFiles(filesPaths)
        throw badRequestException({
            message: "Invalid receiver id"
        });
    }

    const payload = {
        content,
        receiverId
    };

    if (filesPaths.length > 0) {
        payload.attachments = filesPaths;
    }

    if (user) {
        payload.senderId = user._id;
        payload.senderType = SENDER_TYPE_ENUM.USER
    }
    const data = await create({
        model: MessageModel,
        data: payload
    });
    const attachedData = data.map((data) => {
        return {
            ...data.toJSON(),
            ...(data.attachments.length > 0 && { attachments: mergeHostToPath(protocol, host, data.attachments) })
        }
    })
    return attachedData
};

export const getAllMessageService = async ({ user, queryParams, host, protocol }) => {
    const { filter, pageNumber, pageSize, search } = queryParams || {};
    const page = Number(pageNumber) || 1;
    const size = Number(pageSize) || 3;

    let messageFilter = {}
    if (Number(filter) == FILTER_MESSAGES_ENUM.RECEIVER) {
        messageFilter.receiverId = user._id
    } else if (Number(filter) == FILTER_MESSAGES_ENUM.SENDER) {
        messageFilter.senderId = user._id;
    } else {
        messageFilter.$or = [
            { receiverId: user._id },
            { senderId: user._id }
        ];
    }
    if (search?.trim()) {
        messageFilter.$and = [
            {
                content: {
                    $regex: search.trim(),
                    $options: "i"
                }
            }
        ];
    }
    const messages = await paginate({
        model: MessageModel, filter: messageFilter, page, size
    });

    const data = messages.result.map((data) => {
        const isUserMessage = user._id.toString() == data.senderId
        return {
            ...data.toJSON(),
            ...(data.attachments.length > 0 && { attachments: mergeHostToPath(protocol, host, data.attachments) }),
            myMessage: isUserMessage || false,
        }
    })
    return {
        data,
        currentPage: messages.currentPage,
        totalPages: messages.pages,
        totalCount: messages.docsCount,
        limit: messages.limit,
        hasNext: messages.hasNext,
        hasPrevious: messages.hasPrevious,
    }
};

export const getMessageByMessageIdService = async ({ user, messageId, protocol, host }) => {
    if (!messageId) {
        badRequestException({ message: "Message id is required" })
    }
    const message = await findById({ model: MessageModel, id: messageId });
    if (!message) {
        badRequestException({ message: "Invalid message id" })
    }
    return {
        ...message.toJSON(),
        ...(message.attachments.length > 0 && { attachments: mergeHostToPath(protocol, host, message.attachments) })
    }
};

export const updateMessageById = async ({ user, messageId, data, files = [], filesPaths = [], host, protocol }) => {
    const { content } = data || {};
    if (!messageId || !mongoose.Types.ObjectId.isValid(messageId)) {
        if (filesPaths.length > 0) {
            await cleanupUploadedFiles(filesPaths)
        }
        badRequestException({
            message: "Invalid message id"
        });
    }
    if (!messageId) {
        if (filesPaths.length > 0) {
            await cleanupUploadedFiles(filesPaths)
        }
        badRequestException({ message: "Message id is required" })
    }
    const message = await findById({ model: MessageModel, id: messageId });
    if (!message) {
        if (filesPaths.length > 0) {
            await cleanupUploadedFiles(filesPaths);
        }
        badRequestException({ message: "Invalid message id" })
    }
    if (!content?.trim() && files.length === 0) {
        if (filesPaths.length > 0) {
            await cleanupUploadedFiles(filesPaths)
        }
        throw badRequestException({
            message: "You must add content or attachment to update"
        });
    }
    if (user._id?.toString() !== message.senderId?.toString()) {
        if (filesPaths.length > 0) {
            await cleanupUploadedFiles(filesPaths)
        }
        conflictException({ message: "Invalid update" })
    };
    const payload = {}

    if (filesPaths.length > 0) {
        payload.attachments = filesPaths;
    }
    if (content?.trim()) {
        payload.content = content
    }
    const update = await findByIdAndUpdate({
        model: MessageModel,
        id: messageId,
        fields: payload,
        options: {
            returnDocument: "after"
        }
    });
    return {
        ...update.toJSON(),
        ...(update.attachments.length > 0 && { attachments: mergeHostToPath(protocol, host, update.attachments) })
    }
}