import { z } from "zod";
import mongoose from "mongoose";
import { FILTER_MESSAGES_ENUM } from "../../common/enum/message.enum.js";

const objectIdSchema = z.string().refine(
    (value) => mongoose.Types.ObjectId.isValid(value),
    { message: "Invalid ObjectId" }
);

const messageBodySchema = z.object({
    receiverId: objectIdSchema,
    senderId: objectIdSchema.optional(),
    content: z.string().trim().optional()
});

export const createMessageSchema = z.object({
    body: messageBodySchema,
    files: z.array(z.any()).max(3).optional()
});

export const getAllMessagesSchema = z.object({
    query: z.object({
        filter: z.coerce.number()
            .int()
            .optional()
            .refine(
                (value) =>
                    value === undefined ||
                    Object.values(FILTER_MESSAGES_ENUM)
                        .map(Number)
                        .includes(value),
                { message: "Invalid message filter" }
            ),

        pageNumber: z.coerce.number().int().min(1).optional(),

        pageSize: z.coerce.number().int().min(1).max(100).optional(),

        search: z.string().trim().max(100).optional()
    })
});

export const getMessageByIdSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});

export const updateMessageSchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),
    body: z.object({
        content: z.string().trim().optional()
    }),
    files: z.array(z.any()).max(3).optional()
});