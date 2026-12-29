import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import {
    localFileUpload,
    uploadMulterMiddleware
} from "../../middleware/multer.middleware.js";
import { MULTER_VALIDATIONS } from "../../common/utils/multer/local.multer.js";
import { MESSAGE_ATTACHMENTS_PATH } from "../../config/env.config.js";

import {
    createMessage,
    getAllMessageService,
    getMessageByMessageIdService,
    updateMessageById
} from "./message.service.js";

import { successResponse } from "../../common/utils/success.response.js";
import { decodeToken } from "../../common/security/token.security.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validator from "./message.validation.js";

const router = Router();

const messageUpload = uploadMulterMiddleware({
    isRequired: false,
    multerMiddleware: localFileUpload({
        validation: MULTER_VALIDATIONS.image
    }).array("attachments", 3),
    validation: MULTER_VALIDATIONS.image,
    customPath: MESSAGE_ATTACHMENTS_PATH
});


const optionalAuthentication = async (req, res, next) => {
    try {
        if (req.headers.authorization) {
            const decodedToken = await decodeToken({
                authorization: req.headers.authorization
            });

            req.user = decodedToken?.account;
        }

        next();
    } catch (error) {
        next(error);
    }
};

router.post(
    "/create",
    optionalAuthentication,
    messageUpload,
    validation(validator.createMessageSchema),
    async (req, res, next) => {
        try {
            const data = await createMessage({
                body: req.validate.body,
                user: req.user,
                files: req.files,
                filesPaths: req.finalPaths,
                protocol: req.protocol,
                host: req.get("host")
            });

            return successResponse({
                res,
                data,
                status: 201
            });
        } catch (error) {
            next(error);
        }
    }
);

router.get(
    "/get-messages",
    authentication(),
    validation(validator.getAllMessagesSchema),
    async (req, res, next) => {
        try {
            const data = await getAllMessageService({
                user: req.user,
                queryParams: req.validate.query,
                protocol: req.protocol,
                host: req.get("host")
            });

            return successResponse({ res, data });
        } catch (error) {
            next(error);
        }
    }
);


router.get(
    "/:id",
    authentication(),
    validation(validator.getMessageByMessageIdSchema),
    async (req, res, next) => {
        try {
            const data = await getMessageByMessageIdService({
                user: req.user,
                messageId: req.validate.params.id,
                protocol: req.protocol,
                host: req.get("host")
            });

            return successResponse({ res, data });
        } catch (error) {
            next(error);
        }
    }
);


router.patch(
    "/:id",
    authentication(),
    messageUpload,
    validation(validator.updateMessageSchema),
    async (req, res, next) => {
        try {
            const data = await updateMessageById({
                user: req.user,
                data: req.validate.body,
                messageId: req.validate.params.id,
                files: req.files,
                filesPaths: req.finalPaths,
                protocol: req.protocol,
                host: req.get("host")
            });

            return successResponse({ res, data });
        } catch (error) {
            next(error);
        }
    }
);

export default router;